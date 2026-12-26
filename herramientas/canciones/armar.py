import pickle,re,json,os,sqlite3,shutil,unicodedata,sys
from collections import Counter,defaultdict
import pandas as pd
sys.path.insert(0,'/tmp/conv')
from filtro import t,dec,n,MAL,anos,rx,rs
from idioma import lengua
from partitura import convertir,FACIL,NOM
o=pickle.load(open('salida.pkl','rb'))
fila=[]
EXTRA=re.compile(r'vavilov|b\. ?19|loren c|misirlou|composer d\.|star wars|tik ?tok|wellerman|ashokan',re.I)
def limpia(s):
    s=re.sub(r'^Traditional music - ','',s); s=re.sub(r'\\[a-z]?|[{}_"]',' ',s)
    s=re.sub(r'\s*\((?:Arrg?\.|CT ?\d+|JHM ?\d+|MQ ?\d+|MG ?\d+|KT ?\d+|Traditional|Anonymous|Trad\.?|h|\d{4,}|.*?setting.*?|.*?transcri.*?|.*?SATB.*?|.*?voices.*?|.*?version.*?)\)','',s,flags=re.I)
    s=re.sub(r'\b(SATB|SSAA?|TTBB|SAB|SSATB|SATTB|ATTB|STB|TTB|SMTB|Piano/Vocal|Leadsheet|Lead Sheet|Piano Solo|Easy Piano|for piano|with Note Names|mezzo|full score|soprano|tenor|bajo|alto)\b.*$','',s,flags=re.I) if len(s)>14 else s
    s=re.sub(r'[.\s]+(?:[A-Z][A-Za-z]{0,5}\d?\.\s?\[?\d+\]?.*)$','',s); s=re.sub(r'\s+\d{4}(\.\d)?\s*$|^\d{1,4}[a-z]?[.)]?\s+(?=[A-Za-z])|\s*\[.*?\]','',s)
    s=re.sub(r'^(?:Exercise|Demonstration)\s*[-:]\s*','',s)
    s=re.sub(r"(?i)\s*[-–/(,]*\s*\b(?:for|für|pour|per|para|fur)\s+(?:solo |two |2 |3 |three |alto |tenor |string |easy )?(?:trumpet|flutes?|violins?|cello|clarinets?|guitar|piano|recorder|ukulele|accordion|akkordeon|sax\w*|trombone|horn|brass|strings?|voice|choir|organ|viola|harp|fiddle|chitarra|violon\w*|trompet\w*|guitarra|flauta)\b.*$",'',s)
    s=re.sub(r"(?i)\s*[-–(,/]+\s*(?:violon|violine?|piano|guitar|flute|duet|trio|quartet|accord[eé]on|clarinet|trumpet|cello|easy|jazz|anonymous|traditional|an irish jig|string quar\w*|korstemme?|canon a \d|level \d|voice.{0,3}piano|bb? \w+)\b.*$",'',s)
    s=re.sub(r"(?i)\s+(?:in [a-g](?: ?(?:flat|sharp|b|#))?(?: (?:major|minor|maj|min))?|\d voices|duet|piano|quartet|easy|[a-g] major|[a-g] minor|jazz\w*|\d)$",'',s)
    s=re.sub(r"\s*\([^()]*$",'',s)
    s=re.sub(r'\s+',' ',s).strip(' -.,:;/')
    if s.isupper() and len(s)>5: s=s.capitalize()
    if s[-5:] in(', The',', A'): s='The '+s[:-5]
    m=re.match(r'^(.*?)(?:, ?The| The)$',s); s='The '+m[1] if m and len(m[1])>3 else s
    return s[:1].upper()+s[1:]
def autor(r):
    tt=r.titulo; c=re.sub(r'\s+',' ',str(r.comp)).strip()
    m=re.search(r' - ([^-]{4,40})$',tt)
    if m and rx.search(n(m[1])) : return tt[:m.start()],m[1].strip(' .')
    m=re.match(r'^([A-Z][\w.\' ]{4,34}) - (.+)$',tt)
    if m and rx.search(n(m[1])) and not tt.startswith('Traditional'): return m[2],m[1]
    c=re.sub(r'^[A-G](?:[#b]| flat| sharp)? ?(?:Major|minor|major)\s*','',c)
    c=re.split(r'\s*(?:Arr\b|arr\b|Arrang|arrang|Adapt|harm\.|Harm|Transcri|transcri|bearb|Bearb|Lyrics|Words|Text|Tekst|Letra)',c)[0].strip(' .,;:/')
    if r.dec in('trad','sabida','fiddle') or not c or re.search(r'trad|anon|folk|composer|unknown|unattrib',c,re.I):
        g=re.sub(r'(?i)\b(trad(itional|icional|itionell|itioneel|itionnel)?|anon(ymous|imo|\.)?|unattributed|composer|unknown|music|song|unbekannt)\b[.?]?','',c).strip(' .,;:()?-/')
        return tt,'Trad.'+(f' {g}' if 3<len(g)<32 and re.search('[A-Za-z]{3}',g) and not re.search(r'http|@',g) else '')
    c=re.sub(r'^(?:music|música|mel\.|composed)\s*(?:by|:)?\s*','',c,flags=re.I)
    return tt,c[:46]
