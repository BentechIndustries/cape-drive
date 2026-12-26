#!/usr/bin/env python3
"""Pack a build of the game for the published page, which can hold no more than 512 files.

  python3 tools/pack.py <folder with index.html and city/>

The squares of the city are a file each. Here the ones that lie together, two by two, go into one file, the smallest
first and only as many as it takes, because a phone then has to fetch a whole pack for one square of it. When all of
them are packed and there are still too many files, the lightest packs become bigger ones, four by four. The lightest of
those, up to 1 MB, may then hold eight by eight. city/city.js
in that folder learns where to find them. A square that was not asked for is left alone, so nothing more is kept in
memory than before. If that is not enough either, files that load one after the other anyway go into one file, and
city/files.js in that folder lists that one in their place: those of one place, then the tables, then the rest. Run it on a copy: the game in the repository stays as it is.
"""
import os, re, sys
from collections import defaultdict

FILES = 500  # as many files as the build may keep, with a little room under the 512

root = os.path.join(sys.argv[1], 'city')
tiles = []  # area, column, row, file
for area in sorted(os.listdir(root)):
    if not os.path.isdir(os.path.join(root, area)):
        continue
    for f in sorted(os.listdir(os.path.join(root, area))):
        m = re.fullmatch(r'(-?\d+)_(-?\d+)\.js', f)
        if m:
            tiles.append((area, *map(int, m.groups()), os.path.join(root, area, f)))

files = sum(len(f) for *_, f in os.walk(sys.argv[1]))
where = {t: None for t in tiles}  # the pack each square goes into
for letter, shift in (('p', 1), ('q', 2), ('r', 3)):
    blocks = defaultdict(list)
    for t in tiles:
        blocks[f'{t[0]}/{letter}{t[1] >> shift}_{t[2] >> shift}'].append(t)
    for name, block in sorted(blocks.items(), key=lambda b: sum(os.path.getsize(t[3]) for t in b[1])):
        now = len({where[t] or t for t in block})
        if now < 2 or letter == 'r' and sum(os.path.getsize(t[3]) for t in block) > 1e6:  # 64 squares only where they are light
            continue
        if files <= FILES:
            break
        for t in block:
            where[t] = name
        files -= now - 1

packs = defaultdict(list)
for t in tiles:
    if where[t]:
        packs[where[t]].append(t)
for name, block in packs.items():
    parts = []
    for area, i, j, p in block:
        s = open(p, encoding='utf-8').read().strip().rstrip(';')
        assert s.startswith(f'CITY.tile("{area}",{i},{j},') and s.endswith(')') and '\nCITY' not in s, p
        parts.append(f'"{i}_{j}":()=>{s}')
    with open(os.path.join(root, name + '.js'), 'w', encoding='utf-8') as out:
        out.write(f'CITY.pack("{block[0][0]}",{{' + ',\n'.join(parts) + '})\n')
    for *_, p in block:
        os.remove(p)

path = os.path.join(root, 'city.js')
code = open(path, encoding='utf-8').read()
old = 's.src=`city/${sq.area}/${sq.i}_${sq.j}.js`'
assert code.count(old) == 1 and code.count('function fetchSquare(sq){') == 1
code = code.replace(old, 's.src=`city/${packOf(sq)}.js`')
code = code.replace('function fetchSquare(sq){', 'const PACKS=new Set(' + repr(sorted(packs)) + ''')
const packOf=({area,i,j})=>[`${area}/r${i>>3}_${j>>3}`,`${area}/q${i>>2}_${j>>2}`,`${area}/p${i>>1}_${j>>1}`].find(name=>PACKS.has(name))||`${area}/${i}_${j}`
CITY.pack=(area,all)=>{for(let q of squares.values())if(q.area===area&&q.state==='asked')all[q.i+'_'+q.j]?.()}
function fetchSquare(sq){''')
open(path, 'w', encoding='utf-8').write(code)

# A table is a file that does nothing but hand over its numbers. It can stand behind any other one in the same file, but
# 'use strict' reaches over a whole file, so code only stands beside code that is just as strict.
def table(name):
    text = re.sub(r'^\s*//.*$', '', open(os.path.join(root, name + '.js'), encoding='utf-8').read(), flags=re.M).strip()
    text = re.sub(r'"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'', '""', text)
    return re.match(r'CITY\.[\w.]+(=|\()', text) and not re.search(r'=>|`|/\*|\b(function|let|const|var|class|if|for)\b', text)

path, bundles = os.path.join(root, 'files.js'), 0
listing = open(path, encoding='utf-8').read()
strict = lambda name: bool(re.match(r"(\s|//.*\n)*['\"]use strict['\"]", open(os.path.join(root, name + '.js'), encoding='utf-8').read()))
def bundled(run):  # one file with all of these in it, one after the other, and its name
    global files, bundles
    bundles += 1; name = f'files-{bundles}'
    with open(os.path.join(root, name + '.js'), 'w', encoding='utf-8') as out:
        if any(map(strict, run)): out.write("'use strict';\n")
        for n in run:
            p = os.path.join(root, n + '.js'); out.write(open(p, encoding='utf-8').read().rstrip().rstrip(';') + '\n;\n'); os.remove(p)
    files -= len(run) - 1
    return name
def runs(names, code):  # splits the names where two files can't stand together: code goes with code of the same strictness
    out, ways = [[]], set()
    for n in names:
        way = set() if table(n) else {strict(n)} if code else {n}
        if out[-1] and (len(ways | way) > 1 or not code and way): out.append([]); ways = set()
        out[-1].append(n); ways |= way
    return [r for r in out if r]
def together(m):
    rows, run, seen = [], [], set()
    def close():
        for r in runs(run, code):
            need = files - FILES + 1  # as many as it takes and no more
            rows.extend([bundled(r[:need]), *r[need:]] if len(r) > 1 and need > 1 else r)
        run.clear()
    for row in m[2].split('\n'):
        row = row.strip()
        if row.startswith('near'):
            close(); box, names = row.split('//')[0].split(':'); names = list(dict.fromkeys(names.split())); seen.update(names)
            rows.append(box + ': ' + ' '.join(bundled(r) if len(r) > 1 else r[0] for r in runs(names, True)) if files > FILES else row); continue
        for name in row.split('//')[0].split():
            if name not in seen: seen.add(name); run.append(name)
    close()
    return m[1] + ':`\n' + '\n'.join(rows) + '\n`'
for code in (False, True):  # the files of one place and all the tables first, then code too
    if files > FILES: listing = re.sub(r'\b(first|then):`([^`]*)`', together, listing)
open(path, 'w', encoding='utf-8').write(listing)
print(sum('/p' in p for p in packs), 'packs of four,', sum('/q' in p for p in packs), 'of sixteen,', sum('/r' in p for p in packs), 'of up to 64,', bundles, 'joined files,', files, 'files')
