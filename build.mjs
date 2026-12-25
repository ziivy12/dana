import * as esbuild from 'esbuild';
import fs from 'node:fs';
const serve = process.argv.includes('--serve');
const out = serve ? '.dev' : 'docs';
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const opts = {
  entryPoints: { app: 'src/main.jsx', ...(serve && fs.existsSync('src/lab.js') ? { lab: 'src/lab.js' } : {}) },
  outdir: out, bundle: true, splitting: true, format: 'esm', target: ['es2020', 'safari15'],
  jsx: 'automatic', jsxImportSource: 'preact', minify: !serve, sourcemap: serve ? 'inline' : false, metafile: true, charset: 'utf8',
  entryNames: serve ? '[name]' : '[name]-[hash]', chunkNames: 'c-[hash]', assetNames: 'f/[name]-[hash]',
  loader: { '.woff2': 'file', '.svg': 'text', '.png': 'file' }, legalComments: 'none',
};
const html = (js, css) => fs.readFileSync('src/index.html', 'utf8').replace('%JS%', js).replace('%CSS%', css);
const statics = () => { fs.cpSync('src/static', out, { recursive: true }); fs.writeFileSync(`${out}/.nojekyll`, ''); };
if (serve) {
  if (fs.existsSync('src/index.html')) fs.writeFileSync(`${out}/index.html`, html('app.js', 'app.css'));
  if (fs.existsSync('src/lab.html')) fs.copyFileSync('src/lab.html', `${out}/lab.html`);
  if (fs.existsSync('src/static')) statics();
  const ctx = await esbuild.context(opts); await ctx.watch();
  const s = await ctx.serve({ servedir: out, host: '127.0.0.1', port: Number(process.env.PORT || 4711) }); console.log(`http://localhost:${s.port}`);
} else {
  const r = await esbuild.build(opts); const files = Object.entries(r.metafile.outputs);
  const main = files.find(([, o]) => o.entryPoint === 'src/main.jsx');
  statics(); fs.writeFileSync(`${out}/index.html`, html(main[0].replace(`${out}/`, ''), main[1].cssBundle.replace(`${out}/`, '')));
  for (const [f, o] of files) console.log(f, (o.bytes / 1024).toFixed(1) + 'KB');
}
