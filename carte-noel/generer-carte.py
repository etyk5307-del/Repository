import math, sys

FONTS = "/root/.claude/skills/synced/989af2f5-f39f-4328-a33d-7595d6ac786a_96da78c5-650a-4788-aa01-6a86dacb919d/canvas-design/canvas-fonts"
OUT = sys.argv[1]

W, H = 1500, 2100
M = 72                      # plate inset
FX, FY = 750, 1010          # the source
SY = 262                    # the high point
TEXT_TOP = 1450             # where the legend zone begins

NIGHT = (7, 11, 22)
FAR = (120, 134, 168)       # dim blue-grey
GOLD = (214, 178, 106)
IVORY = (255, 242, 214)

def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

def col(c):
    return "#%02x%02x%02x" % c

def smooth(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)

# ---------- annotation geometry (computed first, so the field can make room) ----------
KO = []
def ko(x, y, w, h, pad=9):
    KO.append((x - pad, y - pad, x + w + pad, y + h + pad))
def wj(t):  return len(t) * 10.9          # Jura 12.5px + tracking
def wi(t):  return len(t) * 7.1           # Instrument Serif italic 16px

refs = [(150, -35, "Jn 8,12", "je suis la lumière du monde"),
        (330, 215, "Mt 5,14", "vous êtes la lumière du monde"),
        (610, -60, "Is 9,1", "le peuple qui marchait dans les ténèbres")]
ref_svg = []
for rr, deg, ref, gloss in refs:
    ref_svg.append('<circle cx="%d" cy="%d" r="%d" fill="none" stroke="%s" stroke-opacity="0.34" stroke-width="0.7" stroke-dasharray="1.2 5.4"/>' % (FX, FY, rr, col(GOLD)))
    a = math.radians(deg)
    lx, ly = FX + rr * math.cos(a), FY + rr * math.sin(a)
    right = math.cos(a) >= 0
    sgn = 1 if right else -1
    tx = lx + sgn * 34
    anchor = "start" if right else "end"
    w = max(wj(ref.upper()), wi(gloss))
    ko(tx if right else tx - w, ly - 15, w, 36)
    ko(min(lx, lx + sgn * 28) - 2, ly - 3, 32, 6, pad=4)
    ref_svg.append('<circle cx="%.1f" cy="%.1f" r="2.3" fill="%s"/>' % (lx, ly, col(GOLD)))
    ref_svg.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-opacity="0.6" stroke-width="0.7"/>' % (lx + sgn * 5, ly, lx + sgn * 27, ly, col(GOLD)))
    ref_svg.append('<text x="%.1f" y="%.1f" class="ref" text-anchor="%s">%s</text>' % (tx, ly - 3, anchor, ref.upper()))
    ref_svg.append('<text x="%.1f" y="%.1f" class="gloss" text-anchor="%s">%s</text>' % (tx, ly + 15, anchor, gloss))

MID = (SY + FY) // 2
ko(FX - 22 - wi("il a habité parmi nous"), MID - 80, wi("il a habité parmi nous"), 42)
ko(FX - wj("B — DANS UNE MANGEOIRE") / 2, FY + 64, wj("B — DANS UNE MANGEOIRE"), 18)

def knocked(x, y):
    for a, b, c, d in KO:
        if a <= x <= c and b <= y <= d:
            return True
    return False

# ---------- dot field ----------
dots = []
R0 = 84.0
r = R0
ring = 0
x0, x1, y0, y1 = M + 6, W - M - 6, M + 6, H - M - 6
while r < 1900:
    spacing = 11.0 + r * 0.0065
    n = max(6, round(2 * math.pi * r / spacing))
    off = (0.5 if ring % 2 else 0.0) * (2 * math.pi / n)
    b = math.exp(-(r - R0) / 230.0)
    for k in range(n):
        a = off + 2 * math.pi * k / n
        x = FX + r * math.cos(a)
        y = FY + r * math.sin(a)
        if not (x0 <= x <= x1 and y0 <= y <= y1):
            continue
        if knocked(x, y):
            continue
        # keep the vertical hairline clear
        if abs(x - FX) < 5 and SY - 30 < y < FY:
            continue
        op = 0.07 + 0.88 * b
        rad = 0.85 + 1.75 * b
        # quiet the legend zone so the words breathe
        op *= 1.0 - 0.78 * smooth(TEXT_TOP - 120, TEXT_TOP + 40, y)
        # quiet the high point's surroundings slightly
        if b > 0.55:
            c = mix(GOLD, IVORY, (b - 0.55) / 0.45)
        else:
            c = mix(FAR, GOLD, b / 0.55)
        dots.append('<circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s" fill-opacity="%.3f"/>' % (x, y, rad, col(c), op))
    r += spacing
    ring += 1

