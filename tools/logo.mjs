// يحوّل كلمة «دانة» بخط رقعة (Rakkas, OFL) إلى مسارات، ويستبدل النقاط الثلاث بلآلئ.
import fs from 'node:fs'; import zlib from 'node:zlib'; import * as hb from 'harfbuzzjs';
const w = fs.readFileSync('node_modules/@fontsource/rakkas/files/rakkas-arabic-400-normal.woff');
const n = w.readUInt16BE(12), tabs = [];
for (let i = 0; i < n; i++) { const o = 44 + i * 20; const off = w.readUInt32BE(o + 4), cl = w.readUInt32BE(o + 8), ol = w.readUInt32BE(o + 12); let d = w.subarray(off, off + cl); if (cl < ol) d = zlib.inflateSync(d); tabs.push({ tag: w.subarray(o, o + 4), d, sum: w.readUInt32BE(o + 16) }); }
let pos = 12 + n * 16; const head = Buffer.alloc(pos); head.writeUInt32BE(w.readUInt32BE(4), 0); head.writeUInt16BE(n, 4); const body = [];
tabs.forEach((t, i) => { const o = 12 + i * 16; t.tag.copy(head, o); head.writeUInt32BE(t.sum, o + 4); head.writeUInt32BE(pos, o + 8); head.writeUInt32BE(t.d.length, o + 12); const pad = (4 - (t.d.length % 4)) % 4; body.push(t.d, Buffer.alloc(pad)); pos += t.d.length + pad; });
const sf = Buffer.concat([head, ...body]); const font = new hb.Font(new hb.Face(new hb.Blob(sf.buffer.slice(sf.byteOffset, sf.byteOffset + sf.length))));
const buf = new hb.Buffer(); buf.addText('دانة'); buf.guessSegmentProperties(); hb.shape(font, buf);
const gi = buf.getGlyphInfos(), gp = buf.getGlyphPositions(); let x = 0; const subs = [];
gi.forEach((g, i) => { const p = font.glyphToPath(g.codepoint), P = gp[i]; for (const c of p.split(/(?=M)/)) if (c.trim()) { const pts = []; const d = c.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => { const X = +a + x + P.xOffset, Y = -(+b + P.yOffset); pts.push([X, Y]); return `${X.toFixed(0)},${Y.toFixed(0)}`; }); const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]); subs.push({ d, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], cl: g.cluster }); } x += P.xAdvance; });
for (const s of subs) console.log(s.cl, s.box.map(Math.round).join(' '), 'w', Math.round(s.box[2] - s.box[0]), 'h', Math.round(s.box[3] - s.box[1]));
const dot = (s) => s.cl >= 2 && s.box[2] - s.box[0] < 260 && s.box[3] - s.box[1] < 260 && s.box[3] < -300;
const dots = subs.filter(dot), rest = subs.filter((s) => !dot(s)); console.log('dots', dots.length);
const all = [Math.min(...subs.map((s) => s.box[0])), Math.min(...subs.map((s) => s.box[1])), Math.max(...subs.map((s) => s.box[2])), Math.max(...subs.map((s) => s.box[3]))].map(Math.round);
fs.writeFileSync('src/logo-data.js', `// مولّد من tools/logo.mjs\nexport const LOGO = ${JSON.stringify({ box: all, path: rest.map((s) => s.d).join(''), dots: dots.map((s) => [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2, Math.max(s.box[2] - s.box[0], s.box[3] - s.box[1]) / 2].map(Math.round)) })};\n`);
