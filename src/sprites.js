// رسوم اللعبة كلها مرسومة باليد كـSVG وتتحول لصور مرة واحدة حسب لون الفريق.
export const TEAM_HEX = { coral: ['#ff6a5c', '#c2352f', '#ffb3a6'], amber: ['#ffc640', '#d08a12', '#ffe6a3'] };

const dhow = ([c, d, l]) => `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="760" viewBox="0 0 480 380">
<defs>
<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a86a3c"/><stop offset=".45" stop-color="#7a4526"/><stop offset="1" stop-color="#351a10"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#f0dfc2"/><stop offset="1" stop-color="#cbb088"/></linearGradient>
<linearGradient id="b" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="${l}"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
<clipPath id="k"><path d="M404 196 L112 16 C94 84 92 150 100 214 C200 240 316 232 404 196Z"/></clipPath>
</defs>
<g stroke="#2b1710" stroke-width="2" fill="none" opacity=".75"><path d="M236 44 L58 214"/><path d="M236 44 L448 196"/></g>
<path d="M214 262 L228 34 L240 34 L232 262Z" fill="#5d3420"/><path d="M214 262 L228 34 L233 34 L222 262Z" fill="#8b5633"/>
<g clip-path="url(#k)">
<path d="M404 196 L112 16 C94 84 92 150 100 214 C200 240 316 232 404 196Z" fill="url(#s)"/>
<path d="M90 118 C190 146 270 172 420 168 L420 214 C300 236 190 222 84 186Z" fill="url(#b)"/>
<g stroke="#8a6b45" stroke-opacity=".34" stroke-width="1.6" fill="none"><path d="M150 38 C134 110 134 170 142 226"/><path d="M200 70 C188 130 188 180 194 232"/><path d="M252 102 C244 150 244 190 248 232"/><path d="M304 134 C298 166 298 196 302 226"/><path d="M354 164 C350 184 350 200 352 216"/></g>
<path d="M404 196 L112 16 C140 60 260 150 404 196Z" fill="#fff" opacity=".22"/>
</g>
<path d="M418 204 L106 10" stroke="#4a2816" stroke-width="8" stroke-linecap="round"/><path d="M418 202 L106 8" stroke="#a56c42" stroke-width="2.4" stroke-linecap="round"/>
<path d="M30 206 C70 216 104 222 140 224 L138 262 L42 252Z" fill="#6a3a20"/><path d="M26 200 C66 212 104 218 142 219 L142 227 C104 226 64 220 28 210Z" fill="#b97c4a"/>
<g fill="#c99260"><path d="M48 208h5v30h-5zM70 213h5v28h-5zM92 217h5v27h-5zM114 219h5v26h-5z"/></g>
<path d="M36 236 C100 256 180 262 252 260 C338 257 404 236 446 194 L468 184 C446 250 398 304 330 326 C258 344 130 340 62 314Z" fill="url(#h)"/>
<path d="M37 240 C100 260 180 266 252 264 C338 261 406 240 450 196 L456 193 C420 250 344 276 254 278 C176 280 100 274 41 254Z" fill="#f3e3c6"/>
<path d="M39 246 C102 265 180 271 252 269 C330 266 396 248 440 212" fill="none" stroke="${c}" stroke-width="4.5"/>
<g stroke="#2a130a" stroke-opacity=".5" stroke-width="1.7" fill="none"><path d="M48 274 C140 296 270 298 360 268"/><path d="M54 292 C140 314 270 316 346 294"/><path d="M60 308 C140 328 260 330 326 314"/></g>
<path d="M446 194 L468 184 L474 160 L456 172Z" fill="#4a2816"/><circle cx="466" cy="164" r="8" fill="${c}"/><circle cx="464" cy="161.500" r="2.600" fill="${l}"/>
<path d="M40 206 L36 142" stroke="#4a2816" stroke-width="4" stroke-linecap="round"/><path d="M36 143 C18 136 8 152 -4 146 L0 174 C12 178 22 164 38 170Z" fill="${c}"/>
</svg>`;

