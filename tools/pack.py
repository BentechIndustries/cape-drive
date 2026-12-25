#!/usr/bin/env python3
"""Pack a build of the game for the published page, which can hold no more than 512 files.

  python3 tools/pack.py <folder with index.html and city/>

The squares of the city are a file each. Here the small ones that lie together, two by two, go into one file, and
city/city.js in that folder learns where to find them. A square that was not asked for is left alone, so nothing
more is kept in memory than before. Run it on a copy: the game in the repository stays as it is.
"""
import os, re, sys
from collections import defaultdict

MOST = 600_000  # bytes in one pack

root = os.path.join(sys.argv[1], 'city')
packs = []
for area in sorted(os.listdir(root)):
    if not os.path.isdir(os.path.join(root, area)):
        continue
    blocks = defaultdict(list)
    for f in sorted(os.listdir(os.path.join(root, area))):
        m = re.fullmatch(r'(-?\d+)_(-?\d+)\.js', f)
        if m:
            i, j = map(int, m.groups())
            blocks[i >> 1, j >> 1].append((i, j, os.path.join(root, area, f)))
    for (x, y), tiles in sorted(blocks.items()):
        if len(tiles) < 2 or sum(os.path.getsize(p) for *_, p in tiles) > MOST:
            continue
        parts = []
        for i, j, p in tiles:
            s = open(p, encoding='utf-8').read().strip().rstrip(';')
            assert s.startswith(f'CITY.tile("{area}",{i},{j},') and s.endswith(')') and '\nCITY' not in s, p
            parts.append(f'"{i}_{j}":()=>{s}')
        with open(os.path.join(root, area, f'p{x}_{y}.js'), 'w', encoding='utf-8') as out:
            out.write(f'CITY.pack("{area}",{{' + ',\n'.join(parts) + '})\n')
        for *_, p in tiles:
            os.remove(p)
        packs.append(f'{area}/p{x}_{y}')

path = os.path.join(root, 'city.js')
code = open(path, encoding='utf-8').read()
old = 's.src=`city/${sq.area}/${sq.i}_${sq.j}.js`'
assert code.count(old) == 1 and code.count('function fetchSquare(sq){') == 1
code = code.replace(old, 's.src=`city/${PACKS.has(`${sq.area}/p${sq.i>>1}_${sq.j>>1}`)?`${sq.area}/p${sq.i>>1}_${sq.j>>1}`:`${sq.area}/${sq.i}_${sq.j}`}.js`')
code = code.replace('function fetchSquare(sq){', 'const PACKS=new Set(' + repr(packs) + ''')
CITY.pack=(area,all)=>{for(let q of squares.values())if(q.area===area&&q.state==='asked')all[q.i+'_'+q.j]?.()}
function fetchSquare(sq){''')
open(path, 'w', encoding='utf-8').write(code)
print(len(packs), 'packs,', sum(len(f) for *_, f in os.walk(sys.argv[1])), 'files')
