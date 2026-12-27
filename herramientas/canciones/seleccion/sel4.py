from sel1 import *
from cur import DENY,REN
P=json.load(open('p3.json')); ks=json.load(open('ks3.json')); ix={k:i for i,k in enumerate(ks)}
combo=re.compile(r'(?<=\w\w)[-/](?=\w\w)| - | & |,|;|/|GRES|Medley|tempo|bpm| \d',re.I)
out=[];des=collections.Counter()
for r in P:
    i=ix[r['ak']]
    if i in DENY: des['deny']+=1; continue
    if i in REN: r['a']=REN[i]
    else:
        n=r['art'].lstrip('~')
        if combo.search(n) or re.search(r' (and|e|y) .* ',n): des['combo']+=1; continue
        if n.isupper() or n.islower(): n=n.title() if len(n)>5 else n
        r['a']=n
    out.append(r)
print(des,len(out),len({(key(r['a']),key(r['t'])) for r in out}),len({key(r['a']) for r in out}))
json.dump(out,open('p4.json','w'),ensure_ascii=False)
A=sorted({r['a'] for r in out},key=lambda x:x.lower()); open('names.txt','w').write('; '.join(A)); print(len(A))
