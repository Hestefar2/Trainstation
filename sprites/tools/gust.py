"""Paints the gust of wind that is left behind when a traveller dashes for a door.

    python3 tools/gust.py gust

Writes gust/gust.png (8 frames across, 16 directions down, each 48 x 48) and gust/gust.json.
Painted the way the textures are: four times finer, every 4 x 4 block averaged into one pixel for the in-between
shades, then brought down to a few colours. A pixel is either there or not there. Colours: the Water row and white
from palette/palette.json. Each direction is painted on its own, so nothing is ever turned in the game and the
shade stays at the bottom right.
"""
import json, math, sys, os
import numpy as np
from PIL import Image

N, SS, FRAMES, DIRS, FRAME_MS = 48, 4, 8, 16, 50
WHITE, PALE, MID, DEEP = '#FFFFFF', '#CDE4EE', '#A9CBDC', '#8DB3C8'
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
# the few colours a finished pixel may have: the four, and the steps between neighbours
BASE = [rgb(c) for c in (WHITE, PALE, MID, DEEP)]
ALLOWED = np.array([BASE[0], (BASE[0] + BASE[1]) / 2, BASE[1], (BASE[1] + BASE[2]) / 2, BASE[2], (BASE[2] + BASE[3]) / 2, BASE[3]])

clamp = lambda x: max(0.0, min(1.0, x))
ease_out = lambda x: 1 - (1 - clamp(x)) ** 2.4
ease_in = lambda x: clamp(x) ** 1.8
smooth = lambda x: clamp(x) ** 2 * (3 - 2 * clamp(x))

# Three bands, in (u, v): u along the run (he leaves towards +u), v across it (minus is the upper side on screen).
def curl(cu, cv, r0, r1, turns, side):
    """A spiral that starts under (side 1) or over (side -1) its centre, heading towards +u, and winds inwards."""
    def f(k):
        th = 2 * math.pi * turns * k; r = r0 + (r1 - r0) * k
        return cu + r * math.sin(th), cv + side * r * math.cos(th)
    return f
def band(u0, u1, v0, bow, c, share):
    """A line from u0 to u1 that bows a little, and then runs into the curl c. `share` of it is the line."""
    def f(s):
        if s < share:
            k = s / share
            return u0 + (u1 - u0) * k, v0 + bow * math.sin(math.pi * k) * (1 - k)
        return c((s - share) / (1 - share))
    return f
main_band = band(-21, 5, 3.5, -1.2, curl(5, -3.0, 6.5, 2.2, 1.3, 1), 0.44)      # the long one, rolls up into a curl
lower_band = band(-13, 13, 11.0, 1.0, curl(13, 14.2, 3.2, 1.6, 0.7, -1), 0.72)  # shorter, a small curl downwards
def upper_band(s): return -17 + 19 * s, -9.5 + 1.0 * math.sin(math.pi * s)       # a plain dash
STREAKS = [  # curve, widest radius in pixels, delay, how long it takes to shoot out, when the tail starts to follow
    (main_band, 2.0, 0.00, 0.50, 0.30),
    (lower_band, 1.5, 0.08, 0.45, 0.36),
    (upper_band, 1.25, 0.12, 0.35, 0.40),
]
SPECKS = [(-17, 8.0, 1.4, 0.05), (-20, -3.0, 1.2, 0.16), (-6, -14.0, 1.1, 0.28)]

def stamps(tau):
    """Discs (u, v, radius) that make up the gust at time tau (0 to 1)."""
    out = []
    fade = 1 - 0.45 * tau ** 3
    for curve, rmax, delay, shoot, tail_at in STREAKS:
        head = ease_out((tau - delay) / shoot)
        tail = ease_in((tau - tail_at) / (1 - tail_at)) if tau > tail_at else 0.0
        if head - tail < 0.02: continue
        steps = 420
        for i in range(steps + 1):
            x = i / steps; s = tail + (head - tail) * x
            r = rmax * fade * min(1.0, x * 3.5) ** 0.6 * min(1.0, (1 - x) * 8) ** 0.5
            if r < 0.3: continue
            u, v = curve(s); out.append((u, v, max(r, 0.5)))
    for u, v, r0, t0 in SPECKS:
        k = (tau - t0) / 0.5
        if 0 <= k < 1: out.append((u - 5 * k, v - 1.5 * k * (1 if v < 0 else -0.3), r0 * (1 - k * k) * 1.0))
    return out

