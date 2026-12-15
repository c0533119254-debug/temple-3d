#!/usr/bin/env python3
"""166.0 · ממלא מחדש את שלושת מודלי הגובה (DEM, DEM2, DEM3) שב-src/main/10-setup.js
ממפת הגבהים של omap.org.il (מודל קרקע חשופה, כ-8 מ׳ לפיקסל, אריחי Terrarium בזום 13).

    python3 tools/omap-dem.py <תיקיית האריחים 13-x-y.webp>

* הרשתות נשארות באותו מקום ובאותו קצב (DEM 8 מ׳, DEM2 12 מ׳), חוץ מ-DEM3: 30 מ׳ -> 15 מ׳.
* גובה בדגם = גובה מעל הים פחות OFF (735.12). זה החציון של ההפרש בין omap ל-DEM הישן
  באזור החפיפה, כדי שהר הבית וכל מה שנבנה עליו יישאר באותו גובה.
* בתוך חומות העיר העתיקה ועיר דוד (פוליגונים OLD ו-COD ב-GEO) ועד 40 מ׳ מהם נשאר הגובה הישן,
  כי שם יש עבודה ידנית רבה (רחבת הכותל, שער יפו, רחוב דוד, מעלות הרב גץ). בין 40 ל-120 מ׳ מעבר הדרגתי.
"""
import base64, json, math, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SETUP = os.path.join(ROOT, "src", "main", "10-setup.js")
OFF = 735.12
LON0, LAT0 = 35.2354, 31.7780
KEEP, RAMP = 40.0, 120.0
TILES = sys.argv[1]

src = open(SETUP, encoding="utf-8").read()
GEO = json.loads(re.search(r"const GEO=(\{.*?\});", src).group(1))
POLYS = [GEO["OLD"], GEO["COD"]]

PAT = r'(const {name}=\(function\(\)\{{const b=atob\(")([^"]+)("\).*?return\{{a:new Int16Array\(u\.buffer\),)x0:(-?[\d.]+),n0:(-?[\d.]+),st:([\d.]+),nx:(\d+),nn:(\d+)(\}})'


def grab(name):
    m = re.search(PAT.format(name=name), src)
    a = np.frombuffer(base64.b64decode(m.group(2)), dtype="<i2").astype(float) / 10
    x0, n0, st, nx, nn = float(m.group(4)), float(m.group(5)), float(m.group(6)), int(m.group(7)), int(m.group(8))
    return m, dict(a=a.reshape(nn, nx), x0=x0, n0=n0, st=st, nx=nx, nn=nn)


def at(d, x, n):
    fx = np.clip((x - d["x0"]) / d["st"], 0, d["nx"] - 1.001)
    fn = np.clip((n - d["n0"]) / d["st"], 0, d["nn"] - 1.001)
    i, j = fx.astype(int), fn.astype(int)
    tx, tn = fx - i, fn - j
    a = d["a"]
    return (a[j, i] * (1 - tx) + a[j, i + 1] * tx) * (1 - tn) + (a[j + 1, i] * (1 - tx) + a[j + 1, i + 1] * tx) * tn


_T = {}


def tile(x, y):
    if (x, y) not in _T:
        a = np.asarray(Image.open(os.path.join(TILES, f"13-{x}-{y}.webp")).convert("RGB")).astype(float)
        _T[(x, y)] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return _T[(x, y)]


def omap(x, n):
    lon = LON0 + x / 94630
    lat = LAT0 + n / 110574
    N = 8192
    fx = (lon + 180) / 360 * N
    r = np.radians(lat)
    fy = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * N
    out = np.empty_like(x)
    tx, ty = fx.astype(int), fy.astype(int)
    for key in set(zip(tx.ravel(), ty.ravel())):
        sel = (tx == key[0]) & (ty == key[1])
        e = tile(*key)
        px = (fx[sel] - key[0]) * 512
        py = (fy[sel] - key[1]) * 512
        i = np.minimum(px.astype(int), 510)
        j = np.minimum(py.astype(int), 510)
        u, v = px - i, py - j
        out[sel] = e[j, i] * (1 - u) * (1 - v) + e[j, i + 1] * u * (1 - v) + e[j + 1, i] * (1 - u) * v + e[j + 1, i + 1] * u * v
    return out - OFF


def poly_dist(x, n, P):
    """distance to polygon (0 inside)."""
    P = np.asarray(P, float)
    best = np.full(x.shape, np.inf)
    inside = np.zeros(x.shape, bool)
    for k in range(len(P)):
        a, b = P[k], P[(k + 1) % len(P)]
        vx, vn = b[0] - a[0], b[1] - a[1]
        L2 = vx * vx + vn * vn or 1
        t = np.clip(((x - a[0]) * vx + (n - a[1]) * vn) / L2, 0, 1)
        best = np.minimum(best, np.hypot(x - a[0] - vx * t, n - a[1] - vn * t))
        cond = ((a[1] > n) != (b[1] > n)) & (x < (b[0] - a[0]) * (n - a[1]) / ((b[1] - a[1]) or 1e-9) + a[0])
        inside ^= cond
    best[inside] = 0
    return best


def keep_w(x, n):
    d = np.minimum.reduce([poly_dist(x, n, P) for P in POLYS])
    q = np.clip((RAMP - d) / (RAMP - KEEP), 0, 1)
    return q * q * (3 - 2 * q)


def rebuild(name, new_st=None):
    global src
    m, d = grab(name)
    st = new_st or d["st"]
    x1 = d["x0"] + (d["nx"] - 1) * d["st"]
    n1 = d["n0"] + (d["nn"] - 1) * d["st"]
    nx = int(round((x1 - d["x0"]) / st)) + 1
    nn = int(round((n1 - d["n0"]) / st)) + 1
    xs = d["x0"] + np.arange(nx) * st
    ns = d["n0"] + np.arange(nn) * st
    X, N = np.meshgrid(xs, ns)
    old = at(d, X, N)
    new = omap(X, N)
    w = keep_w(X, N)
    v = old * w + new * (1 - w)
    q = np.round(v * 10).astype("<i2")
    b64 = base64.b64encode(q.tobytes()).decode()
    rep = f'{m.group(1)}{b64}{m.group(3)}x0:{m.group(4)},n0:{m.group(5)},st:{st:g},nx:{nx},nn:{nn}{m.group(9)}'
    src = src[: m.start()] + rep + src[m.end():]
    ch = np.abs(v - old)
    print(f"{name}: {nx}x{nn} st {st:g}  kept {np.mean(w>0.999)*100:.0f}%  change mean {ch.mean():.2f} m  p90 {np.percentile(ch,90):.2f}  max {ch.max():.1f}  {len(b64)//1024} KB")


rebuild("DEM")
rebuild("DEM2")
rebuild("DEM3", 15)
open(SETUP, "w", encoding="utf-8").write(src)
