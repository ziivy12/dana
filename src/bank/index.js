import { A } from './a.js';
import { B } from './b.js';

export function parse(text) {
  const levels = [[], [], [], [], [], []];
  let l = 0;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line[0] === '#') { l = Number(line.slice(1)); continue; }
    const [q, ...opts] = line.split('|').map((x) => x.trim());
    levels[l - 1].push({ q, opts });
  }
  return levels;
}
export const BANK = Object.fromEntries(Object.entries({ ...A, ...B }).map(([k, t]) => [k, parse(t)]));

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** سحب الأسئلة: يفضّل ما لم يظهر على هذا الجوال أبدًا، ثم الأقدم ظهورًا. */
export function makeDrawer(seen = [], onSeen = () => {}) {
  const order = new Map(seen.map((id, i) => [id, i]));
  let n = seen.length;
  return {
    draw(cat, level, used) {
      const pool = BANK[cat][level - 1].map((x, i) => ({ ...x, id: `${cat}-${level}-${i}` }));
      const free = pool.filter((x) => !used.includes(x.id));
      const list = shuffle(free.length ? free : pool);
      list.sort((a, b) => (order.get(a.id) ?? -1) - (order.get(b.id) ?? -1));
      const x = list[0];
      order.set(x.id, n++);
      onSeen([...order.entries()].sort((a, b) => a[1] - b[1]).map((e) => e[0]));
      const right = x.opts[0];
      const opts = shuffle([...x.opts]);
      return { id: x.id, text: x.q, opts, correct: opts.indexOf(right) };
    },
    offers(k, recent) {
      const keys = Object.keys(BANK);
      const fresh = shuffle(keys.filter((c) => !recent.includes(c)));
      return [...fresh, ...shuffle(keys.filter((c) => recent.includes(c)))].slice(0, k);
    },
  };
}
