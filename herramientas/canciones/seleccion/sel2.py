from sel1 import *
P=json.load(open('p.json'))
no=re.compile(r't[üu]rk|japan|polish|poluz|kayah|szarmach|russian|israel|danish|danske|swedish|svensk|norsk|dutch|chinese|korean|czech|hungar|finnish|croat|serb|greek|game music|instrumental|ventures|video|zelda|drum|test|kolęd|koled|mandolin|ukrain|german|deutsch|philip|indonesia|esercizi|spotnicks|shadows',re.I)
P=[r for r in P if not no.search(r['de']) and re.fullmatch(r'[\x00-\u024f\u2010-\u2027 ]*',r['t']+r['autor']) and not re.search(r'[ışğİĞŞąęłżźćśń]',r['autor']+r['t']) and len(r['bars'])>=4]
bad=re.compile(r'unknown|tradi|^trad|exercise|^[\W\d]*$|anon|excer|practice|test|worship|walkup|popular$|folk|various|ireal|poluz|kayah|szarmach|uematsu|capcom|quillen',re.I)
P=[r for r in P if r['k'] and not bad.search(r['autor'])]
a=collections.OrderedDict()
for r in P: a.setdefault(r['k'],{'n':r['autor'],'t':{}})['t'].setdefault(key(r['t']),r['t'])
ks=sorted(a,key=lambda k:-len(a[k]['t']))
print(len(P),len(ks),sum(len(a[k]['t']) for k in ks))
json.dump(ks,open('ks.json','w')); json.dump(P,open('p2.json','w'),ensure_ascii=False)
open('art2.txt','w').write('\n'.join(f"{i}|{a[k]['n'][:34]}|{list(a[k]['t'].values())[0][:20] if len(a[k]['t'])<4 else len(a[k]['t'])}" for i,k in enumerate(ks)))
