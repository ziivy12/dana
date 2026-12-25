// اتصال لحظي عبر Supabase Realtime: بث فقط، بلا قاعدة بيانات ولا تخزين.
// ‎?net=local‎ يستخدم BroadcastChannel للتجربة بين تبويبات نفس المتصفح.
import { RealtimeClient } from '@supabase/realtime-js';

const URL_ = 'wss://ndivzngrcfqasrrnbqpc.supabase.co/realtime/v1';
const KEY = 'sb_publishable_MTvYpnPzklb7ZXlTWj15VA_6vOChQQ0'; // مفتاح عام مخصص للمتصفح
export const LOCAL = new URLSearchParams(location.search).get('net') === 'local';
const EVENTS = ['state', 'cmd', 'hello', 'who', 'here'];

function localRoom(code, on, status) {
  const bc = new BroadcastChannel('dana-' + code);
  bc.onmessage = (e) => on[e.data.ev]?.(e.data.p);
  setTimeout(() => status(true), 0);
  return { send: (ev, p) => bc.postMessage({ ev, p }), close: () => bc.close(), reboot() {} };
}

export function joinRoom(code, on, status = () => {}) {
  if (LOCAL) return localRoom(code, on, status);
  let client, ch, up = false, dead = false, queue = [], gen = 0, downAt = Date.now();
  const boot = () => {
    const my = ++gen; up = false; downAt = Date.now();
    try { client?.disconnect(); } catch { /* مقفول أصلًا */ }
    client = new RealtimeClient(URL_, { params: { apikey: KEY, eventsPerSecond: 40 }, heartbeatIntervalMs: 10000 });
    ch = client.channel('dana-' + code, { config: { broadcast: { self: false, ack: false } } });
    for (const ev of EVENTS) ch.on('broadcast', { event: ev }, (m) => { if (my === gen) on[ev]?.(m.payload); });
    ch.subscribe((s) => {
      if (my !== gen || dead) return;
      up = s === 'SUBSCRIBED'; if (!up) downAt = Date.now();
      status(up);
      if (up) { const q = queue; queue = []; q.forEach(([e, p]) => push(e, p)); }
    });
  };
  const push = (event, payload) => ch.send({ type: 'broadcast', event, payload });
  boot();
  const guard = setInterval(() => { if (!up && !document.hidden && Date.now() - downAt > 7000) boot(); }, 2000);
  return {
    send(ev, p) { if (up) push(ev, p); else { queue = queue.filter((q) => q[0] !== 'state' || ev !== 'state').slice(-20); queue.push([ev, p]); } },
    reboot: boot,
    close() { dead = true; gen++; clearInterval(guard); try { client.disconnect(); } catch { /* لا شيء */ } },
  };
}

export const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 10);
export const newCode = () => String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000));
// في وضع التجربة كل تبويب لاعب مستقل
const box = LOCAL ? sessionStorage : localStorage;
export const store = {
  get(k, d = null) { try { return JSON.parse(box.getItem('dana.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { box.setItem('dana.' + k, JSON.stringify(v)); } catch { /* الخزنة ممتلئة أو مقفلة */ } },
  del(k) { try { box.removeItem('dana.' + k); } catch { /* لا شيء */ } },
};
