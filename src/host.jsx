import { useEffect, useMemo, useState } from 'preact/hooks';
import { Undo2, Settings2, QrCode, Pause, Play, RefreshCw, Plus, Minus, Volume2, VolumeX, Eye, EyeOff, Share2, Tv, Check, X, ArrowUp, ArrowDown, Dices, Scissors, Wind, Droplets, Trash2, Repeat, Lock } from 'lucide-preact';
import { Host } from './host-core.js';
import { LEVELS, MAX_LEVEL, DIVE_CHOICES, SECS_CHOICES, teamPick, everyoneIn, downTeams, multiplier, ballot, teamPlayers, timeLeft, leaders } from './engine.js';
import { CATS } from './cats.js';
import { cx, LETTERS, Ladder, Air, CatCard, Sheet, Qr, joinUrl, share, useStore, useScene, useFx, useWake, Pearl, Count, Finale, team } from './ui.jsx';
import { pearls, fathoms, players } from './words.js';
import { sound, play, unlock } from './sfx.js';
import { store } from './net.js';

export default function HostApp({ onExit }) {
  const host = useMemo(() => new Host(), []); const s = useStore(host);
  const [sheet, setSheet] = useState(null), [hide, setHide] = useState(store.get('hide', false)), [snd, setSnd] = useState(store.get('snd', true));
  useEffect(() => { sound.set(snd); store.set('snd', snd); }, [snd]);
  useEffect(() => { store.set('hide', hide); }, [hide]);
  useEffect(() => { host.boot(); window.__host = host; const v = () => { if (!document.hidden) host.wake(); }; document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v); }, []);
  useWake(); useScene(s, { anchor: 0.14, surface: s?.phase === 'lobby' ? 0.2 : 0.32, zoom: 2.5 });
  const left = () => (host.state ? timeLeft(host.state, Date.now()) : null);
  useFx(s, left);
  if (!s) return <main class="screen center"><div class="spin" /><p class="on-sea">نجهّز الغرفة…</p></main>;
  const d = (type, x) => { unlock(); play('tap'); host.dispatch({ type, ...x }); };
  const ctx = { host, s, d, left, hide, setHide, snd, setSnd, setSheet };
  return <main class="screen host">
    <header class="hbar">
      <button class="ic" onClick={() => setSheet('menu')} aria-label="الإعدادات"><Settings2 size={22} /></button>
      <button class="code-chip" onClick={() => setSheet('qr')}><QrCode size={18} /><b class="num">{s.code}</b><i class={cx('dot', host.online && 'ok')} /></button>
      <span class="where">{where(s)}</span>
      <button class="ic" disabled={!host.history.length} onClick={() => { play('tap'); host.undo(); }} aria-label="تراجع"><Undo2 size={22} /></button>
    </header>
    {s.phase !== 'lobby' && s.phase !== 'finale' && <Duel {...ctx} />}
    {s.phase === 'lobby' ? <Lobby {...ctx} /> : s.phase === 'hayr' ? <Hayr {...ctx} /> : s.phase === 'summary' ? <Summary {...ctx} /> : s.phase === 'finale' ? <><Finale s={s} /></> : <Question {...ctx} />}
    <Go {...ctx} />
    {sheet === 'qr' && <Sheet title="دخول اللاعبين" onClose={() => setSheet(null)}><Invite s={s} /></Sheet>}
    {sheet === 'menu' && <Menu {...ctx} onExit={onExit} />}
    {sheet?.team !== undefined && <TeamSheet {...ctx} id={sheet.team} />}
  </main>;
}

const where = (s) => (s.phase === 'lobby' ? 'غرفة الانتظار' : s.phase === 'finale' ? 'نهاية الموسم' : s.extra ? 'الغوصة الفاصلة' : `الغوصة ${s.dive} من ${s.cfg.dives}`);
const ST = { boat: 'على المحمل', down: 'تحت الماء', up: 'صعد بسلته', lost: 'ضاعت سلته' };

