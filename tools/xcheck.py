import json,sys,re,subprocess,difflib,numpy as np,warnings;warnings.filterwarnings("ignore")
from faster_whisper import WhisperModel
from num2words import num2words
def wn(s):
    s=s.lower()
    s=re.sub(r'(\d+),(\d\d)', lambda m: num2words(int(m[1]),lang='de')+' euro '+num2words(int(m[2]),lang='de'), s)
    s=re.sub(r'\d+', lambda m: num2words(int(m[0]),lang='de'), s).replace('%',' prozent').replace('€',' euro').replace('ß','ss')
    return re.sub(r'[^a-zäöü ]',' ',s).split()
d=json.load(open('l3.json')); out=sys.argv[1]; lines=[l for pt in d['parts'] for l in pt['lines']]
asr=WhisperModel("medium" if len(sys.argv)>2 else "small",device="cpu",compute_type="int8")
man=json.load(open(f'{out}/manifest.json')); tot=0
for (name,ms),(k,de,en) in zip(man,lines):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{out}/{name}','-f','s16le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.int16).astype(np.float32)/32768
    h=' '.join(s.text for s in asr.transcribe(x,language='de',beam_size=5)[0]); r=difflib.SequenceMatcher(None,wn(de),wn(h)).ratio(); tot+=r
    if r<0.9: print(f"{r:.2f} {name} {k}: {de}\n     -> {h}",flush=True)
print('avg',tot/len(lines))
