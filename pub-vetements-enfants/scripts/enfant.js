// Enfant illustré qui « porte » la vraie photo détourée du vêtement.
// Toutes les coordonnées sont en pixels de l'image détourée (cutouts/*.png).
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const url = (p) => 'file://' + path.join(ROOT, p);

const HAIR = '#1C120D';
const FIG = [
  { // 01 Tournesol — fille, bandeau sur la tête
    img: 'cutouts/01-tournesol-sans-bandeau.png', w: 1132, h: 2000, girl: true, skin: '#7B4B2A', head: 430, neck: [522, 300],
    arms: [[235, 420, 95, 650], [895, 430, 1040, 650]], armW: 100, long: true,
    feet: [[190, 1985, 240, -1], [905, 1978, 240, 1]], shoe: '#FFFFFF', shoe2: '#F4A300', bow: 'cutouts/01-bandeau-noeud.png',
  },
  { // 02 Ourson — garçon, capuche derrière la tête
    img: 'cutouts/02-ensemble-ourson.png', w: 867, h: 2000, girl: false, skin: '#5C3A21', head: 400, neck: [455, 440], hood: true,
    arms: [[70, 372, 10, 385], [820, 392, 880, 402]], armW: 95, long: true,
    feet: [[240, 1990, 250, -1], [640, 1990, 250, 1]], shoe: '#2F6FD0', shoe2: '#FFFFFF',
  },
  { // 03 Salopette — fille
    img: 'cutouts/03-salopette-marguerites.png', w: 1556, h: 2000, girl: true, skin: '#8A5A3A', head: 480, neck: [765, 55],
    arms: [[105, 430, -45, 640], [1440, 450, 1590, 660]], armW: 118,
    legs: [[420, 1880, 2250, 215], [1150, 1880, 2230, 215]], shoe: '#B9A6FF', shoe2: '#FFFFFF',
  },
  { // 04 Survêtement — fille, capuche
    img: 'cutouts/04-survetement-fleurs.png', w: 1276, h: 2000, girl: true, skin: '#6B4226', head: 450, neck: [667, 520], hood: true,
    arms: [[60, 850, 5, 868], [1225, 1045, 1272, 1068]], armW: 100, long: true,
    feet: [[282, 1962, 250, -1], [932, 1912, 240, 1]], shoe: '#FF6B9A', shoe2: '#FFFFFF',
  },
  { // 05 Douceur — garçon
    img: 'cutouts/05-douceur-sans-etiquette.png', w: 1171, h: 2000, girl: false, skin: '#4E2F1E', head: 470, neck: [645, 178],
    arms: [[95, 350, -55, 570], [1125, 440, 1265, 650]], armW: 112,
    legs: [[240, 1880, 2230, 210], [812, 1820, 2170, 210]], shoe: '#3E9C74', shoe2: '#FFFFFF',
  },
  { // 06 Aventurier — garçon
    img: 'cutouts/06-ensemble-camouflage.png', w: 1369, h: 2000, girl: false, skin: '#6B4226', head: 500, neck: [733, 72],
    arms: [[105, 360, -60, 575], [1265, 365, 1430, 575]], armW: 120,
    legs: [[270, 1840, 2200, 225], [880, 1820, 2180, 225]], shoe: '#6B7A2E', shoe2: '#FFFFFF',
  },
];

const darker = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
};

