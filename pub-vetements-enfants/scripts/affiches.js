// Génère les affiches PNG (feed 4:5, story 9:16, une fiche par tenue).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ROOT, cfg, url, PRODUITS, C, ICON_PHONE, SPARK, SQUIGGLE, LOGO, BASE_CSS, GARMENT, ZOOM, SACHET } = require('./common');

const OUT = path.join(ROOT, 'affiches');
const BUILD = path.join(ROOT, '.build');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(BUILD, { recursive: true });

const spark = (color, size, pos, deco = false) => `<div class="${deco ? 'deco ' : ''}spark" style="width:${size}px;height:${size}px;${pos}">${SPARK(color)}</div>`;
const prices = (h = 132) => `
  <div class="prices" style="display:grid;grid-template-columns:1fr 1fr;gap:20px;height:${h}px">
    <div class="price y"><div class="age">0 – 3 ans</div><div class="amt">${cfg.prix_0_3}</div>${spark(C.coral, 40, 'right:22px;top:20px')}</div>
    <div class="price c"><div class="age">3 – 5 ans</div><div class="amt">${cfg.prix_3_5}</div>${spark(C.yellow, 40, 'right:22px;top:20px')}</div>
  </div>`;
const cta = () => `
  <div class="cta">
    <div class="ic">${ICON_PHONE}</div>
    <div><div class="t1">Commandez sur WhatsApp</div><div class="t2">${cfg.telephone_affiche}</div></div>
    <div class="qr"><img src="${url('.build/qr.png')}"><span>Scannez</span></div>
  </div>`;
const card = (p, i) => `
  <div class="card" style="background:${p.bg}">
    <div class="img">${GARMENT(i, `transform:rotate(${i % 2 ? 2.5 : -2.5}deg)`)}</div>
    <div class="name">${p.nom}</div>
  </div>`;
const headline = (size) => `
  <h1 class="fd" style="font-size:${size}px">Des tenues qui<br>font <span class="hl">sourire${SQUIGGLE(C.coral)}</span> !</h1>`;

const CSS = BASE_CSS + `
.page { position: relative; overflow: hidden; background: ${C.cream}; display: flex; flex-direction: column; }
.page > * { position: relative; z-index: 1; }
.page > .deco { position: absolute; z-index: 0; }
header { display: flex; justify-content: space-between; align-items: center; }
h1 { font-weight: 700; line-height: .98; letter-spacing: -2px; color: ${C.plum}; }
h1 .hl { color: ${C.coral}; position: relative; display: inline-block; }
h1 .hl svg { position: absolute; left: 0; right: 0; bottom: -14px; width: 100%; height: 22px; }
.sub { font-weight: 700; color: ${C.muted}; }
.sub b { color: ${C.plum}; }
.grid { display: grid; }
.card { border-radius: 34px; position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; padding: 14px 10px 10px; }
.card .img { flex: 1; min-height: 0; width: 100%; padding-bottom: 44px; }
.card .name { font-family: 'Fredoka'; font-weight: 600; font-size: 21px; background: rgba(255,255,255,.85); padding: 6px 16px; border-radius: 999px; white-space: nowrap; position: absolute; bottom: 14px; }
.chip { position:absolute; font-family:'Fredoka'; font-weight:600; font-size:20px; padding:8px 16px; border-radius:999px; background:#fff; color:${C.plum}; box-shadow:0 4px 0 rgba(43,27,61,.1); z-index:3; }
`;

const doc = (w, h, body, extraCss = '') => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}${extraCss}
  .page{width:${w}px;height:${h}px}</style></head><body>${body}</body></html>`;

const decoPoster = `
  <div class="deco blob" style="width:520px;height:520px;background:${C.yellow};opacity:.55;right:-200px;top:-210px"></div>
  <div class="deco blob" style="width:420px;height:420px;background:${C.mint};opacity:.45;left:-220px;top:330px"></div>
  <div class="deco blob" style="width:360px;height:360px;background:${C.lilac};opacity:.35;right:-170px;top:760px"></div>
  ${spark(C.yellow, 54, 'left:900px;top:190px', true)}${spark(C.mint, 34, 'left:920px;top:300px', true)}`;

// 1) Affiche principale — 1080 x 1350
const poster = doc(1080, 1350, `
<div class="page" style="padding:48px 54px 50px;justify-content:space-between">
  ${decoPoster}
  <header>${LOGO()}<div class="tag">Nouvelle collection</div></header>
  <div>
    ${headline(84)}
    <p class="sub" style="font-size:27px;margin-top:22px"><b>Prêt-à-porter enfant</b> · Ensembles complets livrés en sachet</p>
  </div>
  <div class="grid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:292px 292px;gap:16px">
    ${PRODUITS.map(card).join('')}
  </div>
  ${prices(124)}
  ${cta()}