# ---------- the descent ----------
ticks = []
yy = SY + 40
i = 0
while yy < FY - 46:
    w = 7 if i % 5 == 0 else 3.5
    ticks.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (FX - w, yy, FX + w, yy))
    yy += 18
    i += 1

html = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: IS; src: url('file://{FONTS}/InstrumentSerif-Regular.ttf'); }}
@font-face {{ font-family: ISI; src: url('file://{FONTS}/InstrumentSerif-Italic.ttf'); }}
@font-face {{ font-family: Jura; src: url('file://{FONTS}/Jura-Light.ttf'); }}
@font-face {{ font-family: Ital; src: url('file://{FONTS}/Italiana-Regular.ttf'); }}
@page {{ size: {W}px {H}px; margin: 0; }}
html, body {{ margin: 0; padding: 0; background: {col(NIGHT)}; }}
svg {{ display: block; }}
.ref {{ font-family: Jura; font-size: 13px; letter-spacing: 3px; fill: {col(GOLD)}; }}
.gloss {{ font-family: ISI; font-size: 16px; fill: {col(IVORY)}; fill-opacity: 0.62; }}
.mk {{ font-family: Jura; font-size: 12.5px; letter-spacing: 3.4px; fill: {col(GOLD)}; fill-opacity: 0.78; }}
.lbl {{ font-family: Jura; font-size: 12.5px; letter-spacing: 3px; fill: {col(IVORY)}; fill-opacity: 0.7; }}
.verse {{ font-family: ISI; font-size: 62px; fill: {col(IVORY)}; }}
.src {{ font-family: Jura; font-size: 14px; letter-spacing: 5px; fill: {col(GOLD)}; }}
.life {{ font-family: IS; font-size: 29px; fill: {col(IVORY)}; fill-opacity: 0.82; }}
.greet {{ font-family: Ital; font-size: 50px; letter-spacing: 16px; fill: {col(GOLD)}; }}
</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<defs>
  <radialGradient id="sky" cx="{FX/W:.4f}" cy="{FY/H:.4f}" r="0.95" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#1b2440"/>
    <stop offset="0.45" stop-color="#0d1426"/>
    <stop offset="1" stop-color="{col(NIGHT)}"/>
  </radialGradient>
  <radialGradient id="halo">
    <stop offset="0" stop-color="{col(IVORY)}" stop-opacity="0.42"/>
    <stop offset="0.3" stop-color="{col(GOLD)}" stop-opacity="0.13"/>
    <stop offset="1" stop-color="{col(GOLD)}" stop-opacity="0"/>
  </radialGradient>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2"/></filter>
  <clipPath id="plate"><rect x="{M}" y="{M}" width="{W-2*M}" height="{H-2*M}"/></clipPath>
</defs>

<rect width="{W}" height="{H}" fill="{col(NIGHT)}"/>
<rect x="{M}" y="{M}" width="{W-2*M}" height="{H-2*M}" fill="url(#sky)"/>

<g clip-path="url(#plate)">
  {''.join(dots)}
  <circle cx="{FX}" cy="{FY}" r="118" fill="url(#halo)"/>
</g>
{''.join(ref_svg)}

<!-- plate frame -->
<rect x="{M}" y="{M}" width="{W-2*M}" height="{H-2*M}" fill="none" stroke="{col(GOLD)}" stroke-opacity="0.42" stroke-width="0.8"/>
<rect x="{M+10}" y="{M+10}" width="{W-2*M-20}" height="{H-2*M-20}" fill="none" stroke="{col(GOLD)}" stroke-opacity="0.16" stroke-width="0.6"/>