/** بطاقتا الفريقين: كل شي عنهم، ولمسة تفتح التحكم */
function Duel({ s, setSheet }) {
  return <div class="duel">{s.teams.map((t) => <button class={cx('dcard', `t${t.id}`, t.st)} onClick={() => setSheet({ team: t.id })}>
    <span class="dname">{t.name}</span><span class="dbank"><Pearl size={17} /><Count n={t.bank} /></span>
    <span class="dst">{t.st === 'down' ? <>السلة <b class="num">{t.basket}</b></> : ST[t.st]}</span>
    <span class="dtools">{[['cut', Scissors], ['air', Wind], ['ink', Droplets]].map(([k, I]) => <I size={14} class={t.tools[k] ? '' : 'used'} />)}</span>
  </button>)}</div>;
}

function Lobby({ s, d }) {
  const [msg, setMsg] = useState('');
  return <div class="stage lobby">
    <section class="panel invite"><div class="inv-t"><p>رمز الغرفة</p><b class="num code-big">{s.code}</b><button class="btn small" onClick={async () => { const r = await share(s.code); setMsg(r === 'copied' ? 'نُسخ الرابط' : r === 'fail' ? 'تعذّر النسخ، أعطهم الرمز' : ''); }}><Share2 size={17} />{msg || 'إرسال الرابط'}</button></div><Qr text={joinUrl(s.code)} /></section>
    <div class="lteams">{s.teams.map((t) => { const ps = teamPlayers(s, t.id); return <section class={cx('panel lteam', `t${t.id}`)}>
      <input value={t.name} maxLength={14} aria-label="اسم المحمل" onFocus={(e) => e.target.select()} onChange={(e) => { d('rename', { team: t.id, name: e.target.value }); e.target.value = e.target.value.trim() || t.name; }} />
      <div class="chips">{ps.length ? ps.map((p) => <button class={cx('chip', p.on === false && 'off')} onClick={() => d('move', { pid: p.pid, team: 1 - t.id })} title="نقل إلى الفريق الآخر">{p.name}<Repeat size={12} /></button>) : <small>في انتظار اللاعبين…</small>}</div>
    </section>; })}</div>
    <section class="panel opts">
      <Seg label="عدد الغوصات" list={DIVE_CHOICES} v={s.cfg.dives} on={(v) => d('setCfg', { dives: v })} />
      <Seg label="وقت الإجابة" list={SECS_CHOICES} v={s.cfg.secs} fmt={(v) => (v ? `${v} ث` : 'مفتوح')} on={(v) => d('setCfg', { secs: v })} />
    </section>
  </div>;
}
export const Seg = ({ label, list, v, on, fmt = (x) => x }) => <div class="seg"><span>{label}</span><div role="radiogroup" aria-label={label}>{list.map((x) => <button role="radio" aria-checked={x === v} class={x === v ? 'on' : ''} onClick={() => on(x)}>{fmt(x)}</button>)}</div></div>;
const Invite = ({ s }) => <div class="inv-sheet"><b class="num code-big">{s.code}</b><Qr text={joinUrl(s.code)} /><p>يصوّر اللاعبون الرمز بالكاميرا، أو يفتحون الموقع ويكتبون {s.code}. يمكن لأكثر من لاعب الانضمام إلى الفريق نفسه.</p><button class="btn" onClick={() => share(s.code)}><Share2 size={18} />إرسال الرابط</button></div>;

function Hayr({ s, d }) {
  const t = s.teams[s.chooser], v = teamPick(s, s.chooser);
  return <div class="stage bottom">
    <section class={cx('panel hayr', `t${t.id}`)}><h2>فريق <em>{t.name}</em> يختار الهير</h2><p>الهير هو موضوع أسئلة الغوصة، وينزل الفريقان معًا.</p>
      <div class="cats">{s.offers.map((c, i) => <CatCard id={c} i={i} on={v === i} onClick={() => d('pick', { team: s.chooser, v: i })} />)}</div>
      <button class="btn small ghost" onClick={() => d('reroll')}><Dices size={17} />مواضيع أخرى</button>
    </section></div>;
}

