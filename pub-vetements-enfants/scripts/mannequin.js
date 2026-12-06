// Photos des tenues sur mannequin enfant (buste blanc, embout doré, pied),
// en deux ambiances : studio noir et studio clair. Sortie : mannequin/*.png (1080 x 1080).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { ROOT, cfg, url, PRODUITS, LOGO, BASE_CSS } = require('./common');

const OUT = path.join(ROOT, 'mannequin');
const BUILD = path.join(ROOT, '.build');
fs.mkdirSync(OUT, { recursive: true });
execFileSync('python3', [path.join(__dirname, 'prep_mannequin.py')], { cwd: ROOT });


// Repères en pixels du détourage.
// Col rond (col) : centre du cou nc, haut de l'encolure ey, bords xL / xR, largeur du cou nw.
//   Le cou et le haut du buste du mannequin apparaissent dans l'encolure ouverte par prep_mannequin.py.
// Capuche (hood) : le cou passe devant la capuche (rabattue derrière), bas du cou en V jusqu'à la fermeture.
const M = [
  { img: '.build/mq-01.png', nc: 523, ey: 300, xL: 428, xR: 618, nw: 160, pole: 545, short: false, bow: '.build/01-noeud.png' },
  { img: '.build/mq-02.png', hood: true, nc: 462, sideY: 395, tip: [460, 470], nw: 215, cap: 165, pole: 452, short: false },
  { img: '.build/mq-03.png', nc: 797, ey: 58, xL: 622, xR: 972, nw: 195, pole: 772, short: true },
  { img: '.build/mq-04.png', hood: true, nc: 680, sideY: 470, tip: [655, 585], nw: 215, cap: 315, pole: 615, short: false },
  { img: '.build/mq-05.png', nc: 625, ey: 192, xL: 410, xR: 838, nw: 215, pole: 528, short: true },
  { img: '.build/mq-06.png', nc: 772, ey: 104, xL: 598, xR: 945, nw: 195, pole: 590, short: true },
];
const COL = JSON.parse(fs.readFileSync(path.join(BUILD, 'mq-info.json'), 'utf8'));

