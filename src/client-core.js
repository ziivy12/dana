// جوال اللاعب أو شاشة العرض: يستقبل الحالة، ويعيد إرسال أوامره لين يأكدها النوخذة.
import { joinRoom, store, uid } from './net.js';

export class Client {
  constructor(code, watch = false) {
    this.code = code; this.watch = watch; this.subs = new Set(); this.state = null; this.online = false; this.lastAt = 0; this.rev = -1; this.born = Date.now();
    this.pid = store.get('pid') || uid(); store.set('pid', this.pid);
    this.vote = null; this.wantJoin = null;
    this.room = joinRoom(code, { state: (m) => this.onState(m) }, (up) => { this.online = up; if (up) this.hello(); this.emit(); });
    this.timer = setInterval(() => this.pump(), 700);
    this.ping = setInterval(() => this.hello(), 4000);
    this.vis = () => { if (!document.hidden) { if (Date.now() - this.lastAt > 6000) this.room.reboot(); this.hello(); } };
    document.addEventListener('visibilitychange', this.vis);
  }
  sub(f) { this.subs.add(f); return () => this.subs.delete(f); }
  emit() { this.subs.forEach((f) => f()); }
  close() { clearInterval(this.timer); clearInterval(this.ping); document.removeEventListener('visibilitychange', this.vis); this.room.close(); }
  hello() { if (!document.hidden) this.room.send('hello', this.watch ? {} : { pid: this.pid }); }
  onState({ hid, rev, s }) {
    if (!s) return;
    if (this.hid && hid !== this.hid && Date.now() - this.lastAt < 9000) return;
    if (hid === this.hid && rev < this.rev && this.rev - rev < 500) return; // وصلت متأخرة
    this.hid = hid; this.rev = rev; this.lastAt = Date.now();
    this.deadline = s.clock ? performance.now() + s.clock.left : null;
    this.state = s; if (this.vote && this.vote.turn !== s.turn) this.vote = null;
    this.emit();
  }
  get me() { return this.state?.players[this.pid] || null; }
  get lost() { return Date.now() - Math.max(this.lastAt, this.born) > 8000; }
  get myPick() { const s = this.state; return this.vote?.turn === s?.turn ? this.vote.v : s?.votes[this.pid]?.v; }
  left() { const s = this.state; return !s?.clock ? null : s.clock.paused ? s.clock.left : Math.max(0, this.deadline - performance.now()); }
  cmd(c) { this.room.send('cmd', { ...c, pid: this.pid }); }
  join(name, team) { this.wantJoin = { name, team }; store.set('name', name); store.set('room', { code: this.code, team, at: Date.now() }); this.cmd({ type: 'join', name, team }); }
  cast(v) { this.vote = { turn: this.state.turn, v, n: 0 }; this.cmd({ type: 'vote', turn: this.state.turn, v }); this.emit(); }
  ship(name) { this.cmd({ type: 'ship', name }); }
  tool(tool) { this.cmd({ type: 'tool', tool, turn: this.state.turn }); }
  leave() { this.wantJoin = null; store.del('room'); this.cmd({ type: 'leave' }); }
  pump() {
    const s = this.state;
    if (this.wantJoin && s) { if (this.me) this.wantJoin = null; else this.cmd({ type: 'join', ...this.wantJoin }); }
    if (this.vote && s && s.turn === this.vote.turn && s.votes[this.pid]?.v !== this.vote.v && this.vote.n++ < 12) this.cmd({ type: 'vote', turn: s.turn, v: this.vote.v });
    if (!document.hidden && this.lost && Date.now() - (this.reAt || this.born) > 9000) { this.reAt = Date.now(); this.room.reboot(); }
    if (this.lost !== this.wasLost) { this.wasLost = this.lost; this.emit(); }
  }
}
