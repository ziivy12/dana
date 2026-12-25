// قواعد «دانة». وحدة صافية بلا متصفح ولا شبكة: جوال النوخذة هو المرجع الوحيد للحالة.
// كل أمر: reduce(state, cmd, env) => حالة جديدة، أو نفس الحالة إذا كان الأمر غير صالح.

export const LEVELS = [
  { fathoms: 3, pearls: 1, name: 'الضحل' },
  { fathoms: 6, pearls: 2, name: 'المرجان' },
  { fathoms: 9, pearls: 3, name: 'الأعشاب' },
  { fathoms: 12, pearls: 5, name: 'اللُّجّة' },
  { fathoms: 15, pearls: 8, name: 'الظلمة' },
  { fathoms: 18, pearls: 15, name: 'الدانة' },
];
export const MAX_LEVEL = LEVELS.length;

export const TEAM_PRESETS = [
  { name: 'الغنجة', color: 'coral' },
  { name: 'السنبوك', color: 'amber' },
];

/** أسماء سفن خليجية يختار منها الفريق اسم محمله، أو يكتب اسمًا من عنده */
export const SHIP_NAMES = ['الغنجة', 'السنبوك', 'البوم', 'البدن', 'الجالبوت', 'البغلة', 'الشوعي', 'البقّارة'];

export const DIVE_CHOICES = [3, 5, 7];
export const SECS_CHOICES = [15, 20, 30, 0];

const freshTeam = (i, keep = {}) => ({
  id: i,
  name: keep.name || TEAM_PRESETS[i].name,
  color: TEAM_PRESETS[i].color,
  bank: 0, basket: 0, st: 'boat', // boat | down | up | lost
  tools: { cut: 1, air: 1, ink: 1 },
  danat: 0, right: 0, wrong: 0, deepest: 0, last: null,
});

export function createState(code, hostName = '') {
  return {
    v: 1, code, hostName, phase: 'lobby', turn: 1,
    cfg: { dives: 5, secs: 20 },
    teams: [freshTeam(0), freshTeam(1)],
    players: {},
    dive: 0, level: 0, extra: false,
    offers: [], chooser: 0, cat: null,
    q: null, votes: {}, picks: {},
    cut: {}, air: {}, ink: null,
    clock: null, locked: false,
    result: null, moves: null, winners: null,
    used: [],
  };
}

// ───────── قراءات ─────────
export const isDown = (t) => t.st === 'down';
export const downTeams = (s) => s.teams.filter(isDown);
export const multiplier = (s) => (s.extra || s.dive >= s.cfg.dives ? 2 : 1);
export const teamPlayers = (s, id) => Object.entries(s.players).filter(([, p]) => p.team === id).map(([pid, p]) => ({ pid, ...p }));

/** جواب الفريق: ما ثبّته النوخذة، وإلا الأغلبية، وعند التعادل الأسبق. */
export function teamPick(s, id) {
  if (s.picks[id] !== undefined) return s.picks[id];
  const tally = new Map();
  for (const [pid, vote] of Object.entries(s.votes)) {
    if (s.players[pid]?.team !== id) continue;
    const e = tally.get(vote.v) || { n: 0, first: Infinity };
    e.n++; e.first = Math.min(e.first, vote.t);
    tally.set(vote.v, e);
  }
  let best;
  for (const [v, e] of tally) if (!best || e.n > best.n || (e.n === best.n && e.first < best.first)) best = { v, ...e };
  return best?.v;
}

/** هل يصوّت هذا الفريق الآن؟ وعلى ماذا؟ */
export function ballot(s, id) {
  const t = s.teams[id];
  if (!t) return null;
  if (s.phase === 'hayr') return id === s.chooser ? 'cat' : null;
  if (s.phase === 'answer') return s.locked ? null : isDown(t) ? 'answer' : 'bet';
  if (s.phase === 'reveal') return isDown(t) && s.level < MAX_LEVEL ? 'move' : null;
  return null;
}

const legalVote = (kind, v, s, id) =>
  kind === 'cat' ? Number.isInteger(v) && v >= 0 && v < s.offers.length
    : kind === 'answer' ? Number.isInteger(v) && v >= 0 && v < 4 && !(s.cut[id] || []).includes(v)
      : kind === 'bet' ? v === 'yes' || v === 'no'
        : kind === 'move' ? v === 'go' || v === 'up' : false;

