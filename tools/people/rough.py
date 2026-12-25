# Builds the people who live under the bridges, bodies 30 to 37 of city/rough-data.js. Run it like build.py, from this
# folder: rough.py <data> out [names], then lod.py and pack.py with the same names. The names are in cast.py.
#
# It takes the bodies, clothes and shoes of MakeHuman as build.py does, with these differences:
# * the clothes are fitted to a heavier man than the one who wears them, so they hang on a thin body
# * hoods, beanies, headwraps, beards, blankets and skirts are shells round the person's own head and shoulders
# * wear, dirt, stubble and tired eyes are painted by where they are on the body, not by where they lie in the picture
# * cloth has its own colours, because these clothes come from everywhere. The dye in the game only shifts them a little
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from build import D, OUT, only, NV, G15, HEADBOX, BONES, Proxy, morph, relax, J, vnorm, comp, img, bodyF, bodyMask
from cast import ROUGH

# ---------------------------------------------------------------- small tools
def noise(p, scale, seed=0):
    """smooth noise from 0 to 1 through space, with lumps of this size in decimetres"""
    q = np.asarray(p) / scale + seed * 7.13 + 40; i = np.floor(q).astype(np.int64); f = q - i; f = f * f * (3 - 2 * f); out = 0
    for c in range(8):
        a = np.array([c & 1, c >> 1 & 1, c >> 2]); k = i + a; h = np.sin(k[..., 0] * 127.1 + k[..., 1] * 311.7 + k[..., 2] * 74.7 + seed * 19.19) * 43758.5453
        out = out + (h - np.floor(h)) * np.prod(np.where(a, f, 1 - f), -1)
    return out
def rough(p, scale, seed=0, n=3): return sum(noise(p, scale / 2 ** i, seed + i) / 2 ** i for i in range(n)) / sum(1 / 2 ** i for i in range(n))
def ramp(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hexed(h): return np.array([h >> 16 & 255, h >> 8 & 255, h & 255]) / 255
def spread(uv, at, size):
    """draws faces into a square picture: what each texel holds of `at`, and which texels are covered"""
    out = np.zeros((size, size, at.shape[-1]), np.float32); hit = np.zeros((size, size), bool)
    for tri in ([0, 1, 2], [0, 2, 3]):
        U = uv[:, tri] * size - .5; A = at[:, tri]
        den = (U[:, 1, 0] - U[:, 0, 0]) * (U[:, 2, 1] - U[:, 0, 1]) - (U[:, 2, 0] - U[:, 0, 0]) * (U[:, 1, 1] - U[:, 0, 1])
        lo = np.clip(np.floor(U.min(1) - .6), 0, size - 1).astype(int); hi = np.clip(np.ceil(U.max(1) + .6), 0, size - 1).astype(int)
        for t in np.where(np.abs(den) > 1e-9)[0]:
            y, x = np.mgrid[lo[t, 1]:hi[t, 1] + 1, lo[t, 0]:hi[t, 0] + 1]; a, b, c = U[t]
            w1 = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / den[t]; w2 = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / den[t]; w0 = 1 - w1 - w2
            m = (w0 > -.02) & (w1 > -.02) & (w2 > -.02)
            if m.any(): out[y[m], x[m]] = w0[m][:, None] * A[t, 0] + w1[m][:, None] * A[t, 1] + w2[m][:, None] * A[t, 2]; hit[y[m], x[m]] = True
    return out, hit
def grown(pic, hit):
    """carries the colours a little past the edge of each piece, so that nothing bleeds in from outside"""
    return pic[tuple(nd.distance_transform_edt(~hit, return_indices=True)[1])]
def mesh(R, closed):
    """faces of a sheet of rows by columns"""
    r, c = R.shape[:2]; F = [[a * c + b, a * c + (b + 1) % c, (a + 1) * c + (b + 1) % c, (a + 1) * c + b] for a in range(r - 1) for b in range(c if closed else c - 1)]
    return R.reshape(-1, 3), np.array(F)
def outward(p, f, hc):
    n = vnorm(p, f)
    if (n * (p - hc)).sum(1).mean() < 0: f = f[:, ::-1]; n = -n
    return f, n

# ---------------------------------------------------------------- the head, and what is on it
class Head:
    def __init__(s, v):
        s.v = v; s.eye = J(v, 'eye.L'); s.neck = J(v, 'neck01'); s.mid = J(v, 'head', 'head') * .4 + J(v, 'head', 'tail') * .6
        s.mouth = (J(v, 'oris05', 'tail') + J(v, 'oris01', 'tail')) / 2; s.nose = J(v, 'special03', 'tail'); s.chin = J(v, 'special04', 'tail')
        s.skin = v[bodyMask]; w = G15[bodyMask]; s.headed = w[:, 2]; top = s.skin[(w[:, 2] > .5) & (s.skin[:, 1] > s.eye[1] + .45)]
        s.top = top[:, 1].max(); s.rx = np.abs(top[:, 0]).max(); z0, z1 = top[:, 2].min(), top[:, 2].max(); s.cz = (z0 + z1) / 2; s.rz = (z1 - z0) / 2
        s.k = (s.eye[1] - s.mouth[1]) / .68 # how big this face is next to the first one measured
    def weights(s, p, low=.45, wide=.8):
        w = np.zeros((len(p), 15)); e = np.clip((s.neck[1] + low - p[:, 1]) / wide, 0, 1); w[:, 1] = e; w[:, 2] = 1 - e; return w
# Each of these gives points, faces, and a place in the picture for each point as (across, down), both from 0 to 1
def beanie(h, slouch=.16, low=0):
    th = np.linspace(0, 2 * np.pi, 33)[:-1]; yb = h.eye[1] + .50 - low; H = h.top + .16 - yb; R = []; V = []
    dip = -.40 * np.clip(-np.cos(th), 0, 1) ** 1.3 - .16 * np.abs(np.sin(th)) # over the tops of the ears and down to the nape
    for t in np.linspace(.03, 1, 11):
        a = t * np.pi / 2; k = np.sin(a) ** .72; back = slouch * (1 - t) ** 1.2
        lump = .035 * np.sin(th * 3 + 1.1) * np.sin(a) * (1 - t * .7)
        R.append(np.stack([((h.rx + .10) * k + lump) * np.sin(th), h.top + .16 - H + H * np.cos(a) ** .85 + dip * t ** 2 - .35 * back, h.cz - back * 1.4 + ((h.rz + .11) * k + lump) * np.cos(th)], -1)); V.append(.05 + .55 * t)
    # the rim, turned up
    for up, out, v_ in ((.0, .10, .66), (-.03, .145, .72), (.12, .175, .8), (.30, .165, .9), (.36, .13, .97)):
        R.append(np.stack([(h.rx + out) * np.sin(th), yb + dip + up - .03, h.cz + (h.rz + out + .01) * np.cos(th)], -1)); V.append(v_)
    R = np.array(R); p, f = mesh(R, True); u = np.abs(((np.tile(th, len(R)) / np.pi) % 2) - 1); return p, f, np.stack([u, np.repeat(V, len(th))], -1), h.weights(p)
def neckline(cv, f, h):
    """where the opening of a jersey runs round the neck: how far out and how high, for any direction"""
    e = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]], f[:, [3, 0]]]), 1); e, k = np.unique(e, axis=0, return_counts=True); p = cv[np.unique(e[k == 1])]; p = p[(p[:, 1] > h.neck[1] - 1.1) & (np.abs(p[:, 0]) < 1.4)]
    a = np.arctan2(p[:, 0], p[:, 2] - h.neck[2]); o = np.argsort(a); r = np.hypot(p[:, 0], p[:, 2] - h.neck[2]); return lambda u: (np.interp(u, a[o], r[o], period=2 * np.pi), np.interp(u, a[o], p[o, 1], period=2 * np.pi))
