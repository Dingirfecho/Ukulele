import json,re,collections,unicodedata
R=json.load(open('ir.json'))
ll=lambda s:re.sub(r'[^\w ]+',' ',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))).split()
key=lambda s:' '.join(sorted(ll(s)))
def tit(t):
    t=re.sub(r'\s*[\(\[][^)\]]*(gig|version|arr|key|page|intro|capo|live|album|request|v\d|easy|simple|chart|full|orig)[^)\]]*[\)\]]','',t,flags=re.I); t=re.sub(r'\s+(\d|V\d|v\d)$','',t); t=re.sub(r'\s+-\s+\S{1,3}$','',t.strip())
    m=re.match(r'(.*), (The|A|An|El|La|Los|Las|Le|Les|O|Os|As|I|Il)$',t); 
    return (m[2]+' '+m[1] if m else t).strip()
SW=re.compile(r'swing|jazz|bop|fiddle|choro|clawhammer|old-time|bluegrass|worship|danse|practice|exercise|gospel|hymn|dixie|celtic|jig|reel|polka|gypsy',re.I)
P=[r for r in R if not SW.search(r['estilo']) and not r['de'].startswith('forum/jazz') and 'jazz' not in r['de'] and not re.search(r'bluegrass|worship|gospel|hymn|church|christmas|fiddle|navid|alaban|catholic|exercise|praise|iglesia|cristian',r['de'],re.I)]
for r in P: r['t']=tit(r['titulo']); r['k']=key(r['autor'])
if __name__=='__main__':
    print(len(P),len({(key(r['t']),r['k']) for r in P}))
    a=collections.defaultdict(set); ej={}
    for r in P: a[r['k']].add(key(r['t'])); ej[r['k']]=(r['autor'],r['t'])
    print(len(a)); json.dump(P,open('p.json','w'),ensure_ascii=False)
    l=sorted(a,key=lambda k:-len(a[k])); print(collections.Counter(len(a[k]) for k in l).most_common(8))
    open('art.txt','w').write('\n'.join(f"{ej[k][0]}|{len(a[k])}|{ej[k][1]}" for k in l))
