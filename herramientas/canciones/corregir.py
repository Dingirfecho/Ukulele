"""Correcciones a mano sobre el índice: idiomas mal detectados y títulos con letras rotas. Correr después de armar.py."""
import json
LENGUA = {'addio-mia-bella-addio-note': 'it', 'no-more-willem-verkaik': 'nl', 'o-care-thou-wilt-despatch-me': 'en', 'those-dainty-daffadillies': 'en', 'fyer-fyer': 'en', 'my-lovely-wanton-jewel': 'en', 'fulcite-me-floribus': 'la', 'mon-amy-m-avoit-promis': 'fr', 'j-ay-de-vous-voir': 'fr', 'quella-damma-son-io-swv-11': 'it', 'can-can': '', 'himno-galego': 'gl', 'saudos-boa-xente': 'gl', 'la-pres-de-lleida': 'ca', 'caninha-verde-do-marao': 'pt', 'es-tonen-die-lieder': 'de', 'leron-leron-sinta': 'tl'}
TITULO = {'broeder-jacob': 'Frère Jacques (Broeder Jacob)', 'marko-skaae': 'Marko skače', 'nad-dilama-v-aernym-lese-above': 'Nad Dílama v černým lese', 'cia': 'Çiçek', 'hej-od-krakowa-jada': 'Hej od Krakowa jadą', 'o-zajacu': 'O zajączku', 'zachacenie': 'Zachęcenie', 'kristus-ir-calies': 'Kristus ir cēlies', 'ak-krusta-sistais-pestataj-o-c': 'Ak krustā sistais Pestītāj', 'becoming-ill-and-getting-bette': 'Becoming Ill and Getting Better', 'fr-re-jaques': 'Frère Jacques (2)', 'all-people-that-on-earth-do-dw': 'All People That on Earth Do Dwell'}
ORIGEN = {'fatimas-ave-maria': 'Trad.', 'la-cumparsita': 'Gerardo Matos Rodríguez, 1916', 'nad-dilama-v-aernym-lese-above': 'Trad. Chodsko'}
P = 'apps/web/datos/indice.json'
d = json.load(open(P))
for r in d:
    r[3] = LENGUA.get(r[0], r[3]); r[1] = TITULO.get(r[0], r[1]); r[2] = ORIGEN.get(r[0], r[2])
open(P, 'w').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
print(len(d), sum(r[3] == 'es' for r in d))
