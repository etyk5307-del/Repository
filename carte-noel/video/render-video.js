// Renders anim.html frame by frame and encodes an MP4 with ffmpeg.
// Usage: node render-video.js <fonts_dir> <out.mp4> [fps] [--stills t1,t2,...]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

(async () => {
  const [fonts, out, fpsArg, flag, list] = process.argv.slice(2);
  const fps = Number(fpsArg || 30);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.addInitScript(d => { window.FONTS_DIR = d; }, fonts);
  await p.goto('file://' + path.join(__dirname, 'anim.html'));
  const total = await p.evaluate(() => window.ready);
  const canvas = await p.$('canvas');

  if (flag === '--stills') {
    for (const t of list.split(',').map(Number)) {
      await p.evaluate(t => window.render(t), t);
      await canvas.screenshot({ path: out.replace('.png', `-${t}.png`) });
    }
    await b.close(); return;
  }

  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(total * fps);
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => window.render(t), i / fps);
    const buf = await canvas.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await b.close();
  console.log('done', out);
})();
