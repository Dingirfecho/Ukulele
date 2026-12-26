# Convierte un MusicXML en una canción para ukelele: compás, melodía, letra y acordes (los escritos o, si no hay, deducidos).
import zipfile, io, re, xml.etree.ElementTree as ET
from collections import Counter
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
NOM=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B']
def leer(datos):
    if datos[:2]==b'PK':
        z=zipfile.ZipFile(io.BytesIO(datos)); n=[x for x in z.namelist() if x.endswith(('.xml','.musicxml')) and 'META-INF' not in x]
        datos=z.read(n[0])
    return ET.fromstring(datos)
TIPO={'major':'','minor':'m','dominant':'7','dominant-seventh':'7','major-seventh':'maj7','minor-seventh':'m7','diminished':'dim','diminished-seventh':'dim7','half-diminished':'m7b5','augmented':'aug','augmented-seventh':'7','major-sixth':'6','minor-sixth':'m6','dominant-ninth':'9','major-ninth':'maj7','minor-ninth':'m7','suspended-fourth':'sus4','suspended-second':'sus2','major-minor':'m','power':'','none':None,'dominant-13th':'7','dominant-11th':'7','minor-11th':'m7','other':''}
def extraer(root):
    partes=[]; info={}
    for w in root.iter('credit-words'): info.setdefault('cred',[]).append((w.text or '').strip())
    for p in root.findall('part'):
        div=1; trans=0; notas=[]; letra=[]; arm=[]; ms=[]; t0=0.0; ts=None; key=None; tempo=None; lig={}; rep=0
        for m in p.findall('measure'):
            cur=0.0; largo=0.0; ult=0.0
            for e in m:
                g=e.tag
                if g=='attributes':
                    if e.find('divisions') is not None: div=float(e.find('divisions').text)
                    k=e.find('key/fifths')
                    if k is not None and key is None: key=(int(k.text), (e.findtext('key/mode') or ''))
                    b=e.find('time')
                    if b is not None and b.find('beats') is not None:
                        try: ts=(sum(int(x) for x in b.findtext('beats').split('+')),int(b.findtext('beat-type')))
                        except ValueError: return None
                    tr=e.find('transpose/chromatic')
                    if tr is not None: trans=int(float(tr.text))
                elif g=='backup': cur-=float(e.findtext('duration'))/div
                elif g=='forward': cur+=float(e.findtext('duration'))/div
                elif g in('direction','sound'):
                    s=e if g=='sound' else e.find('sound')
                    if s is not None and s.get('tempo') and tempo is None: tempo=float(s.get('tempo'))
                elif g=='harmony':
                    r=e.find('root/root-step')
                    if r is not None:
                        a=int(float(e.findtext('root/root-alter') or 0)); k=(e.findtext('kind') or 'major').strip()
                        ty=TIPO.get(k,''); 
                        if ty is not None: arm.append((t0+cur+float(e.findtext('offset') or 0)/div,(PC[r.text.strip()]+a+trans)%12,ty))
                elif g=='note':
                    if e.find('grace') is not None: continue
                    d=float(e.findtext('duration') or 0)/div; ac=e.find('chord') is not None
                    ini=ult if ac else cur
                    if not ac: ult=cur; cur+=d
                    v=e.findtext('voice') or '1'; st=e.findtext('staff') or '1'
                    pi=e.find('pitch')
                    if pi is not None:
                        mi=PC[pi.findtext('step')]+int(float(pi.findtext('alter') or 0))+12*(int(pi.findtext('octave'))+1)+trans
                        tipos=[x.get('type') for x in e.findall('tie')]
                        if 'stop' in tipos and (v,mi) in lig: n=lig.pop((v,mi)); n[1]+=d
                        else: n=[t0+ini,d,mi,v,st]; notas.append(n)
                        if 'start' in tipos: lig[(v,mi)]=n
                        for ly in e.findall('lyric'):
                            if (ly.get('number') or '1') in('1','part1verse1','1.1'):
                                tx=''.join(x.text or '' for x in ly.findall('text')); 
                                if tx.strip(): letra.append((t0+ini,tx.strip(),ly.findtext('syllabic') or 'single',v))
                largo=max(largo,cur)
            ms.append((t0,largo,ts)); t0+=largo
        partes.append(dict(notas=notas,letra=letra,arm=arm,ms=ms,key=key,tempo=tempo))
    return partes,info
