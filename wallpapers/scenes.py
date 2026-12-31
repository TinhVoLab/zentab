# Draws five wallpaper scenes as small SVGs:  python3 wallpapers/scenes.py wallpapers
# (The other scenes are shaders: see sen/ and canh/.) The detail lives at the edges and in the lower third;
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
for name, draw in dict(tahoe=('hoang-hon', tahoe), ocean=('dai-duong', ocean), forest=('rung-sau', forest), graphite=('than-chi', graphite), sand=('cat-trang', sand)).values():
    s = draw(); open(f'{out}/{name}.svg', 'w', encoding='utf-8').write(s); print(name, len(s) // 1024, 'KB')
