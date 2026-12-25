"""Draw the Table's Edge logo and icon into brand/.

    pip install fonttools
    python tools/logo.py

The mountain is one line, stylised from the outline seen from the city
(AWS Terrain Tiles): Devil's Peak, the saddle, then the table, which thins out
before its western end. The letters are Archivo (SIL Open Font License),
turned into outlines so that no font is needed to show them. index.html holds
a copy of the logo and the icon: paste them in again after a change.
"""
import math, pathlib, urllib.request
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT = 'https://raw.githubusercontent.com/google/fonts/main/ofl/archivo/Archivo-Italic%5Bwdth,wght%5D.ttf'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'brand'
GREEN, BRIGHT, CREAM, INK = '#007749', '#2cb67d', '#fff9ea', '#10231b'  # the flag's green, and a lighter one for dark backgrounds


def number(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def word(font, text, height, x, base, track):
    """Outlines of text with its left ink edge at x. Returns the path and its right edge."""
    glyphs, names, k = font.getGlyphSet(), font.getBestCmap(), height / font['OS/2'].sCapHeight
    pen, at, right = SVGPathPen(glyphs, number), None, x
    for c in text:
        g = glyphs[names[ord(c)]]
        box = BoundsPen(glyphs)
        g.draw(box)
        if at is None:
            at = x - box.bounds[0] * k
        g.draw(TransformPen(pen, (k, 0, 0, -k, at, base)))
        if box.bounds:
            right = at + box.bounds[2] * k
        at += g.width * k + track
    return pen.getCommands(), right


def stroke(points, widths):
    """A line with mitred corners and its own width at each point, as a closed path."""
    left, right = [], []
    for i, (x, y) in enumerate(points):
        ends = [(points[j + 1][0] - points[j][0], points[j + 1][1] - points[j][1]) for j in (i - 1, i) if 0 <= j < len(points) - 1]
        n = [(-b / math.hypot(a, b), a / math.hypot(a, b)) for a, b in ends]
        mx, my = sum(a for a, _ in n), sum(b for _, b in n)
        d = mx * n[0][0] + my * n[0][1]
        h = widths[i] / 2 / d
        left.append((x - mx * h, y - my * h))
        right.append((x + mx * h, y + my * h))
    return 'M' + 'L'.join(f'{number(a)} {number(b)}' for a, b in left + right[::-1]) + 'Z'


def main():
    file = pathlib.Path(urllib.request.urlretrieve(FONT)[0])
    font = instantiateVariableFont(TTFont(file), {'wdth': 125, 'wght': 900})
    letters, right = word(font, "TABLE'S EDGE", 102, 158, 222, 2)
    # foot, shoulder, Devil's Peak, saddle, cliff, table
    ridge = [(8, 214), (88, 163), (138, 94), (172, 87), (222, 18), (272, 58), (326, 80), (350, 36), (390, 28)]
    end = right + 32
    line = stroke(ridge + [(right * .6, 28), (end, 28)], [18] * 10 + [0])
    box = f'0 0 {math.ceil(end)} 226'
    OUT.mkdir(exist_ok=True)
    for name, a, b in [('logo', BRIGHT, CREAM), ('logo-on-light', GREEN, INK)]:
        (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-label="Table\'s Edge"><path fill="{a}" d="{line}"/><path fill="{b}" d="{letters}"/></svg>\n')
    ridge = [(-6, 82), (10, 69), (19, 55), (25, 53), (35, 34), (44, 45), (54, 51), (59, 38), (67, 36), (106, 36)]
    line = stroke(ridge, [7.5] * 10)
    shade = 'M' + 'L'.join(f'{x} {y}' for x, y in ridge) + 'V106H-6Z'
    (OUT / 'icon.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><clipPath id="c"><rect width="100" height="100" rx="22"/></clipPath><g clip-path="url(#c)"><path fill="{GREEN}" d="M0 0h100v100H0z"/><path fill="#00492d" d="{shade}"/><path fill="{CREAM}" d="{line}"/></g></svg>\n')


if __name__ == '__main__':
    main()