function head(f, id) {
  const r = f.head / 2, s = f.skin, sd = darker(s, .82);
  const hairBack = f.girl
    ? `<circle cx="${-r * .95}" cy="${-r * .72}" r="${r * .5}" fill="${HAIR}"/><circle cx="${r * .95}" cy="${-r * .72}" r="${r * .5}" fill="${HAIR}"/>
       <circle cx="${-r * .95}" cy="${-r * .72}" r="${r * .5}" fill="url(#hair${id})"/><circle cx="${r * .95}" cy="${-r * .72}" r="${r * .5}" fill="url(#hair${id})"/>`
    : Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI * (1.05 + i * .1125);
      return `<circle cx="${Math.cos(a) * r * .9}" cy="${Math.sin(a) * r * .9 - r * .05}" r="${r * .26}" fill="${HAIR}"/>`;
    }).join('');
  return `
  <g>
    ${hairBack}
    <circle cx="${-r * .97}" cy="${r * .12}" r="${r * .19}" fill="${s}"/><circle cx="${r * .97}" cy="${r * .12}" r="${r * .19}" fill="${s}"/>
    <circle cx="${-r * .97}" cy="${r * .12}" r="${r * .09}" fill="${sd}"/><circle cx="${r * .97}" cy="${r * .12}" r="${r * .09}" fill="${sd}"/>
    <circle cx="0" cy="0" r="${r}" fill="${s}"/>
    <circle cx="0" cy="0" r="${r}" fill="url(#face${id})"/>
    <path d="M ${-r * .99} ${-r * .05} Q ${-r * 1.02} ${-r * 1.08} 0 ${-r * 1.08} Q ${r * 1.02} ${-r * 1.08} ${r * .99} ${-r * .05}
      Q ${r * .78} ${-r * .5} ${r * .3} ${-r * .55} Q 0 ${-r * .42} ${-r * .3} ${-r * .55} Q ${-r * .78} ${-r * .5} ${-r * .99} ${-r * .05} Z" fill="${HAIR}"/>
    <path d="M ${-r * .99} ${-r * .05} Q ${-r * 1.02} ${-r * 1.08} 0 ${-r * 1.08} Q ${r * 1.02} ${-r * 1.08} ${r * .99} ${-r * .05}
      Q ${r * .78} ${-r * .5} ${r * .3} ${-r * .55} Q 0 ${-r * .42} ${-r * .3} ${-r * .55} Q ${-r * .78} ${-r * .5} ${-r * .99} ${-r * .05} Z" fill="url(#hair${id})"/>
    ${f.girl ? `<path d="M 0 ${-r * 1.06} L 0 ${-r * .5}" stroke="${darker(s, .7)}" stroke-width="${r * .04}" stroke-linecap="round" opacity=".8"/>` : ''}
    <path d="M ${-r * .5} ${r * .1} Q ${-r * .36} ${-r * .1} ${-r * .22} ${r * .1}" fill="none" stroke="${HAIR}" stroke-width="${r * .075}" stroke-linecap="round"/>
    <path d="M ${r * .22} ${r * .1} Q ${r * .36} ${-r * .1} ${r * .5} ${r * .1}" fill="none" stroke="${HAIR}" stroke-width="${r * .075}" stroke-linecap="round"/>
    <ellipse cx="0" cy="${r * .3}" rx="${r * .09}" ry="${r * .06}" fill="${sd}"/>
    <ellipse cx="${-r * .58}" cy="${r * .38}" rx="${r * .17}" ry="${r * .1}" fill="#F0876F" opacity=".45"/>
    <ellipse cx="${r * .58}" cy="${r * .38}" rx="${r * .17}" ry="${r * .1}" fill="#F0876F" opacity=".45"/>
    <path d="M ${-r * .28} ${r * .45} Q 0 ${r * .48} ${r * .28} ${r * .45} Q ${r * .2} ${r * .8} 0 ${r * .8} Q ${-r * .2} ${r * .8} ${-r * .28} ${r * .45} Z" fill="#4A1414"/>
    <path d="M ${-r * .2} ${r * .47} Q 0 ${r * .5} ${r * .2} ${r * .47} L ${r * .17} ${r * .55} Q 0 ${r * .58} ${-r * .17} ${r * .55} Z" fill="#fff"/>
    <ellipse cx="0" cy="${r * .7}" rx="${r * .13}" ry="${r * .07}" fill="#E26D6D"/>
  </g>`;
}

