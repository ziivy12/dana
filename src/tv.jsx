import { useEffect, useMemo, useState } from 'preact/hooks';
import { Check, Wind, X, Volume2 } from 'lucide-preact';
import { Client } from './client-core.js';
import { LEVELS, multiplier, teamPlayers, teamPick } from './engine.js';
import { CATS } from './cats.js';
import { cx, LETTERS, Ladder, Air, CatCard, Qr, joinUrl, useStore, useScene, useFx, useWake, Pearl, Count, Finale, Logo, team } from './ui.jsx';
import { pearls, fathoms } from './words.js';
import { unlock, ambience } from './sfx.js';

export default function TvApp({ code }) {
  const c = useMemo(() => new Client(code, true), [code]); const s = useStore(c); const [snd, setSnd] = useState(false);
  useEffect(() => () => c.close(), [c]); useWake();
  const wide = innerWidth > innerHeight;
  useScene(s, { anchor: wide ? 0.44 : 0.22, surface: s?.phase === 'lobby' ? 0.5 : 0.56, zoom: 2.1, vol: 1.2, xs: wide ? [0.86, 0.14] : [0.71, 0.29] }); useFx(s, () => c.left());
  if (!s) return <main class="tv center"><Logo /><p class="on-sea">في انتظار المضيف في الغرفة {code}…</p></main>;
  const dive = ['read', 'answer', 'reveal'].includes(s.phase), m = multiplier(s), lv = LEVELS[s.level - 1];
  return <main class="tv" onClick={() => { unlock(); setSnd(true); ambience(dive ? s.level : 0, 1.2); }}>
    {!snd && <button class="btn small snd"><Volume2 size={18} />تشغيل الصوت</button>}
    {s.phase !== 'finale' && s.phase !== 'lobby' && <header class="tvbar">{s.teams.map((t) => <div class={cx('tvteam', `t${t.id}`, t.st)}><b>{t.name}</b><span><Pearl size={30} /><Count n={t.bank} /></span><small>{t.st === 'down' ? `السلة ${t.basket}` : t.st === 'up' ? 'صعد بسلته' : t.st === 'lost' ? 'ضاعت السلة' : 'على المحمل'}</small></div>)}<div class="tvmid"><small>{s.extra ? 'الغوصة الفاصلة' : `الغوصة ${s.dive} من ${s.cfg.dives}`}</small>{dive ? <Ladder s={s} /> : <b>دانة</b>}</div></header>}
    {s.phase === 'lobby' && <div class="tvlobby"><div class="tvl"><Logo /><p>صوّر الرمز بجوالك، أو افتح <bdi>ziivy12.github.io/dana</bdi> واكتب</p><b class="num tvcode">{s.code}</b></div><Qr text={joinUrl(s.code)} /><div class="tvps">{s.teams.map((t) => <div class={`t${t.id}`}><em>{t.name}</em><div class="chips">{teamPlayers(s, t.id).map((p) => <span class="chip">{p.name}</span>)}</div></div>)}</div></div>}
    {s.phase === 'hayr' && <section class="tvcard"><h2>فريق <em class={`t${s.chooser}`}>{s.teams[s.chooser].name}</em> يختار الهير</h2><div class="cats">{s.offers.map((o, i) => <CatCard id={o} i={i} on={teamPick(s, s.chooser) === i} disabled />)}</div></section>}
    {dive && <section class="tvcard q" key={`${s.dive}-${s.level}-${s.q.text}`}><div class="qmeta"><span>{CATS[s.cat]}</span><span>{fathoms(lv.fathoms)} · {pearls(lv.pearls * m)}</span></div><h2 class="qtext">{s.q.text}</h2>
      {s.phase === 'answer' && <Air big s={s} left={() => c.left()} />}
      {s.q.opts && <div class="tvopts">{s.q.opts.map((o, i) => <div class={cx('opt', s.phase === 'reveal' && (i === s.q.correct ? 'ok' : 'no'))}><b>{LETTERS[i]}</b><span>{o}</span>{s.phase === 'reveal' && s.teams.map((t) => s.result.teams[t.id]?.pick === i && <i class={cx('mark', `t${t.id}`)}>{t.name}</i>)}</div>)}</div>}
      {s.phase === 'answer' && <div class="tvstat">{s.teams.map((t) => t.st === 'down' && <span class={cx(`t${t.id}`, teamPick(s, t.id) !== undefined && 'in')}><em>{team(t)}</em> {teamPick(s, t.id) !== undefined ? <><Check size={20} strokeWidth={3} />أجاب</> : 'يفكّر…'}</span>)}</div>}
      {s.phase === 'reveal' && <div class="tvstat">{s.teams.map((t) => { const r = s.result.teams[t.id]; return r && <span class={`t${t.id}`}><em>{team(t)}</em> {r.ok ? <><Check size={20} strokeWidth={3} />+{r.gain}</> : r.saved ? <><Wind size={20} />أنقذه النَّفَس الثاني</> : <><X size={20} strokeWidth={3} />{r.lost ? `ضاعت سلته (${r.lost})` : 'إجابة خاطئة'}</>}{t.st === 'down' && s.level < 6 && ' · يقرّر…'}</span>; })}</div>}
    </section>}
    {s.phase === 'summary' && <section class="tvcard sum"><h2>{s.extra ? 'انتهت الغوصة الفاصلة' : `انتهت الغوصة ${s.dive}`}</h2>{s.teams.map((t) => <div class={cx('sumrow', `t${t.id}`)}><em>{t.name}</em><span>{t.last?.how === 'lost' ? 'ضاعت السلة' : `+${t.last?.got || 0}`}</span><b><Pearl size={26} /><Count n={t.bank} /></b></div>)}</section>}
    {s.phase === 'finale' && <Finale s={s} />}
  </main>;
}