# acorde: (raíz, tipo)
FORM={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'dim':(0,3,6),'dim7':(0,3,6,9),'m7b5':(0,3,6,10),'aug':(0,4,8),'6':(0,4,7,9),'m6':(0,3,7,9),'9':(0,4,7,10,2),'sus4':(0,5,7),'sus2':(0,2,7)}
MAY=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]; MEN=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]
def corr(a,b):
    ma=sum(a)/12; mb=sum(b)/12; x=sum((p-ma)*(q-mb) for p,q in zip(a,b)); y=(sum((p-ma)**2 for p in a)*sum((q-mb)**2 for q in b))**.5
    return x/y if y else 0
def tono(notas,key,bajo):
    h=[0]*12
    for n in notas: h[n[2]%12]+=n[1]
    r=[]
    for t in range(12):
        for modo,pf in(('M',MAY),('m',MEN)):
            c=corr([h[(t+i)%12] for i in range(12)],pf)
            if key:
                may=(key[0]*7)%12
                if modo=='M' and t==may: c+=.16
                if modo=='m' and t==(may+9)%12: c+=.12
            if bajo%12==t: c+=.17
            r.append((c,t,modo))
    return max(r)[1:]
def armonizar(notas,cortes,t,modo):
    if modo=='M': ca={(0,''):.35,(5,''):.12,(7,''):.12,(7,'7'):.16,(9,'m'):.02,(2,'m'):.0,(4,'m'):-.15,(2,'7'):-.3,(9,'7'):-.4,(4,'7'):-.4,(0,'7'):-.4,(10,''):-.35}
    else: ca={(0,'m'):.35,(5,'m'):.12,(7,'7'):.16,(7,'m'):-.12,(3,''):.05,(8,''):.02,(10,''):.05,(5,''):-.3,(0,'7'):-.4,(2,'m'):-.35,(10,'7'):-.2}
    ks=list(ca); em=[]
    for a,b,_ in cortes:
        h=[0]*12; tot=0
        for o,d,mi,*_r in notas:
            s=min(o+d,b)-max(o,a)
            if s<=0: continue
            w=s*(1.5 if abs(o-a)<.01 else 1.0); h[mi%12]+=w; tot+=w
        f=[]
        for k in ks:
            if not tot: f.append(ca[k]*.3); continue
            pcs=[(t+k[0]+i)%12 for i in FORM[k[1]]]; s=sum(h[p] for p in pcs[:3])+(.55*h[pcs[3]] if len(pcs)>3 else 0)
            f.append((s-.9*(tot-sum(h[p] for p in pcs)))/tot*1.6+.25*h[pcs[0]]/tot+ca[k])
        em.append(f)
    ds=[[x+(.6 if i==0 else 0) for i,x in enumerate(em[0])]]; bk=[]
    for j in range(1,len(em)):
        fila=[]; at=[]
        for i,k in enumerate(ks):
            best=None
            for p,q in enumerate(ks):
                v=ds[-1][p]
                if p!=i: v-=.75 if not cortes[j][2] else .22
                if q[0]==7 and k[0]==0: v+=.18
                if q[0]==7 and k[0]==5: v-=.15
                if best is None or v>best[0]: best=(v,p)
            fila.append(best[0]+em[j][i]); at.append(best[1])
        ds.append(fila); bk.append(at)
    ds[-1][0]+=1.6
    i=max(range(len(ks)),key=lambda x:ds[-1][x]); r=[i]
    for at in reversed(bk): i=at[i]; r.append(i)
    return [((t+ks[i][0])%12,ks[i][1]) for i in reversed(r)]
def encaje(notas,ac):
    ok=tot=0
    for (a,b,_),(r,ty) in ac:
        pcs={(r+i)%12 for i in FORM[ty]}
        for o,d,mi,*_r in notas:
            s=min(o+d,b)-max(o,a)
            if s>0: tot+=s; ok+=s*((mi%12) in pcs)
    return ok/tot if tot else 0