<!-- margin markers -->
<text x="{M}" y="{M-26}" class="mk">PLANCHE XXV · XII</text>
<text x="{W-M}" y="{M-26}" class="mk" text-anchor="end">NOËL · MMXXVI</text>
<text x="{M}" y="{H-M+40}" class="mk">FIG. 1 — DE LA PROPAGATION D’UNE PETITE LUMIÈRE</text>
<text x="{W-M}" y="{H-M+40}" class="mk" text-anchor="end">LC 2,7</text>

<!-- the high point -->
<g stroke="{col(GOLD)}" stroke-width="0.8">
  <line x1="{FX}" y1="{SY-26}" x2="{FX}" y2="{SY+26}" stroke-opacity="0.9"/>
  <line x1="{FX-26}" y1="{SY}" x2="{FX+26}" y2="{SY}" stroke-opacity="0.9"/>
  <line x1="{FX-9}" y1="{SY-9}" x2="{FX+9}" y2="{SY+9}" stroke-opacity="0.5"/>
  <line x1="{FX-9}" y1="{SY+9}" x2="{FX+9}" y2="{SY-9}" stroke-opacity="0.5"/>
</g>
<circle cx="{FX}" cy="{SY}" r="11" fill="none" stroke="{col(GOLD)}" stroke-opacity="0.45" stroke-width="0.7"/>
<circle cx="{FX}" cy="{SY}" r="2.4" fill="{col(IVORY)}"/>
<text x="{FX+40}" y="{SY-4}" class="lbl">A — LE VERBE</text>
<text x="{FX+40}" y="{SY+16}" class="gloss">au commencement</text>

<!-- the descent -->
<line x1="{FX}" y1="{SY+34}" x2="{FX}" y2="{FY-40}" stroke="{col(GOLD)}" stroke-opacity="0.6" stroke-width="0.8"/>
<g stroke="{col(GOLD)}" stroke-opacity="0.45" stroke-width="0.7">{''.join(ticks)}</g>
<text x="{FX-22}" y="{MID - 64}" class="lbl" text-anchor="end">JN 1,14</text>
<text x="{FX-22}" y="{MID - 44}" class="gloss" text-anchor="end">il a habité parmi nous</text>

<!-- the source -->
<circle cx="{FX}" cy="{FY}" r="16" fill="{col(IVORY)}" fill-opacity="0.55" filter="url(#soft)"/>
<circle cx="{FX}" cy="{FY}" r="5.2" fill="#fffaf0"/>
<line x1="{FX-52}" y1="{FY+40}" x2="{FX+52}" y2="{FY+40}" stroke="{col(GOLD)}" stroke-opacity="0.75" stroke-width="0.8"/>
<line x1="{FX-52}" y1="{FY+35}" x2="{FX-52}" y2="{FY+45}" stroke="{col(GOLD)}" stroke-opacity="0.75" stroke-width="0.8"/>
<line x1="{FX+52}" y1="{FY+35}" x2="{FX+52}" y2="{FY+45}" stroke="{col(GOLD)}" stroke-opacity="0.75" stroke-width="0.8"/>
<text x="{FX}" y="{FY+77}" class="lbl" text-anchor="middle">B — DANS UNE MANGEOIRE</text>

<!-- legend -->
<g text-anchor="middle">
  <text x="{W/2}" y="1620" class="verse">La lumière brille dans les ténèbres,</text>
  <text x="{W/2}" y="1696" class="verse">et les ténèbres ne l’ont pas vaincue.</text>
  <text x="{W/2}" y="1752" class="src">D’APRÈS JEAN 1,5</text>
  <line x1="{W/2-28}" y1="1792" x2="{W/2+28}" y2="1792" stroke="{col(GOLD)}" stroke-opacity="0.7" stroke-width="0.8"/>
  <text x="{W/2}" y="1846" class="life">Dieu est venu tout petit, dans la nuit d’une étable.</text>
  <text x="{W/2}" y="1888" class="life">Ce qui sauve le monde commence souvent ainsi&#160;: humble, fragile, et invincible.</text>
  <text x="{W/2+8}" y="1972" class="greet">JOYEUX NOËL</text>
</g>
</svg></body></html>"""
open(OUT, "w").write(html)
print(len(dots), "dots")