def hood(h, collar):
    """a hood, up: wider than the head, hanging a little at the nape, its edge in front of the ears, sewn to the neckline"""
    n = 39; E = h.eye[1]; N = h.neck[1]; C = h.chin[1]; full = E + .62; arch = E + .90; ys = np.concatenate([full + (h.top + .24 - full) * np.cos(np.linspace(.04, .72, 5) * np.pi / 2) ** .9, [arch + .005, arch - .02, arch - .09, arch - .19], np.linspace(E + .56, C - .02, 10), np.linspace(C - .16, N + .16, 3), [0, 0]])
    at = [N + .16, C - .10, h.mouth[1], E, full]; line = lambda y, q: np.interp(y, at, q); R = []; mid = E - .12
    for i, y in enumerate(ys):
        if i >= len(ys) - 2: # the last two rows go down to the jersey and just inside it
            last = i == len(ys) - 1; u = np.linspace(.02, 2 * np.pi - .02, n); r, up = collar(u); k = 1.02 if last else .5; was = R[-1] if not last else R[-2]; ring = np.stack([r * 1.0 * np.sin(u), up - .05, h.neck[2] + r * np.cos(u)], -1); R.append(ring if last else was * .45 + ring * .55 + np.stack([np.sin(u) * .06, 0 * u + .05, np.cos(u) * .06], -1)); continue
        k = max(.02, np.sqrt(max(0, 1 - ((y - full) / (h.top + .24 - full)) ** 2)) ** 1.1) if y > full else 1
        r0 = line(y, [1.00, h.rx + .15, h.rx + .24, h.rx + .30, h.rx + .27]) * k; r1 = line(y, [.98, h.rz + .10, h.rz + .20, h.rz + .24, h.rz + .20]) * k; cz = line(y, [h.neck[2] + .02, h.cz - .20, h.cz - .12, h.cz - .08, h.cz - .06]) - .10 * (1 - k)
        q = (y - mid) / ((arch - mid) if y > mid else (mid - N - .12)); op = np.radians(58) * np.sqrt(max(0, 1 - q * q)) if y > mid else np.radians(58) * np.sqrt(max(0, 1 - abs(q) ** 2.4)); u = np.linspace(op, 2 * np.pi - op, n); c = np.cos(u); back = np.clip(-c, 0, 1); front = np.clip(c, 0, 1)
        bag = .20 * back ** 2 * np.exp(-((y - C + .05) / .38) ** 2); fold = .040 * np.sin(u * 5 + i * .8) * back + .022 * np.sin(y * 8 + u * 2)
        row = np.stack([(r0 + fold) * np.sin(u), y - .10 * back * (y < C), cz - bag + (r1 + fold) * c + .12 * front * ramp(y, E + .1, E + .6) * k], -1)
        if op > .06: # the edge is thick and turns in
            for a, b in ((0, 1), (-1, -2)): row[b] = row[a] + [0, .0, .06]; row[a] = row[a] * [.87, 1, 1] + [0, -.04 * (y > E + .5), -.05]
        R.append(row)
    R = np.array(R); p, f = mesh(R, False); u = np.linspace(0, 1, n); return p, f, np.stack([np.tile(np.abs(u * 2 - 1), len(R)), np.repeat(np.linspace(.02, .98, len(R)), n)], -1), h.weights(p, .3, .7)
def doek(h, high=.30):
    """a cloth wound round the hair and knotted at the nape, down to the top of the ears"""
    th = np.linspace(0, 2 * np.pi, 33)[:-1]; R = []; V = []; back = np.clip(-np.cos(th), 0, 1); side = np.abs(np.sin(th))
    rim = h.eye[1] + .60 - .47 * side ** 3 - 1.00 * back ** 1.5
    for t in np.linspace(.02, 1, 12):
        a = t * np.pi / 2; k = np.sin(a) ** .7; full = high * np.sin(np.pi * min(1, t * 1.15)) * back ** 1.5 # hair under it
        fold = .028 * np.sin(t * 17 + np.cos(th) * 3.2 + side * 2)
        y = rim + (h.top + .13 - rim) * np.cos(a) ** .85 - .2 * full
        R.append(np.stack([((h.rx + .085 + fold) * k) * np.sin(th), y, h.cz - full + (h.rz + .10 + fold) * k * np.cos(th)], -1)); V.append(t)
    R = np.array(R); p, f = mesh(R, True); uv = np.stack([np.abs(((np.tile(th, len(R)) / np.pi) % 2) - 1), np.repeat(V, len(th))], -1)
    K = [];Kf = [];Ku = []; at = np.array([0, h.eye[1] - .34, h.cz - h.rz - .16]) # the knot and its two ends
    a = np.linspace(0, 2 * np.pi, 9)[:-1]; B = np.array([[at + [.17 * np.sin(b) * np.cos(q), .11 * np.cos(b), .11 * np.sin(b) * np.sin(q)] for q in a] for b in np.linspace(.05, np.pi - .05, 6)]); q, g = mesh(B, True); K.append(q); Kf.append(g); Ku.append(np.full((len(q), 2), .5) + (q - at)[:, :2])
    for sg in (-1, 1):
        s = np.linspace(0, 1, 5); T = np.array([[at + [sg * (.08 + .24 * e) + w * (.05 + .07 * e), -.05 - .62 * e, -.03 - .05 * np.sin(e * 3) + .03 * np.cos(w * 3 + e * 4)] for w in (-1, 0, 1)] for e in s]); q, g = mesh(T, False); K.append(q); Kf.append(g); Ku.append(np.stack([np.tile([.3, .5, .7], 5), np.repeat(s, 3)], -1))
    off = len(p); F = [f]
    for q, g in zip(K, Kf): F.append(g + off); off += len(q)
    return np.concatenate([p] + K), np.concatenate(F), np.concatenate([uv] + Ku), np.concatenate([h.weights(p), *[h.weights(q, .1, .9) for q in K]])
def beardly(h, p, long=0):
    """how thick a beard grows at each place of the face, from 0 to 1"""
    k = h.k; x = np.abs(p[..., 0]) / k; y = (p[..., 1] - h.mouth[1]) / k; z = p[..., 2]; round_ = np.degrees(np.arctan2(x, (z - h.cz + .1) / k)); front = ramp(round_, 84, 72)
    top = -.05 + .12 * ramp(round_, 26, 52) + .48 * ramp(round_, 56, 76) # under the cheek, then up in front of the ear
    jaw = ramp(y, top + .08, top - .08); below = ramp(y, -.80 - long, -.50); lip = ramp(y - .225 + .23 * (np.clip(round_, 0, 40) / 27) ** 1.7, .045, -.045) * ramp(round_, 36, 27) # and the lip, sloping down past the corners of the mouth
    mouth = 1 - ramp(np.hypot(x / .27, (y + .02) / .10), 1.25, .85); return np.clip(np.maximum(jaw, lip), 0, 1) * mouth * front * below
