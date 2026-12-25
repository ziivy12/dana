// يفحص الموقع المنشور باتصال حقيقي وأجهزة مستقلة: الانضمام، سرعة الإجابة، ورجوع المضيف واللاعب بعد إعادة التحميل.
import { chromium } from 'playwright-core';
const base = process.argv[2] || 'https://ziivy12.github.io/dana/';
const b = await chromium.launch({ channel: 'msedge', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
const open = async (n, u) => { const c = await b.newContext({ viewport: { width: 390, height: 780 } }); const p = await c.newPage(); p.setDefaultTimeout(20000); await p.addInitScript(() => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 150); window.cancelAnimationFrame = clearTimeout; }); p.on('pageerror', (e) => errs.push(`${n}: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && errs.push(`${n}: ${m.text()}`)); await p.goto(u); return p; };
const H = await open('host', base); await H.getByText('أنا المضيف').click(); await H.waitForSelector('.code-big'); const code = await H.locator('.code-big').innerText(); console.log('الغرفة', code);
const P = await Promise.all(['a', 'b', 'c', 'd'].map((n) => open(n, `${base}?r=${code}`)));
for (const [i, p] of P.entries()) { await p.waitForSelector('.name'); await p.fill('.name', ['سالم', 'مريم', 'خالد', 'نورة'][i]); await p.locator(`.ship.t${i % 2}`).click(); }
for (const p of P) await p.waitForSelector('.shipname'); await P[2].fill('#ship', 'نسر البحر'); await P[2].keyboard.press('Enter'); await P[1].waitForFunction(() => window.__client.state.teams[0].name === 'نسر البحر'); console.log('4 لاعبين دخلوا واسم المحمل وصل للخصم');
const D = (c) => H.evaluate((c) => window.__host.dispatch(c), c); await D({ type: 'start' }); await D({ type: 'dive' }); await D({ type: 'open' }); await D({ type: 'addTime', ms: 60000 });
const turn = await H.evaluate(() => window.__host.state.turn); for (const p of P) await p.waitForFunction((t) => window.__client.state.turn === t && window.__client.state.phase === 'answer', turn);
const leak = await P[0].evaluate(() => JSON.stringify(window.__client.state.q)); console.log('ما يصل اللاعب قبل الكشف:', leak);
const rt = []; for (let k = 0; k < 12; k++) { const p = P[k % 4]; rt.push(await p.evaluate(async (v) => { const c = window.__client, t = performance.now(); c.cast(v); while (c.state.votes[c.pid]?.v !== v) await new Promise((r) => setTimeout(r, 4)); return performance.now() - t; }, k % 3)); }
rt.sort((x, y) => x - y); console.log(`الإجابة ذهابًا وإيابًا: الوسيط ${Math.round(rt[6])}ms، الأبطأ ${Math.round(rt[11])}ms`);
await H.reload(); await H.waitForSelector('.matrix'); const back = await H.evaluate(() => { const s = window.__host.state; return { phase: s.phase, players: Object.keys(s.players).length, paused: s.clock?.paused, code: s.code }; }); console.log('المضيف رجع:', JSON.stringify(back));
await P[1].reload(); await P[1].waitForSelector('.opts4'); console.log('اللاعب رجع لمكانه وفريقه:', await P[1].locator('.pside').first().innerText().then((x) => x.replace(/\n/g, ' ')));
await D({ type: 'pause' }); await P[0].locator('.opts4 .opt').first().click(); await H.waitForTimeout(900); await H.locator('.primary').click(); await P[3].waitForSelector('.right-a'); console.log('الكشف وصل للجميع'); console.log('أخطاء', errs.length, errs.slice(0, 5)); await b.close();
