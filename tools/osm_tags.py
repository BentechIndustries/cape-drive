"""What OpenStreetMap knows about every street, path and flight of steps on the map: lanes, arrows, width, surface, handrails.

    python3 tools/osm_tags.py                        # fetch them, about five minutes; needs `requests`
    python3 tools/osm_tags.py "Kloof Nek Road"       # say what is known about a street, from north to south

Overture Maps, which tools/city.py builds from, leaves most of this out, but it names the way in OpenStreetMap that each of its
lines comes from. This looks those ways up in the weekly planet file on Amazon's open data. The file is 96 GB, but its blocks
are sorted by number and each can be fetched on its own, so about 4 GB pass by and only the tags are kept.

Writes $CITY_CACHE/ways.json, {number of the way: its tags}, and $CITY_CACHE/street-facts.json, one row for each line of
Overture Maps: [class, tags, [[x, z], ...] in game metres, number]. OpenStreetMap contributors, ODbL, like the map itself.
"""
import bisect, json, math, multiprocessing, os, re, struct, sys, threading, time, zlib
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

CACHE = os.environ.get('CITY_CACHE', '/tmp/city')
STORE = 'https://osm-planet-us-west-2.s3.dualstack.us-west-2.amazonaws.com/'
MARK = b'\x0a\x07OSMData\x18'  # in the header of every block
mine = threading.local()
URL = SIZE = None


# ------------------------------------------------------------------ the file, a piece at a time
def session():
    if not hasattr(mine, 's'):
        import requests
        mine.s = requests.Session()
    return mine.s


def latest():
    """Address and size of the newest planet file."""
    year = time.gmtime().tm_year; found = []
    for y in (year, year - 1):
        r = session().get(STORE, params={'list-type': 2, 'prefix': f'planet/pbf/{y}/'}, timeout=60); r.raise_for_status()
        found += [(k, int(n)) for k, n in re.findall(r'<Key>([^<]*\.osm\.pbf)</Key>.*?<Size>(\d+)</Size>', r.text)]
        if found: return max(found)
    raise SystemExit('no planet file found')


def piece(at, n):
    for k in range(6):
        try:
            r = session().get(URL, headers={'Range': f'bytes={at}-{min(at + n, SIZE) - 1}'}, timeout=60)
            if r.status_code == 206: return r.content
        except OSError: pass
        time.sleep(.5 * 2 ** k)
    raise RuntimeError(f'no answer for byte {at}')


# ------------------------------------------------------------------ protocol buffers, as far as they are needed
def varint(b, i):
    v = s = 0
    while True:
        c = b[i]; i += 1; v |= (c & 127) << s; s += 7
        if c < 128: return v, i


def fields(b, i, end):
    """number, value, start and end of each field"""
    while i < end:
        t, i = varint(b, i)
        if t & 7 == 0: v, i = varint(b, i); yield t >> 3, v, i, i
        elif t & 7 == 2: n, i = varint(b, i); yield t >> 3, n, i, i + n; i += n
        else: n = 8 if t & 7 == 1 else 4; yield t >> 3, 0, i, i + n; i += n


def header(b):
    """Where the content of a block starts, counted from its header, and how long it is."""
    if b[4:4 + len(MARK)] != MARK: raise ValueError('not the start of a block')
    return 4 + struct.unpack('>I', b[:4])[0], varint(b, 4 + len(MARK))[0]


def next_block(at):
    b = b''
    while len(b) < 40e6:
        b += piece(at + len(b), 1 << 20); k = b.find(MARK, 4)
        while k >= 0:
            if struct.unpack('>I', b[k - 4:k])[0] < 64: return at + k - 4
            k = b.find(MARK, k + 1)
    raise RuntimeError('no block found')


def first(at):
    """Number of the first way in a block, -1 if it holds nodes, a very large number if relations."""
    b = piece(at, 300000); start, size = header(b); whole = start + size; i = start
    _, i = varint(b, i); _, i = varint(b, i); t, i = varint(b, i)
    if t != 26: raise ValueError('the block is not packed with zlib')
    _, i = varint(b, i); z = zlib.decompressobj(); out = z.decompress(b[i:]); have = len(b)
    while True:
        try:
            _, j = varint(out, 0); n, j = varint(out, j); j += n  # the table of strings
            _, j = varint(out, j); _, j = varint(out, j)  # the first group
            t, j = varint(out, j)
            if t >> 3 < 3: return -1
            if t >> 3 > 3: return 1 << 62
            _, j = varint(out, j); _, j = varint(out, j); return varint(out, j)[0]
        except IndexError:
            if have >= whole: raise
            more = piece(at + have, 600000); have += len(more); out += z.decompress(more)


def tags(job):
    """The tags of the ways that are asked for in one block."""
    url, size, at, end, need = job
    global URL, SIZE
    URL, SIZE, need = url, size, set(need)
    b = piece(at, end - at); start, n = header(b); out = {}
    raw = next(zlib.decompress(b[p:q]) for f, _, p, q in fields(b, start, start + n) if f == 3)
    text = []
    for f, _, p, q in fields(raw, 0, len(raw)):
        if f == 1: text = [(u, v) for _, _, u, v in fields(raw, p, q)]
        elif f == 2:
            for _, _, u, v in fields(raw, p, q):
                _, j = varint(raw, u); way, j = varint(raw, j)  # the number comes first
                if way not in need: continue
                keys, values = [], []
                for g, _, c, d in fields(raw, j, v):
                    if g in (2, 3):
                        while c < d: k, c = varint(raw, c); (keys if g == 2 else values).append(raw[slice(*text[k])].decode())
                out[way] = dict(zip(keys, values))
    return out