def beard(h, bv, bf, pn, length):
    """the skin of the lower face once more, further out"""
    keep = (beardly(h, bv) > .12)[bf].any(1) & (bv[bf][..., 2].mean(1) > h.cz); f = bf[keep]; used = np.unique(f); at = np.full(len(bv), -1); at[used] = np.arange(len(used))
    p = bv[used].copy(); g = beardly(h, p); down = np.clip((h.mouth[1] - .1 - p[:, 1]) / .5, 0, 1)
    p += pn[used] * (.012 + length * (.10 + .90 * down) * g)[:, None] + np.array([0, -1, .25]) * (length * .9 * down * g)[:, None]
    ang = np.arctan2(p[:, 0], p[:, 2] - h.cz + .2); uv = np.stack([np.clip(.5 + ang / 2.9, 0, 1), np.clip((h.mouth[1] + .5 - bv[used][:, 1]) / 1.5, 0, 1)], -1)
    w = np.zeros((len(p), 15)); w[:, 2] = 1; return p, at[f], uv, w

# ---------------------------------------------------------------- what hangs from the shoulders and the hips
def draped(cloud, wc, rows, u, gap, flare):
    """a cloth that lies on whatever is under it, and never comes back in on its way down"""
    ang = np.arctan2(cloud[:, 0] - wc[0], cloud[:, 2] - wc[1]); r = np.hypot(cloud[:, 0] - wc[0], cloud[:, 2] - wc[1]); out = []; last = np.zeros(len(u))
    for y in rows:
        near = np.abs(cloud[:, 1] - y) < .28; ro = np.zeros(len(u))
        if near.any():
            d = np.abs((ang[near][None] - u[:, None] + np.pi) % (2 * np.pi) - np.pi); ro = np.where(d < .22, r[near][None], 0).max(1)
        out.append(np.maximum(ro + gap, last + flare)); last = nd.gaussian_filter1d(out[-1], 1.2, mode='nearest')
        out[-1] = last
    return np.array(out)
def blanket(h, cloud, hem):
    """round the shoulders, held together in front of the chest with both hands inside, down to the hips"""
    n = 45; N = h.neck[1]; top = N + .12; wc = np.array([0, h.neck[2] - .05]); rows = np.concatenate([top - np.array([0, .12, .26, .42, .60, .82, 1.1]), np.linspace(top - 1.45, hem, 9)]); chest = N - 1.75; R = []; last = 0; ang = np.arctan2(cloud[:, 0] - wc[0], cloud[:, 2] - wc[1]); r = np.hypot(cloud[:, 0] - wc[0], cloud[:, 2] - wc[1])
    for i, y in enumerate(rows):
        e = i / (len(rows) - 1); op = np.interp(y, [hem, chest - .5, chest, N - .5, top], [.40, .14, .05, .30, .52]); u = np.linspace(op, 2 * np.pi - op, n); near = np.abs(cloud[:, 1] - y) < (.10 if i < 6 else .25); d = np.abs((ang[near][None] - u[:, None] + np.pi) % (2 * np.pi) - np.pi)
        need = np.where(d < .20, r[near][None], 0).max(1) + .12; need = np.maximum(need, .80 + .1 * i if i < 4 else 0); front = np.clip(np.cos(u), 0, 1) ** .7; need = np.maximum(need, front * 2.05 * np.exp(-((y - chest + .15) / .8) ** 2)) # the arms under it
        k = np.maximum(need, last * 1.004 + (.010 if i > 6 else 0)); k = np.maximum(nd.gaussian_filter1d(k, 1.4, mode='nearest'), need - .03); last = k
        fold = (.015 + .13 * e ** 1.2) * np.sin(u * 6.5 + np.sin(u * 2.5) * 1.8 + .6 * e) + .05 * e * np.sin(u * 15 + 2 * np.sin(u * 3)); lie = .10 * np.sin(u * 9 + i) * (i == 0)
        row = np.stack([wc[0] + (k + fold) * np.sin(u), np.full(n, y) + .10 * np.cos(u) * (i < 3) * -1 - .22 * e ** 3 * np.cos(u) ** 2 + .10 * e ** 3 * np.sin(u * 2 + 1) + lie * .4, wc[1] + (k + fold) * np.cos(u)], -1)
        for a, b in ((0, 1), (-1, -2)): row[a] = row[b] * [.90, 1, 1] + [0, 0, .03] # the edge
        R.append(row)
    lip = R[0] * [.86, 1, 1] + [0, .10, 0]; R = np.array([lip] + R); rows = np.concatenate([[top], rows]) # and a turned-over top
    p, f = mesh(R, False); e = np.repeat(np.linspace(0, 1, len(rows)), n); w = np.zeros((len(p), 15)); low = ramp(e, .5, 1) * .6; w[:, 1] = 1 - low; w[:, 0] = low
    return p, f, np.stack([np.tile(np.linspace(0, 1, n), len(rows)), e], -1), w
def skirt(v, cloud, hem):
    n = 32; u = np.linspace(0, 2 * np.pi, n + 1)[:-1]; hip = (J(v, 'upperleg01.L') + J(v, 'upperleg01.R')) / 2; rows = np.linspace(hip[1] + .95, hem, 12); r = draped(cloud, (0, hip[2]), rows, u, .06, .02); R = []
    for i, y in enumerate(rows):
        e = i / 11; k = r[i] + (.10 * e) * np.sin(u * 8 + np.sin(u * 2)); R.append(np.stack([k * np.sin(u), np.full(n, y) - .05 * e * np.sin(u * 3), hip[2] + k * np.cos(u) * .92], -1))
    p, f = mesh(np.array(R), True); w = np.zeros((len(p), 15)); leg = ramp(p[:, 1], hip[1] + .2, hip[1] - 1.5) * .8; s = ramp(p[:, 0], -.55, .55); knee = J(v, 'lowerleg01.L')[1]; low = ramp(p[:, 1], knee + .5, knee - .9) * .7
    w[:, 0] = 1 - leg; w[:, 9] = leg * (1 - s) * (1 - low); w[:, 12] = leg * s * (1 - low); w[:, 10] = leg * (1 - s) * low; w[:, 13] = leg * s * low
    return p, f, np.stack([np.abs(((np.tile(u, 12) / np.pi) % 2) - 1), np.repeat(np.linspace(0, 1, 12), n)], -1), w
