import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ArrowDown, ArrowUp, Check, X, Scissors, Wind, Droplets, LogOut, WifiOff, ThumbsUp, ThumbsDown } from 'lucide-preact';
import { Client } from './client-core.js';
import { LEVELS, MAX_LEVEL, SHIP_NAMES, ballot, teamPick, teamPlayers, multiplier } from './engine.js';
import { CATS } from './cats.js';
import { cx, LETTERS, Ladder, Air, CatCard, useStore, useScene, useFx, useWake, Pearl, Count, Finale, team } from './ui.jsx';
import { pearls, fathoms } from './words.js';
import { play, unlock, buzz } from './sfx.js';
import { store } from './net.js';

export default function PlayerApp({ code, onExit }) {
  const c = useMemo(() => new Client(code), [code]); const s = useStore(c); const me = c.me;
  const [slow, setSlow] = useState(false);
  useEffect(() => { window.__client = c; const h = setTimeout(() => setSlow(true), 6000); return () => { clearTimeout(h); c.close(); }; }, [c]);
  useWake();
  const low = s && ['lobby', 'hayr', 'summary'].includes(s.phase);
  useScene(s, { anchor: 0.235, surface: low ? 0.34 : 0.3, vol: 0 }); useFx(s, () => c.left(), { team: me ? me.team : -1, loud: false });
  if (!s) return <main class="screen center"><div class="spin" /><p class="on-sea">{slow ? `لم نجد غرفة بالرمز ${code}. تأكد من الرمز، ومن أن شاشة المضيف مفتوحة.` : `ندخل الغرفة ${code}…`}</p>{slow && <button class="btn" onClick={onExit}>العودة وكتابة الرمز</button>}</main>;
  const leave = () => { c.leave(); onExit(); };
  return <main class={cx('screen player', me && `t${me.team}`, `ph-${s.phase}`)}>
    {!me ? <Join c={c} s={s} onExit={onExit} /> : <Game c={c} s={s} me={me} leave={leave} />}
    {c.lost && <div class="nohost"><WifiOff size={20} />انقطع اتصال المضيف، في انتظار عودته…</div>}
  </main>;
}

function Join({ c, s, onExit }) {
  const [name, setName] = useState(store.get('name', '')), [wait, setWait] = useState(false), [err, setErr] = useState(false); const inp = useRef();
  const go = (team) => { if (!name.trim()) { setErr(true); inp.current?.focus(); return; } unlock(); play('dive'); setWait(true); c.join(name.trim(), team); };
  return <div class="stage bottom"><section class="panel join"><h2>من الغوّاص؟</h2>
    <input ref={inp} class={cx('name', err && !name.trim() && 'err')} value={name} maxLength={14} placeholder="اكتب اسمك" aria-label="اسمك" autoComplete="off" enterKeyHint="done" onInput={(e) => { setName(e.target.value); setErr(false); }} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} />
    {err && !name.trim() && <p class="errt">اكتب اسمك أولًا، ثم اختر محملك.</p>}
    <p class="lbl">اختر محملك <small>يمكن لأكثر من لاعب ركوب المحمل نفسه</small></p>
    <div class="ships">{s.teams.map((t) => { const ps = teamPlayers(s, t.id); return <button class={cx('ship', `t${t.id}`)} disabled={wait} onClick={() => go(t.id)}><b>{t.name}</b><small>{ps.length ? ps.slice(0, 4).map((p) => p.name).join('، ') + (ps.length > 4 ? ` و${ps.length - 4} غيرهم` : '') : 'لا أحد بعد'}</small></button>; })}</div>
    <button class="link" onClick={onExit}>غرفة أخرى</button>
  </section></div>;
}

