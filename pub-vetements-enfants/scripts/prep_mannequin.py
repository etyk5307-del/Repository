"""Prépare deux variantes de détourage pour les photos sur mannequin :
le bandeau Tournesol séparé (posé sur la tête du mannequin) et le t-shirt Douceur sans l'étiquette qui dépasse du col."""
import os
import numpy as np
from PIL import Image

os.makedirs('.build', exist_ok=True)
im = Image.open('cutouts/01-ensemble-tournesol.png')
bow = im.crop((425, 115, 690, 312)); bow.crop(bow.getbbox()).save('.build/01-noeud.png')
a = np.array(im).astype(int); a[0:302, 350:690, 3] = 0
r, g, b = a[..., 0], a[..., 1], a[..., 2]
reg = np.zeros(a.shape[:2], bool); reg[150:330, 560:760] = True
white = (b > 150) & (r > 170) & (g > 170); nonyellow = ~((r > 170) & (g > 120) & (b < 120))
a[..., 3][reg & (white | nonyellow)] = 0
reg2 = np.zeros(a.shape[:2], bool); reg2[230:330, 250:420] = True; a[..., 3][reg2 & nonyellow] = 0
Image.fromarray(a.astype(np.uint8)).save('.build/01-sans-bandeau.png')

a = np.array(Image.open('cutouts/05-ensemble-be-kind.png')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]; a[0:165, 580:800, 3] = 0
reg = np.zeros(r.shape, bool); reg[0:260, 560:820] = True; a[..., 3][reg & (r > 150) & (g < 110) & (b < 110)] = 0
Image.fromarray(a.astype(np.uint8)).save('.build/05-sans-etiquette.png')