function Question({ s, d, left, hide, setHide }) {
  const { phase, q } = s, reading = phase === 'read', open = phase === 'answer', rev = phase === 'reveal';
  const lv = LEVELS[s.level - 1];
  const on = (id) => teamPlayers(s, id).filter((p) => p.on !== false);
  return <div class="stage q">
    <div class="qtop"><Ladder s={s} /></div>
    <section class="panel qcard">
      <div class="qmeta"><span>{CATS[s.cat]} · {fathoms(lv.fathoms)}</span>{!rev && <button class="link" onClick={() => setHide(!hide)}>{hide ? <Eye size={16} /> : <EyeOff size={16} />}{hide ? 'إظهار الجواب' : 'إخفاء الجواب'}</button>}</div>
      <h2 class="qtext">{q.text}</h2>
      {open && <Air s={s} left={left} />}
      <div class={cx('matrix', reading && 'dim')}>
        {open && <div class="mhead">{s.teams.map((t) => <span class={`t${t.id}`}>{ballot(s, t.id) === 'answer' || (s.locked && t.st === 'down') ? `${on(t.id).filter((p) => s.votes[p.pid]).length} من ${on(t.id).length}` : ''}</span>)}</div>}
        {q.opts.map((o, i) => (rev && i !== q.correct ? null : <div class={cx('mrow', (rev || !hide) && i === q.correct && 'ok')}>
          {open && <Pick s={s} d={d} id={0} i={i} />}
          <span class="mopt"><b>{LETTERS[i]}</b>{o}{(rev || !hide) && i === q.correct && <Check size={18} strokeWidth={3} />}</span>
          {open && <Pick s={s} d={d} id={1} i={i} />}
        </div>))}
      </div>
      {open && s.teams.filter((t) => t.st !== 'down').map((t) => <Two s={s} d={d} t={t} label="يتوقّع إجابة صحيحة؟" a={['yes', 'نعم']} b={['no', 'لا']} />)}
      {rev && <div class="results">{s.teams.map((t) => <TeamResult s={s} d={d} t={t} />)}</div>}
    </section>
    {!rev && <div class="tools-row">
      {open && s.clock && <button class="btn small" onClick={() => d('pause')}>{s.clock.paused ? <Play size={17} /> : <Pause size={17} />}{s.clock.paused ? 'متابعة' : 'إيقاف'}</button>}
      {open && !!s.cfg.secs && <button class="btn small" onClick={() => d('addTime')}><Plus size={17} />10 ثوانٍ</button>}
      {open && !s.cfg.secs && !s.locked && <button class="btn small" onClick={() => d('lock')}><Lock size={17} />إقفال الإجابة</button>}
      <button class="btn small" onClick={() => d('swap')}><RefreshCw size={17} />تبديل السؤال</button>
    </div>}
  </div>;
}
/** نقطة الفريق جنب كل خيار: تضوي لحالها إذا صوّتوا، والنوخذة يقدر يثبّتها */
function Pick({ s, d, id, i }) {
  const t = s.teams[id]; if (t.st !== 'down') return <span class="pick gone" />;
  const cut = (s.cut[id] || []).includes(i), on = teamPick(s, id) === i, n = Object.entries(s.votes).filter(([p, v]) => s.players[p]?.team === id && v.v === i).length;
  return <button class={cx('pick', `t${id}`, on && 'on', cut && 'cut')} disabled={cut || s.locked} aria-label={`${t.name} ${LETTERS[i]}`} onClick={() => d('pick', { team: id, v: i })}>{cut ? <X size={14} /> : n > 1 ? n : on ? <Check size={16} strokeWidth={3.5} /> : ''}</button>;
}
const Two = ({ s, d, t, label, a, b, big }) => { const v = teamPick(s, t.id); return <div class={cx('two', `t${t.id}`, big && 'big')}><span>{big ? label : <>{team(t)} {label}</>}</span>{[a, b].map(([k, l, I]) => <button class={v === k ? 'on' : ''} disabled={s.locked} onClick={() => d('pick', { team: t.id, v: k })}>{I && <I size={18} strokeWidth={2.6} />}{l}</button>)}</div>; };

function TeamResult({ s, d, t }) {
  const r = s.result.teams[t.id], b = s.result.bets[t.id];
  return <div class={cx('res', `t${t.id}`)}>
    <p>{r ? (r.ok ? <><Check size={18} strokeWidth={3} />أجاب <em>{team(t)}</em> وكسب {pearls(r.gain, true)}{s.result.alone === t.id && ' (الضعف)'}</> : r.saved ? <><Wind size={18} />أخطأ <em>{team(t)}</em>، وأنقذه النَّفَس الثاني</> : <><X size={18} strokeWidth={3} />{r.pick === null ? 'لم يُجب' : 'أخطأ'} <em>{team(t)}</em>{r.lost ? `، وضاعت سلته وفيها ${pearls(r.lost)}` : ''}</>) : b ? <>{b.ok ? 'صدق توقّع' : 'لم يصدق توقّع'} <em>{team(t)}</em>{b.ok && '، وكسب لؤلؤة'}</> : <><em>{team(t)}</em> على المحمل</>}</p>
    {t.st === 'down' && s.level < MAX_LEVEL && <Two big s={s} d={d} t={t} label={`معه ${t.basket}`} a={['go', 'يكمل', ArrowDown]} b={['up', 'يصعد', ArrowUp]} />}
  </div>;
}

