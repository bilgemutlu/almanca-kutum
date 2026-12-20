# Her cümle için birkaç deneme üret, konuşma tanımayla en doğru (ve fazladan ses eklemeyen) denemeyi seç
import json, subprocess, os, sys, re, difflib, warnings, numpy as np; warnings.filterwarnings("ignore")
from TTS.api import TTS
from faster_whisper import WhisperModel
from num2words import num2words
d=json.load(open('l3.json')); out=sys.argv[1]; os.makedirs(out,exist_ok=True)
CAST={'jonas':'Viktor Menelaos','maier':'Baldur Sanjin','ansage':'Gilberto Mathias','elif':'Henriette Usha','sofia':'Gracie Wise','narr':'Tammie Ema'}
FX={'ansage':'highpass=f=150,lowpass=f=7500,aecho=0.8:0.35:45|90:0.18|0.1,','jonas_p1':'highpass=f=140,lowpass=f=7500,'}
tts=TTS("tts_models/multilingual/multi-dataset/xtts_v2"); asr=WhisperModel("small",device="cpu",compute_type="int8")
def words(s):
    s=s.lower()
    s=re.sub(r'(\d+),(\d\d)\s*(€|euro)', lambda m: num2words(int(m[1]),lang='de')+' euro '+num2words(int(m[2]),lang='de'), s)
    s=re.sub(r'\d+', lambda m: num2words(int(m[0]),lang='de'), s).replace('%',' prozent').replace('€',' euro')
    s=s.replace('ß','ss')
    return re.sub(r'[^a-zäöü ]',' ',s).split()
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
man=[]; report=[]
for p,pt in enumerate(d['parts']):
    for j,(k,de,en) in enumerate(pt['lines']):
        name=f'p{p}_{j:02d}.mp3'; best=None
        for a in range(6):
            tmp=f'/tmp/c{a}.mp3'
            tts.tts_to_file(text=de,speaker=CAST[k],language='de',file_path='/tmp/x.wav',speed=1.0,temperature=0.55 if a<3 else 0.4,repetition_penalty=6.0)
            af=FX.get(k+'_p'+str(p),FX.get(k,''))+'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-17:TP=-1.5:LRA=11,apad=pad_dur=0.15'
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/x.wav','-af',af,'-ar','24000','-ac','1','-b:a','64k',tmp],check=True)
            x=load(tmp); dur=len(x)/16000
            h=' '.join(s.text for s in asr.transcribe(x,language='de',beam_size=3)[0])
            e,g=words(de),words(h)
            sc=difflib.SequenceMatcher(None,e,g).ratio()
            if len(g)>len(e)+1: sc-=0.05*(len(g)-len(e))   # fazladan uydurulan kelimeler
            if dur>0.6+0.11*len(de): sc-=0.3                # beklenenden çok uzun: sonuna gevezelik eklemiş
            if best is None or sc>best[0]: best=(sc,a,dur,h); os.replace(tmp,f'{out}/{name}')
            if sc>=0.95: break
        man.append([name,round(best[2]*1000)])
        report.append(f"{best[0]:.2f} try{best[1]} {k:6} {de} -> {best[3]}"); print(report[-1],flush=True)
json.dump(man,open(f'{out}/manifest.json','w'))
print('total',sum(x[1] for x in man)/1000)