function Game({ c, s, me, leave }) {
  const t = s.teams[me.team], foe = s.teams[1 - me.team];
  const dive = ['read', 'answer', 'reveal'].includes(s.phase);
  return <>
    {s.phase !== 'finale' && <header class="pbar"><div class={cx('pside', `t${t.id}`)}><b>{t.name}</b><span><Pearl size={16} /><Count n={t.bank} /></span></div><div class="pmid">{s.phase === 'lobby' ? s.code : s.extra ? 'فاصلة' : <><b class="num">{s.dive}</b><small>من {s.cfg.dives}</small></>}</div><div class={cx('pside foe', `t${foe.id}`)}><b>{foe.name}</b><span><Count n={foe.bank} /><Pearl size={16} /></span></div></header>}
    {dive && <div class="pladder"><Ladder s={s} /></div>}
    {s.phase === 'lobby' && <Wait c={c} s={s} me={me} t={t} leave={leave} />}
    {s.phase === 'hayr' && <Hayr c={c} s={s} t={t} foe={foe} />}
    {dive && <Dive c={c} s={s} t={t} foe={foe} />}
    {s.phase === 'summary' && <Sum s={s} t={t} foe={foe} />}
    {s.phase === 'finale' && <><Finale s={s} /><p class="on-sea foot">{s.winners.length === 1 && s.winners[0] === t.id ? 'مبارك! الموسم لكم.' : s.winners.length > 1 ? 'تقاسمتم الموسم.' : 'حظًا أوفر في الموسم القادم.'}</p></>}
  </>;
}

/** اسم المحمل: اقتراحات من أسماء السفن الخليجية، أو اسم يكتبه الفريق */
function ShipName({ c, s, t }) {
  const other = s.teams[1 - t.id].name, [v, setV] = useState(t.name), foc = useRef(false);
  useEffect(() => { if (!foc.current) setV(t.name); }, [t.name]);
  const send = (n) => { const x = n.trim(); if (x && x !== t.name && x !== other) c.ship(x); };
  return <div class="shipname"><label for="ship">اسم محملكم</label>
    <input id="ship" value={v} maxLength={14} autoComplete="off" enterKeyHint="done" onFocus={(e) => { foc.current = true; e.target.select(); }} onInput={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} onBlur={() => { foc.current = false; if (v.trim() && v.trim() !== other) send(v); else setV(t.name); }} />
    {v.trim() === other && <p class="errt">هذا اسم محمل الخصم، اختاروا اسمًا آخر.</p>}
    <div class="sugg">{SHIP_NAMES.filter((n) => n !== other).map((n) => <button class={n === t.name ? 'on' : ''} onClick={() => { play('tap'); setV(n); send(n); }}>{n}</button>)}</div>
  </div>;
}

function Wait({ c, s, me, t, leave }) {
  const ps = teamPlayers(s, t.id);
  return <div class="stage bottom"><section class="panel wait"><h2>أهلًا {me.name}</h2><ShipName c={c} s={s} t={t} /><p class="lbl">على المحمل {ps.length > 1 ? `(${ps.length})` : ''}</p><div class="chips tight">{ps.map((p) => <span class="chip">{p.name}</span>)}</div>
    <ul class="tips"><li>كل إجابة صحيحة تزيد سلتكم وتتيح لكم النزول أعمق.</li><li>بعدها تقررون: تكملون النزول أم تصعدون بما معكم؟</li><li>إجابة خاطئة واحدة تضيّع السلة كلها.</li></ul>
    <button class="link" onClick={leave}><LogOut size={15} />مغادرة الغرفة</button></section></div>;
}

function Hayr({ c, s, t, foe }) {
  const mine = s.chooser === t.id;
  return <div class="stage bottom"><section class="panel hayr">
    {mine ? <><h2>اختاروا الهير</h2><p>موضوع أسئلة هذه الغوصة للفريقين.</p><div class="cats">{s.offers.map((o, i) => <CatCard id={o} i={i} on={c.myPick === i} onClick={() => { play('tap'); c.cast(i); }} />)}</div></>
      : <><h2>فريق <em class={`t${foe.id}`}>{foe.name}</em> يختار الهير</h2><div class="cats">{s.offers.map((o, i) => <CatCard id={o} i={i} disabled />)}</div></>}
  </section></div>;
}

function Mates({ c, s, t, v }) {
  const list = teamPlayers(s, t.id).filter((p) => p.pid !== c.pid && s.votes[p.pid]?.v === v); if (!list.length) return null;
  return <span class="mates">{list.slice(0, 3).map((p) => <i>{p.name.slice(0, 5)}</i>)}{list.length > 3 && <i>+{list.length - 3}</i>}</span>;
}

