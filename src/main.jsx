import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { Smartphone, Anchor, CircleHelp, Tv } from 'lucide-preact';
import './style.css';
import { Logo, Sheet, useScene, cx, Pearl } from './ui.jsx';
import HostApp from './host.jsx';
import PlayerApp from './player.jsx';
import TvApp from './tv.jsx';
import { Host } from './host-core.js';
import { LEVELS } from './engine.js';
import { store } from './net.js';
import { unlock, play } from './sfx.js';

const params = new URLSearchParams(location.search); const net = params.get('net') === 'local' ? 'net=local' : '';
const url = (q) => location.pathname + (q || net ? `?${[q, net].filter(Boolean).join('&')}` : '');
const start = () => { const r = params.get('r'), tv = params.get('tv'); if (tv) return { at: 'tv', code: tv }; if (r) return { at: 'play', code: r }; if (params.has('host')) return { at: 'host' }; return { at: 'home' }; };

function App() {
  const [v, setV] = useState(start);
  const go = (n) => { history.pushState(null, '', url(n.at === 'host' ? 'host' : n.at === 'play' ? `r=${n.code}` : n.at === 'tv' ? `tv=${n.code}` : '')); if (n.at === 'home' && v.at === 'host') { location.reload(); return; } setV(n); };
  useEffect(() => { const f = () => location.reload(); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  if (v.at === 'host') return <HostApp onExit={() => go({ at: 'home' })} />;
  if (v.at === 'play') return <PlayerApp key={v.code} code={v.code} onExit={() => go({ at: 'home' })} />;
  if (v.at === 'tv') return <TvApp code={v.code} />;
  return <Home go={go} />;
}

function Home({ go }) {
  const [code, setCode] = useState(''), [help, setHelp] = useState(false); useScene(null, { surface: 0.5, zoom: 2.5, hero: true });
  const saved = Host.saved(), room = store.get('room'); const back = !saved && room && Date.now() - room.at < 4 * 3600e3 ? room : null;
  const enter = (c) => { unlock(); play('dive'); go({ at: 'play', code: c }); };
  return <main class="screen home">
    <div class="hero"><Logo /><p>فريقان، وبحر واحد، وخطأ واحد يضيّع السلة</p></div>
    <div class="home-act">
      <form class="panel enter" onSubmit={(e) => { e.preventDefault(); if (code.length === 4) enter(code); }}><label for="code">هل معك رمز الغرفة؟</label><div><input id="code" class="num" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="0000" value={code} onInput={(e) => { const x = e.target.value.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').slice(0, 4); e.target.value = x; setCode(x); if (x.length === 4) e.target.blur(); }} /><button class={cx('btn', code.length === 4 && 'pearl-b')} disabled={code.length !== 4}><Smartphone size={19} />دخول</button></div>{back && <button type="button" class="link" onClick={() => enter(back.code)}>العودة إلى الغرفة {back.code}</button>}</form>
      <button class="primary hot" onClick={() => { unlock(); play('open'); go({ at: 'host' }); }}><b><Anchor size={22} />{saved ? 'متابعة الاستضافة' : 'أنا المضيف'}</b><small>{saved ? `الغرفة ${saved.state.code} محفوظة` : 'افتح غرفة وتحكّم بكل شيء من جوالك'}</small></button>
      <div class="home-links"><button class="link" onClick={() => setHelp(true)}><CircleHelp size={17} />كيف نلعب؟</button>{code.length === 4 && <button class="link" onClick={() => go({ at: 'tv', code })}><Tv size={17} />فتح شاشة العرض</button>}</div>
    </div>
    {help && <Help onClose={() => setHelp(false)} />}
  </main>;
}

function Help({ onClose }) {
  return <Sheet title="كيف نلعب؟" onClose={onClose}><ol class="help">
    <li><b>فريقان ومضيف.</b> يفتح المضيف الغرفة من جواله، وينضم اللاعبون بالرمز من جوالاتهم. يمكن لأي عدد من اللاعبين الانضمام إلى الفريق نفسه.</li>
    <li><b>لكل فريق محمل.</b> المحمل هو سفينتكم، وتختارون اسمه قبل بدء الموسم.</li>
    <li><b>لكل غوصة هير.</b> الهير هو موضوع الأسئلة، ويختاره الفريق الأقل لؤلؤًا.</li>
    <li><b>ينزل الفريقان معًا.</b> كل إجابة صحيحة تزيد السلة، وتزداد الأسئلة صعوبة كلما نزلتم.<span class="hl">{LEVELS.map((l) => <i><small class="num">{l.fathoms}</small><Pearl size={14} /><b class="num">{l.pearls}</b></i>)}</span></li>
    <li><b>بعد كل سؤال قرار سرّي:</b> تكملون النزول، أم تصعدون وتضمنون ما في السلة؟</li>
    <li><b>الخطأ يضيّع السلة كلها.</b> وإذا انفرد فريق بالإجابة الصحيحة أخذ ضعف اللؤلؤ.</li>
    <li><b>ثلاث أدوات، تُستخدم كل واحدة مرة في اللعبة:</b> المفلقة تحذف خيارين، والنَّفَس الثاني ينقذ سلتكم من خطأ واحد، والحبّار يرش الحبر على شاشات الخصم.</li>
    <li><b>من صعد إلى المحمل يبقى في المنافسة:</b> يتوقّع إجابة الخصم ليكسب لؤلؤة، ويمكنه رش الحبر.</li>
    <li><b>الغوصة الأخيرة مضاعفة،</b> والفريق الأكثر لؤلؤًا هو بطل الموسم.</li>
  </ol></Sheet>;
}
render(<App />, document.getElementById('app'));
