"""Prépare les vêtements pour les photos sur mannequin (sortie dans .build/mq-0N.png) :
- retire le bandeau Tournesol (le nœud est posé sur la tête du mannequin) et les étiquettes magasin ;
- ouvre l'encolure (le cou et le buste du mannequin apparaissent dans le col, comme un vêtement porté) ;
- donne du volume au tissu (ombrage selon la forme du vêtement, comme s'il était rempli par le mannequin)."""
import json
import os
import cv2
import numpy as np
from PIL import Image

os.makedirs('.build', exist_ok=True)

# Bord intérieur du col devant (de gauche à droite), en pixels du détourage.
COL = {
    1: [(428, 300), (440, 335), (480, 350), (525, 355), (570, 351), (608, 336), (618, 300)],
    3: [(622, 62), (648, 135), (700, 195), (765, 225), (830, 222), (890, 195), (935, 145), (962, 92), (972, 55)],
    5: [(410, 175), (440, 245), (510, 290), (600, 310), (690, 312), (770, 282), (820, 238), (838, 212)],
    6: [(598, 108), (640, 160), (690, 198), (760, 218), (830, 212), (890, 180), (930, 140), (945, 100)],
}
# Étiquettes magasin : zone à effacer et, pour un fond uni, décalage de la zone de tissu recopiée.
ETIQ = {
    4: [((595, 375, 825, 575), (0, 260))],
    6: [((585, 105, 790, 360), (-200, 0)), ((585, 355, 755, 515), (-200, 0))],
}


def charge(i):
    if i == 1:
        im = Image.open('cutouts/01-ensemble-tournesol.png')
        bow = im.crop((425, 115, 690, 312)); bow.crop(bow.getbbox()).save('.build/01-noeud.png')
        a = np.array(im).astype(int); a[0:302, 350:690, 3] = 0
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        reg = np.zeros(a.shape[:2], bool); reg[150:330, 560:760] = True
        white = (b > 150) & (r > 170) & (g > 170); nonyellow = ~((r > 170) & (g > 120) & (b < 120))
        a[..., 3][reg & (white | nonyellow)] = 0
        reg2 = np.zeros(a.shape[:2], bool); reg2[230:330, 250:420] = True; a[..., 3][reg2 & nonyellow] = 0
        a = a.astype(np.uint8)
        # petits résidus du bandeau autour des volants d'épaule
        al = (a[..., 3] > 100).astype(np.uint8)
        al = cv2.morphologyEx(al, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(al)
        keep = np.isin(lab, [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] > 5000])
        a[..., 3][~keep] = 0
        # volant d'épaule gauche effiloché par le retrait du bandeau : on rebouche
        al = a[..., 3].copy(); zone = al[220:340, 240:440]
        fill = cv2.morphologyEx((zone > 100).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
        holes = np.zeros(al.shape, np.uint8); holes[220:340, 240:440] = (fill > 0) & (zone <= 100)
        bgr = cv2.cvtColor(np.ascontiguousarray(a[..., :3]), cv2.COLOR_RGB2BGR)
        a[..., :3] = cv2.cvtColor(cv2.inpaint(bgr, holes * 255, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
        a[..., 3][holes > 0] = 255
        return a
    if i == 5:
        a = np.array(Image.open('cutouts/05-ensemble-be-kind.png')).astype(int)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]; a[0:165, 580:800, 3] = 0
        reg = np.zeros(r.shape, bool); reg[0:260, 560:820] = True; a[..., 3][reg & (r > 150) & (g < 110) & (b < 110)] = 0
        return a.astype(np.uint8)
    f = [x for x in sorted(os.listdir('cutouts')) if x.startswith('%02d-' % i)][0]
    return np.array(Image.open('cutouts/' + f).convert('RGBA'))


def efface_etiquette(a, box, shift):
    x0, y0, x1, y1 = box
    rgb = a[..., :3].copy()
    zone = np.zeros(a.shape[:2], np.uint8); zone[y0:y1, x0:x1] = 255
    r, g, b = [rgb[..., k].astype(int) for k in range(3)]
    tag = ((r > 140) & (g < 110) & (b < 110)) | ((r > 200) & (g > 200) & (b > 200) & (abs(r - g) < 25))
    m = (tag & (zone > 0)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    # remplir l'intérieur de l'étiquette (texte, trou) puis élargir un peu
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    for c in cnts:
        if cv2.contourArea(c) > 300:
            cv2.drawContours(m, [cv2.convexHull(c)], -1, 255, -1)
    m = cv2.dilate(m, np.ones((15, 15), np.uint8))
    m[a[..., 3] < 128] = 0
    if shift is None:
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
        out = cv2.inpaint(bgr, m, 12, cv2.INPAINT_TELEA)
        a[..., :3] = cv2.cvtColor(out, cv2.COLOR_BGR2RGB)
    else:
        dx, dy = shift
        src = np.roll(np.roll(rgb, -dy, 0), -dx, 1)
        w = cv2.GaussianBlur(m.astype(np.float32) / 255, (31, 31), 0)[..., None]
        a[..., :3] = (rgb * (1 - w) + src * w).astype(np.uint8)
    # le fil et l'attache plastique restent fins : on les estompe aussi
    return a


def ouvre_col(a, pts):
    """Rend transparent l'intérieur du col (au-dessus du bord intérieur), sur la largeur de l'encolure."""
    poly = [(pts[0][0], 0)] + pts + [(pts[-1][0], 0)]
    m = np.zeros(a.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.array(poly, np.int32)], 255)
    m = cv2.GaussianBlur(m, (5, 5), 0)
    a[..., 3] = (a[..., 3].astype(int) * (255 - m.astype(int)) // 255).astype(np.uint8)
    return a


def volume(a):
    """Ombrage « rempli » : bords du vêtement plus sombres, centre plus clair, lumière venant de la gauche."""
    al = (a[..., 3] > 100).astype(np.uint8)
    d = cv2.distanceTransform(al, cv2.DIST_L2, 5)
    s = np.clip(d / 70.0, 0, 1)
    shade = 0.78 + 0.27 * np.sqrt(s)
    ys, xs = np.nonzero(al)
    x0, x1 = xs.min(), xs.max()
    lat = 1.05 - 0.1 * (np.arange(a.shape[1]) - x0) / max(1, x1 - x0)
    shade = shade * lat[None, :]
    shade = cv2.GaussianBlur(shade.astype(np.float32), (0, 0), 6)
    rgb = a[..., :3].astype(np.float32) * shade[..., None]
    a[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    return a


info = {}
for i in range(1, 7):
    a = charge(i)
    for box, shift in ETIQ.get(i, []):
        a = efface_etiquette(a, box, shift)
    if i in COL:
        a = ouvre_col(a, COL[i])
    a = volume(a)
    Image.fromarray(a).save('.build/mq-%02d.png' % i)
    info[i] = {'col': COL.get(i)}
json.dump(info, open('.build/mq-info.json', 'w'))