function dollSVG(i, opts = {}) {
  const f = FIG[i], id = 'd' + i + (opts.uid || '');
  const r = f.head / 2, [nx, ny] = f.neck;
  const s = f.skin, sd = darker(s, .85);
  const neckLen = r * .14, neckW = r * .62;
  const hy = f.hood ? ny - r * 1.0 : ny - neckLen - r * .95;
  const behind = [], front = [];
  // cou
  behind.push(`<rect x="${nx - neckW / 2}" y="${hy + r * .6}" width="${neckW}" height="${ny - hy - r * .6 + 40}" rx="${neckW * .3}" fill="${sd}"/>`);
  // bras et mains
  f.arms.forEach(([sx, sy, hx, hy2]) => {
    behind.push(`<line x1="${sx}" y1="${sy}" x2="${hx}" y2="${hy2}" stroke="${s}" stroke-width="${f.armW}" stroke-linecap="round"/>`);
    behind.push(`<circle cx="${hx}" cy="${hy2}" r="${f.armW * .62}" fill="${s}"/>`);
  });
  // jambes + chaussures
  const shoe = (x, y, w, dir) => `
    <ellipse cx="${x + dir * w * .12}" cy="${y + w * .22}" rx="${w * .62}" ry="${w * .3}" fill="${f.shoe}"/>
    <rect x="${x + dir * w * .12 - w * .62}" y="${y + w * .32}" width="${w * 1.24}" height="${w * .14}" rx="${w * .07}" fill="${f.shoe2}"/>
    <ellipse cx="${x + dir * w * .3}" cy="${y + w * .12}" rx="${w * .16}" ry="${w * .08}" fill="#fff" opacity=".35"/>`;
  let maxY = f.h;
  if (f.legs) f.legs.forEach(([x, y0, y1, w], k) => {
    const dir = k ? 1 : -1;
    behind.push(`<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" rx="${w / 2}" fill="${s}"/>`);
    behind.push(`<rect x="${x - w / 2}" y="${y1 - w * .35}" width="${w}" height="${w * .3}" fill="#fff"/>`);
    behind.push(shoe(x, y1 - w * .1, w * 1.15, dir));
    maxY = Math.max(maxY, y1 + w * .6);
  });
  if (f.feet) f.feet.forEach(([x, y, w, dir]) => {
    behind.push(`<rect x="${x - w * .25}" y="${y - 10}" width="${w * .5}" height="${w * .2}" fill="${sd}"/>`);
    behind.push(shoe(x, y + w * .05, w, dir));
    maxY = Math.max(maxY, y + w * .6);
  });
  const H = `<g transform="translate(${nx} ${hy})">${head(f, id)}
    ${f.bow ? `<image href="${url(f.bow)}" x="${-r * 1.05}" y="${-r * 1.25}" width="${r * 1.05}" height="${r * .8}" transform="rotate(-18 ${-r * .5} ${-r * .85})"/>` : ''}</g>`;
  (f.hood ? front : behind).push(H);

  const pad = 40;
  const minX = Math.min(0, ...f.arms.map((a) => a[2] - f.armW), nx - r * 1.5) - pad;
  const maxX = Math.max(f.w, ...f.arms.map((a) => a[2] + f.armW), nx + r * 1.5) + pad;
  const minY = hy - r * (f.girl ? 1.3 : 1.15) - pad;
  const vb = [minX, minY, maxX - minX, maxY + pad - minY].map((v) => v.toFixed(0)).join(' ');
  return `<svg class="doll" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
    <defs>
      <radialGradient id="face${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient>
      <radialGradient id="hair${id}" cx=".35" cy=".25" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <filter id="sh${id}" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="22" stdDeviation="20" flood-color="#2B1B3D" flood-opacity=".22"/></filter>
    </defs>
    <g filter="url(#sh${id})">
      ${behind.join('')}
      <image href="${url(f.img)}" x="0" y="0" width="${f.w}" height="${f.h}" style="filter:saturate(1.12) contrast(1.04)"/>
      ${front.join('')}
    </g>
  </svg>`;
}

module.exports = { dollSVG, FIG };