/** كل الفرق المعنية صوّتت؟ (الرهان اختياري فلا يعطّل النوخذة) */
export function everyoneIn(s) {
  const need = s.teams.filter((t) => ['answer', 'move', 'cat'].includes(ballot(s, t.id)));
  if (!need.length) return false;
  return need.every((t) => {
    if (s.picks[t.id] !== undefined) return true;
    const ps = teamPlayers(s, t.id).filter((p) => p.on !== false);
    return ps.length > 0 && ps.every((p) => s.votes[p.pid]);
  });
}

export function ranking(s) {
  return s.teams.slice().sort((a, b) => b.bank - a.bank || b.danat - a.danat || a.id - b.id);
}
export function leaders(s) {
  const top = Math.max(...s.teams.map((t) => t.bank));
  return s.teams.filter((t) => t.bank === top);
}

export function timeLeft(s, now) {
  if (!s.clock) return null;
  return s.clock.paused ? s.clock.left : Math.max(0, s.clock.left - (now - s.clock.at));
}

// ───────── أدوات داخلية ─────────
function nextTurn(s, phase) {
  s.phase = phase; s.turn++; s.votes = {}; s.picks = {}; s.locked = false; s.clock = null;
}
function draw(s, env) {
  const q = env.draw(s.cat, s.level, s.used);
  s.used.push(q.id);
  s.q = q; s.cut = {}; s.air = {}; s.ink = null; s.result = null;
}
function offer(s, env) {
  s.offers = env.offers(3, s.seenCats || []);
}
function startClock(s, now, ms) {
  s.clock = s.cfg.secs ? { left: ms ?? s.cfg.secs * 1000, at: now, paused: false, total: s.cfg.secs * 1000 } : null;
}
function surface(t) {
  t.last = { got: t.basket, how: 'up' };
  t.bank += t.basket; t.basket = 0; t.st = 'up';
}
function toHayr(s, env) {
  s.dive++; s.level = 0; s.cat = null; s.q = null; s.result = null; s.moves = null;
  for (const t of s.teams) { t.st = 'boat'; t.basket = 0; t.last = null; }
  // الأقل لؤلؤًا يختار الهير، والتعادل بالدور
  const low = Math.min(...s.teams.map((t) => t.bank));
  const tied = s.teams.filter((t) => t.bank === low);
  s.chooser = tied[(s.dive - 1) % tied.length].id;
  offer(s, env);
  nextTurn(s, 'hayr');
}

function judge(s) {
  const c = s.q.correct;
  const down = downTeams(s);
  const right = down.filter((t) => teamPick(s, t.id) === c);
  const alone = right.length === 1;
  const base = LEVELS[s.level - 1].pearls * multiplier(s);
  const res = { correct: c, alone: alone ? right[0].id : null, teams: {}, bets: {} };
  const bets = s.teams.filter((t) => t.st === 'up' || t.st === 'lost').map((t) => [t, teamPick(s, t.id)]);
  for (const t of down) {
    const pick = teamPick(s, t.id);
    const ok = pick === c;
    const r = { pick: pick ?? null, ok, gain: 0, saved: false, lost: 0 };
    if (ok) {
      r.gain = base * (alone ? 2 : 1);
      t.basket += r.gain; t.right++; t.deepest = Math.max(t.deepest, s.level);
      if (s.level === MAX_LEVEL) t.danat++;
    } else {
      t.wrong++;
      if (s.air[t.id]) r.saved = true;
      else { r.lost = t.basket; t.basket = 0; t.st = 'lost'; t.last = { got: 0, how: 'lost', lost: r.lost }; }
    }
    res.teams[t.id] = r;
  }
  for (const [t, v] of bets) {
    if (v === undefined) continue;
    const ok = (v === 'yes') === right.length > 0;
    res.bets[t.id] = { v, ok };
    if (ok) t.bank += 1;
  }
  s.result = res;
}

function finish(s) {
  s.winners = leaders(s).map((t) => t.id);
  nextTurn(s, 'finale');
}

const cleanName = (x) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, 14);
function setName(s, id, name) {
  const n = cleanName(name);
  if (!s.teams[id] || !n || s.teams[id].name === n || s.teams[1 - id].name === n) return false;
  s.teams[id].name = n;
}

