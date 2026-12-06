# Publicité — vêtements enfants 0 à 5 ans

| Dossier | Contenu |
|---|---|
| `catalogue-Grace-Divine-SHOP.pdf` | Catalogue unique (11 pages) : couverture, sommaire, une page par tenue, 7 autres modèles (p. 9-10), page « Comment commander » avec bouton WhatsApp cliquable |
| `affiches/` | Affiche principale 4:5, affiche story 9:16, 6 fiches produit : tenue déballée, tenue en sachet, loupes sur les détails (PNG 2160 px de large) |
| `mannequin/` | 12 photos carrées 1:1 (2160 px) : chaque tenue portée par un mannequin-support enfant (cou qui sort de l'encolure, capuche rabattue derrière le cou, volume du tissu, étiquettes magasin retirées), en 2 décors : `studio-noir` (fond sombre, encadré prix blanc) et `studio-clair` (mur gris, guirlandes, bandeau rouge, encadré prix bleu) |
| `video/` | Vidéo verticale 45 s, 1080×1920 : `…-45s-musique-libre.mp4` (musique libre de droits, versionnée). La version avec le MP3 fourni (`…-45s.mp4`) est générée localement mais non versionnée (droits d'auteur). |
| `cutouts/` | Vêtements détourés en haute définition (fond transparent) |
| `LEGENDE-ET-PROMPTS.md` | Légende prête à publier, lien WhatsApp, prompts photos mannequins |

## Mettre votre numéro et le nom de la boutique

1. Modifiez `config.json` (nom, numéro affiché, numéro WhatsApp au format `226XXXXXXXX`, prix).
2. Régénérez :
   ```bash
   pip install qrcode numpy
   node scripts/affiches.js   # affiches + QR code WhatsApp
   node scripts/catalogue.js  # catalogue PDF (après affiches.js)
   python3 scripts/prep_mannequin.py && node scripts/mannequin.js  # photos sur mannequin
   node scripts/video.js      # vidéos 45 s (~3 min) ; musique : placer le MP3 dans musique/fond.mp3
                             # et régler musique_debut_secondes dans config.json
   ```
