// مشهد البحر: ماء بـWebGL تحته، وفوقه طبقة 2D للمحامل والغيّاصين والحبال والأحياء.
// وحدة القياس «عمق»: السطح 0، والمستويات 1..6، والقاع 6.9.
import { S, ready, glow, pearlImg } from './sprites.js';

const TEAM_RGB = { coral: '255,106,92', amber: '255,198,64' };

const FRAG = `precision highp float;
uniform vec2 R; uniform float T,top,V,day,glow; varying vec2 p;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float wave(float x){return .022*sin(x*4.+T*1.1)+.014*sin(x*9.-T*1.6)+.008*sin(x*17.+T*2.3);}
vec3 deep(float d){
 vec3 a=mix(vec3(.20,.78,.74),vec3(.05,.56,.63),smoothstep(0.,1.,d));
 a=mix(a,vec3(.02,.38,.52),smoothstep(.9,2.,d));
 a=mix(a,vec3(.016,.24,.41),smoothstep(1.9,3.,d));
 a=mix(a,vec3(.014,.125,.27),smoothstep(2.8,4.2,d));
 a=mix(a,vec3(.010,.055,.145),smoothstep(4.,5.2,d));
 return mix(a,vec3(.006,.022,.066),smoothstep(5.,6.6,d));}
void main(){
 float asp=R.x/R.y; vec2 uv=p;
 float y=top+(1.-uv.y)*V; float x=(uv.x-.5)*V*asp;
 float w=wave(x); vec3 c;
 vec3 zen=mix(mix(vec3(.15,.27,.47),vec3(.16,.50,.78),smoothstep(0.,.5,day)),vec3(.17,.12,.34),smoothstep(.55,1.,day));
 vec3 hor=mix(mix(vec3(1.,.76,.58),vec3(.78,.93,.95),smoothstep(0.,.45,day)),vec3(1.,.53,.28),smoothstep(.55,1.,day));
 vec2 sun=vec2(mix(-.34,.34,day),-mix(.34,1.05,1.-abs(day-.5)*2.)*.62);
 if(y<w){
  float k=clamp(-y/1.5,0.,1.); c=mix(hor,zen,pow(k,.62));
  float ds=length(vec2(x,y)-sun); vec3 sc=mix(vec3(1.,.93,.78),vec3(1.,.72,.42),smoothstep(.6,1.,day));
  c+=sc*(.55*exp(-ds*3.4)+.9*smoothstep(.115,.1,ds));
  float cl=n2(vec2(x*1.7+T*.012,y*7.))*.6+n2(vec2(x*4.+T*.02,y*16.))*.4;
  c=mix(c,mix(hor,vec3(1),.55),smoothstep(.56,.86,cl)*.55*smoothstep(-.05,-.35,y)*smoothstep(-1.7,-.6,y));
 }else{
  float d=y-w; c=deep(max(d,0.));
  vec3 tint=mix(vec3(1.),hor*1.15,exp(-d*1.5)*.55); c*=tint;
  float a=x-sun.x*1.2; float an=a/(d*.42+1.25);
  float r=n1(an*7.+T*.13)*n1(an*17.-T*.19+4.); r+=.5*n1(an*31.+T*.27)*n1(an*11.-T*.11);
  c+=mix(vec3(.75,1.,.92),hor,.4)*r*.62*exp(-d*.50)*smoothstep(1.7,.1,abs(an));
  vec2 q=vec2(x*5.,d*7.); float cz=abs(sin(q.x+sin(q.y+T*.9)*1.4)+sin(q.y*1.3-T*.7+sin(q.x*1.6)));
  c+=vec3(.6,1.,.92)*pow(1.-clamp(cz*.62,0.,1.),4.)*.36*exp(-d*2.3);
  c+=mix(vec3(1.),hor,.5)*exp(-d*30.)*.55;
  float fog=n2(vec2(x*1.4+T*.04,y*1.1-T*.02)); c*=.86+.28*fog;
  for(int i=0;i<3;i++){float f=float(i);float s=9.+f*7.;vec2 g=vec2(x+T*.010*(f+1.)+f*3.7,y-T*.022*(f+.6))*s;vec2 id=floor(g);vec2 o=vec2(h2(id),h2(id+9.))*.6+.2;
   float m=smoothstep(.10-.018*f,.0,length(fract(g)-o))*step(.72,h2(id+3.3));
   c+=vec3(.75,.95,1.)*m*(.20+.10*sin(T*1.3+h2(id)*30.))*smoothstep(.25,1.2,d);
   float bio=step(.955,h2(id+17.))*smoothstep(3.7,5.,d)*smoothstep(.17,.0,length(fract(g)-o));
   c+=mix(vec3(.2,1.,.9),vec3(.75,.45,1.),h2(id+5.))*bio*(.5+.5*sin(T*1.7+h2(id)*40.))*1.15;}
  c+=vec3(.95,.86,.75)*glow*exp(-pow((y-7.05)*1.25,2.))*exp(-x*x*1.6)*.75;
 }
 vec2 vv=uv-.5; c*=1.-dot(vv,vv)*.42;
 c+=(h2(gl_FragCoord.xy+fract(T))-.5)/160.;
 gl_FragColor=vec4(c,1.);}`;
