// Catalogue PDF unique : couverture, sommaire, une page par tenue, page commande.
// À lancer après scripts/affiches.js (réutilise les fiches produit).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { ROOT, cfg, url, PRODUITS, C, ICON_PHONE, SPARK, LOGO, BASE_CSS, GARMENT } = require('./common');

const BUILD = path.join(ROOT, '.build');
const W = 1080, H = 1350;
const fiches = fs.readdirSync(path.join(ROOT, 'affiches')).filter((f) => f.startsWith('fiche-')).sort();

// Fiches en JPEG pour garder un PDF léger (partage WhatsApp).
fs.mkdirSync(path.join(BUILD, 'cat'), { recursive: true });
const jpg = fiches.map((f) => {
  const out = path.join(BUILD, 'cat', f.replace('.png', '.jpg'));
  execFileSync('convert', [path.join(ROOT, 'affiches', f), '-quality', '86', out]);
  return 'file://' + out;
});

const spark = (color, size, pos) => `<div class="spark" style="width:${size}px;height:${size}px;${pos}">${SPARK(color)}</div>`;
const foot = (n) => `<div class="foot"><span>${cfg.boutique} · Catalogue prêt-à-porter enfant</span><span>${n}</span></div>`;

const cover = `
<section class="pg" style="background:${C.yellow}">
  <div class="blob" style="width:900px;height:900px;background:#FFE08A;left:-200px;top:520px"></div>
  <div class="blob" style="width:500px;height:500px;background:${C.coral};opacity:.25;right:-180px;top:-160px"></div>
  <div class="abs" style="left:64px;top:60px">${LOGO()}</div>
  <div class="abs pill" style="right:64px;top:70px">Collection 2026</div>
  <div class="abs" style="left:64px;top:190px;right:64px">
    <div class="kicker">Catalogue</div>
    <h1>Des tenues qui<br>font <span style="color:${C.coral}">sourire</span> !</h1>
    <p class="lead">Prêt-à-porter enfant · 0 à 5 ans · Ensembles complets livrés en sachet</p>
  </div>
  <div class="ph abs" style="left:64px;right:64px;top:650px;height:470px"><img src="${url('photos/groupe.jpg')}" style="object-position:center 40%"></div>
  <div class="abs" style="left:64px;right:64px;bottom:60px;display:grid;grid-template-columns:1fr 1fr;gap:20px">
    <div class="price y"><div class="age">0 – 3 ans</div><div class="amt">${cfg.prix_0_3}</div></div>
    <div class="price c"><div class="age">3 – 5 ans</div><div class="amt">${cfg.prix_3_5}</div></div>
  </div>
  ${spark('#fff', 60, 'right:70px;top:575px')}${spark(C.coral, 46, 'left:560px;top:200px')}
</section>`;

const sommaire = `
<section class="pg" style="background:${C.cream}">
  <div class="abs" style="left:64px;top:60px">${LOGO()}</div>
  <div class="abs" style="left:64px;right:64px;top:170px">
    <div class="kicker" style="color:${C.coral}">Sommaire</div>
    <h2>Nos 13 modèles</h2>
  </div>
  <div class="abs" style="left:64px;right:64px;top:380px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:340px 340px;gap:22px">
    ${PRODUITS.map((p, i) => `
    <div class="tile" style="background:${p.bg}">
      <div class="num" style="background:${p.accent}">p. ${i + 3}</div>
      <div style="position:absolute;inset:50px 22px 86px">${GARMENT(i)}</div>
      <div class="tname">${p.nom}</div>
    </div>`).join('')}
  </div>
  <div class="abs more" style="left:64px;right:64px;top:1110px">
    <div class="ph" style="width:260px;height:150px;border-width:5px;border-radius:24px;flex:none"><img src="${url('photos/autres-groupe.jpg')}"></div>
    <div><b>+ 7 autres modèles</b><span>Sweat New York, ensemble Vachette, blouse brodée, tenues USA… — p. 9 et 10</span></div>
  </div>
  ${foot(2)}
</section>`;

const produits = jpg.map((src, i) => `
<section class="pg"><img src="${src}" style="width:${W}px;height:${H}px;display:block"></section>`).join('');

