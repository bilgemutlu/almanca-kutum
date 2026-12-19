import json,sys,re
src=sys.argv[1]
def w(line):
    a,de,pl,en=line.split('|');return {"a":a,"de":de,"pl":pl,"en":en}
packs=[];cur=None
for line in open(src+'/packs.txt',encoding='utf8'):
    line=line.rstrip('\n')
    if not line: continue
    if line.startswith('#'):
        n,tr,de=line[1:].split('|');cur={"week":int(n),"tr":tr,"de":de,"words":[]};packs.append(cur)
    else: cur["words"].append(w(line))
stories=[]
import glob,os
for f in sorted([os.path.basename(x)[:-4] for x in glob.glob(src+'/ch*.txt')],key=lambda n:int(n[2:])):
    ch={"pages":[],"vocab":[],"ex":[],"q":[],"grammar":""};sec=None;para=None
    for line in open(f'{src}/{f}.txt',encoding='utf8'):
        line=line.rstrip('\n')
        if line.startswith('@'):
            k,_,v=line[1:].partition(' ')
            if v: ch[k]=int(v) if k in('id','week') else v
            else: sec=k
            continue
        if sec is None:
            if line.startswith('## '):
                ch["pages"].append({"t":line[3:],"p":[[]]})
            elif not line.strip():
                ch["pages"][-1]["p"].append([])
            else:
                de,en=[x.strip() for x in line.split('¦')]
                ch["pages"][-1]["p"][-1].append([de,en])
        elif sec=='vocab':
            if line.strip(): ch["vocab"].append(w(line))
        elif sec=='grammar': ch["grammar"]+=line+"\n"
        elif sec in('ex','q'):
            if not line.strip(): continue
            p=line.split('|')
            if p[0]=='fill': ch[sec].append({"t":"fill","q":p[1],"a":p[2].split(';')})
            else: ch[sec].append({"t":"mc","q":p[1],"o":p[2].split(';'),"a":int(p[3])})
    for pg in ch["pages"]: pg["p"]=[x for x in pg["p"] if x]
    stories.append(ch)
out="// Otomatik üretildi: hazır kelime paketleri ve hikâyeler\nconst PACKS="+json.dumps(packs,ensure_ascii=False)+";\nconst STORIES="+json.dumps(stories,ensure_ascii=False)+";\n"
out=out.replace('</','<\\/')
open(src+'/data.js','w',encoding='utf8').write(out)
print(len(packs),sum(len(p['words']) for p in packs),[sum(len(s) for pg in c['pages'] for s in pg['p']) for c in stories])
