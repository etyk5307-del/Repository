// Données et styles partagés par les affiches et la vidéo.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const url = (p) => 'file://' + path.join(ROOT, p);

const PRODUITS = [
  { zooms: [['Boutons & côtes', 511, 600, 330], ['Imprimé tournesol', 845, 1320, 360]], file: 'cutouts/01-ensemble-tournesol.png', w: 1132, h: 2000, nom: 'Ensemble Tournesol', detail: 'Body côtelé + pantalon évasé + bandeau', bg: '#FFE7A0', accent: '#F2A900' },
  { zooms: [['Écusson ourson', 611, 578, 270], ['Maille rayée', 400, 740, 300]], file: 'cutouts/02-ensemble-ourson.png', w: 867, h: 2000, nom: 'Ensemble Ourson', detail: 'Polo rayé + pantalon + bob assorti', bg: '#EFDFCB', accent: '#A07A4A' },
  { zooms: [['Boucles réglables', 1185, 215, 300], ['Imprimé marguerites', 900, 1350, 340]], file: 'cutouts/03-salopette-marguerites.png', w: 1556, h: 2000, nom: 'Salopette Marguerites', detail: 'T-shirt côtelé + salopette short', bg: '#E4DBFF', accent: '#7B61D9' },
  { zooms: [['Fermeture éclair', 582, 900, 270], ['Imprimé fleurs', 333, 1290, 360]], file: 'cutouts/04-survetement-fleurs.png', w: 1276, h: 2000, nom: 'Survêtement Fleurs', detail: 'Veste zippée à capuche + jogging', bg: '#FFDDE8', accent: '#E0507A' },
  { zooms: [['Lettres bouclette', 605, 600, 480], ['Cordon & tissu gaufré', 567, 1210, 320]], file: 'cutouts/05-ensemble-be-kind.png', w: 1171, h: 2000, nom: 'Ensemble Douceur', detail: 'T-shirt gaufré + short assorti', bg: '#D3F1E4', accent: '#3E9C74' },
  { zooms: [['Poche camouflage', 870, 480, 240], ['Taille élastique', 711, 1110, 330]], file: 'cutouts/06-ensemble-camouflage.png', w: 1369, h: 2000, nom: 'Ensemble Aventurier', detail: 'T-shirt kaki + short camouflage', bg: '#E6ECCB', accent: '#6B7A2E' },
];

const C = {
  cream: '#FFF7EC', plum: '#2B1B3D', yellow: '#FFC93C', coral: '#FF6B6B',
  mint: '#7ED6B4', lilac: '#B9A6FF', green: '#25D366', muted: '#6E5F80',
};

const ICON_PHONE = `<svg viewBox="0 0 24 24" fill="#fff"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>`;
const SPARK = (color) => `<svg viewBox="0 0 100 100"><path fill="${color}" d="M50 0C55 35 65 45 100 50C65 55 55 65 50 100C45 65 35 55 0 50C35 45 45 35 50 0Z"/></svg>`;
const SQUIGGLE = (color) => `<svg viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M4 16 Q 29 4 54 14 T 104 14 T 154 14 T 204 14 T 254 14 T 296 12" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/></svg>`;
const LOGO = (dark = true) => `
  <div class="logo ${dark ? '' : 'light'}">
    <div class="logo-mark"><svg viewBox="0 0 24 24"><path fill="#fff" d="M12 21s-7.5-4.6-9.6-9.1C1 8.8 3 5 6.6 5c2.1 0 3.6 1.2 5.4 3.1C13.8 6.2 15.3 5 17.4 5 21 5 23 8.8 21.6 11.9 19.5 16.4 12 21 12 21z"/></svg></div>
    <div class="logo-txt"><b>${cfg.boutique}</b><span>Prêt-à-porter enfant</span></div>
  </div>`;