const VERT = 'attribute vec2 a;varying vec2 p;void main(){p=a*.5+.5;gl_Position=vec4(a,0.,1.);}';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (cur, to, rate, dt) => lerp(cur, to, 1 - Math.exp(-rate * dt));
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const mixHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };

export class Sea {
  constructor(root) {
    this.gl2 = document.createElement('canvas'); this.cv = document.createElement('canvas');
    this.gl2.className = 'sea-gl'; this.cv.className = 'sea-2d';
    root.append(this.gl2, this.cv);
    this.g = this.cv.getContext('2d');
    this.view = { focus: 0, anchor: 0.42, zoom: 2.5, day: 0.35, glow: 0 };
    this.cur = { ...this.view };
    this.teams = []; this.bubbles = []; this.pearls = []; this.hero = false;
    this.t = Math.random() * 40; this.last = 0; this.scale = 0.62; this.slow = 0;
    this.initGL(); this.resize();
    this.onResize = () => this.resize(); addEventListener('resize', this.onResize);
    this.frame = this.frame.bind(this); this.raf = requestAnimationFrame(this.frame);
  }
  destroy() { cancelAnimationFrame(this.raf); removeEventListener('resize', this.onResize); this.gl2.remove(); this.cv.remove(); }
  initGL() {
    const gl = this.gl = this.gl2.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) { this.gl2.classList.add('nogl'); return; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'a'), 2, gl.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['R', 'T', 'top', 'V', 'day', 'glow'].map((k) => [k, gl.getUniformLocation(P, k)]));
    this.gl2.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = null; });
    this.gl2.addEventListener('webglcontextrestored', () => { this.initGL(); this.resize(); });
  }
  resize() {
    const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    this.W = w; this.H = h; this.cv.width = w * d; this.cv.height = h * d; this.g.setTransform(d, 0, 0, d, 0, 0);
    this.gl2.width = Math.round(w * this.scale); this.gl2.height = Math.round(h * this.scale);
    this.gl?.viewport(0, 0, this.gl2.width, this.gl2.height);
  }
  /** view: {focus, anchor, zoom, day, glow, snap} — teams: [{color, x, depth, st, basket}] */
  set(view, teams, hero) {
    Object.assign(this.view, view);
    if (view.snap) Object.assign(this.cur, this.view);
    if (hero !== undefined) this.hero = hero;
    if (teams) this.teams = teams.map((t, i) => {
      const o = this.teams[i] || { y: t.depth, sx: t.x };
      if (t.spill && !o.spill) this.spill(o, t.spill);
      return { ...t, y: view.snap ? t.depth : o.y, sx: o.sx };
    });
  }
  spill(o, n) { for (let i = 0; i < Math.min(n + 3, 16); i++) this.pearls.push({ x: o.sx * this.W + 18, y: o.y + 0.02, vx: (Math.random() - 0.5) * 90, vy: -0.25 - Math.random() * 0.3, r: 3.5 + Math.random() * 3, life: 3.2 }); }
  puff(xf, y, n = 8) { for (let i = 0; i < n; i++) this.bubbles.push({ x: xf * this.W + (Math.random() - 0.5) * 34, y: y + (Math.random() - 0.5) * 0.08, r: 2 + Math.random() * 7, v: 0.22 + Math.random() * 0.4, s: Math.random() * 9 }); }
  /** فقاعات من لمسة على الشاشة */
  touch(px, py) { this.puff(px / this.W, this.top() + (py / this.H) * this.cur.zoom, 7); }
  top() { return this.cur.focus - this.cur.anchor * this.cur.zoom; }
  py(y) { return ((y - this.top()) / this.cur.zoom) * this.H; }
  wave(px) { const x = (px / this.W - 0.5) * this.cur.zoom * (this.W / this.H), T = this.t; return 0.022 * Math.sin(x * 4 + T * 1.1) + 0.014 * Math.sin(x * 9 - T * 1.6) + 0.008 * Math.sin(x * 17 + T * 2.3); }

  frame(now) {
    this.raf = requestAnimationFrame(this.frame);
    const raw = this.last ? (now - this.last) / 1000 : 0.016; const dt = Math.min(raw, 0.05); this.last = now;
    if (document.hidden) return;
    // جوال ضعيف: ننزّل دقة الماء بدل ما نقطّع الحركة
    if (raw > 0.03 && raw < 0.5) { if (++this.slow > 45 && this.scale > 0.3) { this.scale *= 0.72; this.slow = 0; this.resize(); } } else if (this.slow > 0) this.slow -= 0.5;
    this.t += dt;
    const c = this.cur, v = this.view;
    const far = Math.abs(v.focus - c.focus);
    c.focus = ease(c.focus, v.focus, far > 2 ? 2.6 : 2.1, dt);
    for (const k of ['anchor', 'zoom', 'day', 'glow']) c[k] = ease(c[k], v[k], 2.4, dt);
    if (this.gl) {
      const gl = this.gl, u = this.u;
      gl.uniform2f(u.R, this.gl2.width, this.gl2.height); gl.uniform1f(u.T, this.t); gl.uniform1f(u.top, this.top()); gl.uniform1f(u.V, c.zoom); gl.uniform1f(u.day, c.day); gl.uniform1f(u.glow, c.glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    this.draw(dt);
  }

  draw(dt) {
    const { g, W, H } = this; g.clearRect(0, 0, W, H);
    const top = this.top(), bot = top + this.cur.zoom, U = H / this.cur.zoom;
    if (bot > 0.4) { this.life(g, U, top, bot); this.walls(g, U, top, bot); }
    if (bot > 6.4) this.floor(g, U);
    this.ropes(g, U, dt);
    if (top < 0.6) this.ships(g, U);
    this.particles(g, U, dt);
  }

  life(g, U, top, bot) {
    const { W, t } = this;
    const see = (y, r = 0.4) => y > top - r && y < bot + r;
    // أسراب
    for (let s = 0; s < 5; s++) {
      const y = 0.75 + s * 0.62; if (!see(y)) continue;
      const im = S.fish(s % 3); if (!ready(im)) continue;
      const dir = s % 2 ? 1 : -1, span = W + 300, px = ((t * (16 + s * 5) + s * 260) % span) - 150, X = dir < 0 ? W - px : px;
      g.globalAlpha = clamp(0.95 - y * 0.16, 0.25, 0.9);
      for (let i = 0; i < 7; i++) {
        const fx = X - dir * (i % 4) * 26 - dir * rnd(i + s) * 16, fy = this.py(y + Math.sin(t * 0.8 + s) * 0.03) + (rnd(i * 3 + s) - 0.5) * 60, z = 16 + rnd(i * 7 + s) * 10;
        g.save(); g.translate(fx, fy + Math.sin(t * 3 + i) * 2); g.scale(dir > 0 ? -1 : 1, 1); g.drawImage(im, -z, -z * 0.56, z * 2, z * 1.12); g.restore();
      }
    }
    g.globalAlpha = 1;
    // قرش بعيد عند الغبّة
    if (see(4.15) && ready(S.shark())) {
      const px = ((t * 22) % (W + 900)) - 450; g.save(); g.globalAlpha = 0.16; g.translate(px, this.py(4.12 + Math.sin(t * 0.3) * 0.05)); g.scale(-1, 1);
      g.drawImage(this.tinted('shark', '#0a2c4a'), -150, -60, 300, 122); g.restore();
    }
    // قناديل
    const jl = S.jelly();
    if (ready(jl)) for (let i = 0; i < 6; i++) {
      const y = 3.15 + i * 0.52 + Math.sin(t * 0.35 + i * 2) * 0.12; if (!see(y)) continue;
      const x = W * (0.5 + 0.44 * Math.sin(i * 2.4 + t * 0.05)), k = 1 + 0.1 * Math.sin(t * 2 + i), w = (26 + rnd(i) * 26) * (2 - k), h = w * 0.7 * k;
      const py = this.py(y); g.globalAlpha = 0.36; g.drawImage(glow('175,120,255'), x - w * 2, py - w * 2, w * 4, w * 4);
      g.globalAlpha = 0.5 + 0.08 * i; g.strokeStyle = 'rgba(225,190,255,.55)'; g.lineWidth = 1.4;
      for (let k2 = -2; k2 <= 2; k2++) { g.beginPath(); g.moveTo(x + k2 * w * 0.16, py + h * 0.35); for (let q = 1; q <= 5; q++) g.lineTo(x + k2 * w * 0.16 + Math.sin(t * 1.8 + q * 0.8 + k2 + i) * 4, py + h * 0.35 + q * w * 0.26); g.stroke(); }
      g.drawImage(jl, x - w / 2, py - h / 2, w, h); g.globalAlpha = 1;
    }
  }
  tinted(name, color) {
    this.tints ||= {}; if (this.tints[name]) return this.tints[name];
    const im = S[name](), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return (this.tints[name] = c);
  }

  wallX(side, y, layer) {
    const a = 0.045 + 0.035 * Math.sin(y * 2.1 + side * 3 + layer) + 0.03 * Math.sin(y * 5.3 + side * 5 + layer * 2) + 0.012 * Math.sin(y * 17 + side + layer);
    const grow = clamp((y - 0.7) * 0.12, 0, 0.1) + (y > 6 ? (y - 6) * 0.22 : 0);
    return Math.max(0, (a + grow - layer * 0.03)) * Math.min(this.W, 620) + (y < 0.9 ? -60 * (0.9 - y) * 2.2 : 0);
  }
  walls(g, U, top, bot) {
    const { W, H, t } = this;
    for (let layer = 0; layer < 2; layer++) for (const side of [0, 1]) {
      const from = Math.max(top - 0.1, 0.5), to = Math.min(bot + 0.1, 7.4); if (from >= to) continue;
      const mid = clamp((from + to) / 2, 0, 7), dk = clamp(mid / 5.5, 0, 1);
      const X = (x) => (side ? W - x : x);
      if (layer) this.growth(g, side, X, from, to);
      g.fillStyle = layer ? mixHex('#0b4a55', '#020913', dk) : mixHex('#147081', '#061629', dk);
      g.beginPath(); g.moveTo(X(-4), this.py(from));
      for (let y = from; y <= to; y += 0.05) g.lineTo(X(this.wallX(side, y, layer) + (layer ? 0 : 22)), this.py(y));
      g.lineTo(X(-4), this.py(to)); g.closePath(); g.fill();
      if (!layer) continue;
      // نقاط مضيئة في الظلمة
      for (let i = 0; i < 16; i++) {
        const y = 4.4 + i * 0.13; if (y < from || y > to) continue;
        const x = X(this.wallX(side, y, 1) - 3 - rnd(i + side) * 12), a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + i * 1.7)), r = 2 + rnd(i * 9 + side) * 3;
        g.globalAlpha = a; g.drawImage(glow(i % 3 ? '90,255,228' : '208,150,255'), x - r * 5, this.py(y) - r * 5, r * 10, r * 10); g.globalAlpha = 1;
      }
    }
  }
  growth(g, side, X, from, to) {
    const t = this.t, K = clamp(this.W / 420, 0.9, 1.7);
    // مرجان عند العمق 2
    for (let i = 0; i < 8; i++) {
      const y = 1.42 + i * 0.15 + rnd(i + side * 40) * 0.05; if (y < from - 0.2 || y > to + 0.2) continue;
      const col = ['#f0785f', '#e8a23f', '#dc5f90', '#a878d8', '#5fc2ab'][(i * 2 + side * 3) % 5];
      this.coral(g, X(this.wallX(side, y, 1) - 14), this.py(y), side ? Math.PI : 0, (11 + rnd(i * 5 + side) * 11) * K, col, i + side * 9);
    }
    // عشب عند العمق 3
    for (let i = 0; i < 12; i++) {
      const y = 2.72 + i * 0.08; if (y < from - 0.5 || y > to + 0.4) continue;
      const len = (46 + rnd(i + side * 7) * 64) * K; let x = X(this.wallX(side, y, 1) - 12), yy = this.py(y);
      g.strokeStyle = mixHex('#3fae72', '#0d4f52', rnd(i * 3 + side)); g.lineWidth = (6 - rnd(i) * 2) * K; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, yy);
      for (let q = 1; q <= 7; q++) { x += (side ? -1 : 1) * (len / 13) + Math.sin(t * 1.1 + q * 0.7 + i) * 3.2; yy -= len / 7.5; g.lineTo(x, yy); } g.stroke();
    }
  }
  coral(g, x, y, ang, len, col, seed) {
    this.corals ||= {};
    const key = col + seed; let c = this.corals[key];
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 200; const q = c.getContext('2d'); q.strokeStyle = col; q.lineCap = 'round'; let n = seed * 13 + 1;
      const br = (bx, by, a, l, w) => { if (l < 5) return; const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l; q.lineWidth = w; q.globalAlpha = 1; q.beginPath(); q.moveTo(bx, by); q.lineTo(ex, ey); q.stroke(); const k = rnd(n++) > 0.35 ? 3 : 2; for (let i = 0; i < k; i++) br(ex, ey, a + (i - (k - 1) / 2) * (0.5 + rnd(n++) * 0.35) - 0.05, l * (0.66 + rnd(n++) * 0.14), w * 0.74); };
      br(20, 120, -0.35, 44, 13); this.corals[key] = c;
    }
    g.save(); g.translate(x, y); if (ang) g.scale(-1, 1); g.rotate(Math.sin(this.t * 0.7 + seed) * 0.03); const s = len / 40; g.drawImage(c, -20 * s, -120 * s, 200 * s, 200 * s); g.restore();
  }

  floor(g, U) {
    const { W, t } = this, y0 = 6.86;
    const gr = g.createLinearGradient(0, this.py(y0 - 0.1), 0, this.py(7.6)); gr.addColorStop(0, '#0d2740'); gr.addColorStop(1, '#030a14');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-5, this.py(8)); for (let x = -5; x <= W + 10; x += 14) g.lineTo(x, this.py(y0 + 0.035 * Math.sin(x * 0.02) + 0.018 * Math.sin(x * 0.055 + 2))); g.lineTo(W + 10, this.py(8)); g.closePath(); g.fill();
    // محارات
    for (let i = 0; i < 9; i++) {
      const x = W * (0.06 + i * 0.112), y = this.py(y0 + 0.05 + rnd(i) * 0.05), r = 13 + rnd(i * 3) * 9, open = i === 4 ? 0 : 0.12 + 0.1 * Math.sin(t * 0.6 + i);
      if (i === 4) continue;
      g.fillStyle = '#24425c'; g.beginPath(); g.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI); g.fill(); g.fillStyle = '#355a78'; g.save(); g.translate(x - r, y); g.rotate(-open); g.beginPath(); g.ellipse(r, 0, r, r * 0.62, 0, Math.PI, 0); g.fill(); g.restore();
      g.fillStyle = 'rgba(255,240,230,.9)'; g.beginPath(); g.arc(x + r * 0.2, y - 1, 2.2, 0, 7); g.fill();
    }
    // الدانة
    const x = W / 2, y = this.py(y0 + 0.02), r = Math.min(W * 0.085, 46), k = 0.9 + 0.1 * Math.sin(t * 1.6);
    const R = r * 5.4 * k; g.globalAlpha = 0.7; g.drawImage(glow('250,222,226'), x - R, y - r * 0.7 - R, R * 2, R * 2); g.globalAlpha = 1;
    g.fillStyle = '#3d6282'; g.beginPath(); g.ellipse(x, y - r * 0.5, r * 1.9, r * 1.5, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#e9c9dd'; g.beginPath(); g.ellipse(x, y - r * 0.5, r * 1.6, r * 1.2, 0, Math.PI, 0); g.fill();
    this.pearl(g, x, y - r * 0.55, r * 0.72); g.fillStyle = '#2b4c69'; g.beginPath(); g.ellipse(x, y - r * 0.42, r * 1.95, r * 0.95, 0, 0, Math.PI); g.fill();
  }
  pearl(g, x, y, r) { g.drawImage(pearlImg(), x - r, y - r, r * 2, r * 2); }

  shipBox(i) {
    const { W, H } = this, wide = this.hero && W > H * 1.15, w = wide ? Math.min(W * 0.4, H * 0.8) : this.hero ? Math.min(W * 0.94, H * 0.62, 620) : Math.min(W * 0.5, H * 0.36, 460);
    const x = this.hero ? W * (wide ? 0.215 : 0.5) : W * (this.teams[i]?.x ?? 0.5); return { w, x };
  }
  ships(g, U) {
    const { W, H, t } = this; const list = this.hero ? [{ color: 'coral' }] : this.teams;
    list.forEach((tm, i) => {
      const im = S.dhow(tm.color); if (!ready(im)) return; const { w, x } = this.shipBox(i), h = w * (380 / 480);
      const yy = this.wave(x), slope = (this.wave(x + 40) - this.wave(x - 40)) * U / 80;
      g.save(); g.translate(x, this.py(yy) + Math.sin(t * 0.9 + i) * 2); g.rotate(slope * 0.8 + Math.sin(t * 0.7 + i * 2) * 0.012); g.scale(this.hero || i === 0 ? -1 : 1, 1); g.drawImage(im, -w / 2, -h * 0.8, w, h); g.restore();
    });
    // ماء شفاف قدّام البدن
    const y0 = this.py(0), gr = g.createLinearGradient(0, y0, 0, y0 + U * 0.34); gr.addColorStop(0, 'rgba(92,214,205,.62)'); gr.addColorStop(0.35, 'rgba(24,150,165,.72)'); gr.addColorStop(1, 'rgba(10,120,140,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, y0 + U * 0.34); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, this.py(this.wave(x + 60) + 0.02)); g.lineTo(W, y0 + U * 0.34); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.beginPath(); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, this.py(this.wave(x + 60) + 0.02)); g.stroke();
  }

  ropes(g, U, dt) {
    const { W, H, t } = this;
    this.teams.forEach((tm, i) => {
      const to = tm.depth; const was = tm.y; tm.y = ease(tm.y, to, to < tm.y ? 1.7 : 2.0, dt); tm.sx = ease(tm.sx, tm.x, 2, dt);
      const v = (tm.y - was) / Math.max(dt, 0.001);
      if (Math.abs(v) > 0.12 && Math.random() < 0.55) this.puff(tm.sx, tm.y - 0.1, 1);
      else if (tm.st === 'down' && Math.random() < 0.02) this.puff(tm.sx, tm.y - 0.2, 3);
      if (tm.y < 0.12 && to === 0) return;
      const im = S.diver(tm.color); if (!ready(im)) return;
      const h = clamp(U * 0.62, 90, Math.min(H * 0.27, 250)), w = h / 2, x = tm.sx * W + Math.sin(t * 0.8 + i * 3) * 5, y = this.py(tm.y) + Math.sin(t * 1.1 + i) * 4;
      const tilt = Math.sin(t * 0.9 + i * 2) * 0.05; const hy = y - h * 0.4;
      g.strokeStyle = 'rgba(240,222,180,.85)'; g.lineWidth = 2.4; g.beginPath(); const ty = Math.max(-10, this.py(0)); g.moveTo(tm.sx * W, ty); g.quadraticCurveTo(tm.sx * W + Math.sin(t * 0.6 + i) * 16, (ty + hy) / 2, x, hy); g.stroke();
      const d = clamp((tm.y - 1.5) / 4, 0, 1), R = h * 0.95; g.globalAlpha = 0.14 + d * 0.2; g.drawImage(glow(TEAM_RGB[tm.color]), x - R, y - R, R * 2, R * 2); g.globalAlpha = 1;
      g.save(); g.translate(x, hy); g.rotate(tilt); if (i === 1) g.scale(-1, 1); g.globalAlpha = tm.st === 'lost' ? 0.55 : 1; g.drawImage(im, -w * 0.514, -h * 0.1, w, h); g.restore(); g.globalAlpha = 1;
    });
  }
  particles(g, U, dt) {
    const { t } = this;
    this.bubbles = this.bubbles.filter((b) => b.y > 0.02 && this.py(b.y) > -20).slice(-140);
    for (const b of this.bubbles) { b.y -= b.v * dt; b.r += dt * 0.6; const x = b.x + Math.sin(t * 3 + b.s) * 4, y = this.py(b.y); g.strokeStyle = 'rgba(225,250,255,.7)'; g.fillStyle = 'rgba(200,240,250,.16)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, b.r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x - b.r * 0.35, y - b.r * 0.35, b.r * 0.2, 0, 7); g.fill(); }
    this.pearls = this.pearls.filter((p) => (p.life -= dt) > 0);
    for (const p of this.pearls) { p.vy += dt * 0.55; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = clamp(p.life, 0, 1); this.pearl(g, p.x, this.py(p.y), p.r); g.globalAlpha = 1; }
  }
}