function Summary({ s }) {
  return <div class="stage bottom"><section class="panel sum"><h2>{s.extra ? 'انتهت الغوصة الفاصلة' : `انتهت الغوصة ${s.dive}`}</h2>
    {s.teams.map((t) => <div class={cx('sumrow', `t${t.id}`)}><em>{t.name}</em><span>{t.last?.how === 'lost' ? `ضاعت سلته${t.last.lost ? ` (${t.last.lost})` : ''}` : t.last?.got ? `صعد ومعه ${pearls(t.last.got)}` : 'صعد بسلة فارغة'}</span><b><Pearl size={18} /><Count n={t.bank} /></b></div>)}
    {!s.extra && s.dive === s.cfg.dives - 1 && <p class="note">الغوصة التالية هي الأخيرة، ولؤلؤها مضاعف.</p>}
  </section></div>;
}

/** الزر الكبير: هو اللي يمشّي اللعبة كلها */
function Go({ s, d, host }) {
  const ready = everyoneIn(s), down = downTeams(s), n = Object.keys(s.players).length;
  let label, sub = '', cmd, hot = false;
  if (s.phase === 'lobby') { label = 'ابدأ الموسم'; cmd = 'start'; hot = s.teams.every((t) => teamPlayers(s, t.id).length); sub = n ? `${players(n)} في الغرفة` : 'يمكنك اللعب بلا جوالات، وتسجّل الإجابات بنفسك'; }
  else if (s.phase === 'hayr') { const v = teamPick(s, s.chooser); label = 'ابدأ النزول'; cmd = 'dive'; hot = v !== undefined; sub = v !== undefined ? `الهير: ${CATS[s.offers[v]]}` : 'لم يختاروا بعد، وسيُختار هير عشوائي'; }
  else if (s.phase === 'read') { label = 'اعرض الخيارات'; cmd = 'open'; hot = true; sub = 'اقرأ السؤال بصوتك أولًا'; }
  else if (s.phase === 'answer') { label = 'اكشف الجواب'; cmd = 'reveal'; hot = ready || s.locked; sub = s.locked ? 'انتهى الوقت' : ready ? 'أجاب الجميع' : 'في انتظار الإجابات'; }
  else if (s.phase === 'reveal') {
    if (!down.length || s.level >= MAX_LEVEL) { label = 'الصعود إلى المحمل'; cmd = 'go'; hot = true; sub = down.length ? 'بلغوا الدانة' : 'لم يبقَ أحد تحت الماء'; }
    else { label = 'نفّذ القرار'; cmd = 'go'; hot = ready; const no = down.filter((t) => teamPick(s, t.id) === undefined); sub = no.length ? `من لا يقرر يصعد بسلته: ${no.map(team).join(' و')}` : `في العمق التالي: ${pearls(LEVELS[s.level].pearls * multiplier(s))}`; }
  } else if (s.phase === 'summary') { cmd = 'next'; hot = true; const end = s.dive >= s.cfg.dives; label = !end ? 'الغوصة التالية' : leaders(s).length > 1 ? 'تعادل، إلى غوصة فاصلة' : 'أعلن الفائز'; }
  else { label = 'موسم جديد'; cmd = 'again'; hot = true; sub = 'باللاعبين والأسماء نفسها'; }
  return <footer class="go"><button class={cx('primary', hot && 'hot')} onClick={() => d(cmd)}><b>{label}</b>{sub && <small>{sub}</small>}</button>{!host.online && <p class="warn">انقطع الاتصال، نحاول استعادته…</p>}</footer>;
}