CH={'es':1}
NAV=re.compile(r'christmas|xmas|noel|noël|navid|weihnacht|nativ|bethleh|belen|belén|manger|\bjul\b|jule|holy night|stille nacht|silent night|carol|wassail|yule|kerst|natal\b|villancic|shepherds|hirten|kindlein|jezuniu|betlejem|kol[eę]d|pastor(?:es|ci)|deck the|jingle|first now?ell|god rest ye|three kings|reyes|adeste|come all ye faith|tannenbaum|sapin|midnight clear|hark|king wences|ding dong|st\.? nicholas|santa claus|housetop',re.I)
INF=re.compile(r'twinkle|baa baa|macdonald|london bridge|humpty|three blind|row,? row|frere jac|frère jac|frater jac|bruder jak|broeder jac|vader jac|martino|mary had|hickory|pop goes|itsy|wheels on|bingo|this old man|hush little|rock-?a-?bye|lullab|wiegenlied|cradle|entchen|h[aä]nschen|alouette|clair de la lune|pont d.avignon|petit navire|meunier|coquelicot|berceuse|nana\b|arrorr|slaap|kindje|sambalel|atirei|ciranda|marcha soldado|peixe vivo|escravos|happy birthday|children|nursery|hot cross|polly|skip to my|old king cole|jack and jill|elefante',re.I)
HIM=re.compile(r'\b(hymn|psalm|jesus|lord|god|saviou?r|christ|glory|holy|heaven|cross|salvation|gospel|praise|amen|alleluia|hallelu|kyrie|gloria|sanctus|agnus|dei|deus|domine|domini|maria|ave|magnificat|jesu|gott|herr|seigneur|dieu|dios|señor|gud|herre|bless|zion|sion|psaume|salmo|missa|mass|laudate|cantate|te deum|requiem|tantum|salve|regina|lamb|soul|sabbath)\b',re.I)
HYA=re.compile(r'thomas clark|holden|babcock|jenks|belknap|jacob french|billings|ingalls|jarman|stephen jarvis|joseph key|excell|mrs c h morris|gabriel chas|h gabriel|geibel|scholfield|webbe|lowell mason|bradbury|lowry|sankey|doane|kirkpatrick|dykes|stainer|broderip|john fawcett|joseph stephenson|garbett|john arnold|hempel|wakely|leach|ackley')
ANT=re.compile(r'pallavicino|massaino|marenzio|india|lasso|lassus|micheli|crecquillon|susato|tollius|ghizzolo|kapsperger|saracini|gombert|monte|wert|benedetti|macque|manchicourt|nenna|castro|luzz|stefani|biandra|huygens|reggio|josquin|praetorius|pratorius|weelkes|agostini|arcadelt|baccusi|purcell|artusi|leoni|caccini|sermisy|valls|meldert|agresta|mosto|fontanelli|gesualdo|canis|bellanda|radesca|calvisius|porta|rore|dowland|willaert|richafort|appenzeller|baston|palestrina|clemens|le ?cocq|felis|nanino|verdelot|sistino|verdi delot|sweelinck|vittori|verdonck|bertani|morales|isaac|spighi|ingegneri|wielen|brachrogge|faignient|vento|troiano|croce|casali|notari|waelrant|ockeghem|lupi|sances|janequin|gabrieli|pevernage|byrd|guyot|walter|la rue|encina|enzina|correggio|striggio|moscaglia|hassler|ducis|zoilo|certon|guerrero|vecchi|merulo|morley|gagliano|hellinck|victoria|farmer|ruffo|sandrin|machaut|berchem|barbion|eremita|melcarne|courtois|buus|batten|schutz|tallis|gibbons|tomkins|wilbye|campion|monteverdi|dufay|senfl|costeley|flecha|vasquez|milan|vivanco|escobar|ponce|torre|ribera|lupus|larchier|ninot|ferrabosco|ferabosco|cavendish|landini|arbeau|aagesen|tobias')
def estilo(tit,aut,letra,dc,len_):
    s=tit; a=n(aut)
    if NAV.search(s): return 'navidad'
    if INF.search(s): return 'infantil'
    if ANT.search(a): return 'antigua'
    if HYA.search(a) or HIM.search(s): return 'espiritual'
    if aut.startswith('Trad') or dc in('trad','sabida','fiddle'): return 'folk'
    if re.search(r'praise|jesus|lord',letra[:600],re.I) and len_=='en': return 'espiritual'
    return 'clasica'