// Autres modèles (2e photo de groupe)
const AUTRES = [
  ['Ensemble « New York »', 'Sweat crème + pantalon évasé marron'],
  ['Ensemble Lapin', 'T-shirt bleu brodé + short à carreaux'],
  ['Ensemble Vachette', 'Top rose à volants + pantalon évasé à nœud'],
  ['Ensemble Bohème', 'Blouse brodée + jean à dentelle'],
  ['Ensemble « USA » garçon', 'T-shirt gris + short assorti'],
  ['Ensemble « USA » fillette', 'T-shirt bleu + jupe à volants + bandeau'],
  ['Ensemble « Game »', 'T-shirt imprimé + short marron'],
];
const prixRow = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
    <div class="price y"><div class="age">0 – 3 ans</div><div class="amt">${cfg.prix_0_3}</div></div>
    <div class="price c"><div class="age">3 – 5 ans</div><div class="amt">${cfg.prix_3_5}</div></div></div>`;
const autres1 = `
<section class="pg" style="background:#E9F3FF">
  <div class="blob" style="width:600px;height:600px;background:${C.yellow};opacity:.35;right:-220px;top:-200px"></div>
  <div class="abs" style="left:64px;top:60px">${LOGO()}</div>
  <div class="abs" style="left:64px;right:64px;top:170px">
    <div class="kicker" style="color:#2F6FD0">Encore plus de choix</div>
    <h2>7 autres modèles</h2>
    <p class="lead" style="margin-top:16px">Pour filles et garçons · Prêt-à-porter · Livrés en sachet</p>
  </div>
  <div class="ph abs" style="left:64px;right:64px;top:440px;height:640px"><img src="${url('photos/autres-groupe.jpg')}" style="object-position:center 45%"></div>
  <div class="abs" style="left:64px;right:64px;top:1110px">${prixRow}</div>
  ${foot(9)}
</section>`;
const autres2 = `
<section class="pg" style="background:#E9F3FF">
  <div class="abs" style="left:64px;top:60px">${LOGO()}</div>
  <div class="abs pill" style="right:64px;top:70px;background:#2F6FD0">Autres modèles</div>
  <div class="abs" style="left:64px;right:64px;top:170px;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:520px 520px;gap:18px">
    ${AUTRES.map(([nom, det], k) => `
    <div class="kid">
      <div class="ph" style="height:380px;border-width:5px;border-radius:26px"><img src="${url('photos/autre-' + String(k + 1).padStart(2, '0') + '.jpg')}" style="object-position:center 25%"></div>
      <b>${nom}</b><span>${det}</span>
    </div>`).join('')}
    <div class="kid order"><div class="o1">Même prix</div><div class="o2">0 – 3 ans<br><b>${cfg.prix_0_3}</b></div><div class="o2">3 – 5 ans<br><b>${cfg.prix_3_5}</b></div><div class="o3">Commandez sur WhatsApp<br>${cfg.telephone_affiche}</div></div>
  </div>
  ${foot(10)}
</section>`;

const commande = `
<section class="pg" style="background:${C.plum};color:#fff">
  <div class="blob" style="width:800px;height:800px;background:${C.green};opacity:.12;left:140px;top:380px"></div>
  <div class="abs" style="left:64px;top:60px">${LOGO(false)}</div>
  <div class="abs" style="left:64px;right:64px;top:180px">
    <div class="kicker" style="color:${C.yellow}">Comment commander ?</div>
    <h2 style="color:#fff">C'est simple et rapide</h2>
  </div>
  <div class="abs steps" style="left:64px;right:64px;top:400px">
    <div><b>1</b><span>Choisissez votre modèle dans ce catalogue</span></div>
    <div><b>2</b><span>Indiquez l'âge de l'enfant : 0 – 3 ans (${cfg.prix_0_3}) ou 3 – 5 ans (${cfg.prix_3_5})</span></div>
    <div><b>3</b><span>Écrivez-nous sur WhatsApp : la tenue vous est remise dans son sachet</span></div>
  </div>
  <div class="abs" style="left:64px;right:64px;top:860px;display:flex;align-items:center;gap:36px">
    <div class="qr"><img src="${url('.build/qr.png')}"><span>Scannez pour commander</span></div>
    <div>
      <div style="font-size:30px;font-weight:800;color:#D9CCF0">WhatsApp / Appel</div>
      <div class="fd" style="font-size:68px;font-weight:700;line-height:1.05;white-space:nowrap">${cfg.telephone_affiche}</div>
      <a class="btn" href="https://wa.me/${cfg.whatsapp_numero}?text=${encodeURIComponent(cfg.message_whatsapp)}"><span class="ic">${ICON_PHONE}</span>Toucher pour commander</a>
    </div>
  </div>
  ${foot(11)}
