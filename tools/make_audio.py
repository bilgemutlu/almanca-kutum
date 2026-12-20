import json, wave, subprocess, os, sys, warnings; warnings.filterwarnings("ignore")
from piper import PiperVoice, SynthesisConfig
d=json.load(open('l3.json')); out=sys.argv[1]; os.makedirs(out,exist_ok=True)
CAST={'jonas':('de_DE-thorsten-high.onnx',None,0),'elif':('de_DE-kerstin-medium.onnx',None,0),'sofia':('de_DE-kerstin-medium.onnx',None,1.6),
      'maier':('de_DE-thorsten_emotional-medium.onnx',4,-2.5),'ansage':('de_DE-karlsson-low.onnx',None,0),'narr':('de_DE-kerstin-medium.onnx',None,-2)}
FX={'ansage':'highpass=f=180,lowpass=f=6500,aecho=0.8:0.4:45|90:0.22|0.12,','jonas_p1':'highpass=f=160,lowpass=f=7000,'}
V={}
man=[]
for p,pt in enumerate(d['parts']):
    for j,(k,de,en) in enumerate(pt['lines']):
        m,spk,st=CAST[k]; V.setdefault(m,PiperVoice.load(m))
        cfg=SynthesisConfig(speaker_id=spk,length_scale=1.06,noise_scale=0.7,noise_w_scale=0.85)
        w=f'/tmp/x.wav'
        with wave.open(w,'wb') as wf: V[m].synthesize_wav(de,wf,syn_config=cfg)
        name=f'p{p}_{j:02d}.mp3'
        fq=2**(st/12); sr=V[m].config.sample_rate
        af=(f'asetrate={int(sr*fq)},aresample={sr},atempo={1/fq:.4f},' if st else '')+FX.get(k+'_p'+str(p),FX.get(k,''))+'loudnorm=I=-17:TP=-1.5:LRA=11,apad=pad_dur=0.12'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af',af,'-ar','24000','-ac','1','-b:a','64k',f'{out}/{name}'],check=True)
        dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{out}/{name}'],capture_output=True,text=True).stdout)
        man.append([name,round(dur*1000)])
json.dump(man,open(f'{out}/manifest.json','w'))
print(len(man), sum(x[1] for x in man)/1000, 's')