const BASE_CSS = `
@font-face { font-family: 'Fredoka'; src: url('${url('fonts/Fredoka.ttf')}'); font-weight: 300 700; }
@font-face { font-family: 'Nunito'; src: url('${url('fonts/Nunito.ttf')}'); font-weight: 200 1000; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: ${C.cream}; }
body { font-family: 'Nunito', sans-serif; color: ${C.plum}; -webkit-font-smoothing: antialiased; }
.fd { font-family: 'Fredoka', sans-serif; }
.logo { display: flex; align-items: center; gap: 14px; }
.logo-mark { width: 60px; height: 60px; border-radius: 50%; background: ${C.coral}; display: grid; place-items: center; box-shadow: 0 6px 0 rgba(43,27,61,.12); }
.logo-mark svg { width: 34px; height: 34px; }
.logo-txt { display: flex; flex-direction: column; line-height: 1.05; }
.logo-txt b { font-family: 'Fredoka'; font-weight: 700; font-size: 30px; letter-spacing: -.3px; }
.logo-txt span { font-size: 16px; font-weight: 700; color: ${C.muted}; letter-spacing: .4px; text-transform: uppercase; }
.logo.light .logo-txt b { color: #fff; } .logo.light .logo-txt span { color: rgba(255,255,255,.75); }
.tag { font-family: 'Fredoka'; font-weight: 600; font-size: 20px; letter-spacing: 1.5px; text-transform: uppercase; padding: 12px 22px; border-radius: 999px; background: ${C.plum}; color: #fff; }
.spark { position: absolute; }
.blob { position: absolute; border-radius: 50%; filter: blur(2px); }
.garment { filter: saturate(1.18) contrast(1.06) drop-shadow(0 18px 18px rgba(43,27,61,.22)) drop-shadow(0 3px 4px rgba(43,27,61,.15)); }
.price { border-radius: 34px; padding: 18px 26px; display: flex; flex-direction: column; justify-content: center; position: relative; box-shadow: 0 8px 0 rgba(43,27,61,.14); }
.price .age { font-family: 'Fredoka'; font-weight: 600; font-size: 28px; letter-spacing: .5px; }
.price .amt { font-family: 'Fredoka'; font-weight: 700; font-size: 66px; line-height: 1; letter-spacing: -1px; }
.price.y { background: ${C.yellow}; color: ${C.plum}; }
.price.c { background: ${C.coral}; color: #fff; }
.cta { background: ${C.plum}; color: #fff; border-radius: 34px; padding: 18px 22px 18px 20px; display: flex; align-items: center; gap: 20px; }
.cta .ic { width: 78px; height: 78px; flex: none; border-radius: 50%; background: ${C.green}; display: grid; place-items: center; }
.cta .ic svg { width: 42px; height: 42px; }
.cta .t1 { font-weight: 800; font-size: 22px; color: #D9CCF0; letter-spacing: .3px; }
.cta .t2 { font-family: 'Fredoka'; font-weight: 700; font-size: 46px; line-height: 1.05; letter-spacing: .5px; }
.cta .qr { margin-left: auto; background: #fff; border-radius: 18px; padding: 8px; display: flex; flex-direction: column; align-items: center; }
.cta .qr img { width: 92px; height: 92px; display: block; image-rendering: pixelated; }
.zoom { display:flex; flex-direction:column; align-items:center; gap:8px; }
.zoom .zc { border-radius:50%; border:6px solid; box-shadow:0 10px 22px rgba(43,27,61,.22); }
.zoom span { font-family:'Fredoka'; font-weight:600; font-size:19px; background:#fff; padding:5px 14px; border-radius:999px; white-space:nowrap; box-shadow:0 3px 0 rgba(43,27,61,.08); }
.sachet { position:relative; border-radius:16px; overflow:hidden; background:#FBFBFB; box-shadow:0 18px 30px rgba(43,27,61,.25), 0 2px 0 rgba(43,27,61,.08); }
.sachet .s-in { position:absolute; inset:12% 0 0 0; display:flex; justify-content:center; align-items:flex-start; padding-top:4%; background:linear-gradient(#F4F4F4,#E9E9EC); }
.sachet .s-in img { filter: saturate(1.1) drop-shadow(0 6px 8px rgba(0,0,0,.18)); }
.sachet .s-frost { position:absolute; inset:0; background:linear-gradient(180deg, rgba(255,255,255,.28), rgba(255,255,255,.12) 40%, rgba(255,255,255,.3)); }
.sachet .s-head { position:absolute; left:0; right:0; top:0; height:12%; background:linear-gradient(#FFFFFF,#F1F1F3); border-bottom:1px solid rgba(0,0,0,.08); }
.sachet .s-hole { position:absolute; left:50%; top:28%; width:18%; height:30%; margin-left:-9%; border-radius:999px; background:rgba(43,27,61,.14); box-shadow:inset 0 2px 3px rgba(0,0,0,.2); }
.sachet .s-zip { position:absolute; left:6%; right:6%; bottom:10%; height:4px; border-radius:2px; background:rgba(43,27,61,.18); box-shadow:0 5px 0 rgba(43,27,61,.08); }
.sachet .s-label { position:absolute; right:7%; bottom:7%; background:#fff; border-left:6px solid; border-radius:8px; padding:6px 10px; display:flex; flex-direction:column; box-shadow:0 3px 8px rgba(0,0,0,.15); }
.sachet .s-label b { font-family:'Fredoka'; font-size:15px; line-height:1.1; } .sachet .s-label span { font-size:12px; font-weight:800; color:#6E5F80; }
.sachet .s-gloss { position:absolute; inset:0; background:linear-gradient(115deg, transparent 18%, rgba(255,255,255,.55) 24%, transparent 31%, transparent 62%, rgba(255,255,255,.35) 66%, transparent 71%); }
.sachet .s-edge { position:absolute; inset:0; border-radius:16px; border:3px solid rgba(255,255,255,.9); box-shadow:inset 0 0 0 1px rgba(43,27,61,.12), inset 0 0 24px rgba(255,255,255,.8); }
.cta .qr span { color: ${C.plum}; font-size: 12px; font-weight: 900; letter-spacing: .5px; text-transform: uppercase; margin-top: 2px; }
`;