function Dive({ c, s, t, foe }) {
  const lv = LEVELS[s.level - 1], m = multiplier(s), kind = ballot(s, t.id), dn = t.st === 'down', q = s.q, box = useRef();
  const r = s.result?.teams[t.id], b = s.result?.bets[t.id], cut = s.cut[t.id] || [];
  const vote = (v) => { unlock(); play('tap'); buzz(12); c.cast(v); };
  const solo = teamPlayers(s, t.id).length < 2, lead = teamPick(s, t.id);
  // ننتظر نزول الغيص قبل ما يطلع السؤال
  const [ready, setReady] = useState(s.phase !== 'read');
  useEffect(() => { if (s.phase !== 'read') { setReady(true); return undefined; } setReady(false); const h = setTimeout(() => setReady(true), 1500); return () => clearTimeout(h); }, [s.turn]);
  if (s.phase === 'read' && !ready) return <div class="stage"><Drop s={s} t={t} foe={foe} lv={lv} m={m} /></div>;
  return <div class="stage bottom dive">
    {(dn || r) && s.phase !== 'read' && <div class="basket"><span>سلتكم</span><Pearl size={18} /><Count n={t.basket} /></div>}
    <section class="panel qcard" ref={box}>
      <div class="qmeta"><span>{CATS[s.cat]}</span><span>{fathoms(lv.fathoms)} · {pearls(lv.pearls * m)}</span></div>
      <h2 class="qtext">{q.text}</h2>
      {s.phase === 'read' && <p class="hint pulse">المضيف يقرأ السؤال…</p>}
      {s.phase === 'answer' && <Air s={s} left={() => c.left()} />}
      {s.phase === 'answer' && dn && <div class="opts4">{q.opts.map((o, i) => <button class={cx('opt', c.myPick === i && 'mine', !solo && lead === i && 'lead', cut.includes(i) && 'cut')} disabled={!kind || cut.includes(i)} onClick={() => vote(i)}><b>{LETTERS[i]}</b><span>{o}</span><Mates c={c} s={s} t={t} v={i} /></button>)}</div>}
      {s.phase === 'answer' && !dn && <div class="bet"><p>أنتم على المحمل. هل سيجيب <em class={`t${foe.id}`}>{team(foe)}</em> إجابة صحيحة؟ التوقّع الصادق بلؤلؤة.</p><div class="bet2">
        <button class={cx('opt', c.myPick === 'yes' && 'mine')} disabled={!kind} onClick={() => vote('yes')}><ThumbsUp size={20} /><span>نعم</span><Mates c={c} s={s} t={t} v="yes" /></button>
        <button class={cx('opt', c.myPick === 'no' && 'mine')} disabled={!kind} onClick={() => vote('no')}><ThumbsDown size={20} /><span>لا</span><Mates c={c} s={s} t={t} v="no" /></button></div></div>}
      {s.phase === 'answer' && dn && !solo && !s.locked && <p class="vote-note">إجابة الفريق هي اختيار الأغلبية</p>}
      {s.phase === 'answer' && s.locked && <p class="hint">انتهى الوقت. في انتظار كشف الجواب…</p>}
      {s.phase === 'answer' && !s.locked && <Tools c={c} s={s} t={t} foe={foe} dn={dn} />}
      {s.phase === 'reveal' && <><p class="right-a"><Check size={20} strokeWidth={3} />{q.opts[q.correct]}</p><Outcome r={r} b={b} s={s} t={t} foe={foe} /></>}
      {s.phase === 'reveal' && kind === 'move' && <Decide c={c} s={s} t={t} m={m} vote={vote} />}
      {s.phase === 'reveal' && dn && s.level === MAX_LEVEL && <p class="hint">معكم الدانة! في انتظار الصعود.</p>}
      {s.ink?.targets.includes(t.id) && s.phase === 'answer' && <Ink key={s.ink.id} from={team(foe)} />}
    </section>
  </div>;
}

function Drop({ s, t, foe, lv, m }) {
  const up = s.moves?.up || [];
  return <div class="drop"><p class="dr-n">{lv.name}</p><h2>{fathoms(lv.fathoms)}</h2><p class="dr-p"><Pearl size={20} /><b class="num">{lv.pearls * m}</b></p>{up.map((id) => <p class={cx('dr-u', `t${id}`)}><ArrowUp size={17} strokeWidth={3} />{id === t.id ? 'صعدتم ومعكم' : <>صعد <em>{team(foe)}</em> ومعه</>} {pearls(s.teams[id].last?.got ?? 0)}</p>)}</div>;
}

