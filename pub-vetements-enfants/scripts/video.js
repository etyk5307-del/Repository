// Vidéo marketing verticale 1080x1920, 25 s, 30 i/s.
// Chaque image est calculée par render(t) puis capturée ; ffmpeg assemble le tout.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { ROOT, cfg, url, PRODUITS, C, ICON_PHONE, SPARK, LOGO, BASE_CSS, GARMENT, ZOOM, SACHET } = require('./common');

const FPS = 30, DUR = 45, W = 1080, H = 1920;
const BUILD = path.join(ROOT, '.build');
const FRAMES = path.join(BUILD, 'frames');
fs.rmSync(FRAMES, { recursive: true, force: true });
fs.mkdirSync(FRAMES, { recursive: true });

const sp = (color, size, pos, cls = '') => `<div class="spark ${cls}" style="width:${size}px;height:${size}px;${pos}">${SPARK(color)}</div>`;

// Collage de l'ouverture : 3 tenues en haut, 3 en bas.
const S1POS = Array.from({ length: 6 }, (_, i) => [28 + i * 172, 1560, 160, [-8, 6, -5, 7, -6, 8][i]]);

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${BASE_CSS}
body { width:${W}px; height:${H}px; overflow:hidden; }
.scene { position:absolute; inset:0; overflow:hidden; will-change: clip-path, transform, opacity; }
.abs { position:absolute; }
.center { position:absolute; left:0; right:0; text-align:center; }
h2 { font-family:'Fredoka'; font-weight:700; letter-spacing:-2px; line-height:.98; }
.pill { display:inline-block; font-family:'Fredoka'; font-weight:600; letter-spacing:2px; text-transform:uppercase; border-radius:999px; }
.slide .gimg { position:absolute; left:50%; top:820px; width:860px; height:900px; margin-left:-430px; margin-top:-450px; display:flex; align-items:center; justify-content:center; }
.ph { border-radius:40px; overflow:hidden; box-shadow:0 22px 40px rgba(43,27,61,.28); border:8px solid #fff; }
.ph img { width:100%; height:100%; object-fit:cover; display:block; transform-origin:50% 40%; }
.slide .pdoll { position:absolute; left:150px; right:150px; top:340px; height:880px; }
.slide .psac { position:absolute; left:50%; top:380px; margin-left:-270px; }
.slide .pz { position:absolute; top:880px; } .slide .pz .zoom span { font-size:24px; }
.slide .pchip { position:absolute; left:0; right:0; top:240px; text-align:center; }
.slide .pchip span { display:inline-block; font-family:'Fredoka'; font-weight:600; font-size:34px; padding:12px 28px; border-radius:999px; background:#fff; box-shadow:0 6px 0 rgba(43,27,61,.1); }
.chips { position:absolute; left:60px; right:60px; bottom:200px; display:grid; grid-template-columns:1fr 1fr; gap:20px; }
.chips .price { padding:22px 30px; } .chips .amt { font-size:84px; } .chips .age { font-size:34px; }
.strip { position:absolute; left:60px; right:60px; bottom:60px; height:110px; border-radius:30px; background:${C.plum}; color:#fff; display:flex; align-items:center; justify-content:center; gap:20px; font-family:'Fredoka'; font-weight:600; font-size:44px; }
.strip .ic { width:70px; height:70px; border-radius:50%; background:${C.green}; display:grid; place-items:center; } .strip .ic svg { width:38px; height:38px; }
.dots { position:absolute; top:150px; left:0; right:0; display:flex; justify-content:center; gap:12px; }
.dots i { width:14px; height:14px; border-radius:7px; background:rgba(43,27,61,.18); display:block; }
.dots i.on { width:44px; background:${C.plum}; }
.btn { display:inline-flex; align-items:center; gap:22px; background:${C.green}; color:#fff; border-radius:999px; padding:30px 54px 30px 34px; font-family:'Fredoka'; font-weight:700; font-size:54px; box-shadow:0 14px 0 #128C4A; }
.btn .ic { width:92px; height:92px; border-radius:50%; background:rgba(255,255,255,.22); display:grid; place-items:center; }
.btn .ic svg { width:54px; height:54px; }
.ring { position:absolute; border:6px solid ${C.green}; border-radius:999px; }
.hand { position:absolute; font-size:150px; line-height:1; font-family:'Noto Color Emoji'; }
</style></head><body>

<!-- Scène 1 : accroche -->
<div class="scene" id="s1" style="background:${C.yellow}">
  <div class="blob abs" style="width:900px;height:900px;background:#FFE08A;left:90px;top:760px"></div>
  <div id="s1ph" class="abs ph" style="left:40px;top:120px;width:1000px;height:720px"><img src="${url('photos/groupe.jpg')}"></div>
  ${S1POS.map((p, i) => `<div class="abs s1g" style="left:${p[0]}px;top:${p[1] - 20}px;width:${p[2]}px;height:${p[2] * 1.3}px">${GARMENT(i)}</div>`).join('')}
  <div class="center" style="top:890px">
    <div id="s1tag" class="pill" style="font-size:30px;padding:16px 30px;background:${C.plum};color:#fff">Nouvelle collection</div>
    <h2 id="s1h1" style="font-size:112px;margin-top:30px">Des tenues</h2>
    <h2 id="s1h2" style="font-size:112px">qui font</h2>
    <h2 id="s1h3" style="font-size:130px;color:${C.coral}">sourire !</h2>
  </div>
  ${sp('#fff', 80, 'left:90px;top:960px', 's1s')}${sp(C.coral, 60, 'right:100px;top:1300px', 's1s')}
</div>

<!-- Scène 2 : prix d'appel -->
<div class="scene" id="s2" style="background:${C.coral}">
  <svg id="burst" class="abs" viewBox="-100 -100 200 200" style="left:-260px;top:300px;width:1600px;height:1600px;opacity:.16">
    ${Array.from({ length: 16 }, (_, i) => `<path d="M0 0 L${(100 * Math.cos((i * 2 * Math.PI) / 16 - 0.08)).toFixed(1)} ${(100 * Math.sin((i * 2 * Math.PI) / 16 - 0.08)).toFixed(1)} L${(100 * Math.cos((i * 2 * Math.PI) / 16 + 0.08)).toFixed(1)} ${(100 * Math.sin((i * 2 * Math.PI) / 16 + 0.08)).toFixed(1)}Z" fill="#fff"/>`).join('')}
  </svg>
  <div class="center" style="top:560px;color:#fff">
    <h2 id="s2a" style="font-size:110px">Dès</h2>
    <h2 id="s2b" style="font-size:270px;letter-spacing:-8px;margin-top:10px">${cfg.prix_0_3}</h2>
    <div id="s2c" class="pill" style="margin-top:50px;font-size:40px;padding:20px 40px;background:#fff;color:${C.coral};letter-spacing:1px">Prêt-à-porter enfant · 0 – 5 ans</div>
  </div>
  ${sp(C.yellow, 110, 'left:120px;top:420px', 's2s')}${sp('#fff', 70, 'right:140px;top:1340px', 's2s')}
</div>

<!-- Scène 3 : les 6 modèles -->
${PRODUITS.map((p, i) => `
<div class="scene slide" id="p${i}" style="background:${p.bg}">
  <div class="blob abs pb" style="width:980px;height:980px;background:#fff;opacity:.6;left:50px;top:330px"></div>
  <div class="blob abs" style="width:420px;height:420px;background:${p.accent};opacity:.16;right:-140px;top:-120px"></div>
  <div class="abs" style="left:60px;top:60px">${LOGO()}</div>
  <div class="abs pill" style="right:60px;top:66px;font-size:24px;padding:14px 26px;background:${p.accent};color:#fff">Modèle ${i + 1} / 6</div>
  <div class="pchip"><span class="c1">Livré en sachet</span></div>
  <div class="pchip"><span class="c2">Déballé</span></div>
  <div class="psac">${SACHET(i, 540, 640)}</div>
  <div class="pdoll">${GARMENT(i)}</div>
  <div class="pz" style="left:36px">${ZOOM(i, 0, 230)}</div>
  <div class="pz" style="right:36px">${ZOOM(i, 1, 230)}</div>
  <div class="pchip"><span class="c3">Porté</span></div>
  <div class="pporte abs ph" style="left:220px;top:330px;width:640px;height:900px"><img src="${url('photos/porte-' + String(i + 1).padStart(2, '0') + '.jpg')}" style="object-position:center 30%"></div>
  ${sp(p.accent, 64, 'left:110px;top:420px', 'ps')}${sp('#fff', 90, 'right:110px;top:1080px', 'ps')}
  <div class="center ptxt" style="top:1270px">
    <h2 style="font-size:96px">${p.nom}</h2>
    <p style="font-size:40px;font-weight:700;opacity:.7;margin-top:10px">Prêt-à-porter · ${p.detail}</p>
  </div>
  <div class="chips">
    <div class="price y"><div class="age">0 – 3 ans</div><div class="amt">${cfg.prix_0_3}</div></div>
    <div class="price c"><div class="age">3 – 5 ans</div><div class="amt">${cfg.prix_3_5}</div></div>
  </div>
  <div class="strip"><div class="ic">${ICON_PHONE}</div>Commandez : ${cfg.telephone_affiche}</div>
</div>`).join('')}

<!-- Scène 4 : récapitulatif des prix -->
<div class="scene" id="s4" style="background:${C.cream}">
  <div class="blob abs" style="width:700px;height:700px;background:${C.yellow};opacity:.5;right:-260px;top:-200px"></div>
  <div class="blob abs" style="width:600px;height:600px;background:${C.mint};opacity:.45;left:-260px;bottom:-160px"></div>
  <div class="center" style="top:250px"><div id="s4t" class="pill" style="font-size:32px;padding:16px 32px;background:${C.plum};color:#fff">Nos prix</div>
    <h2 id="s4h" style="font-size:120px;margin-top:36px">Petits prix,<br>grands sourires</h2></div>
  <div id="s4a" class="price y abs" style="left:110px;right:110px;top:760px;height:330px;align-items:center;border-radius:48px">
    <div class="age" style="font-size:52px">De 0 à 3 ans</div><div class="amt" style="font-size:170px">${cfg.prix_0_3}</div></div>
  <div id="s4b" class="price c abs" style="left:110px;right:110px;top:1150px;height:330px;align-items:center;border-radius:48px">
    <div class="age" style="font-size:52px">De 3 à 5 ans</div><div class="amt" style="font-size:170px">${cfg.prix_3_5}</div></div>
  <div id="s4c" class="center" style="top:1560px;font-size:40px;font-weight:800;color:${C.muted}">Prêt-à-porter · Livré en sachet · 6 modèles</div>
</div>

<!-- Scène 5 : appel à l'action -->
<div class="scene" id="s5" style="background:${C.plum}">
  <div class="blob abs" style="width:800px;height:800px;background:${C.green};opacity:.13;left:140px;top:600px"></div>
  <div class="abs" style="left:60px;top:70px">${LOGO(false)}</div>
  <div class="center" style="top:300px;color:#fff">
    <h2 id="s5h" style="font-size:128px">Commandez<br>maintenant !</h2>
    <p id="s5p" style="font-size:42px;font-weight:700;color:#D9CCF0;margin-top:30px">Touchez le bouton et écrivez-nous</p>
  </div>
  <div class="ring" id="r1"></div><div class="ring" id="r2"></div>
  <div class="center" style="top:900px"><div id="btn" class="btn"><div class="ic">${ICON_PHONE}</div>Commander sur WhatsApp</div></div>
  <div class="hand" id="hand">👆</div>
  <div class="center" id="s5n" style="top:1200px;color:#fff"><div style="font-size:38px;font-weight:800;color:#D9CCF0">WhatsApp / Appel</div>
    <div class="fd" style="font-size:110px;font-weight:700;letter-spacing:1px">${cfg.telephone_affiche}</div></div>
  <div id="s5row" class="abs" style="left:40px;right:40px;bottom:70px;height:250px;display:flex;justify-content:space-between;align-items:flex-end">
    ${PRODUITS.map((p, i) => `<div class="s5d" style="width:165px;height:250px">${GARMENT(i)}</div>`).join('')}
  </div>
</div>

<script>
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, s, d) => clamp((t - s) / d);
const oC = (x) => 1 - Math.pow(1 - x, 3);
const oB = (x) => { const c1 = 1.70158, c3 = c1 + 1; return x <= 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const ioC = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const set = (el, o, tr) => { el.style.opacity = o; el.style.transform = tr || ''; };
const circleIn = (el, t, s, d = .5, at = '50% 50%') => {
  const x = ioC(prog(t, s, d));
  el.style.display = t < s ? 'none' : 'block';
  el.style.clipPath = x >= 1 ? 'none' : 'circle(' + (x * 120) + '% at ' + at + ')';
};
const hideAfter = (el, t, e) => { if (t > e) el.style.display = 'none'; };

// Calendrier (secondes)
const T2 = 4.0, T3 = 7.0, SLIDE = 5.0, T4 = T3 + 6 * SLIDE, T5 = T4 + 3.5;

window.render = (t) => {
  // Scène 1
  const s1 = $('#s1');
  s1.style.display = t < T2 + .6 ? 'block' : 'none';
  $$('.s1g').forEach((g, i) => {
    const r = ${JSON.stringify(S1POS)}[i][3];
    const x = oB(prog(t, .05 + i * .11, .55));
    const fl = Math.sin(t * 2.2 + i) * 10;
    set(g, clamp(x * 3), 'translateY(' + fl + 'px) rotate(' + (r + Math.sin(t * 1.6 + i) * 3) + 'deg) scale(' + x + ')');
  });
  const ph = oB(prog(t, 0, .6));
  set($('#s1ph'), clamp(ph * 2), 'scale(' + (.7 + .3 * ph) + ') rotate(' + (1 - ph) * -4 + 'deg)');
  $('#s1ph img').style.transform = 'scale(' + (1.04 + t * .035) + ') translateX(' + (-t * 5) + 'px)';
  set($('#s1tag'), prog(t, .35, .3), 'translateY(' + (1 - oC(prog(t, .35, .4))) * 40 + 'px)');
  ['#s1h1', '#s1h2', '#s1h3'].forEach((id, i) => {
    const x = oB(prog(t, .55 + i * .22, .5));
    set($(id), clamp(x * 2), 'translateY(' + (1 - x) * 80 + 'px) scale(' + (.85 + .15 * x) + ')');
  });
  $$('.s1s').forEach((s, i) => set(s, prog(t, 1 + i * .2, .3), 'rotate(' + t * 60 + 'deg) scale(' + (1 + .15 * Math.sin(t * 5 + i)) + ')'));
  s1.style.transform = 'scale(' + (1 + .04 * prog(t, 2.6, 1)) + ')';

  // Scène 2
  const s2 = $('#s2');
  circleIn(s2, t, T2, .5);
  hideAfter(s2, t, T3 + .5);
  $('#burst').style.transform = 'rotate(' + t * 18 + 'deg)';
  set($('#s2a'), prog(t, T2 + .3, .3), 'translateY(' + (1 - oC(prog(t, T2 + .3, .4))) * 50 + 'px)');
  const b = oB(prog(t, T2 + .45, .6));
  set($('#s2b'), clamp(b * 2), 'scale(' + (.4 + .6 * b + .02 * Math.sin(t * 6)) + ') rotate(' + (1 - b) * -8 + 'deg)');
  set($('#s2c'), prog(t, T2 + 1.0, .3), 'translateY(' + (1 - oC(prog(t, T2 + 1.0, .4))) * 40 + 'px)');
  $$('.s2s').forEach((s, i) => set(s, prog(t, T2 + .6, .3), 'rotate(' + -t * 50 + 'deg)'));

  // Scène 3 : une tenue toutes les 5 s
  for (let i = 0; i < 6; i++) {
    const el = $('#p' + i), s = T3 + i * SLIDE;
    const w = ioC(prog(t, s, .42));
    el.style.display = t < s || t > s + SLIDE + .5 ? 'none' : 'block';
    el.style.clipPath = w >= 1 ? 'none' : 'inset(0 0 0 ' + (100 - w * 100) + '%)';
    const g = oC(prog(t, s + .12, .55));
    const lt = t - s;
    // sachet : arrive, puis s'efface vers le bas (déballage)
    const out = ioC(prog(t, s + 1.6, .45));
    set(el.querySelector('.psac'), 1 - out, 'translateX(' + (1 - g) * 700 + 'px) translateY(' + out * 700 + 'px) rotate(' + ((1 - g) * 12 - 3 + out * 18) + 'deg) scale(' + (1 - out * .3) + ')');
    const d = oB(prog(t, s + 1.7, .55));
    const pp = ioC(prog(t, s + 3.0, .55));
    set(el.querySelector('.pdoll'), clamp(d * 2), 'translate(' + (-330 * pp) + 'px,' + (300 * pp) + 'px) scale(' + ((.55 + .45 * d + Math.max(0, lt - 1.7) * .02) * (1 - .6 * pp)) + ') rotate(' + ((i % 2 ? 2 : -2) + Math.sin(lt * 2) * 1.5) + 'deg) translateY(' + Math.sin(lt * 2.4) * 8 + 'px)');
    const pc = oC(prog(t, s + 3.0, .6));
    set(el.querySelector('.pporte'), clamp(pc * 3), 'translateX(' + (1 - pc) * 1000 + 'px) rotate(' + ((1 - pc) * 10 + (i % 2 ? -1.5 : 1.5)) + 'deg)');
    el.querySelector('.pporte img').style.transform = 'scale(' + (1.02 + Math.max(0, lt - 3) * .05) + ')';
    const c3 = oB(prog(t, s + 3.2, .35));
    set(el.querySelector('.c3'), clamp(c3 * 2), 'scale(' + c3 + ')');
    set(el.querySelector('.c1'), prog(t, s + .3, .2) * (1 - prog(t, s + 1.5, .15)));
    const c2 = oB(prog(t, s + 1.8, .35));
    set(el.querySelector('.c2'), clamp(c2 * 2) * (1 - prog(t, s + 2.9, .2)), 'scale(' + c2 + ')');
    el.querySelectorAll('.pz').forEach((z, k) => { const q = oB(prog(t, s + 2.4 + k * .45, .45)); set(z, clamp(q * 2) * (1 - prog(t, s + 2.9, .3)), 'scale(' + q * (1 + .03 * Math.sin(t * 3 + k)) + ')'); });
    const tx = oC(prog(t, s + .5, .45));
    set(el.querySelector('.ptxt'), tx, 'translateY(' + (1 - tx) * 60 + 'px)');
    el.querySelectorAll('.ps').forEach((p, k) => set(p, prog(t, s + .4, .3), 'rotate(' + (t * 70 * (k ? -1 : 1)) + 'deg)'));
  }

  // Scène 4
  const s4 = $('#s4');
  circleIn(s4, t, T4, .5, '50% 100%');
  hideAfter(s4, t, T5 + .5);
  set($('#s4t'), prog(t, T4 + .25, .3));
  const h = oC(prog(t, T4 + .3, .5));
  set($('#s4h'), h, 'translateY(' + (1 - h) * 50 + 'px)');
  [['#s4a', .45, -2], ['#s4b', .75, 2]].forEach(([id, d, r]) => {
    const x = oB(prog(t, T4 + d, .55));
    set($(id), clamp(x * 2), 'scale(' + (.5 + .5 * x) + ') rotate(' + r * x + 'deg)');
  });
  set($('#s4c'), prog(t, T4 + 1.1, .4));

  // Scène 5
  const s5 = $('#s5');
  circleIn(s5, t, T5, .5);
  const hh = oC(prog(t, T5 + .3, .5));
  set($('#s5h'), hh, 'translateY(' + (1 - hh) * 60 + 'px)');
  set($('#s5p'), prog(t, T5 + .6, .4));
  const bt = oB(prog(t, T5 + .7, .55));
  const lt5 = t - T5;
  const tapCycle = lt5 > 1.4 ? ((lt5 - 1.4) % 1.1) / 1.1 : -1;
  const press = tapCycle >= 0 && tapCycle < .2 ? Math.sin(tapCycle / .2 * Math.PI) : 0;
  set($('#btn'), clamp(bt * 2), 'scale(' + ((.6 + .4 * bt) * (1 - .06 * press) * (1 + .025 * Math.sin(t * 7))) + ')');
  const br = $('#btn').getBoundingClientRect();
  const hand = $('#hand');
  const hx = br.left + br.width * .62, hy = br.top + br.height * .55;
  const hIn = oC(prog(t, T5 + 1.1, .4));
  const bob = tapCycle >= 0 ? (tapCycle < .2 ? Math.sin(tapCycle / .2 * Math.PI) * 26 : 0) : 0;
  hand.style.left = (hx - 40) + 'px';
  hand.style.top = (hy - 40 + (1 - hIn) * 400 + bob) + 'px';
  hand.style.opacity = hIn;
  [['#r1', 0], ['#r2', .5]].forEach(([id, off]) => {
    const r = $(id);
    const c = tapCycle >= 0 ? ((tapCycle + off) % 1) : -1;
    const k = c < 0 ? 0 : c;
    r.style.left = (br.left - 30 * k * 3) + 'px'; r.style.top = (br.top - 30 * k * 3) + 'px';
    r.style.width = (br.width + 180 * k) + 'px'; r.style.height = (br.height + 180 * k) + 'px';
    r.style.opacity = c < 0 ? 0 : (1 - k) * .9;
  });
  const n = oC(prog(t, T5 + .9, .5));
  set($('#s5n'), n, 'translateY(' + (1 - n) * 50 + 'px)');
  $$('#s5row .s5d').forEach((g, i) => {
    const x = oB(prog(t, T5 + .9 + i * .08, .5));
    set(g, clamp(x * 2), 'translateY(' + ((1 - x) * 200 + Math.sin(t * 3 + i) * 6) + 'px)');
  });
};
const DUR = ${DUR};
</script></body></html>`;

(async () => {
  const f = path.join(BUILD, 'video.html');
  fs.writeFileSync(f, html);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto('file://' + f);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null; // aperçu : node video.js 1,5,9
  const times = only || Array.from({ length: FPS * DUR }, (_, i) => i / FPS);
  for (let k = 0; k < times.length; k++) {
    await page.evaluate((t) => window.render(t), times[k]);
    const name = only ? `preview-${times[k]}.jpg` : `f${String(k).padStart(4, '0')}.jpg`;
    await page.screenshot({ path: path.join(FRAMES, name), type: 'jpeg', quality: 93 });
    if (!only && k % 150 === 0) console.log('image', k, '/', times.length);
  }
  await browser.close();
  if (only) return;

  fs.mkdirSync(path.join(ROOT, 'video'), { recursive: true });
  const encode = (audio, out) => {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FRAMES, 'f%04d.jpg'), '-i', audio,
      '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-t', String(DUR), '-movflags', '+faststart', out]);
    console.log('✓', out);
  };
  // 1) musique libre de droits (synthèse), utilisable en publicité payante
  const synth = path.join(BUILD, 'musique.wav');
  execFileSync('python3', [path.join(__dirname, 'musique.py'), synth, String(DUR)]);
  encode(synth, path.join(ROOT, 'video', `pub-vetements-enfants-${DUR}s-musique-libre.mp4`));
  // 2) morceau MP3 fourni, extrait à partir de musique_debut_secondes, fondu d'entrée et de sortie
  const mp3 = cfg.musique_fichier && path.join(ROOT, cfg.musique_fichier);
  if (mp3 && fs.existsSync(mp3)) {
    const cut = path.join(BUILD, 'musique-extrait.wav');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(cfg.musique_debut_secondes || 0), '-t', String(DUR), '-i', mp3, '-vn',
      '-af', `afade=t=in:st=0:d=0.8,afade=t=out:st=${DUR - 2.5}:d=2.5,volume=0.9`, '-ar', '44100', cut]);
    encode(cut, path.join(ROOT, 'video', `pub-vetements-enfants-${DUR}s.mp4`));
  }
})();
