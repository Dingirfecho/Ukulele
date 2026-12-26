import sys,tarfile,json,pickle,os
from multiprocessing import Pool
sys.path.insert(0,'/tmp/conv')
from partitura import convertir
def uno(x):
    k,b=x
    try: r,e=convertir(b)
    except Exception as ex: r,e=None,'error '+type(ex).__name__+' '+str(ex)[:60]
    return k,r,e
def fuente():
    q=set(open('/tmp/pdmx/lista.txt').read().split('\n'))
    with tarfile.open('/tmp/pdmx/mxl.tar.gz','r|gz') as t:
        for m in t:
            n='./'+m.name.lstrip('./')
            if n in q: yield n,t.extractfile(m).read()
if __name__=='__main__':
    lim=int(sys.argv[1]) if len(sys.argv)>1 else 10**9
    from collections import Counter
    c=Counter(); out={}
    with Pool(4) as p:
        for i,(k,r,e) in enumerate(p.imap_unordered(uno,(x for j,x in enumerate(fuente()) if j<lim) if lim>10**8 else __import__('itertools').islice(fuente(),lim),chunksize=16)):
            c[e]+=1
            if r: out[k]=r
    print(c.most_common(20)); pickle.dump(out,open('/tmp/conv/salida.pkl','wb')); print(len(out))