function Outcome({ r, b, s, t, foe }) {
  const f = s.result.teams[foe.id];
  return <><div class={cx('out', r ? (r.ok ? 'good' : r.saved ? 'mid' : 'bad') : b ? (b.ok ? 'good' : 'bad') : 'mid')}>
    {r ? r.ok ? <><b>+{r.gain}</b><span>{s.result.alone === t.id ? 'أجبتم وحدكم، ولكم الضعف!' : 'إجابة صحيحة'}</span></> : r.saved ? <><b><Wind size={26} /></b><span>إجابة خاطئة، وأنقذ النَّفَس الثاني سلتكم</span></> : <><b><X size={26} strokeWidth={3} /></b><span>{r.pick === null ? 'لم تجيبوا' : 'إجابة خاطئة'}{r.lost ? `، وضاعت السلة وفيها ${pearls(r.lost)}` : ''}</span></>
      : b ? b.ok ? <><b>+1</b><span>صدق توقّعكم</span></> : <><b><X size={24} strokeWidth={3} /></b><span>لم يصدق توقّعكم</span></> : <span>أنتم على المحمل</span>}
  </div>{f && <p class={cx('foe-line', `t${foe.id}`)}>{f.ok ? 'أجاب' : f.pick === null ? 'لم يُجب' : 'أخطأ'} <em>{team(foe)}</em>{f.ok ? `، ومعه الآن ${pearls(foe.basket)}` : f.saved ? '، وأنقذه النَّفَس الثاني' : '، وضاعت سلته'}</p>}</>;
}

function Decide({ c, s, t, m, vote }) {
  const nx = LEVELS[s.level], solo = teamPlayers(s, t.id).length < 2, lead = teamPick(s, t.id);
  return <div class="decide"><p class="lbl">تكملون أم تصعدون؟ <small>قراركم سرّي حتى ينفّذه المضيف</small></p><div class="dec2">
    <button class={cx('dec go', c.myPick === 'go' && 'mine', !solo && lead === 'go' && 'lead')} onClick={() => vote('go')}><ArrowDown size={26} strokeWidth={2.8} /><b>نكمل النزول</b><small>+{nx.pearls * m} إن أصبتم، و+{nx.pearls * m * 2} إن انفردتم</small><Mates c={c} s={s} t={t} v="go" /></button>
    <button class={cx('dec up', c.myPick === 'up' && 'mine', !solo && lead === 'up' && 'lead')} onClick={() => vote('up')}><ArrowUp size={26} strokeWidth={2.8} /><b>نصعد</b><small>{t.basket ? `نضمن ${pearls(t.basket, true)}` : 'السلة فارغة'}</small><Mates c={c} s={s} t={t} v="up" /></button>
  </div></div>;
}

function Tools({ c, s, t, foe, dn }) {
  const [arm, setArm] = useState(null); useEffect(() => { if (!arm) return undefined; const h = setTimeout(() => setArm(null), 2500); return () => clearTimeout(h); }, [arm]);
  const list = [['cut', Scissors, 'المفلقة', 'تحذف خيارين', dn], ['air', Wind, 'النَّفَس الثاني', 'ينقذ السلة من خطأ', dn], ['ink', Droplets, 'الحبّار', 'حبر على شاشات الخصم', foe.st === 'down']];
  const active = { cut: !!s.cut[t.id], air: !!s.air[t.id], ink: s.ink?.from === t.id };
  return <div class="tools">{list.map(([k, I, l, h, can]) => <button class={cx('tool', arm === k && 'arm', active[k] && 'act')} disabled={!t.tools[k] || !can} onClick={() => { if (arm === k) { setArm(null); play('tool'); buzz(30); c.tool(k); } else { play('tap'); setArm(k); } }}><I size={20} /><b>{l}</b><small>{active[k] ? (k === 'cut' ? 'حُذف خياران' : k === 'air' ? 'جاهز لإنقاذكم' : 'أُطلق الحبر') : !t.tools[k] ? (k === 'cut' ? 'استُخدمت' : 'استُخدم') : arm === k ? 'اضغط للتأكيد' : h}</small></button>)}</div>;
}