def dificultad(c):
    cnt=Counter(); prev=None; cam=0; tot=0
    for a,_,_ in c['k']:
        for x in a.split():
            cnt[x]+=1; tot+=1; cam+=x!=prev and prev is not None; prev=x
    nac=len(cnt); r=0
    f=[FACIL.get(x,2.9 if x[-1] in 'bm7' or len(x)<3 else 2.4) for x in cnt]; pes=sum(FACIL.get(x,2.7)*v for x,v in cnt.items())/max(1,tot)
    return nac, nac*1.0+max(f)*.55+pes*.7+cam/len(c['k'])*1.6+max(0,c['b']-70)/60+(len(c['k'])>40)*.4
canc={}; 
def poner(tit,aut,lang,est,c,pop,prio,fuente):
    if sum(1 for b in c['k'] if b[2])<6 and not any(b[1] for b in c['k']): return
    # recorta silencio inicial y final
    k=c['k']
    while k and not k[0][1] and not k[0][2]: k=k[1:]
    while k and not k[-1][1] and not k[-1][2]: k=k[:-1]
    c['k']=k
    if len(k)<6: return
    key=re.sub(r'^(the|a|an|la|le|les|el|los|las|der|die|das|il|o|oh) ','',n(tit)); key=re.sub(r' (the|a)$','',key).replace(' ','')
    if len(key)<3: return
    if fuente!='n' and (aut.startswith('Trad') or fuente=='e'):
        m=rs.search(n(tit))
        if m: key='#'+m[1].replace(' ','')
        if 'happy birthday' in n(tit) or 'joyeux anniv' in n(tit): key='#hb'; tit='Happy Birthday to You'
    corto=min([tit]+([canc[key]['t']] if key in canc else []),key=len) if key[0]=='#' else tit
    nac,d=dificultad(c)
    if nac>12: return
    q=prio*100+(20 if any(b[1] for b in k) else 0)+min(pop,3000)/300-nac
    if key in canc and canc[key]['q']>=q: canc[key]['pop']=max(pop,canc[key]['pop']); canc[key]['t']=corto; return
    if key in canc: pop=max(pop,canc[key]['pop'])
    canc[key]=dict(t=corto,a=aut,l=lang,e=est,c=c,pop=pop,q=q,d=d,n=nac,f=fuente)
t=t[~t.dec.isin(['mal','moderno','duda'])]
ESC=re.compile(r'encina|guerrero|vasquez|valls|de la torre|de milan|flecha|manuel m ponce|escobar|cabezon|de ribera|del vado|jose de torres|cristobal de morales|colores|chiu|pastorcillo|nanita|beben|linda amiga|navidad')
AST=re.compile(r'\((CT|JHM|MQ|MG|KT|CD) ?\d')
mala=0
for r in t.itertuples():
    if EXTRA.search(f'{r.titulo} {r.comp}'): continue
    s=o[r.k]; tt,au=autor(r); tit=limpia(tt)
    if len(tit)<3 or len(tit)>70 or re.search(r'[\x80-\x9f]|Ã|Ð|Å|Ä¾|�|ã|http|tutorial|WIP|test\b',tit) and not re.search('ão|ãe|õe',tit): mala+=1; continue
    if re.search(r'[\x80-\x9f]|Ã|Ð|�|http|@',au): au='Trad.' if r.dec=='trad' else re.sub(r'[^\w .,()-]+','',au.encode('ascii','ignore').decode())
    l,b=lengua(s['letra']); 
    if AST.search(r.titulo) or r.comp in('Tradicional',) and l is None: l='es'
    elif l=='es' and not (ESC.search(n(r.titulo+' '+str(r.comp))) or re.search('[ñ¿¡]',s['letra']+r.titulo) or b>.3): l='xx'
    if re.search(r'\w\?\w|\?\w|[ÄÅ](?![a-zA-Zäöß ])|Ì|Èè|³|¼|±',tit+au) or re.search(r'(?i)hoy he vuelto|celebremos su gloria',tit) or re.search(r'\?',au): mala+=1; continue
    letra=s['letra']; l=None if l=='xx' else l
    if re.search(r'[\x80-\x9f]|Ã|Ð|�',letra): 
        for q in s['compases']: q[1]=''
        letra=''; l=None if l!='es' else l
    c=dict(m=s['compas'],b=s['bpm'],k=[list(x) for x in s['compases']])
    poner(tit,au,l or '',estilo(tit,au,letra,r.dec,l),c,int(r.vistas),1,'p')
