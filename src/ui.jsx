import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Castle, Building2, Globe, Rocket, Fish, Hourglass, Volleyball, Feather, MoonStar, Gamepad2, CookingPot, Puzzle, Clapperboard, X } from 'lucide-preact';
import { renderSVG } from 'uqr';
import { LOGO } from './logo-data.js';
import { LEVELS, multiplier } from './engine.js';
import { Sea } from './sea.js';
import { play, ambience, buzz } from './sfx.js';
import { CATS } from './cats.js';
import { fathoms, rightAnswers, danas } from './words.js';

export const LETTERS = ['أ', 'ب', 'ج', 'د'];
export const CAT_ICON = { oman: Castle, gulf: Building2, geo: Globe, sci: Rocket, sea: Fish, hist: Hourglass, sport: Volleyball, lang: Feather, islam: MoonStar, tech: Gamepad2, food: CookingPot, logic: Puzzle, screen: Clapperboard };
export const cx = (...a) => a.filter(Boolean).join(' ');
/** يقرّب «فريق» من اسمه حتى لا ينفصلا في سطرين */
export const team = (t) => `فريق\u00a0${t.name}`;

let sea;
export const getSea = () => (sea ||= new Sea(document.getElementById('sea')));
if (typeof window !== 'undefined') addEventListener('pointerdown', (e) => { if (!e.target.closest?.('button,input,a,.sheet,.panel')) { sea?.touch(e.clientX, e.clientY); play('bubble'); } }, { passive: true });

const XS = [0.71, 0.29];
/** يحرّك المشهد حسب حالة اللعبة */
export function useScene(s, { anchor = 0.2, surface = 0.4, zoom = 2.35, hero = false, vol = 1, xs = XS } = {}) {
  const first = useRef(true);
  const under = s && ['read', 'answer', 'reveal'].includes(s.phase);
  const key = s ? [s.phase, s.level, s.dive, s.teams.map((t) => t.st + t.color).join()].join('|') : 'home';
  useEffect(() => {
    const day = !s || s.phase === 'lobby' ? 0.3 : s.phase === 'finale' || s.extra ? 1 : 0.12 + 0.88 * ((s.dive - 1) / Math.max(1, s.cfg.dives - 1));
    const r = s?.phase === 'reveal' ? s.result?.teams : null;
    getSea().set({ focus: under ? s.level : 0, anchor: under ? anchor : surface, zoom, day, glow: under && s.level >= 5 ? 1 : 0, snap: first.current },
      (s?.teams || [{ color: 'coral' }, { color: 'amber' }]).map((t, i) => ({ color: t.color, x: xs[i], st: t.st, depth: under && (t.st === 'down' || (r && r[i] && t.st === 'lost')) ? s.level : 0, spill: r?.[i]?.lost || 0 })), hero);
    first.current = false; ambience(under ? s.level : 0, vol);
  }, [key, anchor, surface, zoom, hero]);
}

/** أصوات واهتزاز عند تغيّر الحالة. team: فريق صاحب الجوال، أو null للنوخذة والشاشة */
export function useFx(s, left, { team = null, loud = true } = {}) {
  const p = useRef(null);
  useEffect(() => {
    const a = p.current; p.current = s && { turn: s.turn, phase: s.phase, level: s.level, dive: s.dive, ink: s.ink?.id, locked: s.locked }; if (!a || !s) return;
    if (s.ink?.id && s.ink.id !== a.ink) { if (loud || s.ink.targets.includes(team)) play('ink'); if (s.ink.targets.includes(team)) buzz([90, 40, 160]); }
    if (s.locked && !a.locked && s.phase === 'answer' && loud) play('lock');
    if (s.turn === a.turn) return;
    if (s.phase === 'read' && (s.level > a.level || a.phase === 'hayr')) { if (loud) play('dive'); if (s.moves?.go.includes(team)) buzz(60); }
    if (s.phase === 'answer') { if (loud) play('open'); buzz(team === null ? 20 : 50); }
    if (s.phase === 'reveal' && a.phase === 'answer') {
      const rs = Object.entries(s.result.teams), mine = s.result.teams[team];
      if (team === null || loud) { const ok = rs.some(([, r]) => r.ok); play(ok ? (s.level === 6 ? 'dana' : 'right') : 'wrong', s.level); if (ok && rs.some(([, r]) => !r.ok)) setTimeout(() => play('wrong'), 650); }
      else if (mine) play(mine.ok ? (s.level === 6 ? 'dana' : 'right') : 'wrong', s.level);
      if (mine) buzz(mine.ok ? [40, 60, 40] : [260]);
    }
    if (s.phase === 'summary' && loud) play('rise');
    if (s.phase === 'finale') { if (loud || s.winners?.includes(team)) play('win'); buzz([60, 60, 60, 60, 200]); }
  }, [s]);
  // آخر 5 ثواني، ودقة قلب وقت القرار
  useEffect(() => {
    if (!s) return undefined; let last = -1;
    const h = setInterval(() => {
      if (s.phase === 'answer' && s.clock && !s.clock.paused) { const x = Math.ceil(left() / 1000); if (x !== last && x <= 5 && x > 0) { if (loud) play('tick'); if (team !== null) buzz(15); } last = x; }
    }, 120);
    const b = loud && s.phase === 'reveal' && s.level >= 2 && s.level < 6 && s.teams.some((t) => t.st === 'down') ? setInterval(() => play('heart', s.level), 1150) : 0;
    return () => { clearInterval(h); clearInterval(b); };
  }, [s?.turn, s?.clock?.paused, s?.clock?.left]);
}

