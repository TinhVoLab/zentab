# Draws nine wallpaper scenes as small SVGs:  python3 wallpapers/scenes.py wallpapers
# (sen/render.js draws the three lotus ponds.) The detail lives at the edges and in the lower third;
# the middle stays quiet for the clock.
import math, random, sys
W, H = 1600, 1000

def lin(i, stops, x2=0, y2=1):
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">' + ''.join(stop(*s) for s in stops) + '</linearGradient>'
def rad(i, stops, cx=None, cy=None, r=None):
    at = f' cx="{cx}" cy="{cy}" r="{r}" gradientUnits="userSpaceOnUse"' if r else ''
    return f'<radialGradient id="{i}"{at}>' + ''.join(stop(*s) for s in stops) + '</radialGradient>'
def stop(o, c, a=1): return f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a}"' if a != 1 else '') + '/>'
def blur(n): return f'<filter id="b{n}" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="{n}"/></filter>'
GRAIN = '<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .16 0 0 0 -.03"/></filter>'
def rect(fill, y=0, h=H, extra=''): return f'<rect y="{y}" width="{W}" height="{h}" fill="{fill}" {extra}/>'
def poly(pts, fill, extra='', close=True): return f'<path d="M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + ('Z' if close else '') + f'" fill="{fill}" {extra}/>'
def wave(r, base, amp, step=25, sizes=(290, 120, 57)):
    p = [r.uniform(0, 6.28) for _ in sizes]; k = (.55, .3, .15)
    return [(x, base - amp * sum(a * math.sin(x / s + q) for a, s, q in zip(k, sizes, p))) for x in range(-25, W + 51, step)]
def land(pts, fill, extra=''): return poly([(-25, H + 20)] + pts + [(W + 25, H + 20)], fill, extra)
def svg(note, defs, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">\n<!-- {note} Drawn by scenes.py. -->\n<defs>'
            + ''.join(defs) + GRAIN + '</defs>\n' + '\n'.join(body) + f'\n<rect width="{W}" height="{H}" filter="url(#grain)" opacity=".5"/>\n</svg>\n')

def pine(x, y, h, fill, r):
    """A fir: ragged tiers on both sides of a trunk."""
    n = 9; left, right = [], []
    for i in range(n):
        t = (i + 1) / n; w = h * .2 * t ** .9
        left += [(x - w * r.uniform(.85, 1.1), y - h * (1 - t) - h * .01), (x - w * .5, y - h * (1 - t) - h * .035)]
        right += [(x + w * r.uniform(.85, 1.1), y - h * (1 - t) - h * .01), (x + w * .5, y - h * (1 - t) - h * .035)]
    return poly([(x, y - h)] + left + [(x - h * .015, y), (x - h * .015, y + 14), (x + h * .015, y + 14), (x + h * .015, y)] + right[::-1], fill)

# ---- Hoàng hôn: limestone islands of Hạ Long and one junk sailing home ----
def tahoe():
    r = random.Random(4); hor = 660
    def karst(cx, w, h, seed):
        q = random.Random(seed); pts = []
        for i in range(29):
            t = i / 28; e = (1 - abs(2 * t - 1) ** 3.2) ** .62
            pts.append((cx - w / 2 + w * t, hor - h * e * (1 + q.uniform(-.07, .05)) - (h * .1 * math.sin(t * 9 + seed) * e)))
        return pts
    def group(items, fill, op, b):
        d = ''.join(poly(karst(*k), fill) for k in items)
        return (f'<g opacity="{op}" filter="url(#b{b})">{d}</g>', f'<g opacity="{op * .5:.2f}" filter="url(#b8)" transform="translate(0 {hor * 1.7:.0f}) scale(1 -.7)">{d}</g>')
    far = group([(90, 190, 120, 1), (250, 150, 84, 2), (430, 210, 60, 3), (980, 180, 58, 4), (1130, 130, 92, 5), (1450, 230, 120, 6)], '#8a4a72', .55, 3)
    mid = group([(40, 210, 235, 7), (205, 120, 168, 8), (1420, 130, 176, 9), (1560, 220, 262, 10)], '#4e2b58', .85, 2)
    near = group([(-30, 190, 350, 11), (1640, 190, 372, 12)], '#271738', 1, 1)
    junk = ('<g transform="translate(1235 672) scale(1.15)"><path d="M-46 0Q-40 17 -26 18H30Q46 15 54 -5Q30 3 0 2Q-26 2 -46 0Z" fill="#1d1130"/>'
            '<path d="M-6 0V-84M-30 0V-52M26 0V-58" stroke="#1d1130" stroke-width="2"/>'
            '<path d="M-6 -84Q26 -66 24 -10L-10 -6Q2 -44 -6 -84Z" fill="#b8504a"/><path d="M-30 -52Q-10 -40 -12 -8L-34 -6Q-26 -28 -30 -52Z" fill="#9a3f47"/><path d="M26 -58Q46 -44 45 -12L25 -8Q32 -34 26 -58Z" fill="#9a3f47"/>'
            '<path d="M-3 -66L12 -62M-2 -50L20 -46M-4 -34L24 -30M-8 -19L25 -18M-28 -38L-16 -36M-29 -23L-12 -22M29 -42L40 -39M29 -26L45 -24" stroke="#5e2238" stroke-width="1"/></g>')
    glints = ''.join(f'<path d="M{1235 + r.gauss(0, 14 + i * 1.6):.0f} {hor + 8 + i * 6.6:.0f}h{r.randint(12, 46 + i)}" opacity="{max(.08, .6 - i * .011):.2f}"/>' for i in range(46))
    calm = ''.join(f'<path d="M{r.randint(0, 1500)} {hor + 20 + r.random() ** 1.5 * 310:.0f}h{r.randint(40, 170)}" opacity="{r.uniform(.05, .13):.2f}"/>' for _ in range(34))
    birds = ''.join(f'<path d="M{x} {y}q7 -8 12 0q5 -8 12 0" />' for x, y in [(1050, 236), (1092, 214), (1136, 232), (1120, 262)])
    return svg('Hoàng hôn: limestone islands in Hạ Long bay at dusk, a junk sailing home.',
        [lin('sky', [(0, '#17163a'), (.4, '#38255a'), (.72, '#6c3560'), (.92, '#a14c5a'), (1, '#c46c56')]), lin('sea', [(0, '#a55459'), (.16, '#5c3459'), (.6, '#261a40'), (1, '#0f0d22')]),
         rad('sun', [(0, '#ffe0a3', .95), (.12, '#ffbf7a', .6), (.45, '#ff8f63', .22), (1, '#ff8f63', 0)], 1235, 628, 430), blur(1), blur(2), blur(3), blur(8), blur(20)],
        [rect('url(#sky)', 0, hor + 2), rect('url(#sun)', 0, hor + 2), '<circle cx="1235" cy="622" r="34" fill="#ffe9bd"/>',
         '<g filter="url(#b8)" fill="#f0906a" opacity=".32"><ellipse cx="1080" cy="430" rx="250" ry="7"/><ellipse cx="1330" cy="476" rx="210" ry="8"/><ellipse cx="300" cy="400" rx="260" ry="7"/><ellipse cx="470" cy="452" rx="150" ry="5"/></g>',
         f'<g fill="none" stroke="#2a1a3c" stroke-width="2" stroke-linecap="round" opacity=".7">{birds}</g>', far[0], mid[0], near[0],
         rect('url(#sea)', hor, H - hor), far[1], mid[1], near[1], f'<g stroke="#ffd9a0" stroke-width="2.4" stroke-linecap="round">{glints}</g>', f'<g stroke="#ffc9a8" stroke-width="1.3" stroke-linecap="round">{calm}</g>',
         f'<ellipse cx="800" cy="{hor}" rx="900" ry="10" fill="#f6b184" opacity=".3" filter="url(#b8)"/>', junk])

