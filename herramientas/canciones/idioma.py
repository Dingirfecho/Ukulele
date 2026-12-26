import re,unicodedata
from collections import Counter
SW={'es':'el la los las del que y en un una por para con su sus mi mis tu se me te lo al es yo más ya muy pero cuando como donde está este esta no si señor niño amor cielo virgen soy tiene quiero mañana porque hay son ay madre','en':'the and of to in my is that with for you his be thy are on as we all from he our me your thou was her who shall have they will this not lord when','fr':'le les des et est dans que qui un une pour sur mon ma mes je tu il elle nous vous au du ne pas ce son sa plus avec en où la','it':'il che di non per con mio mia gli del della è sono amor più ch\'io mi ti io al nel core dolce se quel ma e la un','de':'der die das und ist ich nicht ein eine zu den dem mit von sie wir ihr du mein dein sich auf es im wie als auch so','pt':'o os as do da dos das que não um uma em com por meu minha seu sua você eu é ao na no mais quando onde foi está senhor são muito','la':'et in est non deus domine dominus qui quae nobis nos tua tuum sancti spiritus gloria ave maria christe eius alleluia sanctus eleison kyrie','nl':'de het een en van dat niet ik is op zijn met mijn die te wij aan voor als ons','sv':'och det att jag som en är på för med den så han till min vi var av','no':'og det at jeg som en er på for med den så han til min vi var av de ei eg ikkje','ca':'el la els les amb que i per una un no és són mon ma quan jo tots del al','gl':'o a os as unha non que e do da no na meu miña eu polo coa','sk':'a na sa som je mi ty ma keď moja môj ako pod do za','cs':'a na se jsem je mi můj moje když jak pod do za by','pl':'i w na się nie jest do mi jak ja moja za po','ga':'an na agus is mo bhí ar le sé go','da':'og det at jeg som en er på for med den så han til min vi var af ikke','hu':'a az és nem van egy hogy én ki meg','eu':'eta da bat ez du zen nire','fi':'ja on se ei niin kun oli hän','tl':'ang sa ng mga ako ka','id':'yang dan di aku kau ku','hr':'i je na se u mi moja sam da za','cy':'y yn a i ar mae fy yr'}
S={k:set(v.split()) for k,v in SW.items()}
def lengua(t):
    w=re.findall(r"[^\W\d_]+",t.lower()); 
    if len(w)<8: return None,0
    c=Counter(w); r=sorted(((sum(c[x] for x in s)/len(w),k) for k,s in S.items()),reverse=True)
    b,k=r[0]
    if k in('es','gl','pt','ca','it') :
        if 'ñ' in t.lower() or '¿' in t or '¡' in t: k='es'
        elif re.search('ão|ões|ç[ãõ]|nh[ao]',t.lower()): k='pt'
    return (k if b>.13 else 'xx'),round(b,2)
