// يولّد أيقونات التطبيق وصورة المشاركة من الرسوم نفسها (يحتاج npm run dev شغّالًا)
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const svg = fs.readFileSync('src/static/icon.svg', 'utf8');
for (const n of [180, 192, 512]) { const p = await b.newPage({ viewport: { width: n, height: n } }); await p.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`); await p.screenshot({ path: `src/static/icon-${n}.png` }); await p.close(); }
const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto('http://127.0.0.1:4711/'); await p.addStyleTag({ content: '.home-act{display:none!important}.screen{max-width:none!important;padding:0!important}.home{display:block!important}.hero{position:absolute;right:70px;top:120px;padding:0!important}.logo{width:440px!important}.hero p{font-size:27px!important;padding:9px 26px!important}' });
await p.waitForTimeout(3500); await p.screenshot({ path: 'src/static/og.jpg', type: 'jpeg', quality: 86 });
const q = await b.newPage({ viewport: { width: 1280, height: 760 } }); await q.goto('http://127.0.0.1:4711/'); await q.waitForTimeout(2200); await q.screenshot({ path: process.argv[2] }); await b.close();