# ---- Cực quang: curtains of light over a frozen lake ----
def aurora():
    r = random.Random(9); hor = 690
    def curtain(f, grad, x0, x1, hh, op):
        out = ''
        x = x0
        while x < x1:
            y = f(x); h = hh * (.65 + .35 * math.sin(x / 47) * math.sin(x / 19 + 1)) * r.uniform(.8, 1.15); edge = min(1, (x - x0) / 160, (x1 - x) / 160)
            out += f'<rect x="{x:.0f}" y="{y - h:.0f}" width="24" height="{h:.0f}" fill="url(#{grad})" opacity="{max(0, op * edge * r.uniform(.55, 1)):.2f}"/>'; x += 15
        return out
    lights = ('<g id="lights"><g filter="url(#b14)">' + curtain(lambda x: 330 + 70 * math.sin(x / 210) + 40 * math.sin(x / 90), 'a2', 620, 1620, 330, .55) + '</g><g filter="url(#b8)">'
              + curtain(lambda x: 385 + 80 * math.sin(x / 260 + 2.1) - x * .1, 'a1', -30, 1130, 380, .7) + '</g></g>')
    stars = ''.join(f'<circle cx="{r.randint(0, W)}" cy="{r.randint(0, 520)}" r="{r.uniform(.6, 1.7):.1f}" opacity="{r.uniform(.25, .9):.2f}"/>' for _ in range(130))
    def range_(seed, base, amp, step):
        q = random.Random(seed); pts = []; x = -40; up = True
        while x < W + 80:
            pts.append((x, base - (amp * q.uniform(.55, 1) if up else amp * q.uniform(.05, .35)))); up = not up; x += step * q.uniform(.6, 1.2)
        return pts
    peaks = range_(5, hor, 190, 105); snow = ''
    for i, (x, y) in enumerate(peaks[1:-1], 1):
        a, b = peaks[i - 1], peaks[i + 1]
        if y < a[1] and y < b[1]:
            k = .5; L = (x + (a[0] - x) * k, y + (a[1] - y) * k); R_ = (x + (b[0] - x) * k, y + (b[1] - y) * k)
            snow += poly([(x, y), L, (x - 10, y + (L[1] - y) * .7), (x + 2, y + (R_[1] - y) * 1.05)], '#9fd8cf', 'opacity=".5"') + poly([(x, y), (x + 2, y + (R_[1] - y) * 1.05), (x + 14, y + (R_[1] - y) * .65), R_], '#4d7d8c', 'opacity=".5"')
    hills = land(peaks, '#12303e') + snow
    trees = ''.join(pine(x, y, h, '#04100f', r) for x, y, h in [(-6, 960, 330), (66, 985, 250), (128, 975, 300), (196, 1000, 190), (250, 1000, 130), (310, 1010, 96), (1602, 960, 350), (1532, 985, 270), (1466, 990, 210), (1404, 1000, 140), (1350, 1010, 100)])
    return svg('Cực quang: northern lights above snow peaks and a frozen lake.',
        [lin('sky', [(0, '#040b1c'), (.6, '#08283a'), (1, '#14525a')]), lin('ice', [(0, '#1b5a60'), (.3, '#0b2c38'), (1, '#03101a')]),
         lin('a1', [(0, '#7b5cd6', 0), (.35, '#5c7fe0', .35), (.75, '#2fd6a4', .75), (.95, '#a8ffd8', .95), (1, '#a8ffd8', 0)]), lin('a2', [(0, '#b04fc4', 0), (.4, '#7a5fe0', .45), (.85, '#35c9c0', .7), (1, '#8ff5e0', 0)]), blur(3), blur(8), blur(14)],
        [rect('url(#sky)', 0, hor + 2), f'<g fill="#eafff8">{stars}</g>', lights, hills, rect('url(#ice)', hor, H - hor),
         f'<clipPath id="lake"><rect y="{hor}" width="{W}" height="{H - hor}"/></clipPath><g clip-path="url(#lake)"><g transform="translate(0 {hor * 1.75:.0f}) scale(1 -.75)" opacity=".38" filter="url(#b8)"><use href="#lights"/></g></g>',
         '<g stroke="#bff5e6" fill="none" stroke-width="1.2">' + ''.join(f'<path d="M{x} {y}l{a} {b}l{c} {d}" opacity="{o}"/>' for x, y, a, b, c, d, o in [(420, 730, 90, 14, 70, -8, .16), (760, 800, 140, 26, 60, 40, .12), (980, 742, 120, 10, 90, 22, .14), (560, 880, 180, -20, 120, 30, .1), (1120, 850, 110, 34, 40, 50, .1)]) + '</g>',
         f'<ellipse cx="800" cy="{hor}" rx="900" ry="9" fill="#a5f0dc" opacity=".3" filter="url(#b8)"/>', trees])