def slops(v, S):
    """a rubber sole and its strap"""
    foot = v[bodyMask & (G15[:, 14 if S == 'L' else 11] > .5)]; lo = foot[:, 1].min(); sole = foot[foot[:, 1] < lo + .28][:, [0, 2]]; from scipy.spatial import ConvexHull
    c = sole.mean(0); hull = sole[ConvexHull(sole).vertices]; a = np.arctan2(hull[:, 0] - c[0], hull[:, 1] - c[1]); o = np.argsort(a); t = np.linspace(-np.pi, np.pi, 19)[:-1]
    rad = np.interp(t, a[o], np.hypot(*(hull[o] - c).T), period=2 * np.pi) + .05; ring = np.stack([c[0] + rad * np.sin(t), c[1] + rad * np.cos(t)], -1); P = []; F = []
    for y, k in ((lo + .02, .02), (lo + .02, 1), (lo - .13, 1), (lo - .13, .02)): P += [[c[0] + (q[0] - c[0]) * k, y, c[1] + (q[1] - c[1]) * k] for q in ring]
    F = [[i * 18 + j, i * 18 + (j + 1) % 18, (i + 1) * 18 + (j + 1) % 18, (i + 1) * 18 + j] for i in range(3) for j in range(18)]
    front = c[1] + rad.max() * .62; toe = np.array([c[0] + (-.10 if S == 'L' else .10), 0, front]); near = lambda x, z: foot[np.argmin(np.hypot(foot[:, 0] - x, foot[:, 2] - z) - .06 * foot[:, 1])]
    for sg in (-1, 1): # the strap runs over the foot, from between the toes to both sides
        side = np.array([c[0] + sg * .42, 0, c[1] - .05]); o = len(P)
        for e in np.linspace(0, 1, 6):
            q = toe * (1 - e) + side * e; hit = near(q[0], q[2]); y = hit[1] + .05 if e < .95 else lo + .05
            for d in (-.045, .045): P.append([q[0], y, q[2] + d])
        F += [[o + 2 * i, o + 2 * i + 1, o + 2 * i + 3, o + 2 * i + 2] for i in range(5)]
    p = np.array(P, float); f = np.array(F); w = np.zeros((len(p), 15)); w[:, 14 if S == 'L' else 11] = 1; return p, f, np.full((len(p), 2), .5), w

# ---------------------------------------------------------------- paint
def paint_skin(pic, pos, nor, on, h, c, v):
    """tired, weathered skin: hollows, stubble, sun, dirt in the creases and on hands and feet"""
    p = pos; k = h.k; seed = c['seed']; f = np.ones(p.shape[:2] + (3,), np.float32); x = np.abs(p[..., 0]) / k; face = ramp(p[..., 2], h.cz + .1, h.cz + .4)
    ey = (p[..., 1] - h.eye[1]) / k; my = (p[..., 1] - h.mouth[1]) / k; worn = c.get('worn', 1); head = p[..., 1] > h.neck[1] + .3
    def mul(m, col): nonlocal f; f = f * (1 - m[..., None] * (1 - np.array(col, np.float32)))
    mul(ramp(rough(p, 1.1, seed), .45, .75) * .5 * worn, (.86, .80, .76)); mul(ramp(rough(p, .35, seed + 5), .5, .8) * .35 * worn, (.84, .78, .75))
    lid = ramp(np.hypot((x - .30) / .27, (ey + .13) / .115), 1.25, .55) * face * head; mul(lid * .62 * worn, (.62, .52, .53)) # rings under the eyes
    mul(ramp(np.hypot((x - .28) / .30, (ey - .05) / .16), 1.3, .4) * face * head * .30 * worn, (.72, .62, .60))
    cheek = ramp(np.hypot((x - .56) / .24, (ey + .52) / .30), 1.2, .3) * head; mul(cheek * .34 * worn, (.70, .64, .62)) # hollow cheeks
    mul(ramp(np.hypot((x - .60) / .16, (ey - .30) / .22), 1.2, .3) * head * .25 * worn, (.74, .69, .67)) # and temples
    for y0, dx, l in ((.62, 0, .34), (.76, 0, .30), (.50, .0, .22)): # lines across the forehead
        mul(np.exp(-((ey - y0 - .03 * np.cos(x * 5)) / .014) ** 2) * ramp(x, l, l * .5) * face * head * .38 * c.get('lines', .6), (.6, .52, .5))
    nl = np.exp(-(((x - .16 - (.28 - my) * .46) / .028) ** 2)) * ramp(my, -.12, .02) * ramp(my, .40, .26) * face * head; mul(nl * .42 * c.get('lines', .6), (.58, .5, .48)) # from the nose to the mouth
    mul(np.exp(-(((x - .52 - ey * .12) / .10) ** 2)) * np.exp(-(((ey + .02 - (x - .45) * .3) % .055 - .027) / .010) ** 2) * ramp(np.abs(ey), .13, .05) * face * head * .30 * c.get('lines', .6), (.6, .52, .5)) # at the corners of the eyes
    lips = ramp(np.hypot(x / .27, (my) / .085), 1.15, .7) * face * head; mul(lips * .6, (.80, .72, .70) if c['tone'] > .35 else (.82, .62, .60))
    g = beardly(h, p) * head; dots = ramp(noise(p, .021, seed + 9), .35, .75)
    if c['g'] == 'male': s = c.get('stubble', .6); mul(nd.gaussian_filter(g, 3) * (.72 + .28 * dots) * s, c.get('stub', (.42, .37, .35)))
    if c.get('buzz'): # hair cut close to the skull: where the cap of short hair would sit
        hp = Proxy(D + '/hair/short04/short04').fit(v); d = cKDTree(hp).query(p[head & on].reshape(-1, 3))[0]; m = np.zeros(p.shape[:2]); m[head & on] = ramp(d, .13, .05); m *= np.where(np.arctan2(x, p[..., 2] - h.cz + .1) < 1.45, ramp(ey, -.22, .02), 1); m = nd.gaussian_filter(m, 3); mul(m * (.80 + .20 * dots) * c['buzz'], c.get('stub', (.34, .30, .28)))
    for i in range(int(c.get('sores', 0))): # small scabs, few and never in a pattern
        r = np.random.default_rng(seed * 100 + i); at = np.array([r.uniform(-.6, .6) * k, h.eye[1] + r.uniform(-.75, .55) * k, 0]); d = np.hypot(p[..., 0] - at[0], p[..., 1] - at[1]) / k; m = face * head * (np.abs(x) < .8); mul(ramp(d, .07, .015) * m * .22, (.84, .62, .57)); mul(ramp(d + .010 * noise(p, .03, i), .028, .012) * m * .55, (.56, .38, .34))
    # soot and dust: on the neck, the hands, the forearms and most of all on bare feet
    grime = ramp(rough(p, .5, seed + 2), .38, .68); low = np.where(p[..., 1] < 1.2, 1.0, np.where(np.abs(p[..., 0]) > 1.4, .62, np.where(head, .16, .42))); mul(grime * low * c.get('dirt', .7), (.55, .49, .44)); mul((p[..., 1] < 1.0) * .35, (.78, .74, .70))
    return pic * f
