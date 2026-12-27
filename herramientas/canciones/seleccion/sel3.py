from sel1 import *
import csv
P=json.load(open('p2.json'))
nat=set(r['artist'] for r in csv.DictReader(open('/tmp/cd/choco/partitions/billboard/raw/billboard-2.0-index.csv')) if r['artist'])
NAT={key(x):x for x in nat}
FN=set('''aaron adam agustin al alan albert alberto alejandro alex alicia alison allen almir alvaro amy ana anders andre andres andy angel anita ann anna anne antonio aretha ariel armando arthur arturo ary astor astrud axel barry ben benito bernard beth bette bill billy billie bob bobby bonnie brad brandi brenda brian bruce bruno bryan buddy burt caetano candido carl carlos carly carole caro cat celia cesar charles charley charlie charly chico chris christian christina christine christopher chuck cindy claude claudio cole colin consuelo curtis cyndi dan daniel daniela danny dario dave david dean debbie delroy dennis diana diane dick diego dionne dolly don donald donna donny dorival dorothy doug duke dusty earl ed eddie eddy edith edu eduardo edwin egberto elis elisa ella elle ellie elton elvis emeli emily emma enrique eric erik ernesto eros erykah etta eva fabian fabio fabrizio faith fats fela felix fernando fito fiona francesco francis franco frank frankie fred freddie freddy gal garth gary gene george georges gerry gianluca gian gilbert gilberto gino gladys glen glenn gloria gordon gram graham grace greg gregory guilherme gustavo guy hal hank harry hector helen henri henry herbert herman hoagy hoyt hugo hugh ian ike imogen irving isaac israel ivan ivete ivor jack jackie jackson jacob jacques jaime jake james jamie jan jane janet janis jason jay jean jeff jennifer jeremy jerry jesse jessie jill jim jimi jimmie jimmy jo joan joao joaquin joe joey john johnny jon joni jorge jose joseph josh joss juan juana juanes judy jules julian julie julieta julio justin kate katie katy keith ken kenny kevin kim kris kurt kylie lalo lana lara lauren lauryn laura laurindo lee leo leon leonard leroy les lesley linda lionel lisa lizz lloyd loretta lou louis lowell luca lucas lucio luigi luis luiz luther maceo malika manolo manu manuel marc marcela marcelo marco marcos margarita maria mariah marina mario marisa mark marlena marta martha martin marty marvin mary matt matthew maurice max mavis melissa memphis merle miguel mike miles milton miriam moacir monica muddy nancy nana natalia natalie nat neil nelly nelson nick nicola nicole nicky nina nino noel norah norman olivia omar oscar otis ottmar pablo paco pam paola patsy patti paul paula paulinho pedro percy pete peter phil phoebe pino pj polo quincy rafael ralph randy raul ray rebecca reba renato rhiannon richard rick rickie ricky ringo rita rob robbie robben robert roberta roberto robin rocio rod rodney rodrigo roger roland rolando rosa rosana rose roy ruben rubén rufus russell ruth ry ryan sam samuel samuele sandra sara sarah scott sean sebastian seu serge sergio seth shania shawn sheryl shirley simon sinead smokey solomon sonny stan stephen stephen steve steven stevie sting stuart sue susan suzanne sylvia tammy taylor ted teddy tennessee terence teresa thelonious tim tina tito tom tommy toni tony toninho tori townes tracy travis trisha tyler van vanessa vance vicente victor vince vincent vinicio vinicius violeta virgilio walter warren wayne wes whitney will willie willy wilson woody xavier yusuf zac zeca zucchero djavan dorothea harold ernest edgar edward jerome kurt rainer noro pharrell duncan graham dido corinne joshua kelly rosemary jorja caro lupe mac cee elle meghan ariana camila shawn selena demi miley zayn niall louis liam zara ellie jess rag lewis charlie'''.split())
def nombre(a):
    a=re.sub(r'\s+',' ',a.replace('_',' ').replace('.',' ' if re.match(r'^\w{3,}\.\w{3,}',a) else '.')).strip(' -,')
    m=re.match(r'^(.{3,}?)\s*\((.*)$',a)
    if m: 
        n=m[1].strip()
        m2=re.search(r'\((?:the )?(rolling stones|pink floyd|the police|queen|steely dan|the who|crosby[^)]*|the beatles|beatles)',a,re.I)
        if m2 and re.search('-|waters|gilmour|jagger|stills|nash|crosby|young|wright|townshend|becker|sting|lennon',n,re.I) and 'crosby' not in m2[1].lower(): return m2[1].title()
        return NAT.get(key(n),n)
    if key(a) in NAT: return NAT[key(a)]
    if key('The '+a) in NAT: return NAT[key('The '+a)]
    w=a.split(' ')
    if w[-1].lower() in('the','los','las','la','el','os','les'): w=[w[-1]]+w[:-1]; return ' '.join(w)
    if w[0].lower() in('the','los','las','la','el','os','les','de'): return a
    if len(w)==2:
        f=lambda x:ll(x)[0] if ll(x) else ''
        if f(w[1]) in FN and f(w[0]) not in FN: return w[1]+' '+w[0]
        if f(w[0]) in FN and f(w[1]) not in FN: return a
        if f(w[1]) in FN: return w[1]+' '+w[0]
        return '~'+w[1]+' '+w[0]
    return a
if __name__=='__main__':
    A={}
    for r in P:
        r['art']=nombre(r['autor']); k=key(r['art']); r['ak']=k; A.setdefault(k,{'n':r['art'],'t':{}})['t'][key(r['t'])]=r['t']
    ks=sorted(A,key=lambda k:(-len(A[k]['t']),k)); json.dump(P,open('p3.json','w'),ensure_ascii=False); json.dump(ks,open('ks3.json','w'))
    print(len(ks),sum(len(A[k]['t']) for k in ks))
    open('art3.txt','w').write('\n'.join(f"{i}|{A[k]['n'][:36]}|{list(A[k]['t'].values())[0][:16] if len(A[k]['t'])<3 else len(A[k]['t'])}" for i,k in enumerate(ks)))