</section>`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
@page { size: ${W}px ${H}px; margin: 0; }
html, body { width:${W}px; }
.pg { position:relative; width:${W}px; height:${H}px; overflow:hidden; page-break-after:always; break-after:page; }
.abs, .blob, .spark { position:absolute; }
.blob { border-radius:50%; }
.pill { font-family:'Fredoka'; font-weight:600; font-size:22px; letter-spacing:1.5px; text-transform:uppercase; padding:12px 22px; border-radius:999px; background:${C.plum}; color:#fff; }
.kicker { font-family:'Fredoka'; font-weight:600; font-size:30px; letter-spacing:3px; text-transform:uppercase; }
h1 { font-family:'Fredoka'; font-weight:700; font-size:116px; line-height:.98; letter-spacing:-3px; margin-top:12px; }
h2 { font-family:'Fredoka'; font-weight:700; font-size:96px; letter-spacing:-2px; line-height:1; margin-top:10px; }
.lead { font-size:28px; font-weight:800; margin-top:26px; opacity:.85; }
.ph { border-radius:40px; overflow:hidden; border:8px solid #fff; box-shadow:0 22px 40px rgba(43,27,61,.25); }
.ph img { width:100%; height:100%; object-fit:cover; display:block; }
.price .amt { font-size:76px; }
.tile { position:relative; border-radius:34px; overflow:hidden; }
.tile .num { position:absolute; right:14px; top:14px; color:#fff; font-family:'Fredoka'; font-weight:600; font-size:20px; padding:6px 14px; border-radius:999px; }
.tile .tname { position:absolute; left:14px; right:14px; bottom:16px; text-align:center; font-family:'Fredoka'; font-weight:600; font-size:24px; background:rgba(255,255,255,.88); padding:10px 8px; border-radius:999px; }
.foot { position:absolute; left:64px; right:64px; bottom:34px; display:flex; justify-content:space-between; font-size:20px; font-weight:800; opacity:.55; }
.more { display:flex; align-items:center; gap:24px; background:#fff; border-radius:30px; padding:14px; box-shadow:0 8px 0 rgba(43,27,61,.08); }
.more b { display:block; font-family:'Fredoka'; font-size:40px; } .more span { font-size:22px; font-weight:800; color:${C.muted}; }
.kid { display:flex; flex-direction:column; gap:6px; }
.kid b { font-family:'Fredoka'; font-weight:600; font-size:24px; line-height:1.1; margin-top:6px; } .kid span { font-size:18px; font-weight:800; color:${C.muted}; line-height:1.2; }
.kid.order { background:${C.plum}; color:#fff; border-radius:26px; padding:22px; justify-content:center; gap:14px; }
.order .o1 { font-family:'Fredoka'; font-size:30px; font-weight:700; color:${C.yellow}; }
.order .o2 { font-size:20px; font-weight:800; color:#D9CCF0; } .order .o2 b { font-family:'Fredoka'; font-size:42px; color:#fff; margin:0; }
.order .o3 { font-size:17px; font-weight:800; background:${C.green}; border-radius:16px; padding:10px 12px; line-height:1.3; }
.steps { display:flex; flex-direction:column; gap:26px; }
.steps div { display:flex; align-items:center; gap:26px; background:rgba(255,255,255,.08); border-radius:28px; padding:22px 28px; }
.steps b { flex:none; width:72px; height:72px; border-radius:50%; background:${C.yellow}; color:${C.plum}; display:grid; place-items:center; font-family:'Fredoka'; font-size:40px; }
.steps span { font-size:32px; font-weight:800; line-height:1.25; }
.qr { background:#fff; border-radius:28px; padding:18px; display:flex; flex-direction:column; align-items:center; gap:8px; }
.qr img { width:260px; height:260px; image-rendering:pixelated; display:block; }
.qr span { color:${C.plum}; font-weight:900; font-size:18px; text-transform:uppercase; letter-spacing:.5px; }
.btn { margin-top:22px; display:inline-flex; align-items:center; gap:16px; background:${C.green}; color:#fff; text-decoration:none; border-radius:999px; padding:18px 34px 18px 20px; font-family:'Fredoka'; font-weight:700; font-size:36px; }
.btn .ic { width:60px; height:60px; border-radius:50%; background:rgba(255,255,255,.22); display:grid; place-items:center; } .btn .ic svg { width:34px; height:34px; }
</style></head><body>${cover}${sommaire}${produits}${autres1}${autres2}${commande}</body></html>`;

(async () => {
  const f = path.join(BUILD, 'catalogue.html');
  fs.writeFileSync(f, html);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.goto('file://' + f);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const out = path.join(ROOT, `catalogue-${cfg.boutique.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]+/g, '-').replace(/-$/, '')}.pdf`);
  await page.pdf({ path: out, width: W + 'px', height: H + 'px', printBackground: true, pageRanges: '' });
  await browser.close();
  console.log('✓', out);
})();