def paint_cloth(o, pos, nor, part, piece, on, c, v):
    """o is the folds and seams of the cloth in grey. Colour by what each piece is, then fade, dirt, stains, holes"""
    p = pos; seed = c['seed']; hip = J(v, 'upperleg01.L')[1]; knee = J(v, 'lowerleg01.L'); ank = J(v, 'foot.L')[1]; sh = J(v, 'upperarm01.L'); el = J(v, 'lowerarm01.L'); wr = J(v, 'wrist.L'); x = np.abs(p[..., 0]); top = part == 1
    col = np.where(top[..., None], hexed(c['top']), hexed(c['bottom'])).astype(np.float32); arm = x > sh[0] - .05
    if 'sleeve' in c: # a T-shirt over a long-sleeved one: the other colour below the middle of the upper arm, and at the hem
        cut = sh[1] + (el[1] - sh[1]) * .62 + .10 * (noise(p, .8, seed) - .5); under = top & arm & (p[..., 1] < cut); col[under] = hexed(c['sleeve']); edge = top & arm; o = o * np.where(edge, 1 - .55 * np.exp(-((p[..., 1] - cut + .035) / .035) ** 2), 1)
    if 'inner' in c: col[piece == c['inner']] = hexed(c['shirt']) # what shows between the two halves of an open jacket
    if 'print' in c: # what is left of a faded print on the chest
        q = np.hypot(p[..., 0] / .95, (p[..., 1] - sh[1] + .75) / .58); m = top & (p[..., 2] > .3) & ~arm; ink = ramp(rough(p, .12, seed + 3), .42, .60) * ramp(q, 1.05, .9) * m; bars = (np.floor((p[..., 1]) / .24) % 2 == 0) & (np.sin(p[..., 0] * 17 + 3 * np.floor(p[..., 1] / .24)) > -.55); col = col * (1 - (ink * bars * .75)[..., None]) + hexed(c['print']) * (ink * bars * .75)[..., None]
    if c.get('pouch'): # the pocket of a hooded jersey, and its two cords
        b = p[..., 1] - hip; edge = np.interp(b, [.45, 1.05, 1.95], [1.12, 1.12, .70]); q = np.minimum(np.abs(np.abs(p[..., 0]) - edge) + 9 * ((b < .45) | (b > 1.95)), np.abs(b - 1.95) + 9 * (x > .72)); front = top & (p[..., 2] > .2) & ~arm; o = o * np.where(front, 1 - .42 * np.exp(-(q / .035) ** 2) + .10 * np.exp(-((q - .07) / .04) ** 2), 1)
        cord = front & (np.abs(x - .30 - .03 * np.sin(p[..., 1] * 4)) < .035) & (p[..., 1] > sh[1] - .75); shade = front & (np.abs(x - .37) < .05) & (p[..., 1] > sh[1] - .80); o = np.where(shade, o * .8, o); col[cord] = [.56, .54, .50]
    if 'stripe' in c: m = top & ((p[..., 1] - sh[1]) % .62 < .20); col[m] = col[m] * .4 + hexed(c['stripe']) * .6
    bump = lambda size, n: np.clip((rough((p + [.05, .10, .04]) * [1, .75, 1], size, seed + n, 2) - rough(p * [1, .75, 1], size, seed + n, 2)) * size * 4.5, -1, 1) # slept in: soft folds, lit from above, most of all at knees and elbows
    bend = np.maximum(ramp(np.abs(p[..., 1] - knee[1]), 1.5, .2) * ~top, ramp(np.abs(p[..., 1] - el[1]), 1.1, .2) * top * arm); o = o * (1 + (.26 + .20 * bend) * bump(.95, 11) + .16 * bump(.42, 14))
    y = o[..., None] * col / .78; g = y @ np.array([.3, .59, .11], np.float32); y = (y * .66 + g[..., None] * .34 * np.array([1.06, .99, .86])); f = np.ones(p.shape[:2], np.float32) # washed out, and never quite white
    fade = ramp(nor[..., 1], .1, .9) * top + ramp(nor[..., 2], .3, 1) * ramp(p[..., 1], knee[1] - .6, knee[1] + 1.2) * ~top * .8; y = y * (1 - .22 * fade[..., None]) + .22 * fade[..., None] * (y.mean(-1, keepdims=True) * .6 + .28) # sun and wear on shoulders, thighs and knees
    f *= 1 - .30 * ramp(rough(p, 2.2, seed), .42, .72); f *= 1 - .20 * ramp(rough(p, .7, seed + 1), .45, .75) # grime overall
    tint = np.ones(p.shape[:2] + (3,), np.float32); soil = np.array([.56, .48, .39], np.float32)
    def dirt(m, k): nonlocal tint; tint = tint * (1 - (np.clip(m, 0, 1) * k)[..., None] * (1 - soil))
    jag = .9 * (rough(p, .55, seed + 2) - .5); d = c.get('dirt', .8)
    dirt(ramp(p[..., 1] + jag, ank + 1.35, ank + .1) * ~top, 1.05 * d) # trouser legs, from the ground up
    dirt(ramp(np.hypot(x - knee[0], (p[..., 1] - knee[1] - .05) * .8) + jag * .5, .75, .15) * ~top * (nor[..., 2] > -.1), .75 * d)
    dirt(ramp(-nor[..., 2], .2, .8) * ramp(np.abs(p[..., 1] - hip - .25) + jag * .5, 1.0, .3) * ~top, .75 * d) # where they sit
    dirt(ramp(p[..., 1] - wr[1] + jag * .4, .85, .1) * top * arm, .9 * d); dirt(ramp(np.hypot(p[..., 1] - el[1], 0) + jag * .4, .55, .1) * top * arm * (nor[..., 2] < .3), .6 * d) # cuffs and elbows
    dirt(ramp(p[..., 1] - hip + jag * .6, 1.6, .5) * top * ~arm, .55 * d)
    r = np.random.default_rng(seed); cand = p[on]
    for i in range(c.get('stains', 14)):
        at = cand[r.integers(len(cand))]; size = r.uniform(.22, .75); q = np.linalg.norm(p - at, axis=-1) / size + .7 * (rough(p, .28, seed + 20 + i) - .5); m = ramp(q, 1, .72); rim = np.exp(-((q - .93) / .07) ** 2); tint *= 1 - (m * r.uniform(.25, .65))[..., None] * (1 - np.array([.60, .52, .43])); f *= 1 - .20 * rim
    out = y * f[..., None] * tint
    for (yy, zz, side, w, t, where) in c.get('holes', []): # torn at knee or elbow, with the skin and the pale threads of the edge
        o_ = knee if where == 'knee' else el; at = o_ * [side, 1, 1]; m0 = (np.sign(p[..., 0]) == side) & (top if where == 'elbow' else ~top) & ((nor[..., 2] > 0) if where == 'knee' else (nor[..., 2] < .2))
        q = np.hypot((p[..., 0] - at[0]) / w, (p[..., 1] - at[1] - yy) / t) + .55 * (rough(p, .16, seed + 60, 2) - .5); q = np.where(m0, q, 9); hole = ramp(q, 1.0, .93); fray = np.exp(-((q - 1.08) / .10) ** 2) * (.4 + .6 * noise(p * [3, .4, 3], .05, 4))
        out = out * (1 - fray[..., None] * .55) + fray[..., None] * .55 * np.array([.66, .64, .60]); skin = np.array(c['skin']) / 255 * .72 * (.75 + .25 * noise(p, .3, 8))[..., None]; out = out * (1 - hole[..., None]) + skin * hole[..., None]
    torn = np.full(p.shape[:2], 9.); low = cand[part[on] == 2][:, 1].min(); hem = cand[(part[on] == 1) & (np.abs(cand[:, 0]) < sh[0] - .3)][:, 1].min() if (part[on] == 1).any() else -99
    if c.get('ragged', 1): torn = np.minimum(np.where(~top, p[..., 1] - low, 9), np.where(top & ~arm, p[..., 1] - hem, 9)) # hems that have come undone
    cut = .34 * c.get('ragged', 1) * ramp(noise(p * [1, .12, 1], .16, seed + 31), .45, .95) * ramp(noise(p, .9, seed + 32), .30, .60); return np.clip(out * (1 - .35 * np.exp(-(np.clip(torn - cut, 0, 9) / .06) ** 2))[..., None], 0, 1), np.where(torn < cut, 0., 1.)