export function Logo({ className }) {
  const [x0, y0, x1, y1] = LOGO.box, [n, t] = LOGO.dots; const pad = 60;
  // نقطة النون، ونقطتا التاء المربوطة
  const ds = [[t[0], t[1], t[2] * 0.98], [n[0] + 62, n[1] - 4, 60], [n[0] - 66, n[1] + 4, 60]];
  return <svg class={cx('logo', className)} viewBox={`${x0 - pad} ${y0 - pad - 20} ${x1 - x0 + pad * 2} ${y1 - y0 + pad * 2 + 20}`} role="img" aria-label="دانة">
    <defs>
      <radialGradient id="lp" cx=".34" cy=".3" r=".78"><stop offset="0" stop-color="#fff" /><stop offset=".38" stop-color="#fff4e8" /><stop offset=".62" stop-color="#f3cfe0" /><stop offset=".84" stop-color="#b8e2e2" /><stop offset="1" stop-color="#8f9dcb" /></radialGradient>
      <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf8" /><stop offset="1" stop-color="#f1dfc6" /></linearGradient>
    </defs>
    <path d={LOGO.path} fill="#06283a" opacity=".55" transform="translate(0 26)" />
    <path d={LOGO.path} fill="url(#lg)" />
    {ds.map(([x, y, r], i) => <g class="lpearl" style={{ animationDelay: `${0.35 + i * 0.16}s` }}><circle cx={x} cy={y + 14} r={r} fill="#06283a" opacity=".5" /><circle cx={x} cy={y} r={r} fill="url(#lp)" /><ellipse cx={x - r * 0.32} cy={y - r * 0.4} rx={r * 0.24} ry={r * 0.15} fill="#fff" /></g>)}
  </svg>;
}

export const Pearl = ({ size = 18 }) => <i class="pearl" style={{ width: `${size}px`, height: `${size}px` }} />;
/** رقم يعدّ لين يوصل */
export function Count({ n }) {
  const [v, set] = useState(n); const cur = useRef(n);
  useEffect(() => { if (cur.current === n) return undefined; const from = cur.current, t0 = performance.now(); let h; const step = (t) => { const k = Math.min(1, (t - t0) / 700); const x = Math.round(from + (n - from) * (1 - (1 - k) ** 3)); cur.current = x; set(x); if (k < 1) h = requestAnimationFrame(step); }; h = requestAnimationFrame(step); return () => cancelAnimationFrame(h); }, [n]);
  return <span class="num">{v}</span>;
}

export function Ladder({ s }) {
  const m = multiplier(s);
  return <ol class="ladder" aria-label={`العمق ${s.level} من 6`}>
    {LEVELS.map((l, i) => <li class={cx(i + 1 < s.level && 'done', i + 1 === s.level && 'now', i === 5 && 'dana')}><b class="num">{l.pearls * m}</b></li>)}
  </ol>;
}

