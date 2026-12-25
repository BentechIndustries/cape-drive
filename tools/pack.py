#!/usr/bin/env python3
"""Pack a build of the game for the published page, which can hold no more than 512 files.

  python3 tools/pack.py <folder with index.html and city/>

The squares of the city are a file each. Here the ones that lie together, two by two, go into one file, the smallest
first and only as many as it takes, because a phone then has to fetch a whole pack for one square of it. city/city.js in that folder learns where to find them. A square that was not asked for is left alone, so nothing
more is kept in memory than before. Run it on a copy: the game in the repository stays as it is.
"""
import os, re, sys
from collections import defaultdict

FILES = 460  # as many files as the build may keep, with some room under the 512

root = os.path.join(sys.argv[1], 'city')
packs, blocks = [], defaultdict(list)
for area in sorted(os.listdir(root)):
    if not os.path.isdir(os.path.join(root, area)):
        continue
    for f in sorted(os.listdir(os.path.join(root, area))):
        m = re.fullmatch(r'(-?\d+)_(-?\d+)\.js', f)
        if m:
            i, j = map(int, m.groups())
            blocks[area, i >> 1, j >> 1].append((i, j, os.path.join(root, area, f)))

files = sum(len(f) for *_, f in os.walk(sys.argv[1]))
for (area, x, y), tiles in sorted(blocks.items(), key=lambda b: sum(os.path.getsize(p) for *_, p in b[1])):
    if len(tiles) < 2:
        continue
    if files <= FILES:
        break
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
    files -= len(tiles) - 1

path = os.path.join(root, 'city.js')
code = open(path, encoding='utf-8').read()
old = 's.src=`city/${sq.area}/${sq.i}_${sq.j}.js`'
assert code.count(old) == 1 and code.count('function fetchSquare(sq){') == 1
code = code.replace(old, 's.src=`city/${PACKS.has(`${sq.area}/p${sq.i>>1}_${sq.j>>1}`)?`${sq.area}/p${sq.i>>1}_${sq.j>>1}`:`${sq.area}/${sq.i}_${sq.j}`}.js`')
code = code.replace('function fetchSquare(sq){', 'const PACKS=new Set(' + repr(packs) + ''')
CITY.pack=(area,all)=>{for(let q of squares.values())if(q.area===area&&q.state==='asked')all[q.i+'_'+q.j]?.()}
function fetchSquare(sq){''')
open(path, 'w', encoding='utf-8').write(code)
print(len(packs), 'packs,', files, 'files')
