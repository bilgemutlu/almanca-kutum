# Sorunlu cümleler: yeniden üret, konuşma tanımanın kelime zamanlarıyla fazladan sesleri kes, en temiz sonucu seç
import json, subprocess, os, sys, re, difflib, warnings, numpy as np, wave; warnings.filterwarnings("ignore")
from TTS.api import TTS
from faster_whisper import WhisperModel
from num2words import num2words
d=json.load(open('l3.json')); out=sys.argv[1]; names=sys.argv[2].split(',')
CAST={'jonas':'Viktor Menelaos','maier':'Baldur Sanjin','ansage':'Gilberto Mathias','elif':'Henriette Usha','sofia':'Gracie Wise','narr':'Tammie Ema'}
FX={'ansage':'highpass=f=150,lowpass=f=7500,aecho=0.8:0.35:45|90:0.18|0.1,','jonas_p1':'highpass=f=140,lowpass=f=7500,'}
tts=TTS("tts_models/multilingual/multi-dataset/xtts_v2"); asr=WhisperModel("small",device="cpu",compute_type="int8")
def wn(s):
    s=s.lower()
    s=re.sub(r'(\d+),(\d\d)', lambda m: num2words(int(m[1]),lang='de')+' euro '+num2words(int(m[2]),lang='de'), s)
    s=re.sub(r'\d+', lambda m: num2words(int(m[0]),lang='de'), s).replace('%',' prozent').replace('€',' euro').replace('ß','ss')
    return re.sub(r'[^a-zäöü ]',' ',s).split()
def rd(p):
    w=wave.open(p); sr=w.getframerate(); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768, sr
def to16(x,sr):
    return np.interp(np.arange(0,len(x)*16000/sr)*sr/16000, np.arange(len(x)), x).astype(np.float32)
def asr_words(x16):
    segs,_=asr.transcribe(x16,language='de',beam_size=3,word_timestamps=True)
    out=[]
    for s in segs:
        for w in s.words:
            for t in wn(w.word): out.append((t,w.start,w.end))
    return out
def clean(x,sr,de):
    e=wn(de); ws=asr_words(to16(x,sr)); g=[w[0] for w in ws]
    sm=difflib.SequenceMatcher(None,e,g,autojunk=False)
    keep=[]  # (start,end) segments of kept recognized words
    cuts=[]
    for op,a1,a2,b1,b2 in sm.get_opcodes():
        if op=='insert': cuts.append((b1,b2))
    if not ws: return x, 0
    # zaman aralıkları: kesilecek kelimeler (bir sonraki kelimenin başlangıcına kadar)
    spans=[]
    for b1,b2 in cuts:
        st=ws[b1][1]; en=ws[b2][1] if b2<len(ws) else len(x)/sr
        if b1>0: st=max(st, ws[b1-1][2])
        spans.append((st,en))
    # son kelimeden sonrası
    last=max(i for i in range(len(ws)) if not any(b1<=i<b2 for b1,b2 in cuts)) if len(cuts)<len(ws) else len(ws)-1
    tail=min(len(x)/sr, ws[last][2]+0.3)
    y=[]; t=0.0; fade=int(sr*0.015)
    for st,en in sorted(spans)+[(tail,len(x)/sr)]:
        if st>t: 
            seg=x[int(t*sr):int(st*sr)].copy()
            if len(seg)>2*fade: seg[:fade]*=np.linspace(0,1,fade); seg[-fade:]*=np.linspace(1,0,fade)
            y.append(seg); y.append(np.zeros(int(sr*0.08),np.float32))
        t=max(t,en)
    y=np.concatenate(y) if y else x
    return y, len(spans)
def score(x,sr,de):
    e=wn(de); g=[w[0] for w in asr_words(to16(x,sr))]
    return difflib.SequenceMatcher(None,e,g,autojunk=False).ratio() - 0.05*max(0,len(g)-len(e))
man=json.load(open(f'{out}/manifest.json')); idx={m[0]:i for i,m in enumerate(man)}
for p,pt in enumerate(d['parts']):
    for j,(k,de,en) in enumerate(pt['lines']):
        name=f'p{p}_{j:02d}.mp3'
        if name not in names: continue
        best=None
        for a in range(6):
            tts.tts_to_file(text=de,speaker=CAST[k],language='de',file_path='/tmp/x.wav',speed=1.0,temperature=0.65,repetition_penalty=10.0)
            x,sr=rd('/tmp/x.wav'); s0=score(x,sr,de); y,nc=clean(x,sr,de); s1=score(y,sr,de)
            sc,z=(s1,y) if s1>=s0 else (s0,x)
            if best is None or sc>best[0]: best=(sc,z,a,nc)
            print(f"  {name} try{a} raw={s0:.2f} cleaned={s1:.2f} cuts={nc}",flush=True)
            if sc>=0.97: break
        sc,z,a,nc=best
        with wave.open('/tmp/y.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(z,-1,1)*32767).astype(np.int16).tobytes())
        af=FX.get(k+'_p'+str(p),FX.get(k,''))+'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-17:TP=-1.5:LRA=11,apad=pad_dur=0.15'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/y.wav','-af',af,'-ar','24000','-ac','1','-b:a','64k',f'{out}/{name}'],check=True)
        dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{out}/{name}'],capture_output=True,text=True).stdout)
        man[idx[name]]=[name,round(dur*1000)]
        print(f"{sc:.2f} {name} {k} {de}",flush=True)
json.dump(man,open(f'{out}/manifest.json','w'))
print('total',sum(x[1] for x in man)/1000)