# ---- Đại dương: under the surface, light coming down ----
def ocean():
    r = random.Random(12)
    rays = ''.join(poly([(x, -60), (x + w, -60), (x + w * 2.2 + dx, 900), (x + dx - w * .6, 900)], 'url(#ray)', f'opacity="{o}"') for x, w, dx, o in [(560, 40, -430, .3), (720, 80, -330, .42), (900, 46, -130, .34), (1020, 110, 20, .5), (1210, 60, 230, .42), (1340, 100, 380, .36), (1500, 40, 480, .3)])
    def fish(x, y, s, a, c, o): return f'<path transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})" d="M-13 0Q-3 -7 10 -1L17 -6Q15 0 17 6L10 1Q-3 7 -13 0Z" fill="{c}" opacity="{o:.2f}"/>'
    school = ''
    for i in range(78):
        t = r.random(); ang = 2.6 + t * 3.4; rr = 150 + r.gauss(0, 26)
        school += fish(1335 + math.cos(ang) * rr * 1.35, 520 + math.sin(ang) * rr * .72, r.uniform(.55, 1.15), math.degrees(math.atan2(math.cos(ang) * .72, -math.sin(ang) * 1.35)) + 180 + r.gauss(0, 7), r.choice(['#bfeef2', '#7fc6d8', '#e8fbf6']), r.uniform(.35, .8))
    def kelp(x, h, c, sway):
        d = f'M{x} 1010'; leaves = ''
        for i in range(1, 13):
            t = i / 12; px = x + math.sin(t * 4 + sway) * 26 * t; py = 1010 - h * t; d += f'L{px:.0f} {py:.0f}'; s = (1 - t * .55) * h * .13; k = 1 if i % 2 else -1
            leaves += f'<path d="M{px:.0f} {py:.0f}q{k * s * .5:.0f} {-s * .75:.0f} {k * s:.0f} {-s * .7:.0f}q{-k * s * .25:.0f} {s * .7:.0f} {-k * s:.0f} {s * .7:.0f}Z"/>'
        return f'<g fill="{c}"><path d="{d}" fill="none" stroke="{c}" stroke-width="4" stroke-linejoin="round"/>{leaves}</g>'
    back = land([(x, 905 - 70 * abs((x - 800) / 800) ** 1.4 * 2 - 14 * math.sin(x / 70)) for x in range(-25, W + 51, 25)], '#0a3a58', 'opacity=".7" filter="url(#b3)"')
    front = land([(x, 985 - 150 * abs((x - 800) / 800) ** 2.4 - 12 * math.sin(x / 48 + 1) - 7 * math.sin(x / 19)) for x in range(-25, W + 51, 20)], '#041a2e')
    def coral(x, y, h, c):
        def br(px, py, a, l, d):
            if d == 0: return ''
            qx, qy = px + math.cos(a) * l, py - math.sin(a) * l
            return f'M{px:.0f} {py:.0f}L{qx:.0f} {qy:.0f}' + br(qx, qy, a + r.uniform(.3, .55), l * .74, d - 1) + br(qx, qy, a - r.uniform(.3, .55), l * .74, d - 1)
        return f'<path d="{br(x, y, 1.57, h * .32, 5)}" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>'
    bub = ''.join(f'<circle cx="{300 + r.gauss(0, 16) + (900 - y) * .05:.0f}" cy="{y}" r="{1.5 + (900 - y) / 150 * r.uniform(.6, 1.2):.1f}" opacity="{r.uniform(.25, .6):.2f}"/>' for y in range(430, 880, 26))
    return svg('Đại dương: beneath the surface, sunlight falling through a turning school of fish.',
        [lin('deep', [(0, '#2a93ab'), (.22, '#12678c'), (.55, '#0a3a63'), (1, '#04142a')]), lin('ray', [(0, '#dffcf4', .55), (.6, '#9fe6ea', .14), (1, '#9fe6ea', 0)]), rad('top', [(0, '#e6fff6', .75), (.3, '#8fe0e2', .32), (1, '#8fe0e2', 0)], 1080, -60, 620), blur(1), blur(3), blur(14)],
        [rect('url(#deep)'), rect('url(#top)'), f'<g filter="url(#b14)">{rays}</g>', back, f'<g>{school}</g>', '<g opacity=".55" filter="url(#b1)">' + kelp(250, 330, '#0c4a5c', .5) + kelp(1330, 280, '#0c4a5c', 2) + '</g>',
         f'<g fill="none" stroke="#c9f5f2" stroke-width="1.3">{bub}</g>', coral(330, 930, 120, '#8a4a68'), coral(1250, 940, 100, '#a35a62'), coral(1400, 905, 140, '#7a4570'), front, kelp(60, 520, '#062a3a', 0), kelp(138, 400, '#083345', 1.4), kelp(1545, 540, '#062a3a', 2.4), kelp(1470, 380, '#083345', .9)])