function TeamSheet({ s, d, id, setSheet }) {
  const t = s.teams[id], ps = teamPlayers(s, id), live = s.phase === 'answer' && !s.locked, dn = t.st === 'down';
  return <Sheet title={t.name} onClose={() => setSheet(null)}><div class={`t${id} tsheet`}>
    <label class="field"><span>اسم المحمل</span><input value={t.name} maxLength={14} onChange={(e) => d('rename', { team: id, name: e.target.value })} /></label>
    <div class="field"><span>اللؤلؤ</span><div class="step"><button onClick={() => d('adjust', { team: id, by: -1 })} aria-label="إنقاص"><Minus size={20} /></button><b class="num">{t.bank}</b><button onClick={() => d('adjust', { team: id, by: 1 })} aria-label="زيادة"><Plus size={20} /></button><button onClick={() => d('adjust', { team: id, by: 5 })}>+5</button></div></div>
    <div class="field col"><span>أدوات الفريق {live ? '' : '(تعمل وقت الإجابة)'}</span><div class="tbtns">
      {[['cut', Scissors, 'المفلقة', dn], ['air', Wind, 'النَّفَس الثاني', dn], ['ink', Droplets, 'الحبّار', s.teams[1 - id].st === 'down']].map(([k, I, l, can]) => <button class="btn small" disabled={!live || !t.tools[k] || !can} onClick={() => d('tool', { team: id, tool: k })}><I size={17} />{t.tools[k] ? l : <s>{l}</s>}</button>)}</div></div>
    <div class="field col"><span>اللاعبون</span>{ps.length ? ps.map((p) => <div class="prow"><b class={p.on === false ? 'off' : ''}>{p.name}{p.on === false && ' (غير متصل)'}</b><button class="btn small" onClick={() => d('move', { pid: p.pid, team: 1 - id })}><Repeat size={15} />نقل</button><button class="btn small bad" onClick={() => d('leave', { pid: p.pid })} aria-label="إخراج"><Trash2 size={15} /></button></div>) : <small>لم ينضم أحد من جواله. سجّل إجابات الفريق بنفسك.</small>}</div>
  </div></Sheet>;
}

function Menu({ s, d, host, snd, setSnd, setSheet, onExit }) {
  const [ask, setAsk] = useState(null); const live = !['lobby', 'finale'].includes(s.phase);
  const tv = `${location.origin}${location.pathname}?tv=${s.code}${location.search.includes('net=local') ? '&net=local' : ''}`; const [cp, setCp] = useState('');
  const sure = (k, label, fn) => <button class={cx('btn', ask === k && 'bad')} onClick={() => { if (ask === k) { setAsk(null); fn(); setSheet(null); } else setAsk(k); }}>{ask === k ? 'هل أنت متأكد؟ اضغط مرة أخرى' : label}</button>;
  return <Sheet title="الإعدادات" onClose={() => setSheet(null)}>
    <div class="field"><span>الصوت</span><button class="btn small" onClick={() => setSnd(!snd)}>{snd ? <Volume2 size={18} /> : <VolumeX size={18} />}{snd ? 'يعمل' : 'مكتوم'}</button></div>
    <Seg label="عدد الغوصات" list={DIVE_CHOICES} v={s.cfg.dives} on={(v) => d('setCfg', { dives: v })} />
    <Seg label="وقت الإجابة" list={SECS_CHOICES} v={s.cfg.secs} fmt={(v) => (v ? `${v} ث` : 'مفتوح')} on={(v) => d('setCfg', { secs: v })} />
    <div class="field col"><span>شاشة العرض (اختيارية، للتلفاز أو الحاسوب)</span><button class="btn" onClick={async () => { try { await navigator.clipboard.writeText(tv); setCp('نُسخ الرابط، افتحه على الشاشة'); } catch { setCp(tv); } }}><Tv size={18} />{cp || 'نسخ رابط الشاشة'}</button></div>
    <div class="field col"><span>اللعبة</span>
      {['read', 'answer', 'reveal'].includes(s.phase) && sure('dive', 'إنهاء هذه الغوصة مع حفظ السلتين', () => d('endDive'))}
      {live && sure('fin', 'إنهاء اللعبة وإعلان الفائز', () => d('finish'))}
      {live && sure('again', 'العودة إلى غرفة الانتظار وتصفير اللؤلؤ', () => d('again'))}
      {sure('new', 'غرفة جديدة برمز جديد', () => host.reset())}
      <button class="btn ghost" onClick={onExit}>الصفحة الرئيسية</button>
    </div>
  </Sheet>;
}