def weave(kind, c, size, seed):
    """pictures for shells: knitting, a printed cloth, a blanket, hair. size is (down, across)"""
    H, W = size; y, x = np.mgrid[0:H, 0:W]; u = x / W; v = y / H; P = np.stack([u * 4, v * 4, 0 * u], -1); r = np.random.default_rng(seed); a = np.ones((H, W))
    if kind == 'knit':
        o = .74 + .20 * np.cos(u * 2 * np.pi * 24) * (1 - .25 * np.cos(v * 2 * np.pi * 34)) + .05 * r.standard_normal((H, W)); col = np.ones((H, W, 3)) * hexed(c[0])
        if len(c) > 1: m = (v > .22) & (v < .36); col[m] = hexed(c[1]); m = (v > .44) & (v < .50); col[m] = hexed(c[-1])
    elif kind == 'print':
        o = .82 + .05 * r.standard_normal((H, W)); col = np.ones((H, W, 3)) * hexed(c[0]); gx = (u * 9) % 1 - .5; gy = (v * 9 + .5 * (np.floor(u * 9) % 2)) % 1 - .5; q = np.hypot(gx, gy); m = (q < .26) & (q > .13) | (q < .06); col[m] = hexed(c[0]) * .45 + hexed(c[1]) * .55; m = np.abs(gx) + np.abs(gy) > .86; col[m] = hexed(c[0]) * .4 + hexed(c[2]) * .6
    elif kind == 'blanket':
        o = .78 + .05 * np.sin(x * 1.9) * np.sin(y * 1.9) + .035 * r.standard_normal((H, W)); col = np.ones((H, W, 3)) * hexed(c[0])
        for at, w, k in ((.80, .012, 2), (.86, .030, 1), (.92, .012, 2)): m = np.abs(v - at + .006 * np.sin(u * 21)) < w; col[m] = hexed(c[0]) * .35 + hexed(c[k]) * .65
    elif kind == 'plain': o = .80 + .06 * r.standard_normal((H, W)) + .06 * np.sin(u * 90) * (rough(P, .5, seed) - .3); col = np.ones((H, W, 3)) * hexed(c[0])
    elif kind == 'beard':
        s = nd.gaussian_filter(r.standard_normal((H, W)), (2.6, .5)); s = s / s.std(); o = np.clip(.60 + .10 * s, .25, 1); col = np.ones((H, W, 3))
    if kind != 'beard':
        o = o * (1 - .34 * ramp(rough(P, .9, seed + 3), .42, .72)) * (1 - .28 * ramp(rough(P, .25, seed + 4), .5, .8)); g = col @ np.array([.3, .59, .11]); col = col * .72 + g[..., None] * .28 * np.array([1.06, .99, .86])
        if kind == 'blanket': fray = .05 * noise(np.stack([u * 60, 0 * u, 0 * u], -1), 1, seed) * ramp(noise(np.stack([u * 7, 0 * u, 0 * u], -1), 1, seed + 1), .3, .7); a = np.where((v > 1 - fray) | (np.minimum(u, 1 - u) < .02 * noise(np.stack([v * 40, 0 * u, 0 * u], -1), 1, seed + 2)), 0., 1.); o = o * (1 - .35 * ramp(v, .72, 1) * ramp(rough(P, .5, seed + 6), .3, .6))
    return np.clip(o[..., None] * col * (1.25 if kind != 'beard' else 1), 0, 1), a