/** حبر الحبّار: يغطي الشاشة، وتمسحه بإصبعك */
function Ink({ from }) {
  const ref = useRef(), [gone, setGone] = useState(false);
  useEffect(() => {
    const cv = ref.current, bx = cv.getBoundingClientRect(), g = cv.getContext('2d', { willReadFrequently: true }), d = Math.min(devicePixelRatio, 2); cv.width = bx.width * d; cv.height = bx.height * d; g.scale(d, d);
    const W = bx.width, H = bx.height, blobs = Array.from({ length: 46 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, r: 34 + Math.random() * 62, at: i * 11 })); const t0 = performance.now(); let h, n = 0;
    const step = (t) => { while (n < blobs.length && t - t0 > blobs[n].at) { const b = blobs[n++]; const q = g.createRadialGradient(b.x, b.y, b.r * 0.3, b.x, b.y, b.r); q.addColorStop(0, '#0a0613'); q.addColorStop(0.8, '#120a22'); q.addColorStop(1, 'rgba(24,12,44,0)'); g.fillStyle = q; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { const a = Math.random() * 7, l = b.r * (1 + Math.random() * 0.5); g.fillStyle = '#120a22'; g.beginPath(); g.arc(b.x + Math.cos(a) * l, b.y + Math.sin(a) * l, 3 + Math.random() * 7, 0, 7); g.fill(); } } if (n < blobs.length) h = requestAnimationFrame(step); };
    h = requestAnimationFrame(step); const off = setTimeout(() => setGone(true), 10000); return () => { cancelAnimationFrame(h); clearTimeout(off); };
  }, []);
  const p = useRef(null);
  const wipe = (e) => { if (!p.current) return; const cv = ref.current, bx = cv.getBoundingClientRect(), g = cv.getContext('2d'), x = e.clientX - bx.left, y = e.clientY - bx.top; g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 62; g.beginPath(); g.moveTo(p.current.x, p.current.y); g.lineTo(x + 0.1, y); g.stroke(); g.globalCompositeOperation = 'source-over'; p.current = { ...p.current, x, y, d: p.current.d + 1 }; };
  const start = (e) => { const bx = ref.current.getBoundingClientRect(); const x = e.clientX - bx.left, y = e.clientY - bx.top, d = ref.current.width / bx.width; p.current = { x, y, d: 0, clear: ref.current.getContext('2d').getImageData(x * d, y * d, 1, 1).data[3] < 90 }; ref.current.setPointerCapture?.(e.pointerId); wipe(e); };
  // لمسة على مكان ممسوح توصل للخيار اللي تحته
  const end = (e) => { const q = p.current; p.current = null; if (q?.clear && q.d < 6) document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.closest('button') && !x.closest('.ink'))?.closest('button').click(); };
  return <div class={cx('ink', gone && 'gone')}><canvas ref={ref} onPointerDown={start} onPointerMove={wipe} onPointerUp={end} onPointerCancel={() => { p.current = null; }} /><p>حبر من {from}! امسحه بإصبعك</p></div>;
}

function Sum({ s, t, foe }) {
  const line = (x) => (x.last?.how === 'lost' ? (x.last.lost ? `ضاعت السلة (${x.last.lost})` : 'ضاعت السلة') : `+${x.last?.got || 0}`);
  return <div class="stage bottom"><section class="panel sum"><h2>{t.bank > foe.bank ? 'أنتم في الصدارة' : t.bank < foe.bank ? `${team(foe)} في الصدارة` : 'الفريقان متعادلان'}</h2>
    {[t, foe].map((x) => <div class={cx('sumrow', `t${x.id}`)}><em>{x.name}</em><span>{line(x)}</span><b><Pearl size={18} /><Count n={x.bank} /></b></div>)}
    <p class="note">{!s.extra && s.dive === s.cfg.dives - 1 ? 'الغوصة التالية هي الأخيرة، ولؤلؤها مضاعف.' : 'في انتظار المضيف…'}</p></section></div>;
}
