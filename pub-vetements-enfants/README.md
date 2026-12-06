# Publicité — vêtements enfants 0 à 5 ans

| Dossier | Contenu |
|---|---|
| `affiches/` | Affiche principale 4:5, affiche story 9:16, 6 fiches produit : tenue portée par un enfant illustré, tenue en sachet, loupes sur les détails (PNG 2160 px de large) |
| `video/` | Vidéo marketing verticale 25 s, 1080×1920, avec musique |
| `cutouts/` | Vêtements détourés en haute définition (fond transparent) |
| `scripts/enfant.js` | Enfants illustrés qui « portent » les vraies photos |
| `LEGENDE-ET-PROMPTS.md` | Légende prête à publier, lien WhatsApp, prompts photos mannequins |

## Mettre votre numéro et le nom de la boutique

1. Modifiez `config.json` (nom, numéro affiché, numéro WhatsApp au format `226XXXXXXXX`, prix).
2. Régénérez :
   ```bash
   pip install qrcode numpy
   node scripts/affiches.js   # affiches + QR code WhatsApp
   node scripts/video.js      # vidéo (~1 min 30)
   ```
