# Her kaydın sonunda son kelimeden sonra kalan mırıltıları kırp
import json,sys,re,subprocess,numpy as np,warnings,os;warnings.filterwarnings("ignore")
from faster_whisper import WhisperModel
from num2words import num2words
d=json.load(open('l3.json')); out=sys.argv[1]
lines=[l for pt in d['parts'] for l in pt['lines']]
asr=WhisperModel("small",device="cpu",compute_type="int8")
def load(p,sr): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','1','-ar',str(sr),'-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
man=json.load(open(f'{out}/manifest.json'))
for i,((name,ms),(k,de,en)) in enumerate(zip(man,lines)):
    f=f'{out}/{name}'; x=load(f,16000)
    ws=[w for s in asr.transcribe(x,language='de',beam_size=3,word_timestamps=True)[0] for w in s.words]
    if not ws: continue
    endt=ws[-1].end+ (0.45 if k=='ansage' else 0.25); st=max(0,ws[0].start-0.08); full=len(x)/16000
    if full-endt>0.35 or st>0.25:
        subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-af',f'atrim={st}:{endt},afade=t=out:st={endt-st-0.06}:d=0.06,apad=pad_dur=0.15','-ar','24000','-ac','1','-b:a','64k','/tmp/t.mp3'],check=True); os.replace('/tmp/t.mp3',f)
        dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
        print(f"trim {name}: {full:.2f}s -> {dur:.2f}s  last word: {ws[-1].word}",flush=True); man[i]=[name,round(dur*1000)]
json.dump(man,open(f'{out}/manifest.json','w')); print('total',sum(m[1] for m in man)/1000)