// ───────── الأوامر ─────────
const H = {
  // لاعبون
  join(s, { pid, name, team }) {
    if (!pid || !s.teams[team]) return false;
    const clean = cleanName(name) || 'غوّاص';
    const old = s.players[pid];
    if (old && old.name === clean && old.team === team && old.on !== false) return false;
    if (!old && Object.keys(s.players).length >= 60) return false;
    s.players[pid] = { name: clean, team, on: true, j: old?.j ?? Object.keys(s.players).length };
    if (old && old.team !== team) delete s.votes[pid];
  },
  // أي لاعب يسمّي محمل فريقه قبل بدء الموسم
  ship(s, { pid, name }) { const p = s.players[pid]; return p && s.phase === 'lobby' ? setName(s, p.team, name) : false; },
  leave(s, { pid }) { if (!s.players[pid]) return false; delete s.players[pid]; delete s.votes[pid]; },
  online(s, { pid, on }) { const p = s.players[pid]; if (!p || (p.on !== false) === on) return false; p.on = on; },
  vote(s, { pid, turn, v }, env) {
    const p = s.players[pid];
    if (!p || turn !== s.turn) return false;
    const kind = ballot(s, p.team);
    if (!kind || !legalVote(kind, v, s, p.team)) return false;
    if (s.votes[pid]?.v === v) return false;
    s.votes[pid] = { v, t: env.now };
  },
  tool(s, { pid, team, tool, turn }, env) {
    const id = pid ? s.players[pid]?.team : team;
    const t = s.teams[id];
    if (!t || (turn !== undefined && turn !== s.turn) || s.phase !== 'answer' || s.locked || !t.tools[tool]) return false;
    if (tool === 'cut') {
      if (!isDown(t)) return false;
      const wrong = [0, 1, 2, 3].filter((i) => i !== s.q.correct);
      wrong.splice(Math.floor(env.rnd() * 3), 1);
      s.cut[id] = wrong;
      for (const [vp, vote] of Object.entries(s.votes)) if (s.players[vp]?.team === id && wrong.includes(vote.v)) delete s.votes[vp];
      if (wrong.includes(s.picks[id])) delete s.picks[id];
    } else if (tool === 'air') {
      if (!isDown(t)) return false;
      s.air[id] = true;
    } else if (tool === 'ink') {
      const targets = downTeams(s).filter((x) => x.id !== id).map((x) => x.id);
      if (!targets.length) return false;
      s.ink = { id: `${s.turn}-${id}`, from: id, targets };
    } else return false;
    t.tools[tool] = 0;
  },

  // النوخذة
  setCfg(s, { dives, secs }) {
    if (dives && DIVE_CHOICES.includes(dives) && (s.phase === 'lobby' || dives >= s.dive)) s.cfg.dives = dives;
    if (secs !== undefined && SECS_CHOICES.includes(secs)) s.cfg.secs = secs;
  },
  rename(s, { team, name }) { return setName(s, team, name); },
  move(s, { pid, team }) { if (!s.players[pid] || !s.teams[team]) return false; s.players[pid].team = team; delete s.votes[pid]; },
  adjust(s, { team, by }) { const t = s.teams[team]; if (!t) return false; t.bank = Math.max(0, t.bank + by); },
  start(s, _, env) { if (s.phase !== 'lobby') return false; toHayr(s, env); },
  reroll(s, _, env) { if (s.phase !== 'hayr') return false; offer(s, env); s.votes = {}; s.picks = {}; s.turn++; },
  pick(s, { team, v }) {
    const kind = ballot(s, team);
    if (!kind || !legalVote(kind, v, s, team)) return false;
    if (s.picks[team] === v) delete s.picks[team]; else s.picks[team] = v;
  },
  dive(s, _, env) {
    if (s.phase !== 'hayr') return false;
    const v = teamPick(s, s.chooser) ?? Math.floor(env.rnd() * s.offers.length);
    s.cat = s.offers[v];
    s.seenCats = [...(s.seenCats || []), s.cat].slice(-6);
    for (const t of s.teams) t.st = 'down';
    s.level = 1; s.moves = { up: [], go: downTeams(s).map((t) => t.id) };
    draw(s, env); nextTurn(s, 'read');
  },
  open(s, _, env) { if (s.phase !== 'read') return false; nextTurn(s, 'answer'); startClock(s, env.now); },
  swap(s, _, env) {
    if (s.phase !== 'read' && s.phase !== 'answer') return false;
    // استبدال السؤال يرجّع أدوات هذا السؤال لأصحابها
    for (const id of Object.keys(s.cut)) s.teams[id].tools.cut = 1;
    for (const id of Object.keys(s.air)) s.teams[id].tools.air = 1;
    if (s.ink) s.teams[s.ink.from].tools.ink = 1;
    draw(s, env); nextTurn(s, 'read');
  },
  lock(s) { if (s.phase !== 'answer' || s.locked) return false; s.locked = true; s.clock = null; },
  pause(s, _, env) {
    if (!s.clock) return false;
    s.clock = s.clock.paused ? { ...s.clock, at: env.now, paused: false } : { ...s.clock, left: timeLeft(s, env.now), paused: true };
  },
  addTime(s, { ms = 10000 }, env) {
    if (s.phase !== 'answer' || !s.cfg.secs) return false;
    if (s.locked) { s.locked = false; startClock(s, env.now, ms); return; }
    if (!s.clock) return false;
    const left = timeLeft(s, env.now) + ms;
    s.clock = { ...s.clock, left, at: env.now, total: Math.max(s.clock.total, left) };
  },
  reveal(s) { if (s.phase !== 'answer') return false; judge(s); const r = s.result; nextTurn(s, 'reveal'); s.result = r; },
  // تنفيذ قرار «نكمل ولا نطلع»
  go(s, _, env) {
    if (s.phase !== 'reveal') return false;
    const down = downTeams(s);
    if (s.level >= MAX_LEVEL || !down.length) { for (const t of down) surface(t); nextTurn(s, 'summary'); return; }
    const goers = down.filter((t) => teamPick(s, t.id) === 'go');
    const uppers = down.filter((t) => !goers.includes(t));
    for (const t of uppers) surface(t);
    s.moves = { up: uppers.map((t) => t.id), go: goers.map((t) => t.id) };
    if (!goers.length) { nextTurn(s, 'summary'); return; }
    s.level++; draw(s, env); nextTurn(s, 'read');
  },
  endDive(s) {
    if (!['read', 'answer', 'reveal'].includes(s.phase)) return false;
    for (const t of downTeams(s)) surface(t);
    nextTurn(s, 'summary');
  },
  next(s, _, env) {
    if (s.phase !== 'summary') return false;
    if (s.dive < s.cfg.dives) { toHayr(s, env); return; }
    if (leaders(s).length > 1) { s.extra = true; toHayr(s, env); return; } // تعادل: غوصة فاصلة
    finish(s);
  },
  finish(s) { if (s.phase === 'lobby' || s.phase === 'finale') return false; for (const t of downTeams(s)) surface(t); finish(s); },
  again(s) {
    const keep = s.teams.map((t) => ({ name: t.name }));
    s.teams = s.teams.map((t, i) => freshTeam(i, keep[i]));
    Object.assign(s, { dive: 0, level: 0, extra: false, cat: null, q: null, result: null, moves: null, winners: null, cut: {}, air: {}, ink: null, offers: [] });
    nextTurn(s, 'lobby');
  },
};