function mannequinSVG(i) {
  const p = PRODUITS[i], m = M[i], nx = m.nc, nw = m.nw, hw = nw / 2;
  const W = p.w, H = p.h;
  const capTop = m.hood ? m.cap : m.ey - 150;
  const ny = m.hood ? m.sideY : m.ey;            // naissance des épaules
  const sw = m.hood ? 300 : Math.max(300, (m.xR - m.xL) / 2 + 90);
  const finTop = capTop - 250;
  const baseY = H + (m.short ? 560 : 330);
  const px = m.pole;
  const minX = Math.min(0, px - 330) - 30, maxX = Math.max(W, px + 330) + 30;
  const minY = finTop - (m.bow ? 120 : 30), maxY = baseY + 110;
  const fx = nx, fy = capTop;
  const finial = `
    <g transform="translate(${fx} ${fy})">
      <ellipse cx="0" cy="-8" rx="70" ry="16" fill="url(#gold)"/>
      <path d="M -38 -12 C -30 -60 -48 -95 -22 -120 L 22 -120 C 48 -95 30 -60 38 -12 Z" fill="url(#gold)"/>
      <ellipse cx="0" cy="-122" rx="44" ry="11" fill="url(#gold)"/>
      <path d="M -16 -128 C -14 -150 -26 -170 -8 -190 L 8 -190 C 26 -170 14 -150 16 -128 Z" fill="url(#gold)"/>
      <ellipse cx="0" cy="-196" rx="26" ry="8" fill="url(#gold)"/>
      <path d="M -10 -200 C -12 -222 10 -222 10 -200 Z" fill="url(#gold)"/>
      <circle cx="0" cy="-232" r="18" fill="url(#gold)"/>
    </g>`;
  const cap = `<ellipse cx="${nx}" cy="${capTop}" rx="${hw}" ry="20" fill="#F7F5F1" stroke="#D8D3CB" stroke-width="3"/>`;
  const bow = m.bow ? `<image href="${url(m.bow)}" x="${fx - 150}" y="${fy - 330}" width="300" height="225" transform="rotate(-6 ${fx} ${fy - 220})"/>` : '';
  // buste : cou, pente des épaules vers les coutures, torse jusqu'aux hanches
  const bust = `
    <path d="M ${nx - hw} ${capTop} L ${nx - hw} ${ny - 40} Q ${nx - hw} ${ny + 25} ${nx - sw} ${ny + 45} L ${nx - sw + 60} ${ny + 780}
             L ${nx + sw - 60} ${ny + 780} L ${nx + sw} ${ny + 45} Q ${nx + hw} ${ny + 25} ${nx + hw} ${ny - 40} L ${nx + hw} ${capTop} Z" fill="url(#ivory)"/>
    <path d="M ${nx - hw + 10} ${ny - 30} Q ${nx} ${ny + 40} ${nx + hw - 10} ${ny - 30}" stroke="#B9B3AA" stroke-width="5" fill="none" opacity=".45"/>`;
  // ombre portée du col sur le buste
  const col = COL[i + 1] && COL[i + 1].col;
  const colShadow = col ? `<path d="M ${col.map(([x, y]) => x + ' ' + y).join(' L ')}" stroke="#3A3026" stroke-opacity=".35" stroke-width="26" fill="none" filter="url(#blur)" transform="translate(0 -6)"/>` : '';
  // capuche : cou devant, bas en V
  const neckFront = m.hood ? `
    <g filter="url(#nsh)">
      <path d="M ${nx - hw} ${capTop} L ${nx - hw} ${m.sideY - 10} Q ${nx - hw + 10} ${m.tip[1] - 30} ${m.tip[0]} ${m.tip[1]}
               Q ${nx + hw - 10} ${m.tip[1] - 30} ${nx + hw} ${m.sideY - 10} L ${nx + hw} ${capTop} Z" fill="url(#ivory)"/>
    </g>` : '';
  return `<svg viewBox="${minX} ${minY} ${maxX - minX} ${maxY - minY}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#8A6416"/><stop offset=".35" stop-color="#F7E08A"/><stop offset=".6" stop-color="#D9AE3C"/><stop offset="1" stop-color="#7A5512"/></linearGradient>
      <linearGradient id="ivory" x1="0" x2="1"><stop offset="0" stop-color="#CFCBC4"/><stop offset=".35" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F1EEE9"/><stop offset="1" stop-color="#BDB8B0"/></linearGradient>
      <radialGradient id="floorsh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      <filter id="gsh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity=".28"/></filter>
      <filter id="nsh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#000" flood-opacity=".35"/></filter>
      <filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
    </defs>
    <ellipse cx="${px}" cy="${baseY + 70}" rx="380" ry="60" fill="url(#floorsh)"/>
    <!-- pied -->
    <rect x="${px - 30}" y="${ny + 700}" width="60" height="${baseY - ny - 700}" fill="url(#ivory)"/>
    <ellipse cx="${px}" cy="${baseY - 170}" rx="48" ry="16" fill="url(#ivory)"/>
    <path d="M ${px - 44} ${baseY - 170} Q ${px - 70} ${baseY - 120} ${px - 40} ${baseY - 80} L ${px + 40} ${baseY - 80} Q ${px + 70} ${baseY - 120} ${px + 44} ${baseY - 170} Z" fill="url(#ivory)"/>
    <path d="M ${px - 290} ${baseY} L ${px - 290} ${baseY + 40} A 290 52 0 0 0 ${px + 290} ${baseY + 40} L ${px + 290} ${baseY} Z" fill="url(#ivory)"/>
    <ellipse cx="${px}" cy="${baseY}" rx="290" ry="52" fill="#FBFAF8"/>
    <path d="M ${px - 90} ${baseY - 2} Q ${px} ${baseY - 140} ${px + 90} ${baseY - 2} Z" fill="url(#ivory)"/>
    ${m.hood ? '' : bust + colShadow + cap + finial}
    <g filter="url(#gsh)"><image href="${url(m.img)}" x="0" y="0" width="${W}" height="${H}" style="filter:saturate(1.1) contrast(1.04)"/></g>
    ${m.hood ? neckFront + cap + finial : ''}
    ${bow}
  </svg>`;
}

const priceBox = (style) => `
  <div class="box ${style}">
    <div class="r"><span>0 – 3 ans</span><b>${cfg.prix_0_3}</b></div>
    <div class="r"><span>3 – 5 ans</span><b>${cfg.prix_3_5}</b></div>
    <div class="tel">${cfg.telephone_affiche}</div>
  </div>`;

const CSS = BASE_CSS + `
body { width:1080px; height:1080px; overflow:hidden; }
.scene { position:relative; width:1080px; height:1080px; overflow:hidden; }
.mq { position:absolute; left:40px; top:105px; width:640px; height:950px; }
.box { position:absolute; right:56px; top:330px; width:340px; border-radius:30px; padding:26px 26px 24px; text-align:center; font-family:'Nunito'; }
.box .r { display:flex; flex-direction:column; line-height:1.05; margin-bottom:14px; }
.box .r span { font-size:28px; font-weight:800; }
.box .r b { font-family:'Fredoka'; font-size:64px; font-weight:700; letter-spacing:-1px; }
.box .tel { font-family:'Fredoka'; font-weight:600; font-size:32px; margin-top:6px; padding-top:14px; }
.box.blanc { background:#fff; color:#8E3BD6; box-shadow:0 18px 40px rgba(0,0,0,.45); }
.box.blanc .tel { border-top:3px dashed #E5D3F7; }
.box.bleu { background:#3B3BF0; color:#fff; box-shadow:0 14px 30px rgba(40,40,140,.35); }
.box.bleu .tel { border-top:3px dashed rgba(255,255,255,.4); }
.name { position:absolute; right:56px; width:340px; text-align:center; font-family:'Fredoka'; font-weight:700; font-size:40px; line-height:1.05; }
.sub2 { position:absolute; right:56px; width:340px; text-align:center; font-size:21px; font-weight:800; }
.brand { position:absolute; left:40px; top:34px; }
.banner { position:absolute; left:50%; transform:translateX(-50%); top:26px; background:#F23B3B; color:#fff; font-family:'Nunito'; font-weight:800; font-size:44px; padding:10px 44px; border-radius:22px; white-space:nowrap; }
`;

