import pandas as pd,re
d=pd.read_csv('PDMX.csv',low_memory=False,na_values=['NA'])
def fix(s):
    if not isinstance(s,str): return ''
    try: return s.encode('latin1').decode('utf8')
    except Exception: return s
for c in ['title','song_name','subtitle','composer_name','artist_name','tags','groups','genres']: d[c]=d[c].map(fix)
d=d[~d.license_conflict & d['subset:deduplicated'] & (d['song_length.bars'].between(6,130))]
tr=re.compile(r'\btrad|anonym|anon\b|folk|popular|tradic|národ|ľudov|lidov|ljudsk|narodn|volks|folkl|népdal|ludow',re.I)
allt=d.title+' '+d.song_name+' '+d.subtitle+' '+d.composer_name+' '+d.tags+' '+d.groups
d['trad']=allt.str.contains(tr)
A=d[(d.n_lyrics>15)&(d.n_tracks<=6)]
B=d[(d.n_lyrics<=15)&(d.n_tracks<=2)&(d.trad|d.genres.str.contains('folk|world'))&(d['notes_per_bar']<14)]
print(len(d),len(A),len(B),A.n_tracks.value_counts().to_dict()); print(B.composer_name.value_counts().head(30)); print(B.sample(40,random_state=2)[['title','composer_name','song_length.bars']].to_string())
s=pd.concat([A.assign(k='A'),B.assign(k='B')]); s.to_pickle('sel.pkl'); open('lista.txt','w').write('\n'.join(s.mxl))