export const PLAYER_CMDS = new Set(['join', 'leave', 'vote', 'tool', 'ship']);
/** أوامر تستحق «تراجع» */
export const UNDOABLE = new Set(['dive', 'open', 'swap', 'reveal', 'go', 'endDive', 'next', 'finish', 'adjust', 'reroll']);

export function reduce(state, cmd, env) {
  const fn = Object.hasOwn(H, cmd.type) ? H[cmd.type] : null;
  if (!fn) return state;
  const s = structuredClone(state);
  return fn(s, cmd, env) === false ? state : s;
}

/** التراجع يرجّع اللعب فقط، ويبقي اللاعبين الحاليين وأسماء الأفرقة، ولا يعيد سؤالًا انكشف. */
export function restore(prev, current, now) {
  const s = structuredClone(prev);
  s.players = structuredClone(current.players);
  s.turn = current.turn + 1;
  s.used = [...current.used];
  s.votes = {};
  s.teams.forEach((t, i) => { if (current.teams[i]) t.name = current.teams[i].name; });
  if (s.clock) s.clock = { ...s.clock, at: now, left: s.cfg.secs * 1000, total: s.cfg.secs * 1000, paused: false };
  return s;
}

/** ما يخرج من جوال النوخذة: لا جواب قبل الكشف، ولا خيارات قبل فتحها. */
export function publicState(s, now) {
  const { used, seenCats, q, clock, cut, picks, ...rest } = s;
  const shown = s.phase === 'reveal' || s.phase === 'summary' || s.phase === 'finale';
  return {
    ...rest, cut, picks,
    q: q && {
      text: q.text,
      opts: s.phase === 'read' ? null : q.opts,
      correct: shown ? q.correct : null,
    },
    clock: clock && { left: timeLeft(s, now), paused: clock.paused, total: clock.total },
  };
}
