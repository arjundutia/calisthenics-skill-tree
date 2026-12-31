"""Draws the wood and moss textures in img/. Only needed if you want to change them.

    pip install numpy scipy pillow
    python3 tools/make_textures.py
"""
import base64
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

OUT = Path(__file__).resolve().parent.parent / "img"
rng = np.random.default_rng(7)


def noise(h, w, sy, sx):
    """Smooth random field from 0 to 1 that tiles on every side."""
    n = gaussian_filter(rng.standard_normal((h, w)), (sy, sx), mode="wrap")
    lo, hi = np.percentile(n, [1, 99])
    return np.clip((n - lo) / (hi - lo), 0, 1)


def ramp(t, *stops):
    """Blend along a list of hex colors."""
    cols = np.array([[int(s[i:i + 2], 16) for i in (1, 3, 5)] for s in stops], float)
    x = np.clip(t, 0, 1) * (len(cols) - 1)
    i = np.minimum(x.astype(int), len(cols) - 2)
    f = (x - i)[..., None]
    return cols[i] * (1 - f) + cols[i + 1] * f


def step(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def light(height, strength):
    """Relief shading from the top left."""
    gy = np.roll(height, -1, 0) - np.roll(height, 1, 0)
    gx = np.roll(height, -1, 1) - np.roll(height, 1, 1)
    return np.clip(1 - (gx + gy) * strength, 0.45, 1.6)[..., None]


def moss_color(h, w):
    tuft = 0.5 * noise(h, w, 1.3, 1.3) + 0.3 * noise(h, w, 4, 4) + 0.2 * noise(h, w, 14, 14)
    return ramp(tuft * 1.15 - 0.08, "#1c2a10", "#34491b", "#4d6526", "#6d8436"), tuft


def bark():
    """Forest-floor background: long bark ridges with moss in the hollows."""
    n = 900
    ridge = np.abs(noise(n, n, 60, 7) - 0.5) * 2
    fine = noise(n, n, 16, 1.6)
    height = 0.65 * ridge + 0.35 * fine
    img = ramp(height, "#120d08", "#241a10", "#34271a", "#443523") * light(height, 1.6)
    moss, tuft = moss_color(n, n)
    where = step(noise(n, n, 60, 60) * 0.75 + (1 - ridge) * 0.25 + tuft * 0.15, 0.58, 0.76)[..., None]
    img = img * (1 - where) + moss * 0.62 * light(tuft, 1.2) * where
    save(img, "bark", quality=62)


def plank():
    """Long grain for the header and side panel."""
    h, w = 700, 700
    grain = 0.6 * noise(h, w, 90, 3) + 0.4 * noise(h, w, 40, 1)
    save(ramp(grain, "#21180f", "#2a1f14", "#302417") * light(grain, 0.35), "plank", quality=60)


def disc(name, stops, moss=0.0, rings=11, opacity=1.0):
    """A slice of a branch: growth rings, a few cracks, a bark rim, optional moss."""
    n = 288
    y, x = np.mgrid[:n, :n] - (n - 1) / 2
    ang = np.arctan2(y, x)
    wob = sum(rng.uniform(0.004, 0.02) * np.cos(k * ang + rng.uniform(0, 6.28)) for k in range(2, 9))
    r = np.hypot(x, y) / (n / 2)
    edge = r / (0.965 + wob * 0.9)
    rr = np.hypot(x - rng.uniform(-9, 9), y - rng.uniform(-9, 9)) / (n / 2) * (1 + wob * 2) + (noise(n, n, 12, 12) - 0.5) * 0.035
    ring = (0.5 + 0.5 * np.sin(rr * rings * 6.28)) ** 3
    grain = noise(n, n, 1, 1)
    img = ramp(0.72 - ring * 0.42 + (grain - 0.5) * 0.22 + (noise(n, n, 30, 30) - 0.5) * 0.3, *stops)
    for _ in range(4):  # drying cracks, from the rim inward
        a, start = rng.uniform(-3.1, 3.1), rng.uniform(0.62, 0.8)
        off = np.abs((ang - a + 3.1416) % 6.2832 - 3.1416) * r
        img *= (1 - 0.6 * step(r, start, 0.95) * (1 - step(off, 0.004, 0.02)))[..., None]
    if moss:
        green, tuft = moss_color(n, n)
        cover = step(noise(n, n, 16, 16) * 0.55 + edge * 0.55 + moss, 0.75, 1.0)[..., None]
        img = img * (1 - cover) + green * light(tuft, 1.3) * cover
    rim = step(edge, 0.865, 0.9)[..., None]
    rough = noise(n, n, 2.2, 2.2)
    img = img * (1 - rim) + ramp(rough, "#150e08", "#2f2215", "#4a3823") * light(rough, 1.2) * rim
    green, tuft = moss_color(n, n)  # every rim carries a little moss
    cling = (step(noise(n, n, 20, 20), 0.5, 0.68) * step(edge, 0.85, 0.92))[..., None]
    img = img * (1 - cling) + green * light(tuft, 1.2) * cling
    alpha = (1 - step(edge, 0.975, 1.0)) * 255 * opacity
    save(np.dstack([img, alpha]), name, quality=78)


def worn():
    """Mask for the difficulty rims, so they look like old flaking paint. Only its transparency matters.

    Written into css/worn.css, because browsers refuse mask files when index.html is opened from disk.
    """
    n = 160
    flake = 0.6 * noise(n, n, 1.4, 1.4) + 0.4 * noise(n, n, 5, 5)
    alpha = 120 + 135 * step(flake, 0.2, 0.46)
    out = BytesIO()
    Image.fromarray(np.dstack([np.zeros((n, n, 3)), alpha]).astype("uint8"), "RGBA").save(out, "WEBP", quality=50, alpha_quality=40, method=6)
    data = base64.b64encode(out.getvalue()).decode()
    (OUT.parent / "css" / "worn.css").write_text(f"/* Made by tools/make_textures.py */\n:root {{ --worn: url(data:image/webp;base64,{data}); }}\n")


def save(img, name, quality):
    a = np.clip(img, 0, 255).astype("uint8")
    Image.fromarray(a, "RGBA" if a.shape[2] == 4 else "RGB").save(OUT / f"{name}.webp", quality=quality, method=6)


bark()
plank()
# Skills not done yet are pale and see-through, so the solid mossy ones stand out.
disc("fresh-1", ["#b59c70", "#dcc9a0", "#f0e3c2"], opacity=0.8)
disc("fresh-2", ["#b0976b", "#d8c59b", "#ecdfbd"], rings=9, opacity=0.8)
disc("old-1", ["#948d79", "#b8b09a", "#d2cab3"], rings=12, opacity=0.34)
disc("old-2", ["#8f8874", "#b3ab95", "#cdc5ae"], rings=10, opacity=0.34)
disc("moss-1", ["#33431c", "#465a24"], moss=0.5)
disc("moss-2", ["#33431c", "#465a24"], moss=0.44)
disc("stump", ["#5d4426", "#80602f", "#977540"], rings=20)
worn()