const diver = ([c, d, l]) => `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="840" viewBox="0 0 140 280">
<defs>
<linearGradient id="k" x1="0" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#e5a271"/><stop offset=".5" stop-color="#b8713f"/><stop offset="1" stop-color="#74401f"/></linearGradient>
<linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
<linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6bcc6"/><stop offset="1" stop-color="#474d59"/></linearGradient>
</defs>
<path d="M70 236 L70 252" stroke="#e8d3a6" stroke-width="3.500"/>
<path d="M50 250 C50 242 90 242 90 250 L96 268 C96 279 44 279 44 268Z" fill="url(#r)"/><path d="M53 251 C58 247 74 246 84 249" stroke="#e6ebf2" stroke-width="2" fill="none" opacity=".75"/>
<path d="M60 168 C56 194 60 214 63 236 C62 242 58 244 57 248 L72 248 L74 206 L76 248 L86 248 C84 242 82 240 82 236 C86 212 90 192 84 168Z" fill="url(#k)"/>
<path d="M90 98 C112 84 106 58 72 30" fill="none" stroke="url(#k)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M52 98 C48 116 54 134 55 148 L88 148 C90 134 97 116 94 98 C84 88 62 88 52 98Z" fill="url(#k)"/>
<path d="M66 108 C70 114 80 114 84 108 M70 126 C73 129 78 129 81 126" stroke="#6d3a1b" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/>
<path d="M53 140 C64 146 80 146 91 140 L90 178 C82 183 62 183 54 178Z" fill="url(#t)"/><path d="M53 143 C64 149 80 149 91 143" stroke="${l}" stroke-width="3" fill="none"/>
<circle cx="72" cy="70" r="19" fill="url(#k)"/>
<path d="M52 70 C48 44 94 40 92 68 C80 58 64 60 52 70Z" fill="url(#t)"/><path d="M52 69 C64 59 80 57 92 67" stroke="${l}" stroke-width="3" fill="none"/><path d="M53 68 C44 72 42 82 36 86 C46 88 54 82 56 74Z" fill="${c}"/>
<path d="M62 74 q4 3.500 8 0 M77 74 q4 3.500 8 0" stroke="#3a1d0d" stroke-width="2.300" fill="none" stroke-linecap="round"/><circle cx="61" cy="81" r="4" fill="#f08c6b" opacity=".55"/><circle cx="86" cy="81" r="4" fill="#f08c6b" opacity=".55"/>
<path d="M54 100 C30 112 38 118 68 84" fill="none" stroke="url(#k)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M70.5 75 h5 v6 h-5z" fill="#f6ecd2"/><path d="M68 88 q5 -2.500 10 0" stroke="#6d2f16" stroke-width="2" fill="none" stroke-linecap="round"/>
<circle cx="72" cy="28" r="8.500" fill="#d08e5c"/>
<g><path d="M92 122 C122 118 130 146 118 166 C108 178 90 172 88 156 C86 144 86 130 92 122Z" fill="#f4e3bd" fill-opacity=".25" stroke="#f1ddb0" stroke-width="3"/>
<g stroke="#f1ddb0" stroke-width="1.700" fill="none" opacity=".9"><path d="M92 128 L118 162"/><path d="M89 142 L108 172"/><path d="M104 121 L122 146"/><path d="M118 126 L91 160"/><path d="M124 142 L102 173"/><path d="M106 121 L89 142"/></g>
<g fill="#fffdf6"><circle cx="100" cy="158" r="5"/><circle cx="110" cy="163" r="4.500"/><circle cx="111" cy="152" r="4"/></g></g>
</svg>`;