// Photo détourée du vêtement, ajustée à son conteneur.
const GARMENT = (i, extra = '') => `<img class="garment" src="${url(PRODUITS[i].file)}" style="width:100%;height:100%;object-fit:contain;${extra}">`;

// Loupe ronde sur un détail du vêtement (coordonnées en pixels du détourage).
const ZOOM = (i, k, D) => {
  const p = PRODUITS[i], [label, cx, cy, S] = p.zooms[k], f = p, z = D / S;
  return `<div class="zoom"><div class="zc" style="width:${D}px;height:${D}px;border-color:${p.accent};
    background:#fff url('${url(p.file)}') no-repeat;background-size:${f.w * z}px ${f.h * z}px;
    background-position:${-(cx - S / 2) * z}px ${-(cy - S / 2) * z}px"></div><span>${label}</span></div>`;
};

// Vêtement plié dans un sachet blanc transparent rigide (rendu de présentation).
const SACHET = (i, w, h) => {
  const p = PRODUITS[i];
  return `<div class="sachet" style="width:${w}px;height:${h}px">
    <div class="s-in"><img src="${url(p.file)}" style="width:${w * .86}px"></div>
    <div class="s-frost"></div>
    <div class="s-head"><div class="s-hole"></div><div class="s-zip"></div></div>
    <div class="s-label" style="border-color:${p.accent}"><b>${cfg.boutique}</b><span>${p.nom}</span></div>
    <div class="s-gloss"></div><div class="s-edge"></div>
  </div>`;
};

module.exports = { GARMENT, ZOOM, SACHET, ROOT, cfg, url, PRODUITS, C, ICON_PHONE, SPARK, SQUIGGLE, LOGO, BASE_CSS };