const vase = `<svg class="deco" viewBox="0 0 200 420" style="position:absolute;left:24px;bottom:150px;width:150px">
  <g stroke="#6E8B5E" stroke-width="3" fill="none">${[[-40, -170], [-10, -200], [20, -185], [45, -150], [-55, -120], [60, -110]].map(([x, y]) => `<path d="M100 260 Q ${100 + x / 2} ${200 + y / 3} ${100 + x} ${260 + y}"/>`).join('')}</g>
  ${[[60, 90, '#F4F4F2'], [90, 60, '#DDE7F2'], [120, 75, '#F4F4F2'], [145, 110, '#C9D9EA'], [45, 140, '#E9EFE6'], [160, 150, '#F4F4F2'], [100, 105, '#FFFFFF']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="22" fill="${c}"/><circle cx="${x}" cy="${y}" r="7" fill="#E7D9A8"/>`).join('')}
  ${[[70, 120], [130, 130], [80, 170], [150, 185], [50, 190]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="9" fill="#8FA889" transform="rotate(-30 ${x} ${y})"/>`).join('')}
  <path d="M70 250 Q60 330 76 410 L124 410 Q140 330 130 250 Q100 240 70 250Z" fill="#F7F6F3"/>
  <path d="M74 300 Q100 312 126 300" stroke="#B89B6A" stroke-width="3" fill="none"/>
</svg>`;

const garland = (side) => `<svg viewBox="0 0 300 120" style="position:absolute;top:-10px;${side}:-20px;width:320px">
  <path d="M0 40 Q150 110 300 30" stroke="#8FA889" stroke-width="4" fill="none"/>
  ${[[30, 55, '#F6C6CF'], [75, 72, '#FFFFFF'], [120, 82, '#F2B2BF'], [165, 80, '#FBE3E8'], [210, 70, '#FFFFFF'], [255, 52, '#F6C6CF']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}"/><circle cx="${x}" cy="${y}" r="5" fill="#E8B04A"/>`).join('')}
  ${[[52, 70], [98, 86], [145, 90], [188, 82], [232, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="6" fill="#8FA889" transform="rotate(25 ${x} ${y})"/>`).join('')}
</svg>`;

const noir = (i) => `
<div class="scene" style="background:linear-gradient(#17171B,#0B0B0D 76%)">
  <div style="position:absolute;inset:0 0 230px 0;background:repeating-linear-gradient(90deg, rgba(255,255,255,0) 0 60px, rgba(255,255,255,.025) 60px 95px, rgba(0,0,0,0) 95px 150px)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:240px;background:#5D5D61"></div>
  <svg style="position:absolute;left:0;bottom:0;width:1080px;height:240px;opacity:.55"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .52 0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
  <div style="position:absolute;left:60px;top:120px;width:620px;height:780px;border-radius:50%;background:radial-gradient(rgba(255,255,255,.10),rgba(255,255,255,0) 65%)"></div>
  ${vase}
  <div class="mq">${mannequinSVG(i)}</div>
  <div class="brand">${LOGO(false)}</div>
  <div class="name" style="top:200px;color:#fff">${PRODUITS[i].nom}</div>
  ${priceBox('blanc')}
  <div class="sub2" style="top:720px;color:rgba(255,255,255,.75)">Prêt-à-porter enfant<br>Livré en sachet</div>
</div>`;

const clair = (i) => `
<div class="scene" style="background:linear-gradient(90deg,#CFCFD1,#E6E6E8 45%,#D4D4D6)">
  <div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg, rgba(255,255,255,0) 0 3px, rgba(255,255,255,.05) 3px 4px)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:170px;background:linear-gradient(#C3C3C6,#B6B6BA)"></div>
  ${garland('left')}${garland('right')}
  <div class="banner">${cfg.boutique}</div>
  <div class="mq" style="top:110px;height:950px">${mannequinSVG(i)}</div>
  <div class="name" style="top:230px;color:#2B1B3D">${PRODUITS[i].nom}</div>
  ${priceBox('bleu')}
  <div class="sub2" style="top:730px;color:#2B1B3D;opacity:.75">Prêt-à-porter enfant<br>Livré en sachet</div>
</div>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
  const only = process.argv[2];
  for (let i = 0; i < PRODUITS.length; i++) {
    for (const [style, fn] of [['studio-noir', noir], ['studio-clair', clair]]) {
      const name = `${String(i + 1).padStart(2, '0')}-${path.basename(PRODUITS[i].file, '.png').slice(3)}-${style}`;
      if (only && !name.includes(only)) continue;
      const f = path.join(BUILD, 'mq-' + name + '.html');
      fs.writeFileSync(f, `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${fn(i)}</body></html>`);
      await page.goto('file://' + f);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(OUT, name + '.png') });
      console.log('✓', name);
    }
  }
  await browser.close();
})();
