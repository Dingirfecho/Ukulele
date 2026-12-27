"""Lee las hojas de acordes de iReal Pro reunidas en ChoCo (CC BY 4.0) y las pasa a partes con nombres de la biblioteca.

No trae letra ni melodía: el formato sólo tiene acordes, compás, estilo y velocidad.
"""
import csv, glob, os, re, sys
from urllib.parse import unquote

csv.field_size_limit(10**9)
PRE = '1r34LbKcu7'
ACORDE = re.compile(r'([A-GW])([b#]?)((?:sus|alt|add|[\^\-ho+\d#b])*)(?:\*[^*]*\*)?(/[A-G][b#]?)?')
RAIZ = {'C#': 'Db', 'D#': 'Eb', 'Gb': 'F#', 'G#': 'Ab', 'A#': 'Bb', 'Cb': 'B', 'E#': 'F', 'Fb': 'E', 'B#': 'C'}


def ordenar(s):
    """El archivo guarda los símbolos mezclados en bloques de 50."""
    r = ''
    while len(s) > 50:
        b, s = list(s[:50]), s[50:]
        if len(s) >= 2:
            for i in [*range(5), *range(10, 24)]:
                b[i], b[49 - i] = b[49 - i], b[i]
        r += ''.join(b)
    return r + s


def tipo(q):
    if q in ('', '5'): return ''
    if q.startswith('-'):
        if 'b5' in q: return 'm7b5'
        if q[1:2] == '6': return 'm6'
        return 'm7' if re.match(r'-(7|9|11)', q) else 'm'
    if q[0] == 'h': return 'm7b5'
    if q[0] == 'o': return 'dim7' if '7' in q else 'dim'
    if q[0] == '^': return 'maj7'
    if q[0] == '+': return 'aug'
    if q == 'sus': return 'sus4'
    if 'sus' in q: return '7sus4'
    if q.startswith('6'): return '6'
    if q.startswith('add') or q == '2': return 'add9'
    if q == '9': return '9'
    return '7'


def compases(txt):
    """Devuelve (compás, [(sección, [acordes])]) sin saltos de D.C. ni codas."""
    s = re.sub(r'<.*?>', '', txt)
    s = re.sub(r'\([^)]*\)', '', s)
    s = s.replace('XyQ', '   ').replace('Kcl', '| x ').replace('LZ', '|').replace('K', '|')
    s = re.sub(r'(?<!su)s(?!us)|(?<!a)l(?!t)|[fUSQY,]', lambda m: ' ' if m[0] in ',Q' else '', s)
    compas = 4; m = re.search(r'T(\d+)', s)
    if m:
        compas = {'44': 4, '34': 3, '24': 2, '68': 6, '22': 2, '12': 12, '98': 9, '64': 3, '32': 3}.get(m[1])
        if len(set(re.findall(r'T(\d+)', s))) > 1: compas = None      # cambia de compás: no se puede seguir con un solo rasguido
    s = re.sub(r'T\d+', '', s)
    bars, sec, ult, i, cur, cells = [], '', None, 0, [], 0; rep = None; fin1 = None

    def cerrar():
        nonlocal cur, cells, ult
        if cur == ['x'] and bars: bars.append((sec, list(bars[-1][1])))
        elif cur == ['r'] and len(bars) > 1: bars.extend([(sec, list(bars[-2][1])), (sec, list(bars[-1][1]))])
        elif cur and not {'x', 'r'} & set(cur): bars.append((sec, cur))
        cur, cells = [], 0

    while i < len(s):
        c = s[i]
        if c == '*' and i + 1 < len(s): cerrar(); sec = s[i + 1]; i += 2; continue
        if c in '|[]{}Z':
            cerrar()
            if c == '{': rep, fin1 = len(bars), None
            if c == '}' and rep is not None:
                if fin1 is None and len(bars) - rep <= 4: bars.extend(bars[rep:])
                elif fin1 is not None: bars.extend(bars[rep:fin1])      # el segundo final viene a continuación
                rep = None
            i += 1; continue
        if c == 'N' and s[i + 1:i + 2].isdigit():
            cerrar()
            if s[i + 1] == '1': fin1 = len(bars)
            i += 2; continue
        if c in 'xr': cur.append(c); i += 1; continue
        if c == 'n': i += 1; continue
        if c == 'p':
            if ult: cur.append(ult)
            i += 1; continue
        m = ACORDE.match(s, i)
        if m:
            if m[1] != 'W':
                r = m[1] + m[2]; ult = RAIZ.get(r, r) + tipo(m[3])
            if ult: cur.append(ult)
            i = m.end(); continue
        i += 1
    cerrar()
    return compas, bars


def temas(texto):
    for bloque in re.findall(r'irealb(?:ook)?://[^\s"<]+', texto):
        for t in re.split(r'={3}', unquote(bloque.split('://', 1)[1])):
            if PRE not in t: continue
            cab, cuerpo = t.split(PRE, 1); p = cab.rstrip('=').split('=')
            p = [x for x in p]; cola = re.split(r'=', cuerpo); n = len(cola)
            k = next((j for j in range(n - 1, 0, -1) if re.fullmatch(r'\d+', cola[j]) and j >= 2), None)
            bpm = int(cola[2]) if n > 2 and cola[2].isdigit() else 0
            p = [x for x in p if x != '']
            if len(p) < 3: continue
            yield {'titulo': p[0].strip(), 'autor': p[1].strip(), 'estilo': p[2].strip(), 'bpm': bpm, 'crudo': ordenar(cola[0])}


if __name__ == '__main__':
    import json
    base, sal = sys.argv[1:]; r = []
    for f in sorted(glob.glob(base + '/playlists/*.txt')) + sorted(glob.glob(base + '/forum/*/*.csv')):
        for t in temas(open(f, encoding='utf8', errors='replace').read()):
            try: c, b = compases(t.pop('crudo'))
            except Exception as e: continue
            if c and b: r.append({**t, 'compas': c, 'bars': b, 'de': os.path.relpath(f, base)})
    json.dump(r, open(sal, 'w'), ensure_ascii=False); print(len(r))