</div>`);

// 2) Story / statut WhatsApp — 1080 x 1920
const story = doc(1080, 1920, `
<div class="page" style="padding:66px 64px 66px;justify-content:space-between">
  ${decoPoster}
  <div class="deco blob" style="width:480px;height:480px;background:${C.coral};opacity:.25;left:-220px;bottom:-160px"></div>
  <header>${LOGO()}<div class="tag">Nouvelle collection</div></header>
  <div>
    ${headline(102)}
    <p class="sub" style="font-size:33px;margin-top:28px"><b>Prêt-à-porter enfant</b> · Ensembles complets</p>
  </div>
  <div class="grid" style="grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(3,340px);gap:20px">
    ${PRODUITS.map(card).join('')}
  </div>
  ${prices(138)}
  ${cta()}
</div>`, `.card .name{font-size:25px}`);

// 3) Une fiche par tenue — 1080 x 1350 : porté, en sachet, détails
const fiche = (p, i) => doc(1080, 1350, `
<div class="page" style="background:${p.bg};padding:46px 50px 48px;justify-content:space-between">
  <div class="deco blob" style="width:300px;height:300px;background:${p.accent};opacity:.18;right:-90px;top:-80px"></div>
  <header>${LOGO()}<div class="tag" style="background:${p.accent}">Modèle ${String(i + 1).padStart(2, '0')} / 06</div></header>
  <div style="height:730px;display:grid;grid-template-columns:560px 1fr;grid-template-rows:730px;gap:22px">
    <div style="position:relative;border-radius:40px;background:rgba(255,255,255,.6);padding:52px 18px 16px">
      <div class="chip" style="left:20px;top:18px">Déballé</div>
      ${spark(p.accent, 46, 'right:30px;top:40px')}${spark('#fff', 60, 'left:26px;bottom:120px')}
      <div style="position:absolute;inset:78px 34px 40px">${GARMENT(i, `transform:rotate(${i % 2 ? 2.5 : -2.5}deg)`)}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:18px;min-height:0">
      <div style="position:relative;height:420px;border-radius:40px;background:rgba(255,255,255,.6);display:flex;align-items:center;justify-content:center;padding-top:30px">
        <div class="chip" style="left:18px;top:16px">Livré en sachet</div>
        ${SACHET(i, 290, 340)}
      </div>
      <div style="flex:1;min-height:0;display:flex;justify-content:space-around;align-items:center;border-radius:40px;background:rgba(255,255,255,.6);padding:10px">
        ${ZOOM(i, 0, 160)}${ZOOM(i, 1, 160)}
      </div>
    </div>
  </div>
  <div>
    <h1 class="fd" style="font-size:66px;letter-spacing:-1.5px">${p.nom}</h1>
    <p class="sub" style="font-size:28px;margin-top:6px;color:${C.plum};opacity:.75">Prêt-à-porter · ${p.detail}</p>
  </div>
  ${prices(116)}
  ${cta()}
</div>`);

(async () => {
  const { execFileSync } = require('child_process');
  const link = `https://wa.me/${cfg.whatsapp_numero}?text=${encodeURIComponent(cfg.message_whatsapp)}`;
  execFileSync('python3', ['-c', `import qrcode,sys; qrcode.make(sys.argv[1], border=1, box_size=10).save(sys.argv[2])`, link, path.join(BUILD, 'qr.png')]);

  const jobs = [['affiche-principale-1080x1350', poster, 1080, 1350], ['affiche-story-1080x1920', story, 1080, 1920]];
  PRODUITS.forEach((p, i) => jobs.push([`fiche-${String(i + 1).padStart(2, '0')}-${path.basename(p.file, '.png').slice(3)}`, fiche(p, i), 1080, 1350]));
  const only = process.argv[2];

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  for (const [name, html, w, h] of jobs) {
    if (only && !name.includes(only)) continue;
    const f = path.join(BUILD, name + '.html');
    fs.writeFileSync(f, html);
    await page.setViewportSize({ width: w, height: h });
    await page.goto('file://' + f);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, name + '.png'), clip: { x: 0, y: 0, width: w, height: h } });
    console.log('✓', name);
  }
  await browser.close();
})();