FACIL={'C':0,'Am':0,'F':.3,'C7':.2,'A7':.3,'A':.4,'Am7':0,'G7':.6,'G':.7,'Dm':.7,'D':1.0,'D7':1.2,'Em':1.1,'Bb':1.8,'Gm':1.0,'E7':1.1,'Fm':1.7,'Cmaj7':.2,'F7':1.2,'Cm':1.4,'E':2.6,'Bm':1.9,'B7':1.9,'Bb7':2,'B':2.6,'Eb':2.3,'Ab':2.7,'G6':.8,'C6':0,'Gm7':1.0,'Dm7':1.1,'Em7':.9,'Fmaj7':1.4,'D6':1,'A6':1.3}
def nombre(r,ty): return NOM[r%12]+ty
def costo(r,ty): return FACIL.get(nombre(r,ty), 2.9 if ty in('','m','7') else 2.4)
def convertir(datos):
    x=extraer(leer(datos)) 
    if not x: return None,'compás'
    partes,info=x; partes=[p for p in partes if p['notas']]
    if not partes: return None,'vacía'
    con=[p for p in partes if len(p['letra'])>12]; mel=(max(con[:4],key=lambda p:(sum(n[2]*n[1] for n in p['notas'])/sum(n[1] for n in p['notas']))) if con else partes[0])
    ms=mel['ms']; tss=Counter(m[2] for m in ms if m[2]); 
    if not tss: return None,'sin compás'
    ts=tss.most_common(1)[0][0]; q=ts[0]*4/ts[1]
    tabla={(4,4):(4,2),(2,2):(4,2),(2,4):(2,2),(3,4):(3,2),(6,8):(6,2),(3,8):(3,4),(9,8):(9,2),(12,8):(12,2),(3,2):(3,1),(4,2):(4,1),(6,4):(6,1),(8,8):(4,2),(8,4):(4,1),(4,8):(2,2)}
    if ts not in tabla: return None,'compás raro'
    compas,esc=tabla[ts]; cor={4:8,2:4,3:6,6:6,9:9,12:12}[compas]
    # compases: junta los partidos (repeticiones a mitad) y rellena la anacrusa
    buenos=[]; i=0; malos=0
    while i<len(ms):
        a,l,_=ms[i]
        if l<.01: i+=1; continue
        if abs(l-q)<.02: buenos.append((a,l,0))
        elif l<q-.02:
            if not buenos: buenos.append((a,l,q-l))
            elif i+1<len(ms) and abs(l+ms[i+1][1]-q)<.02: buenos.append((a,q,0)); i+=1
            else: buenos.append((a,l,0 if i==len(ms)-1 else 0)); malos+=i<len(ms)-1
        elif abs(l-2*q)<.02: buenos.append((a,q,0)); buenos.append((a+q,q,0))
        else: malos+=1; buenos.append((a,q,0))
        i+=1
    if malos>max(2,len(buenos)*.12): return None,'compases irregulares'
    if not 6<=len(buenos)<=96: return None,'largo'
    v=Counter(n[3] for n in mel['notas'] if (n[4]=='1')).most_common(1)[0][0] if any(n[4]=='1' for n in mel['notas']) else mel['notas'][0][3]
    if mel['letra']: v=Counter(l[3] for l in mel['letra']).most_common(1)[0][0]
    linea={}
    for n in mel['notas']:
        if n[3]!=v: continue
        k=round(n[0],3)
        if k not in linea or n[2]>linea[k][2]: linea[k]=n
    linea=[linea[k] for k in sorted(linea)]
    if len(linea)<16: return None,'pocas notas'
    todas=[n for p in partes for n in p['notas']] if len(partes)>1 else mel['notas']
    t,modo=tono(todas,mel['key'],min((n for n in todas if n[0]>=max(z[0] for z in todas)-.01),key=lambda n:n[2])[2])
    arm=max((p['arm'] for p in partes),key=len)
    cortes=[]; 
    for a,l,pre in buenos:
        # el compás entero, o en mitades si es de cuatro
        if compas in(4,12,9) : 
            fr=[.5,.5] if compas!=9 else [1/3]*3
        else: fr=[1]
        x0=a-pre; 
        for j,f in enumerate(fr): cortes.append((x0+q*sum(fr[:j]),x0+q*sum(fr[:j+1]),j==0))
    escritos=len(arm)>=max(3,len(buenos)/5)
    if escritos:
        arm.sort(key=lambda z:z[0]); ac=[]
        for c in cortes:
            den=[z for z in arm if c[0]-.02<=z[0]<c[1]-.02]; ant=[z for z in arm if z[0]<=c[0]+.02]
            z=ant[-1] if ant else (den[0] if den else arm[0])
            if den and den[0][0]<c[0]+(c[1]-c[0])*.4: z=den[0]
            ac.append((z[1],z[2]))
    else: ac=armonizar(todas,cortes,t,modo)
    enc=encaje(linea if escritos else todas,list(zip(cortes,ac)))
    if enc<(.45 if escritos else .60): return None,'armonía dudosa'
    alt=[n[2] for n in linea]; lo,hi=min(alt),max(alt); cu=Counter(ac); mejor=None
    for s in range(-12,13):
        fuera=max(0,57-(lo+s))*1.2+max(0,(hi+s)-81)*1.2
        c=sum((costo(r+s,ty)*(1+(n/len(ac))*3)) for (r,ty),n in cu.items())+fuera+abs((lo+hi)/2+s-68)*.09
        if mejor is None or c<mejor[0]: mejor=(c,s)
    s=mejor[1]
    while max(alt)+s>84: s-=12
    while min(alt)+s<52: s+=12
    # salida
    pp=len(cortes)//len(buenos); comp=[]; pal=[]; ly=sorted({round(l[0],2):l for l in reversed(mel['letra']) if l[3]==v}.values(),key=lambda z:z[0]); abierta=False
    f=lambda z:('%.3f'%z).rstrip('0').rstrip('.') or '0'
    for i,(a,l,pre) in enumerate(buenos):
        a0=a-pre; cs=[nombre(r+s,ty) for r,ty in ac[i*pp:i*pp+pp]]
        if len(set(cs))==1: cs=cs[:1]
        cur=a0; out=[]
        for o,d,mi,*_r in linea:
            if o<a-.01 or o>=a+l-.01: continue
            if o<cur-.01: continue
            fin=min(o+d,a0+q)
            if o>cur+.01: out.append('r:'+f((o-cur)*esc))
            nx=[z[0] for z in linea if z[0]>o+.01]; 
            if nx: fin=min(fin,nx[0])
            if fin-o<.02: continue
            out.append(f'{mi+s}:{f((fin-o)*esc)}'); cur=fin
        if cur<a0+q-.01 and out: out.append('r:'+f((a0+q-cur)*esc))
        tx=''
        for o,w,sy,_v in ly:
            if a-.01<=o<a+l-.01:
                w=re.sub(r'^\(?\d+[.)]\s*','',re.sub(r'\s+',' ',w).strip('_ '))
                if not w: continue
                if w.endswith('-') and len(w)>1: w=w.rstrip('-'); sy='begin'
                if abierta and not tx: tx='-'
                tx+=(w if abierta or not tx else ' '+w) if tx!='-' else w; abierta=sy in('begin','middle')
        if tx.startswith('-') : tx=tx[1:]
        comp.append([' '.join(cs),tx+('-' if abierta and tx else ''),' '.join(out)])
    dens=len(linea)/len(buenos); pul={4:4,2:2,3:3,6:2,9:3,12:4}[compas]
    tq=mel['tempo'] or next((p['tempo'] for p in partes if p['tempo']),None) or 100
    seg=60/tq*(q/pul); bpm=60/seg; bpm=min(bpm,3.0*60/(dens/pul)); bpm=int(max(50,min(112,bpm)))
    return dict(compas=compas,bpm=bpm,compases=comp,escritos=escritos,encaje=round(enc,2),modo=modo,letra=' '.join(c[1] for c in comp).replace('- ','').strip(),cred=info.get('cred',[])[:6]),None