def paint(tau, angle):
    """One frame, for a run in the direction `angle` on screen (0 is to the right, counter-clockwise, up is 90)."""
    du = (math.cos(angle), -math.sin(angle))                 # +u in picture coordinates (y down)
    dv = (math.sin(angle), math.cos(angle))                  # +v: to the right of the run ...
    if dv[1] < -1e-9 or (abs(dv[1]) < 1e-9 and dv[0] < 0): dv = (-dv[0], -dv[1])   # ... flipped so +v is the lower side
    S = N * SS
    yy, xx = np.mgrid[0:S, 0:S]; px = (xx + 0.5) / SS; py = (yy + 0.5) / SS
    best = np.full((S, S), 9.0); nx = np.zeros((S, S)); ny = np.zeros((S, S))
    for u, v, r in stamps(tau):
        cx = N / 2 + u * du[0] + v * dv[0]; cy = N / 2 + u * du[1] + v * dv[1]
        x0, x1 = max(0, int((cx - r - 1) * SS)), min(S, int((cx + r + 1) * SS) + 1)
        y0, y1 = max(0, int((cy - r - 1) * SS)), min(S, int((cy + r + 1) * SS) + 1)
        if x0 >= x1 or y0 >= y1: continue
        ddx = px[y0:y1, x0:x1] - cx; ddy = py[y0:y1, x0:x1] - cy
        d = np.hypot(ddx, ddy) / r
        sub = best[y0:y1, x0:x1]; m = d < sub
        sub[m] = d[m]; nx[y0:y1, x0:x1][m] = ddx[m] / r; ny[y0:y1, x0:x1][m] = ddy[m] / r
    inside = best <= 1.0
    lit = (nx + ny) * 0.7071                                 # +1 at the bottom right rim, -1 at the top left rim
    col = np.empty((S, S, 3)); col[:] = BASE[1]
    col[lit < -0.15] = BASE[0]                               # the lit upper left half: white
    col[lit > 0.45] = BASE[2]                                # the shaded rim
    col[lit > 0.80] = BASE[3]
    w = inside.astype(float)
    cover = w.reshape(N, SS, N, SS).mean(axis=(1, 3))
    summed = (col * w[..., None]).reshape(N, SS, N, SS, 3).sum(axis=(1, 3))
    avg = summed / np.maximum(cover * SS * SS, 1e-9)[..., None]
    idx = np.argmin(((avg[:, :, None, :] - ALLOWED[None, None]) ** 2).sum(-1), axis=2)
    out = np.zeros((N, N, 4), np.uint8); there = cover >= 0.5
    out[..., :3] = ALLOWED[idx].round().astype(np.uint8); out[..., 3] = there * 255
    out[~there] = 0
    return out

def build(folder):
    sheet = np.zeros((DIRS * N, FRAMES * N, 4), np.uint8)
    for d in range(DIRS):
        for f in range(FRAMES):
            sheet[d * N:(d + 1) * N, f * N:(f + 1) * N] = paint((f + 0.5) / FRAMES, d * 2 * math.pi / DIRS)
    Image.fromarray(sheet).save(os.path.join(folder, 'gust.png'))
    json.dump({
        'image': 'gust.png', 'frame': [N, N], 'frames': FRAMES, 'frameMs': FRAME_MS, 'directions': DIRS,
        'pixelsPerMetre': 32, 'metres': [N / 32, N / 32],
        'layout': 'frames run left to right, one row per direction',
        'direction': 'row k is a run at k x 22.5 degrees on the screen: 0 is to the right, 4 is up, 8 is to the left, 12 is down',
        'anchor': 'the middle of the frame is 0.6 m above the spot he left, and the sprite always faces the camera',
        'colours': [WHITE, PALE, MID, DEEP], 'plays': 'once',
    }, open(os.path.join(folder, 'gust.json'), 'w'), indent=1)
    return sheet

if __name__ == '__main__':
    build(sys.argv[1])
