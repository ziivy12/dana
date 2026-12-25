// node tools/sheet.mjs out.png height img1 img2 ...
import { chromium } from 'playwright-core'; import fs from 'node:fs';
const [, , out, h, ...imgs] = process.argv;
const b = await chromium.launch({ channel: 'msedge' }); const p = await b.newPage({ viewport: { width: 2400, height: 1000 } });
await p.setContent(`<body style="margin:0;background:#222"><div id=x style="display:inline-flex;gap:8px;white-space:nowrap">${imgs.map((f) => `<img style="height:${h}px" src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`).join('')}</div>`);
await p.waitForTimeout(300); await p.locator('#x').screenshot({ path: out }); await b.close();