# ---------------------------------------------------------------- one person
def build(name, c):
    v = relax(morph(c)); big = relax(morph({**c, **c.get('loose', {})})); g = c['g']; h = Head(v); age = c.get('scan', 'middleage'); K = []; parts = []
    big = big + np.array([0, J(v, 'neck01')[1] - J(big, 'neck01')[1], J(v, 'neck01')[2] - J(big, 'neck01')[2]])
    atlas = np.zeros((1024, 1024, 4), np.uint8)
    def add(kind, p, f, uv, part, w, n=None): parts.append((p, f, uv, part if np.ndim(part) else np.full(len(p), part), w, n)); K.append(kind)
    def shell(kind, made, part, box): # box: where its picture lies, as x, y, width, height in texels
        p, f, uv, w = made; f, n = outward(p, f, h.mid if kind == 'wrap' else np.array([0, p[:, 1].mean(), p[:, 2].mean()])); x, y, a, b = box; q = np.stack([(x + 2 + uv[:, 0] * (a - 4)) / 1024, (y + 2 + uv[:, 1] * (b - 4)) / 1024], -1); add(kind, p, f, q[f], part, w, n)
    def put(box, pic, a=None): x, y, w, hh = box; atlas[y:y + hh, x:x + w, :3] = (np.clip(pic, 0, 1) * 255).astype(np.uint8); atlas[y:y + hh, x:x + w, 3] = 255 if a is None else (np.clip(a, 0, 1) * 255).astype(np.uint8)
    BIG = (512, 512, 352, 352); LEFT = (512, 864, 176, 160); RIGHT = (688, 864, 176, 160)
    # cloth
    clo = Proxy(D + f"/clothes/{c['clo']}/{c['clo']}"); sh = Proxy(D + f"/clothes/{c['shoe']}/{c['shoe']}") if c.get('shoe') else None; prx = Proxy(D + '/proxymeshes/' + ('female1605/female1605' if g == 'female' else 'male1591/male1591'), 'proxy')
    ank = J(v, 'foot.L')[1] + .12; hid = clo.dele | (sh.dele & ~((v[:, 1] > ank - .25) if c.get('nosock') else np.zeros(NV, bool)) if sh else False); cv = clo.fit(big); cc = comp(clo.f, len(cv)); hipY = J(v, 'upperleg01.L')[1]
    low = {r: cv[cc == r][:, 1].mean() < hipY + .3 for r in np.unique(cc)}; own = np.searchsorted(np.unique(cc), cc); pv = np.where(own == c['upper'], 1, 2) if 'upper' in c else np.where([low[r] for r in cc], 2, 1); cn = vnorm(cv, clo.f); cuv = np.stack([clo.uv[clo.fu][..., 0], 1 - clo.uv[clo.fu][..., 1]], -1); fp = pv[clo.f].min(1)
    keep = np.ones(len(clo.f), bool)
    if c.get('skirt'): keep = ~((fp == 2) & (cv[clo.f][..., 1].mean(1) > J(v, 'lowerleg01.L')[1] + .3)) # what the skirt hides
    at = np.concatenate([cv[clo.f], cn[clo.f], np.repeat(np.stack([fp, own[clo.f[:, 0]]], -1)[:, None], 4, 1).astype(float)], -1); A, on = spread(cuv, at, 512); A = grown(A, on); pos, nor, part, piece = A[..., :3], A[..., 3:6], np.round(A[..., 6]).astype(int), np.round(A[..., 7]).astype(int)
    ct = img(f"clothes/{c['clo']}/{c['clo']}_diffuse.png"); a = np.asarray(ct).astype(np.float32); y = a[..., :3] @ np.array([.3, .59, .11], np.float32) / 255; aop = D + f"/clothes/{c['clo']}/{c['clo']}_ao.png"
    if os.path.exists(aop): y = y * (.35 + .65 * np.asarray(Image.open(aop).convert('L').resize(ct.size)).astype(np.float32) / 255)
    H, W = y.shape
    for (x0, y0, x1, y1) in c.get('logo', []): # the badge on the chest goes
        X0, Y0, X1, Y1 = int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H); dx, dy = int(c['clone'][0] * W), int(c['clone'][1] * H); src = y[Y0 + dy:Y1 + dy, X0 + dx:X1 + dx]; gx, gy = np.meshgrid(np.linspace(-1, 1, X1 - X0), np.linspace(-1, 1, Y1 - Y0)); m = np.clip((1 - np.hypot(gx, gy)) / .12, 0, 1); reg = y[Y0:Y1, X0:X1]; ring = (m > 0) & (m < .5); y[Y0:Y1, X0:X1] = reg * (1 - m) + src * np.median(reg[ring]) / np.median(src[ring]) * m
    ys = np.asarray(Image.fromarray((np.clip(y, 0, 1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS)).astype(np.float32) / 255; o = ys.copy()
    for q in (1, 2):
        m = on & (part == q)
        if m.any(): s = part == q; o[s] = np.clip(.78 + (ys[s] / np.median(ys[m]) - 1) * .78, .10, 1.15)
    for q, k in c.get('soft', {}).items(): m = on & (piece == q); s = piece == q; o[s] = np.clip(.78 + (nd.gaussian_filter(ys, .7)[s] / np.median(ys[m]) - 1) * .78 * k, .10, 1.15) # stripes that have been washed out
    pic, a = paint_cloth(grown(o, on), pos, nor, part, piece, on, c, v); put((0, 512, 512, 512), grown(pic, on), grown(a, on)); add('clo', cv, clo.f[keep], np.stack([cuv[keep][..., 0] * .5, .5 + cuv[keep][..., 1] * .5], -1), pv, clo.weights(G15), None)
    # shoes
    if sh:
        sv = sh.fit(v); st = np.asarray(img(f"clothes/{c['shoe']}/{c['shoe']}_diffuse.png").convert('RGB').resize((160, 160), Image.LANCZOS)).astype(np.float32) / 255; suv = np.stack([sh.uv[sh.fu][..., 0], 1 - sh.uv[sh.fu][..., 1]], -1)
        B, hit = spread(suv, sv[sh.f], 160); B = grown(B, hit); k = c.get('scuff', .8); m = ramp(rough(B, .35, c['seed'] + 7), .35, .65); y0 = sv[:, 1].min(); st = st * hexed(c.get('leather', 0xd8d4cc)); pale = st.mean(-1, keepdims=True); st = st * .7 + pale * .3; m = (.30 + .55 * m) * k; st = st * (1 - m[..., None]) + m[..., None] * np.array([.36, .31, .25]) * (.4 + pale); st *= (1 - .5 * k * ramp(B[..., 1], y0 + .55, y0 + .05))[..., None]; put((864, 512, 160, 160), st)
        if c.get('nosock'): kp = sv[sh.f][..., 1].min(1) < ank; sh.f = sh.f[kp]; suv = suv[kp]
        add('shoe', sv, sh.f, np.stack([(864 + suv[..., 0] * 160) / 1024, (512 + suv[..., 1] * 160) / 1024], -1), 3, sh.weights(G15))
    elif c.get('slops'):
        put((864, 512, 160, 160), np.ones((160, 160, 3)) * hexed(c['slops']))
        for S in 'LR': p, f, uv, w = slops(v, S); f, n = outward(p, f, p[:18].mean(0) - [0, .05, 0]); add('shoe', p, f, ((864 + 80) / 1024, (512 + 80) / 1024) + 0 * uv[f], 3, w, n)
    # the body, just inside the cloth
    bv = prx.fit(v); bn = vnorm(v, bodyF); pn = (bn[prx.ref] * prx.w[..., None]).sum(1); ln = np.linalg.norm(pn, axis=1, keepdims=True); pn = np.where(ln > .25, pn / np.maximum(ln, 1e-6), vnorm(bv, prx.f)); hb = hid[prx.ref].all(1); kp = ~hb[prx.f].all(1)
    uv = prx.uv[prx.fu]; px = uv[..., 0] * 2048; py = (1 - uv[..., 1]) * 2048; head = (px.min(1) >= HEADBOX[0]) & (py.min(1) >= HEADBOX[1]) & (py.max(1) <= HEADBOX[3]); U = np.stack([.5 + uv[..., 0] * .5, (1 - uv[..., 1]) * .5], -1); U2 = np.stack([(px - HEADBOX[0]) / (HEADBOX[2] - HEADBOX[0]) * .5, (py - HEADBOX[1]) / (HEADBOX[3] - HEADBOX[1]) * .5], -1); U = np.where(head[:, None, None], U2, U)
    gl = 'female' if g == 'female' else 'male'; li = np.asarray(img(f"skins/textures/{age}_lightskinned_{gl}_diffuse{c.get('sk', '')}.png")).astype(np.float32)[..., :3] / 255; dk = np.asarray(img(f'skins/textures/{age}_darkskinned_{gl}_diffuse.png')).astype(np.float32)[..., :3] / 255
    k = c['tone']; skin = np.exp(np.log(li + .02) * (1 - k) + np.log(dk + .02) * k) - .02; fc = np.median(skin[900:1200, 1700:1960].reshape(-1, 3), 0); skin = np.clip(skin * (np.array(c['skin']) / 255 / fc), 0, 1); si = Image.fromarray((skin * 255).astype(np.uint8)); S = np.zeros((1024, 1024, 3), np.float32)
    S[0:512, 0:512] = np.asarray(si.crop(HEADBOX).resize((512, 512), Image.LANCZOS)) / 255.; S[0:512, 512:1024] = np.asarray(si.resize((512, 512), Image.LANCZOS)) / 255.
    A, on = spread(U, np.concatenate([bv[prx.f], pn[prx.f]], -1), 1024); A = grown(A[:512], on[:512]); S = paint_skin(S[:512], A[..., :3], A[..., 3:], on[:512], h, c, v); put((0, 0, 1024, 512), S)
    bw = prx.weights(G15); inn = bv - pn * (.06 * np.clip(1 - (bw[:, 2] + bw[:, 5] + bw[:, 8] + bw[:, 11] + bw[:, 14]) * 2, 0, 1))[:, None]; add('body', inn, prx.f[kp], U[kp], 0, bw, pn)
    # eyes, brows and hair
    e = Proxy(D + '/eyes/low-poly/low-poly'); et = np.asarray(img(f"eyes/materials/{c.get('eye', 'brown')}_eye.png").resize((128, 128), Image.LANCZOS)).astype(np.float32)[..., :3] / 255; lum = et @ np.array([.3, .59, .11]); sat = ramp(et.max(-1) - et.min(-1), .08, .30)[..., None]; et = et * np.array([.92, .86, .79]) * (1 - sat) + sat * (lum[..., None] * ([.95, .78, .62] if c.get('eye', 'brown') == 'brown' else [.80, .92, 1.02])); put((864, 672, 128, 128), et) # tired eyes are not white
    add('eye', e.fit(v), e.f, np.stack([(864 + e.uv[e.fu][..., 0] * 128) / 1024, (672 + (1 - e.uv[e.fu][..., 1]) * 128) / 1024], -1), 5, e.weights(G15))
    bp = f"eyebrows/{c.get('brow', 'eyebrow009')}"; b = Proxy(D + f"/{bp}/{c.get('brow', 'eyebrow009')}"); tx = [x for x in os.listdir(D + '/' + bp) if x.endswith('.png')][0]; bi = np.asarray(img(bp + '/' + tx).resize((160, 160), Image.LANCZOS)).astype(np.float32) / 255; put((864, 800, 160, 160), np.full((160, 160, 3), .59), nd.gaussian_filter(bi[..., 3], .8) * .82); add('brow', b.fit(v), b.f, np.stack([(864 + b.uv[b.fu][..., 0] * 160) / 1024, (800 + (1 - b.uv[b.fu][..., 1]) * 160) / 1024], -1), 4, b.weights(G15))
    if c.get('hair'):
        hh = Proxy(D + f"/hair/{c['hair']}/{c['hair']}"); hv = hh.fit(v); t = [x for x in os.listdir(D + '/hair/' + c['hair']) if x.endswith('_diffuse.png')][0]; im = np.asarray(img(f"hair/{c['hair']}/{t}")).astype(np.float32) / 255; al = im[..., 3]; yy = im[..., :3] @ np.array([.3, .59, .11], np.float32); yy = np.clip(.6 * (yy / np.median(yy[al > .5])) ** 1.25, .08, 1)
        aa = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).resize((352, 352), Image.BOX)) / 255.; pa = np.asarray(Image.fromarray((np.clip(yy * al, 0, 1) * 255).astype(np.uint8)).resize((352, 352), Image.BOX)) / 255.; col = grown(np.where(aa > .02, pa / np.maximum(aa, .02), 0), aa > .1); put(BIG, np.repeat(col[..., None], 3, -1), aa); n = hv - h.mid; n /= np.linalg.norm(n, axis=1, keepdims=True)
        add('hair', hv, hh.f, np.stack([(512 + hh.uv[hh.fu][..., 0] * 352) / 1024, (512 + (1 - hh.uv[hh.fu][..., 1]) * 352) / 1024], -1), 4, h.weights(hv, .3, 1.2), n)
    if c.get('beard'):
        pic, a = weave('beard', None, (160, 176), c['seed']); q, x = np.mgrid[0:160, 0:176]; ang = (x / 176 - .5) * 2.9; yy = h.mouth[1] + .5 - q / 160 * 1.5; r = h.rx + .1; P = np.stack([r * np.sin(ang), yy, h.cz - .2 + r * np.cos(ang) * 1.5], -1); m = beardly(h, P, .3); a = ramp(m + .8 * (noise(np.stack([ang * 16, yy * 1.8, 0 * yy], -1), .25, 3) - .5), .22, .70) * .95; put(LEFT, pic, a); f = prx.f[head]; shell('beard', beard(h, bv, f, pn, c['beard']), 4, LEFT)
    # what they put on over it
    for kind, col in c.get('on', {}).items():
        if kind == 'beanie': put(RIGHT, weave('knit', col, (160, 176), c['seed'])[0]); shell('wrap', beanie(h, c.get('slouch', .16)), 6, RIGHT)
        if kind == 'hood': put(BIG, weave('plain', col, (352, 352), c['seed'])[0]); shell('wrap', hood(h, neckline(cv, clo.f[fp == 1], h)), 6, BIG)
        if kind == 'doek': put(RIGHT, weave('print', col, (160, 176), c['seed'])[0]); shell('wrap', doek(h), 6, RIGHT)
        if kind == 'blanket': put(BIG, *weave('blanket', col, (352, 352), c['seed'])); held = clo.weights(G15)[:, [4, 5, 7, 8]].sum(1) < .3; shell('blanket', blanket(h, cv[held], hipY - .55), 6, BIG)
        if kind == 'skirt': put(BIG, weave('plain', col, (352, 352), c['seed'])[0]); held = clo.weights(G15)[:, 3:9].sum(1) < .3; shell('blanket', skirt(v, cv[held & (cv[:, 1] < hipY + 1.6)], J(v, 'foot.L')[1] + 1.3), 6, BIG)
    # assemble, in metres
    V = np.concatenate([p[0] for p in parts]) * .1; off = np.cumsum([0] + [len(p[0]) for p in parts]); F = np.concatenate([p[1] + o for p, o in zip(parts, off)]); UV = np.concatenate([p[2] for p in parts]); PT = np.concatenate([p[3] for p in parts]); WT = np.concatenate([p[4] for p in parts]); PI = np.concatenate([np.full(len(p[0]), i) for i, p in enumerate(parts)]); N = np.concatenate([p[5] if p[5] is not None else vnorm(p[0], p[1]) for p in parts]); gy = V[np.unique(F)][:, 1].min(); V[:, 1] -= gy
    def P(b, e='head'): r = J(v, b, e) * .1; r[1] -= gy; return r
    q = [(P('upperleg01.L') + P('upperleg01.R')) / 2, (P('upperarm01.L') + P('upperarm01.R')) / 2 * np.array([0, 1, 1]) + np.array([0, .03, 0]), h.mid * .1 - np.array([0, gy, 0])]
    for s in 'RL': q += [P('upperleg01.' + s), P('lowerleg01.' + s), P('foot.' + s)]
    for s in 'RL': q += [P('upperarm01.' + s), P('lowerarm01.' + s), P('wrist.' + s)]
    np.savez(OUT + f'/{name}.npz', V=V, F=F, UV=UV, PT=PT, WT=WT, PI=PI, N=N, q=np.array(q), KD=np.array(K)); Image.fromarray(atlas).save(OUT + f'/{name}.png'); print(name, len(F), 'h', round(V[:, 1].max(), 2), K, flush=True)
if __name__ == '__main__':
    for n, c in ROUGH.items():
        if not only or n in only: build(n, c)