# ---- Rừng sâu: pines in the mist, fireflies near the ground ----
def forest():
    r = random.Random(21)
    def trunks(n, w, c, op, lo, hi, b, gap=0):
        out = ''
        for i in range(n):
            x = lo + (hi - lo) * (i + r.uniform(.15, .85)) / n
            if gap and abs(x - 800) < gap: continue
            k = w * r.uniform(.7, 1.3); l = r.uniform(-14, 14); base = 760 + r.uniform(-10, 60)
            out += poly([(x - k * .36 + l, -20), (x + k * .36 + l, -20), (x + k * .5, base), (x + k * .9, base + 60), (x - k * .9, base + 60), (x - k * .5, base)], c)
            for _ in range(int(3 + w / 14)):
                y = r.uniform(20, 430); s = r.choice([-1, 1]); ln = min(k * r.uniform(1.4, 3.4), r.uniform(90, 170))
                out += f'<path d="M{x + l * (1 - y / 760):.0f} {y:.0f}q{s * ln * .5:.0f} {-ln * .06:.0f} {s * ln:.0f} {ln * .22:.0f}" stroke="{c}" stroke-width="{min(5, max(1.4, k * .1)):.1f}" fill="none"/>'
        return f'<g opacity="{op}" filter="url(#b{b})">{out}</g>'
    def fern(x, y, s, c):
        out = ''
        for a in (-68, -42, -16, 14, 40, 66):
            g = f'M0 0Q{6 * (1 if a > 0 else -1)} {-s * .55:.0f} 0 {-s:.0f}'; lf = ''
            for i in range(2, 11):
                t = i / 11; l = s * .26 * (1 - t) + 3; lf += f'M0 {-s * t:.0f}l{l:.0f} {-l * .5:.0f}M0 {-s * t:.0f}l{-l:.0f} {-l * .5:.0f}'
            out += f'<path transform="rotate({a})" d="{g}{lf}"/>'
        return f'<g transform="translate({x} {y})" stroke="{c}" stroke-width="3.2" stroke-linecap="round" fill="none">{out}</g>'
    flies = ''
    for _ in range(34):
        side = r.choice([-1, 1]); x = 800 + side * (250 + abs(r.gauss(0, 260))); y = r.uniform(560, 900); s = r.uniform(1.4, 3)
        flies += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s * 6:.0f}" fill="url(#fly)"/><circle cx="{x:.0f}" cy="{y:.0f}" r="{s:.1f}" fill="#fdf3b4"/>'
    shafts = ''.join(poly([(x, -40), (x + w, -40), (x + w - 420, 860), (x - 520, 860)], 'url(#shaft)', f'opacity="{o}"') for x, w, o in [(980, 60, .5), (1110, 110, .7), (1290, 50, .5), (1400, 130, .6)])
    ground = lambda b, c, a: land([(x, b - 60 * abs((x - 800) / 800) ** 1.6 - a * math.sin(x / 90 + b) - a * .5 * math.sin(x / 31)) for x in range(-25, W + 51, 25)], c)
    return svg('Rừng sâu: tall pines fading into mist, fireflies near the ground.',
        [lin('air', [(0, '#1c4a3a'), (.45, '#2f6a52'), (.75, '#1e4a3b'), (1, '#08170f')]), rad('sun', [(0, '#eaf7c4', .6), (.4, '#b8dba0', .22), (1, '#b8dba0', 0)], 1280, 40, 760), lin('shaft', [(0, '#f2fbd0', .5), (.7, '#cfe8b0', .1), (1, '#cfe8b0', 0)]),
         rad('fly', [(0, '#ffe98a', .7), (1, '#ffe98a', 0)]), blur(1), blur(2), blur(4), blur(14), blur(30)],
        [rect('url(#air)'), rect('url(#sun)'), trunks(26, 17, '#3d7a61', .5, 0, W, 4), f'<g filter="url(#b14)">{shafts}</g>', trunks(17, 30, '#24553f', .55, 0, W, 2, 200),
         '<ellipse cx="800" cy="720" rx="1000" ry="80" fill="#a9d1b4" opacity=".28" filter="url(#b30)"/>', ground(800, '#17392b', 12), trunks(12, 56, '#123024', .92, -20, W + 20, 1, 400), ground(872, '#0d231a', 14),
         trunks(5, 120, '#07140e', 1, -60, W + 60, 1, 620), ground(950, '#06120c', 12), ''.join(fern(x, y, s, c) for x, y, s, c in [(170, 930, 120, '#12382a'), (330, 965, 90, '#0f2f23'), (1300, 950, 100, '#12382a'), (1450, 925, 130, '#123a2b'), (40, 1000, 130, '#0a2118'), (1580, 1000, 140, '#0a2118')]), flies])

# ---- Than hồng: a small fire under a wide night ----
def ember():
    r = random.Random(31); fx, fy = 1250, 838
    stars = ''.join(f'<circle cx="{r.randint(0, W)}" cy="{r.randint(0, 560)}" r="{r.uniform(.5, 1.5):.1f}" opacity="{r.uniform(.2, .75):.2f}"/>' for _ in range(110))
    sparks = ''
    for i in range(58):
        t = r.random() ** 1.25; y = fy - 60 - t * 640; x = fx + math.sin(t * 5.2) * 60 * t + r.gauss(0, 10 + 70 * t) - 90 * t * t; s = r.uniform(1, 2.8) * (1 - t * .5)
        sparks += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{s:.1f}" fill="{r.choice(["#ffd27a", "#ff9a4d", "#ff7038"])}" opacity="{(1 - t) * .8 + .15:.2f}"/>'
    flame = lambda w, h, c, dx=0: f'<path d="M{fx + dx - w} {fy}C{fx + dx - w * 1.3:.0f} {fy - h * .4:.0f} {fx + dx - w * .2:.0f} {fy - h * .5:.0f} {fx + dx + w * .1:.0f} {fy - h}C{fx + dx + w * .5:.0f} {fy - h * .66:.0f} {fx + dx + w * 1.35:.0f} {fy - h * .4:.0f} {fx + dx + w} {fy}Z" fill="{c}"/>'
    logs = ''.join(f'<g transform="translate({fx + x} {fy + y}) rotate({a})"><rect x="{-l / 2}" y="-8" width="{l}" height="16" rx="8" fill="#1c0b08"/><path d="M{-l / 2 + 8} -5h{l - 16}" stroke="#ff7a35" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></g>' for x, y, l, a in [(-14, 6, 128, -13), (16, 8, 124, 15), (0, 15, 142, 2)])
    coals = ''.join(f'<ellipse cx="{fx + r.gauss(0, 34):.0f}" cy="{fy + 12 + r.uniform(-5, 9):.0f}" rx="{r.uniform(3, 8):.0f}" ry="{r.uniform(2, 4):.0f}" fill="{r.choice(["#ffb45c", "#ff7a35", "#e84a1c"])}" opacity=".9"/>' for _ in range(20))
    trees = lambda items, c: ''.join(pine(x, y, h, c, r) for x, y, h in items)
    tent = f'<path d="M930 862L1006 748L1092 862Z" fill="#6b2f22"/><path d="M1006 748L1092 862H1040Z" fill="#b5542c"/><path d="M1006 748L1022 862H988Z" fill="#ffc978" opacity=".85"/><path d="M1006 748l-5 -9M1006 748l6 -9" stroke="#6b2f22" stroke-width="3"/>'
    return svg('Than hồng: a campfire and a lit tent under a wide night sky, sparks rising.',
        [lin('sky', [(0, '#0d0a18'), (.45, '#23121f'), (.75, '#4a1e22'), (1, '#6e2c20')]), rad('fire', [(0, '#ffb45c', .85), (.18, '#ff7a35', .5), (.5, '#c23a1c', .2), (1, '#c23a1c', 0)], fx, fy - 40, 520), lin('f1', [(0, '#ff7a35', .7), (1, '#e8481c')]), lin('f2', [(0, '#ffc25c'), (1, '#ff8a3a')]), lin('f3', [(0, '#fff3c4'), (1, '#ffd070')]), blur(1), blur(3), blur(8), blur(14)],
        [rect('url(#sky)'), f'<g fill="#ffe9d6">{stars}</g>', land(wave(r, 690, 60), '#3a1a22', 'opacity=".8" filter="url(#b3)"'), land(wave(r, 748, 42), '#25101a', 'filter="url(#b1)"'),
         trees([(x, 800 + r.uniform(-6, 14), r.uniform(70, 150)) for x in range(20, 560, 38)] + [(x, 806 + r.uniform(-6, 14), r.uniform(70, 140)) for x in range(1390, 1620, 34)], '#170a12'), land([(x, 838 - 10 * math.sin(x / 130) - 5 * math.sin(x / 41)) for x in range(-25, W + 51, 25)], '#1b0c10'), rect('url(#fire)'), tent,
         f'<ellipse cx="{fx}" cy="{fy + 24}" rx="250" ry="24" fill="#ff8a3a" opacity=".3" filter="url(#b14)"/>', f'<g filter="url(#b1)">{flame(46, 128, "url(#f1)")}{flame(22, 78, "url(#f1)", -30)}{flame(22, 86, "url(#f1)", 30)}{flame(30, 92, "url(#f2)")}{flame(16, 54, "url(#f3)")}</g>', logs, coals, sparks,
         trees([(-10, 1010, 420), (96, 1020, 300), (180, 1020, 210), (1610, 1010, 440), (1530, 1025, 250)], '#090409')])

# ---- Than chì: pencil ridgelines on black paper ----
def graphite():
    r = random.Random(8); out = ''; n = 30
    ph = [r.uniform(0, 6.28) for _ in range(6)]
    for i in range(n):
        t = i / (n - 1); base = 640 + 380 * t ** 1.25; pts = []
        for x in range(-20, W + 41, 10):
            env = .12 + 1.0 * math.exp(-((x - 1210 + 120 * t) / 250) ** 2) + .75 * math.exp(-((x - 260 - 80 * t) / 210) ** 2)
            v = abs(.6 * math.sin(x / 88 + ph[0] + i * .32) + .4 * math.sin(x / 41 + ph[1] - i * .5)) + .25 * math.sin(x / 17 + ph[2] + i) * .5 + r.uniform(-.03, .03)
            pts.append((x, base - (150 - 70 * t) * env * max(0, v)))
        out += poly([(-20, H + 20)] + pts + [(W + 40, H + 20)], '#0c0c0f') + poly(pts, 'none', f'stroke="#d6d6e2" stroke-width="{.9 + t * .7:.1f}" stroke-linejoin="round" opacity="{.5 - .28 * t:.2f}"', False)
    stars = ''.join(f'<circle cx="{r.randint(0, W)}" cy="{r.randint(0, 470)}" r="{r.uniform(.5, 1.2):.1f}" opacity="{r.uniform(.15, .5):.2f}"/>' for _ in range(60))
    return svg('Than chì: mountain ridgelines in pencil on black paper, a thin moon.',
        [rad('halo', [(0, '#e8e8f4', .2), (1, '#e8e8f4', 0)], 1290, 230, 260), rad('calm', [(0, '#0c0c0f', .8), (.45, '#0c0c0f', .6), (1, '#0c0c0f', 0)], 800, 640, 420), rad('low', [(0, '#8a8aa6', .2), (1, '#8a8aa6', 0)], 800, 690, 800), '<mask id="cres"><rect width="1600" height="1000" fill="#000"/><circle cx="1290" cy="230" r="40" fill="#fff"/><circle cx="1273" cy="221" r="37" fill="#000"/></mask>'],
        [rect('#0c0c0f'), rect('url(#low)'), rect('url(#halo)'), f'<g fill="#fff">{stars}</g>', '<circle cx="1290" cy="230" r="40" fill="#f1f1f8" mask="url(#cres)"/>', out, rect('url(#calm)')])

# ---- Bình minh: flooded rice terraces catching the first light ----
def sunrise():
    r = random.Random(17); terr = ''; n = 15
    for i in range(n):
        t = i / (n - 1); y0 = 700 + 330 * t ** 1.3
        pts = [(x, y0 + (46 - 14 * t) * math.sin(x / 235 + .34 * i + 1.1) + 17 * math.sin(x / 88 - .5 * i) - 95 * (1 - t) * abs((x - 760) / 840) ** 1.7) for x in range(-25, W + 51, 20)]
        th = 5 + 9 * t
        terr += land([(x, y - th) for x, y in pts], 'url(#rice)') + land(pts, f'url(#w{i % 3})')
        terr += poly([(x, y + 1.5) for x, y in pts], 'none', f'stroke="#fff6e6" stroke-width="{1 + t:.1f}" opacity=".7"', False)
    hut = '<g transform="translate(1310 640)"><path d="M-22 20V0H22V20" fill="#8a5a48"/><path d="M-34 4L0 -26L34 4Q0 -4 -34 4Z" fill="#6d4238"/><path d="M-16 20v16M16 20v16" stroke="#6d4238" stroke-width="3"/><rect x="-6" y="4" width="10" height="16" fill="#ffd9a0"/></g>'
    def palm(x, y, h):
        q = f'<path d="M{x} {y}Q{x + 8} {y - h * .5:.0f} {x + 4} {y - h}" stroke="#7d5146" stroke-width="4" fill="none"/>'
        return q + ''.join(f'<path d="M{x + 4} {y - h}q{math.cos(a) * h * .3:.0f} {-math.sin(a) * h * .3 - h * .1:.0f} {math.cos(a) * h * .5:.0f} {-math.sin(a) * h * .22 + h * .12:.0f}q{-math.cos(a) * h * .25:.0f} {-h * .1:.0f} {-math.cos(a) * h * .5:.0f} {math.sin(a) * h * .22 - h * .12:.0f}Z" fill="#6f7a4e"/>' for a in (0.1, .7, 1.3, 1.9, 2.5, 3.05))
    birds = ''.join(f'<path d="M{x} {y}q9 -9 15 0q6 -9 15 0"/>' for x, y in [(300, 300), (350, 276), (398, 300), (372, 330)])
    return svg('Bình minh: flooded rice terraces catching the first light. Pale enough for dark text.',
        [lin('sky', [(0, '#fbd3bd'), (.4, '#fde0c6'), (.75, '#ffedd2'), (1, '#fff3de')]), rad('sun', [(0, '#fffdf0', 1), (.12, '#fff0c4', .85), (.4, '#ffcf9a', .4), (1, '#ffcf9a', 0)], 1190, 520, 520), lin('rice', [(0, '#a9b573'), (1, '#7f9460')]), lin('w0', [(0, '#ffe3c2'), (1, '#f3bfa6')]), lin('w1', [(0, '#fff0d4'), (1, '#f7cdb4')]), lin('w2', [(0, '#fbd6c0'), (1, '#e9b5ae')]), blur(3), blur(6), blur(20)],
        [rect('url(#sky)'), rect('url(#sun)'), '<circle cx="1190" cy="520" r="46" fill="#fffdf2"/>', '<g filter="url(#b6)" fill="#fff8ec" opacity=".75"><ellipse cx="320" cy="210" rx="240" ry="13"/><ellipse cx="470" cy="238" rx="170" ry="9"/><ellipse cx="1340" cy="300" rx="230" ry="11"/></g>',
         f'<g fill="none" stroke="#a5705f" stroke-width="2.2" stroke-linecap="round" opacity=".6">{birds}</g>', land(wave(r, 580, 62), '#e9b9ae', 'opacity=".6" filter="url(#b6)"'), land(wave(r, 628, 52), '#d9a59f', 'opacity=".55" filter="url(#b3)"'), '<ellipse cx="800" cy="668" rx="900" ry="34" fill="#fff4e2" opacity=".8" filter="url(#b20)"/>',
         land([(x, 700 - 105 * abs((x - 760) / 840) ** 1.7 - 14 * math.sin(x / 90)) for x in range(-25, W + 51, 20)], '#c3bd84'), palm(1382, 668, 108), palm(1408, 672, 78), hut, terr])

# ---- Oải hương: rows running to the horizon, one tree ----
def lavender():
    r = random.Random(25); hor = 660; vx = 760; rows = ''
    for i in range(-15, 16):
        a, b = vx + i * 15, vx + i * 168; a2, b2 = vx + (i + .62) * 15, vx + (i + .62) * 168
        rows += poly([(a, hor), (a2, hor), (b2, H + 10), (b, H + 10)], 'url(#row)')
        for k in range(34):
            t = ((k + r.random()) / 34) ** 1.9; y = hor + 4 + (H - hor) * t; x = a + (b - a) * t + (a2 - a + (b2 - b - a2 + a) * t) * r.random(); s = 1 + 6.5 * t
            if -20 < x < W + 20: rows += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{s:.1f}" ry="{s * .62:.1f}" fill="{r.choice(["#a98be0", "#c9b2f2", "#8f74cc", "#e0d0fb"])}" opacity=".75"/>'
    def sprig(x, y, h, a):
        g = f'<path d="M0 0Q4 {-h * .5:.0f} 0 {-h}" stroke="#7f9a78" stroke-width="3" fill="none"/>'
        for i in range(9):
            yy = -h * (.52 + .055 * i); w = 9 - i * .6
            g += f'<ellipse cx="{-w * .7:.1f}" cy="{yy:.0f}" rx="{w * .8:.1f}" ry="{w * .62:.1f}" fill="#9a7dd8"/><ellipse cx="{w * .7:.1f}" cy="{yy - 3:.0f}" rx="{w * .8:.1f}" ry="{w * .62:.1f}" fill="#b69cec"/>'
        return f'<g transform="translate({x} {y}) rotate({a})">{g}</g>'
    sprigs = ''.join(sprig(x, 1012, h, a) for x, h, a in [(20, 250, -6), (62, 310, 3), (108, 236, 9), (150, 180, 14), (1582, 260, 5), (1540, 320, -4), (1494, 240, -10), (1450, 176, -15)])
    crown = ''.join(f'<circle cx="{1265 + max(-58, min(58, r.gauss(0, 34))):.0f}" cy="{556 + max(-34, min(26, r.gauss(0, 22))):.0f}" r="{r.randint(16, 30)}" fill="{r.choice(["#8fa58a", "#a3b79a", "#7f987f"])}"/>' for _ in range(38))
    return svg('Oải hương: rows running to the horizon, one tree standing. Pale enough for dark text.',
        [lin('sky', [(0, '#d5c8fa'), (.45, '#eadcf8'), (.8, '#fde6ec'), (1, '#fff1e6')]), rad('sun', [(0, '#fffaf0', .95), (.3, '#ffe9dc', .5), (1, '#ffe9dc', 0)], 420, 560, 520), lin('row', [(0, '#c4b0ea'), (1, '#a58adb')]), lin('soil', [(0, '#efe3f4'), (1, '#dccbe9')]), blur(1), blur(3), blur(6)],
        [rect('url(#sky)'), rect('url(#sun)'), '<g filter="url(#b6)" fill="#fff" opacity=".7"><ellipse cx="1240" cy="220" rx="230" ry="14"/><ellipse cx="1120" cy="246" rx="150" ry="9"/><ellipse cx="260" cy="280" rx="200" ry="10"/></g>', land(wave(r, 612, 44), '#cdbfe6', 'opacity=".8" filter="url(#b3)"'), land(wave(r, 642, 26), '#b9a8d8', 'opacity=".75" filter="url(#b1)"'),
         rect('url(#soil)', hor, H - hor), rows, f'<ellipse cx="1290" cy="{hor + 10}" rx="90" ry="7" fill="#7d68ad" opacity=".45" filter="url(#b3)"/>', f'<path d="M1258 {hor + 8}Q1264 610 1262 570H1270Q1270 612 1278 {hor + 8}Z" fill="#7a6a78"/>', f'<g>{crown}</g>', sprigs])

# ---- Cát trắng: dunes and two women carrying shoulder poles along the crest ----
def sand():
    r = random.Random(14)
    crest = lambda x: 800 - 150 * math.exp(-((x - 1240) / 330) ** 2) + 26 * math.sin(x / 210)
    front = [(x, crest(x)) for x in range(-25, W + 51, 20)]
    shade = [(x, crest(x)) for x in range(1240, W + 51, 20)] + [(W + 40, H + 20), (900, H + 20), (1010, 930), (1120, 850), (1200, 740)]
    near = [(x, 905 - 70 * math.exp(-((x - 250) / 360) ** 2) + 14 * math.sin(x / 170 + 2)) for x in range(-25, W + 51, 20)]
    nshade = [(x, y) for x, y in near if x >= 250] + [(W + 40, H + 20), (60, H + 20), (150, 940), (215, 880)]
    def ripples(x0, x1, y0, n, c):
        o = ''
        for i in range(n):
            y = y0 + i * (9 + i * .8); a = x0 + r.randint(0, 80) - i * 4; b = x1 - r.randint(0, 110)
            pts = [(x, y + 5 * math.sin(x / 38 + i * .8) + 3 * math.sin(x / 15 + i)) for x in range(int(a), int(b), 14)]
            if len(pts) > 2: o += poly(pts, 'none', f'stroke="{c}" stroke-width="1.6" opacity="{r.uniform(.25, .5):.2f}" stroke-linecap="round"', False)
        return o
    def walker(x, s, c):
        y = crest(x) + 2
        return (f'<path d="M{x} {y:.0f}l{150 * s:.0f} {52 * s:.0f}" stroke="#a98f74" stroke-width="{7 * s:.0f}" opacity=".35" stroke-linecap="round" filter="url(#b2)"/>'
                f'<g transform="translate({x} {y:.0f}) scale({s})"><path d="M-5 0L-3 -22L4 -22L8 0L3 0L1 -14L-1 0Z" fill="#4c4048"/><path d="M-7 -20Q-6 -42 0 -44Q7 -42 8 -20Z" fill="{c}"/><circle cx="1" cy="-48" r="4.6" fill="#8a6350"/><path d="M-13 -47L1 -60L15 -47Q1 -43 -13 -47Z" fill="#f7ead0" stroke="#b89a72" stroke-width=".8"/>'
                '<path d="M-36 -36Q0 -46 38 -36" stroke="#6b4c3a" stroke-width="2" fill="none"/><path d="M-36 -36L-43 -14M-36 -36L-29 -14M38 -36L31 -14M38 -36L45 -14" stroke="#6b4c3a" stroke-width=".9"/><path d="M-45 -15H-27L-30 -5H-42Z" fill="#a67c52"/><path d="M29 -15H47L44 -5H32Z" fill="#a67c52"/></g>')
    return svg('Cát trắng: dunes in low sun, two figures with shoulder poles crossing the crest. Pale enough for dark text.',
        [lin('sky', [(0, '#dfe9ea'), (.45, '#f2efe6'), (1, '#fdeedb')]), rad('sun', [(0, '#fffdf4', 1), (.2, '#fff3da', .7), (1, '#fff3da', 0)], 380, 430, 480), lin('lit', [(0, '#fdf3e0'), (1, '#efdabb')]), lin('dark', [(0, '#d9bd98'), (1, '#e6cfae')]), lin('lit2', [(0, '#fff8ea'), (1, '#f3e2c8')]), lin('dark2', [(0, '#dfc6a3'), (1, '#ead6b8')]), blur(2), blur(3), blur(6)],
        [rect('url(#sky)'), rect('url(#sun)'), '<circle cx="380" cy="430" r="40" fill="#fffef8"/>', '<g filter="url(#b6)" fill="#fff" opacity=".8"><ellipse cx="1220" cy="230" rx="260" ry="12"/><ellipse cx="1080" cy="258" rx="150" ry="8"/></g>', land(wave(r, 690, 44, sizes=(330, 190, 97)), '#eedcc2', 'filter="url(#b3)"'), land(wave(r, 740, 34, sizes=(300, 160, 90)), '#e7d0b0', 'filter="url(#b2)"'),
         land(front, 'url(#lit)'), poly(shade, 'url(#dark)'), ripples(480, 1090, 838, 9, '#d3b88f'), walker(1130, .92, '#a5525a'), walker(1214, .92, '#5f7f86'), land(near, 'url(#lit2)'), poly(nshade, 'url(#dark2)'), ripples(-20, 200, 900, 9, '#d9c19c'), ripples(420, 1500, 936, 6, '#cfb48c')])

out = sys.argv[1]
for name, draw in dict(tahoe=('hoang-hon', tahoe), aurora=('cuc-quang', aurora), ocean=('dai-duong', ocean), forest=('rung-sau', forest), ember=('than-hong', ember), graphite=('than-chi', graphite), sunrise=('binh-minh', sunrise), lavender=('oai-huong', lavender), sand=('cat-trang', sand)).values():
    s = draw(); open(f'{out}/{name}.svg', 'w', encoding='utf-8').write(s); print(name, len(s) // 1024, 'KB')