def fetch(ways):
    global URL, SIZE
    key, SIZE = latest(); URL = STORE + key; t0 = time.time(); print(key, round(SIZE / 1e9, 1), 'GB', flush=True)
    with ThreadPoolExecutor(48) as many:
        n = 200; look = [int(SIZE * (.5 + .5 * k / n)) for k in range(n)]  # the ways are in the second half
        kinds = list(many.map(lambda x: first(next_block(x)), look[:-1]))
        lo = look[max(0, next(i for i, v in enumerate(kinds) if v >= 0) - 1)]; hi = look[next((i for i, v in enumerate(kinds) if v >= 1 << 62), n - 1)]
        starts = sorted(set(many.map(next_block, [lo + (hi - lo) * k // 160 for k in range(161)])))
        def walk(k):
            at, out = starts[k], []
            while at < starts[k + 1]: out.append(at); at += sum(header(piece(at, 64)))
            return out
        blocks = [at for part in many.map(walk, range(len(starts) - 1)) for at in part] + [starts[-1]]
        print(len(blocks), 'blocks', round(time.time() - t0), 's', flush=True)
        known = {}
        def see(k): known[k] = first(blocks[k])
        list(many.map(see, range(0, len(blocks), 64)))
        for turn in range(40):  # close in on the block of each way
            ks = sorted(known); vs = [known[k] for k in ks]; ask, home = set(), {}
            for w in ways:
                p = max(0, bisect.bisect_right(vs, w) - 1); a, b = ks[p], ks[p + 1] if p + 1 < len(ks) else len(blocks)
                if b - a <= 1: home.setdefault(a, []).append(w); continue
                va, vb = max(vs[p], 0), vs[p + 1] if p + 1 < len(ks) else 1 << 62
                guess = a + round((b - a) * (w - va) / (vb - va)) if vb < 1 << 61 and turn % 3 < 2 else (a + b) // 2
                ask.add(min(max(guess, a + 1), b - 1))
            if not ask: break
            list(many.map(see, sorted(ask)))
    ends = blocks[1:] + [hi]; jobs = [(URL, SIZE, blocks[k], ends[k], home[k]) for k in sorted(home) if k + 1 < len(blocks)]
    print(len(jobs), 'of them to read,', round(sum(j[3] - j[2] for j in jobs) / 1e9, 1), 'GB', round(time.time() - t0), 's', flush=True)
    out = {}
    # new processes, not copies of this one: a block takes 100 MB or more once it is unpacked
    with ProcessPoolExecutor(4, mp_context=multiprocessing.get_context('spawn')) as pool:
        for part in pool.map(tags, jobs, chunksize=4): out.update(part)
    print(len(out), 'of', len(ways), 'ways', round(time.time() - t0), 's'); return out


# ------------------------------------------------------------------ the map's own lines
def ways_of(x): return [int(m[1]) for s in x['sources'] for m in [re.match(r'w(\d+)@', s.get('record_id') or '')] if m]


def main():
    import green_point as gp
    gp.CACHE, gp.BBOX = CACHE, (18.362, -33.998, 18.512, -33.892)  # the city, as in tools/city.py. For another area, change this
    rows = [x for x in gp.fetch('transportation', 'segment') if x['subtype'] == 'road']
    known = {str(k): v for k, v in fetch(sorted({w for x in rows for w in ways_of(x)})).items()}
    json.dump(known, open(f'{CACHE}/ways.json', 'w'), ensure_ascii=False)
    facts = []
    for x in rows:
        way = next((w for w in ways_of(x) if str(w) in known), None)
        if way: facts.append([x['class'], known[str(way)], [[round((a - 18.385) * 92400, 1), round(-(b + 33.916) * 110920, 1)] for a, b, *_ in x['g']['coordinates']], way])
    json.dump(facts, open(f'{CACHE}/street-facts.json', 'w'), ensure_ascii=False, separators=(',', ':'))


def tell(name):
    path = next((p for p in (f'{CACHE}/street-facts.json', '/mnt/project-files/building-places/street-facts.json') if os.path.exists(p)), None)
    if not path: raise SystemExit('run it without a name first')
    rows = [r for r in json.load(open(path)) if r[1].get('name', '').lower() == name.lower()]
    skip = re.compile(r'name|source|wikidata|check_date|highway|^ref$|etymology')
    for kind, t, p, way in sorted(rows, key=lambda r: (min(q[1] for q in r[2]), r[2][0][0])):
        l = sum(math.dist(a, b) for a, b in zip(p, p[1:]))
        print(f'{p[0][0]:.0f},{p[0][1]:.0f} to {p[-1][0]:.0f},{p[-1][1]:.0f} ({l:.0f} m, {kind}):', ', '.join(f'{k}={v}' for k, v in sorted(t.items()) if not skip.search(k)))
    if not rows: print('no street of that name')


if __name__ == '__main__':
    if len(sys.argv) > 1: tell(' '.join(sys.argv[1:]))
    else: main()