print('pdmx',len(canc),'títulos rotos',mala)
# OpenEWLD
S='/tmp/src/OpenEWLD/'; db=sqlite3.connect(S+'OpenEWLD.db'); ne=0
for i,tit,fe,lang,_,pl in db.execute('select * from works').fetchall():
    au=db.execute('select b.common_name,b.death from work_author a join authors b on a.author=b.common_name where a.id=?',(i,)).fetchall()
    if not au or any((not x[1] or int(x[1][:4])>1955) for x in au if 'Traditional' not in x[0]): continue
    if fe and int(str(fe)[:4])>1930: continue
    if MAL.search(tit) and 'Berlin' not in tit: continue
    try: s,e=convertir(open(S+pl,'rb').read())
    except Exception as ex: e=str(ex); s=None
    if not s: continue
    a=', '.join(x[0].replace('[Traditional]','Trad.') for x in au)+(f', {str(fe)[:4]}' if fe else ''); l={'English':'en','French':'fr','German':'de','Italian':'it','Latin':'la','Spanish':'es','Swedish':'sv','Welsh':'cy'}.get(lang,'')
    est=estilo(tit,a,s['letra'],'',l); est='jazz' if est=='clasica' else est
    ne+=1; poner(limpia(tit),a,l,est,dict(m=s['compas'],b=s['bpm'],k=[list(x) for x in s['compases']]),1500,2,'e')
print('ewld',ne)
MAP={'infantil':'infantil','cuna':'infantil','navidad':'navidad','espiritual':'espiritual','antigua':'antigua','himno':'himnos','tango':'tango','milonga':'tango','andaluza':'andaluza'}
for ln in open('/home/user/ukulele/datos-fuente/castellano.txt'):
    if ln[0]=='#' or not ln.strip(): continue
    tit,a,est,m,b,tx=ln.rstrip('\n').split('|',5)
    k=[[x[0].strip(),re.sub(r'\s+',' ',x[1]).strip(),''] for x in re.findall(r'\[([^\]]+)\]([^\[]*)',tx)]
    for x in k:
        for y in x[0].split(): assert re.match(r'^[A-G][#b]?(m|7)?$',y),(tit,y)
    assert ''.join(re.findall(r'\[([^\]]+)\]([^\[]*)',tx)[0]) 
    poner(tit,a,'es',MAP.get(est,'folk'),dict(m=int(m),b=int(b),k=k),2500,3,'n')
v=list(canc.values()); print('total',len(v))
v.sort(key=lambda x:x['d']); N=len(v)
# doce niveles: cortes por número de acordes y dificultad
for x in v:
    base={1:1,2:2,3:3,4:5,5:6,6:8,7:9,8:10,9:11}.get(x['n'],12)
    x['niv']=base
g=defaultdict(list)
for x in v: g[x['niv']].append(x)
for b,sig in((3,4),(6,7)):
    L=sorted(g[b],key=lambda x:x['d']); 
    for x in L[len(L)//2:]: x['niv']=sig
print('niveles',sorted(Counter(x['niv'] for x in v).items())); print('estilos',Counter(x['e'] for x in v)); print('idiomas',Counter(x['l'] for x in v).most_common(20))
v.sort(key=lambda x:(x['niv'],-x['pop'],x['d']))
D='/home/user/ukulele/apps/web/datos'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
usados={'row','frere','oda','estrella','saints','grace','aloha'}; idx=[]; chunks=defaultdict(dict); T=60
for i,x in enumerate(v):
    s=re.sub(r'[^a-z0-9]+','-',n(x['t'])).strip('-')[:30].strip('-') or 'x'; b=s; j=2
    while s in usados: s=f'{b}-{j}'; j+=1
    usados.add(s); ac=[]; 
    for q in x['c']['k']:
        for y in q[0].split():
            if y not in ac: ac.append(y)
    mel=int(sum(1 for q in x['c']['k'] if q[2])>3); le=int(any(q[1] for q in x['c']['k']))
    idx.append([s,x['t'],x['a'],x['l'],x['e'],x['niv'],' '.join(ac),x['c']['m'],x['c']['b'],x['pop'],mel+2*le,x['f']])
    chunks[i//T][s]=[x['c']['m'],x['c']['b'],[[q[0],q[1]]+([q[2]] if q[2] else []) for q in x['c']['k']]]
json.dump(idx,open(D+'/indice.json','w'),ensure_ascii=False,separators=(',',':'))
for i,c in chunks.items(): json.dump(c,open(f'{D}/c{i}.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(idx),len(chunks)); os.system(f'du -sh {D}; ls -la {D}/indice.json; gzip -c {D}/indice.json|wc -c')
import random; random.seed(4)
for x in random.sample(idx,40): print(x)