/** شريط النَّفَس: يتحرك بدون إعادة رسم الواجهة */
export function Air({ s, left, big }) {
  const bar = useRef(), txt = useRef();
  useLayoutEffect(() => {
    let h; const f = () => { const ms = s.locked ? 0 : left() ?? 0, tot = s.clock?.total || 1; if (bar.current) { bar.current.style.transform = `scaleX(${Math.min(1, ms / tot)})`; bar.current.parentNode.classList.toggle('low', ms < 5000); } if (txt.current) txt.current.textContent = Math.ceil(ms / 1000); h = requestAnimationFrame(f); };
    f(); return () => cancelAnimationFrame(h);
  }, [s.turn, s.locked, s.clock?.left, s.clock?.paused, s.clock?.total]);
  if (!s.cfg.secs && !s.locked) return <div class="air none">الوقت مفتوح</div>;
  return <div class={cx('air', big && 'big', s.clock?.paused && 'paused')}><div class="air-track"><i ref={bar} /></div><b class="num" ref={txt} />{s.clock?.paused && <em>متوقف</em>}</div>;
}

export function CatCard({ id, on, onClick, disabled, i = 0 }) {
  const I = CAT_ICON[id];
  return <button class={cx('cat', on && 'on')} onClick={onClick} disabled={disabled} style={{ '--i': i }}><I size={30} strokeWidth={1.9} /><b>{CATS[id]}</b></button>;
}

export function Sheet({ title, onClose, children }) {
  useEffect(() => { const k = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return <div class="veil" onClick={(e) => e.target === e.currentTarget && onClose()}><section class="sheet" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button class="ic" onClick={onClose} aria-label="إغلاق"><X size={22} /></button></header><div class="sheet-body">{children}</div></section></div>;
}
export const Qr = ({ text }) => <div class="qr" dangerouslySetInnerHTML={{ __html: renderSVG(text, { border: 1, blackColor: '#06283a', whiteColor: '#fffaf0' }) }} />;
export const joinUrl = (code) => `${location.origin}${location.pathname}?r=${code}${location.search.includes('net=local') ? '&net=local' : ''}`;
export async function share(code) {
  const url = joinUrl(code), text = `انضموا إلى لعبة دانة، رمز الغرفة ${code}`;
  try { if (navigator.share) { await navigator.share({ title: 'دانة', text, url }); return 'ok'; } await navigator.clipboard.writeText(url); return 'copied'; } catch (e) { return e?.name === 'AbortError' ? 'ok' : 'fail'; }
}
export function useStore(o) { const [, f] = useState(0); useEffect(() => o.sub(() => f((x) => x + 1)), [o]); return o.state; }
export function useWake() {
  useEffect(() => { let l; const go = async () => { try { if (!document.hidden) l = await navigator.wakeLock?.request('screen'); } catch { /* غير مدعوم */ } }; go(); const v = () => go(); document.addEventListener('visibilitychange', v); addEventListener('pointerdown', go, { once: true }); return () => { document.removeEventListener('visibilitychange', v); l?.release?.().catch(() => {}); }; }, []);
}

export function Rain({ n = 26 }) { return <div class="rain" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i class="pearl" style={{ left: `${(i * 37) % 100}%`, width: `${8 + ((i * 7) % 16)}px`, height: `${8 + ((i * 7) % 16)}px`, animationDelay: `${((i * 53) % 40) / 10}s`, animationDuration: `${3.2 + ((i * 31) % 26) / 10}s` }} />)}</div>; }

/** نتيجة النهاية المشتركة بين كل الشاشات */
export function Finale({ s }) {
  const w = s.teams[s.winners?.[0]] || s.teams[0], l = s.teams[1 - w.id], tie = s.winners?.length > 1;
  return <div class={cx('finale', `t${w.id}`)}>
    <Rain />
    <div class="big-pearl"><i /></div>
    <p class="fin-k">{tie ? 'تعادل' : 'بطل الموسم'}</p>
    <h1>{tie ? `${w.name} و${l.name}` : w.name}</h1>
    <div class="fin-row">
      {[w, l].map((t) => <div class={cx('fin-t', `t${t.id}`)}><b>{t.name}</b><span class="fin-n"><Pearl size={22} /><Count n={t.bank} /></span><small>{rightAnswers(t.right)}{t.deepest ? ` · أعمق غوصة ${fathoms(LEVELS[t.deepest - 1].fathoms)}` : ''}{t.danat ? ` · ${danas(t.danat)}` : ''}</small></div>)}
    </div>
  </div>;
}