const oyster = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="560" viewBox="0 0 320 280">
<defs><radialGradient id="n" cx=".5" cy=".75" r=".9"><stop offset="0" stop-color="#fffaf2"/><stop offset=".35" stop-color="#f7dbe6"/><stop offset=".65" stop-color="#c9ece8"/><stop offset="1" stop-color="#8f9ec7"/></radialGradient>
<linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6b7c"/><stop offset="1" stop-color="#1c2734"/></linearGradient></defs>
<path d="M22 170 C10 70 90 8 160 8 C230 8 310 70 298 170 C260 196 60 196 22 170Z" fill="url(#o)"/>
<path d="M44 166 C36 86 100 34 160 34 C220 34 284 86 276 166 C240 186 80 186 44 166Z" fill="url(#n)"/>
<g stroke="#8a93b8" stroke-opacity=".35" stroke-width="3" fill="none"><path d="M160 180 C130 130 100 100 74 92"/><path d="M160 180 C150 120 136 80 122 56"/><path d="M160 180 C160 120 160 80 160 46"/><path d="M160 180 C170 120 184 80 198 56"/><path d="M160 180 C190 130 220 100 246 92"/></g>
<path d="M14 178 C60 150 260 150 306 178 C300 240 230 272 160 272 C90 272 20 240 14 178Z" fill="url(#o)"/>
<path d="M34 182 C80 162 240 162 286 182 C250 214 70 214 34 182Z" fill="url(#n)"/>
<g stroke="#0f1822" stroke-opacity=".6" stroke-width="3" fill="none"><path d="M30 208 C90 244 230 244 290 208"/><path d="M52 232 C110 262 210 262 268 232"/></g></svg>`;

const jelly = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="140" viewBox="0 0 100 70"><defs><radialGradient id="j" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#e7a9ff" stop-opacity=".7"/><stop offset="1" stop-color="#6a5cff" stop-opacity=".25"/></radialGradient></defs><path d="M6 58 C2 20 30 4 50 4 C70 4 98 20 94 58 C86 50 80 64 72 56 C64 66 58 54 50 60 C42 54 36 66 28 56 C20 64 14 50 6 58Z" fill="url(#j)"/><g stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"><path d="M50 10 V52"/><path d="M36 13 C28 28 26 40 28 50"/><path d="M64 13 C72 28 74 40 72 50"/></g></svg>`;

const fish = (a, b) => `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 80 45"><path d="M58 22 L78 6 C74 18 74 28 78 40Z" fill="${b}"/><path d="M4 23 C16 4 44 2 62 22 C44 42 16 42 4 23Z" fill="${a}"/><path d="M28 7 C36 0 46 2 50 10Z" fill="${b}"/><path d="M34 10 C40 18 40 28 34 36" stroke="${b}" stroke-width="5" fill="none"/><circle cx="16" cy="20" r="3.200" fill="#fff"/><circle cx="15.500" cy="20" r="1.700" fill="#0a1a26"/></svg>`;

const shark = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="260" viewBox="0 0 320 130"><path d="M8 72 C50 44 110 38 150 40 C156 24 170 10 188 6 C184 22 186 34 194 44 C230 50 258 58 276 66 L312 30 C304 56 302 70 314 104 C298 90 284 82 270 80 C230 92 196 98 168 98 L150 124 C142 114 138 106 136 98 C86 98 40 92 8 72Z" fill="#fff"/></svg>`;

// نرسم الـSVG مرة واحدة في لوحة جاهزة: إعادة رسمه كل إطار تستنزف الجوال
const img = (svg) => {
  const c = document.createElement('canvas'), i = new Image();
  i.onload = () => { c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); c.ok = true; };
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return c;
};
const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const S = {
  dhow: (c) => once('dhow' + c, () => img(dhow(TEAM_HEX[c]))),
  diver: (c) => once('diver' + c, () => img(diver(TEAM_HEX[c]))),
  jelly: () => once('jelly', () => img(jelly)),
  shark: () => once('shark', () => img(shark)),
  fish: (i) => once('fish' + i, () => img(fish(...[['#ffd76a', '#f08c2e'], ['#7fe6e0', '#2a9db0'], ['#ff9c86', '#d64f4f']][i]))),
};
export const oysterURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(oyster);
export const ready = (c) => !!c.ok;
/** توهج دائري جاهز بلون واحد */
export const glow = (rgb) => once('glow' + rgb, () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.25, `rgba(${rgb},.55)`); q.addColorStop(0.6, `rgba(${rgb},.14)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return c; });
/** لؤلؤة جاهزة */
export const pearlImg = () => once('pearl', () => { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), q = g.createRadialGradient(54, 48, 4, 80, 80, 80); q.addColorStop(0, '#fff'); q.addColorStop(0.35, '#fff3e6'); q.addColorStop(0.65, '#f0cfe0'); q.addColorStop(0.85, '#bfe0e2'); q.addColorStop(1, '#9aa6cf'); g.fillStyle = q; g.beginPath(); g.arc(80, 80, 80, 0, 7); g.fill(); return c; });
