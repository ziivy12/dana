// جوال النوخذة: يملك الحالة، يطبّق الأوامر، ويبثها للجميع.
import { reduce, createState, publicState, restore, timeLeft, PLAYER_CMDS, UNDOABLE } from './engine.js';
import { joinRoom, newCode, store, uid } from './net.js';

export class Host {
  constructor() { this.subs = new Set(); this.history = []; this.seen = {}; this.online = false; this.state = null; this.rev = 0; this.hid = store.get('hid') || uid(); store.set('hid', this.hid); }
  sub(f) { this.subs.add(f); return () => this.subs.delete(f); }
  emit() { this.subs.forEach((f) => f()); }
  static saved() { const s = store.get('host'); return s && Date.now() - s.at < 12 * 3600e3 && s.state?.v === 1 ? s : null; }

  async boot() {
    const { makeDrawer } = await import('./bank/index.js');
    this.drawer = makeDrawer(store.get('seen', []), (l) => store.set('seen', l.slice(-600)));
    const old = Host.saved();
    if (old) {
      this.state = old.state; this.history = old.history || [];
      // الجوال كان مقفولًا: نوقف العداد بدل ما يضيع الوقت على الفرق
      if (this.state.clock && !this.state.clock.paused) this.state.clock = { ...this.state.clock, left: timeLeft(this.state, old.at), paused: true };
      this.connect(this.state.code);
    } else await this.fresh();
    this.tick = setInterval(() => this.onTick(), 200);
    this.beat = setInterval(() => this.cast(), 2500);
    this.pres = setInterval(() => this.presence(), 3000);
    this.emit();
  }
  async fresh() {
    for (let i = 0; i < 4; i++) {
      const code = newCode(); let taken = false;
      this.connect(code, () => { taken = true; });
      this.room.send('who', { hid: this.hid });
      await new Promise((r) => setTimeout(r, 900));
      if (!taken) { this.state = createState(code); this.history = []; this.save(); this.cast(); return; }
    }
    this.state = createState(newCode()); this.connect(this.state.code);
  }
  connect(code, onTaken) {
    this.room?.close();
    this.room = joinRoom(code, {
      cmd: (c) => this.fromPlayer(c),
      hello: (c) => { if (c?.pid) this.touch(c.pid); this.cast(); },
      who: (w) => { if (w?.hid !== this.hid && this.state?.code === code) this.room.send('here', { hid: this.hid }); },
      here: (w) => { if (w?.hid !== this.hid) onTaken?.(); },
    }, (up) => { this.online = up; if (up && this.state) this.cast(); this.emit(); });
  }
  touch(pid) { this.seen[pid] = Date.now(); if (this.state?.players[pid]?.on === false) this.dispatch({ type: 'online', pid, on: true }); }
  fromPlayer(c) {
    if (!this.state || !c || !PLAYER_CMDS.has(c.type) || typeof c.pid !== 'string') return;
    this.touch(c.pid);
    if (!this.dispatch(c)) this.cast();
  }
  env() { return { now: Date.now(), rnd: Math.random, draw: (...a) => this.drawer.draw(...a), offers: (...a) => this.drawer.offers(...a) }; }
  dispatch(cmd) {
    const prev = this.state, next = reduce(prev, cmd, this.env());
    if (next === prev) return false;
    if (UNDOABLE.has(cmd.type)) { this.history.push(prev); this.history = this.history.slice(-12); }
    if (cmd.type === 'start' || cmd.type === 'again') this.history = [];
    this.state = next; this.save(); this.cast(); this.emit(); return true;
  }
  undo() { const p = this.history.pop(); if (!p) return; this.state = restore(p, this.state, Date.now()); this.save(); this.cast(); this.emit(); }
  async reset() { this.history = []; store.del('host'); await this.fresh(); this.emit(); }
  save() { store.set('host', { at: Date.now(), state: this.state, history: this.history.slice(-5) }); }
  cast() {
    if (this.pending || !this.state || !this.room) return;
    this.pending = setTimeout(() => { this.pending = 0; if (this.state) this.room.send('state', { hid: this.hid, rev: ++this.rev, s: publicState(this.state, Date.now()) }); }, 25);
  }
  onTick() {
    const s = this.state; if (!s) return;
    if (s.phase === 'answer' && s.clock && !s.clock.paused && timeLeft(s, Date.now()) <= 0) this.dispatch({ type: 'lock' });
  }
  presence() {
    if (!this.state || document.hidden || !this.online) return;
    for (const [pid, p] of Object.entries(this.state.players)) if (p.on !== false && Date.now() - (this.seen[pid] ||= Date.now()) > 13000) this.dispatch({ type: 'online', pid, on: false });
  }
  wake() { this.seen = {}; this.cast(); }
}
