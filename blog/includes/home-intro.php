<?php
// 首次到访的片头随主画面就绪退场。保持内联，首屏无需另取样式、字体或插画。
$introRadio = $homeScene === 'afterglow';
$introRail = $homeScene === 'cloudline';
$introTitle = $introRadio ? 'Afterglow' : ($introRail ? 'Cloudline' : 'Graphite');
?>
<style>
#home-intro {
  --ink:#e1e5dc; --paper:#151a18; --tint:#a5cfb5; --glint:#d1b580;
  position:fixed; inset:0; z-index:10000; display:grid; place-items:center;
  pointer-events:none; user-select:none; background:var(--paper); color:var(--ink);
  animation:hi-limit 5s step-end forwards;
}
#home-intro[hidden] { display:none }
#home-intro > div { text-align:center; animation:hi-arrive .24s ease-out both }
#home-intro svg { display:block; width:min(74vw,300px); height:auto; margin:auto; overflow:visible }
#home-intro b { display:block; margin:14px 0 10px; font:normal 32px/1 Georgia,serif; letter-spacing:-.035em }
#home-intro small { display:block; font:600 11px/1.4 Consolas,monospace; color:var(--tint); letter-spacing:.18em }
#home-intro .hi-light { animation:hi-pulse 1.4s ease-in-out infinite alternate }
#home-intro.hi-exit { animation:hi-leave .4s ease-in-out var(--lead,0ms) forwards }
#home-intro.hi-exit > div { animation:hi-away .28s ease-in var(--lead,0ms) forwards }
@keyframes hi-arrive { from { opacity:.65; transform:translateY(6px) } }
@keyframes hi-away { to { opacity:0; transform:translateY(-6px) } }
@keyframes hi-limit { to { visibility:hidden } }
@keyframes hi-leave { to { opacity:0; visibility:hidden } }
@keyframes hi-pulse { from { opacity:.24 } to { opacity:1 } }
<?php if ($introRadio): ?>
#home-intro { --ink:#fff0d7; --paper:#131023; --tint:#ffad7a; --glint:#ffda96 }
#home-intro b { font:700 23px/1.15 Consolas,monospace; letter-spacing:.01em; text-shadow:0 3px #a64763 }
#home-intro .hi-reel { transform-box:fill-box; transform-origin:center; animation:hi-turn 1.9s linear infinite }
#home-intro .hi-vu { transform-origin:0 34px; animation:hi-level .57s steps(4) infinite alternate }
@keyframes hi-turn { to { transform:rotate(360deg) } }
@keyframes hi-level { to { transform:scaleY(.24) } }
<?php elseif ($introRail): ?>
#home-intro { --paper:#0c4667; --ink:#fffae9; --tint:#b6e2eb; --glint:#ffd789 }
html:is([data-night="1"],[data-stop="lab"]) #home-intro { --paper:#091b37; --tint:#a8cfdf }
#home-intro b { font-style:italic }
#home-intro .hi-track { animation:hi-run .85s linear infinite }
#home-intro .hi-cloud { animation:hi-run 9s linear infinite }
#home-intro .hi-train { animation:hi-ride .5s cubic-bezier(.16,.84,.29,1) both }
@keyframes hi-run { to { transform:translateX(-60px) } }
@keyframes hi-ride { from { transform:translateX(-66px) } }
<?php else: ?>
html[data-g="light"] #home-intro { --paper:#f4f0e6; --ink:#262f2a; --tint:#32614d; --glint:#805a2e }
#home-intro .hi-leaf { transform-origin:150px 99px; animation:hi-leaf 1.1s ease-in-out -.19s infinite }
@keyframes hi-leaf {
  0%,100% { opacity:0 }
  12% { opacity:1; transform:scaleX(1) skewY(0deg) }
  48% { transform:scaleX(.025) skewY(-16deg) }
  83% { opacity:1; transform:scaleX(-1) skewY(0deg) }
  100% { transform:scaleX(-1) skewY(0deg) }
}
<?php endif; ?>
@media (prefers-reduced-motion:reduce) { #home-intro { display:none } }
</style>
<div id="home-intro" hidden aria-hidden="true">
  <div>
    <svg viewBox="0 0 300 120" fill="none" aria-hidden="true">
      <?php if ($introRadio): ?>
      <g shape-rendering="crispEdges">
        <path fill="#743b65" d="M88 22h124v6h6v76h-6v6H88v-6h-6V28h6z"/>
        <path fill="var(--tint)" d="M88 17h124v6h6v75h-6v5H88v-5h-6V23h6z"/>
        <path fill="var(--ink)" d="M88 17h124v5H88zM92 28h116v52H92z"/>
        <path fill="#ef7865" d="M92 65h116v15H92z"/>
        <path fill="#463064" d="M92 72h116v8H92zM107 99l5-14h76l5 14z"/>
        <path fill="var(--paper)" d="M109 39h82v5h6v19h-6v6h-82v-6h-6V44h6z"/>
        <path fill="#cf7491" d="M138 48h24v12h-24z"/>
        <path fill="#ffda96" d="M148 48h8v12h-8zM117 92h5v5h-5zm61 0h5v5h-5z"/>
        <path fill="var(--glint)" class="hi-light" d="M53 25h4v8h8v4h-8v8h-4v-8h-8v-4h8zM244 69h4v6h6v4h-6v6h-4v-6h-6v-4h6z"/>
        <path stroke="#b6b2fb" stroke-width="4" d="M60 78v9m-4-5h8m173-51v13m-6-7h12M28 57h4m238 0h4"/>
        <?php for ($i=0; $i<9; $i++): ?>
        <path class="hi-vu" style="animation-delay:-<?= $i*193 ?>ms" stroke="#a64763" stroke-width="3" d="M<?= 126+6*$i ?> 34v-8"/>
        <?php endfor; ?>
      </g>
      <?php foreach ([121,179] as $x): ?>
      <g transform="translate(<?= $x ?> 54)">
        <circle r="10" fill="var(--ink)"/>
        <path class="hi-reel" fill="#47385a" d="M-2-9h4v5l4 2 3-2v5L6 3 4 7H0l-1-3-4-2-3 1v-5l4-2z"/>
        <circle r="3.3" fill="var(--paper)"/>
      </g>
      <?php endforeach; ?>
      <?php elseif ($introRail): ?>
      <defs><clipPath id="hi-window"><path d="M16 0h268v117H16z"/></clipPath></defs>
      <g clip-path="url(#hi-window)">
        <circle cx="204" cy="40" r="24" fill="var(--glint)"/>
        <path fill="var(--tint)" opacity=".32" d="M16 88l29-22 13 6 24-21 35 25 25-10 18 7 19-21 45 19 24-21 36 25v19H16z"/>
        <path class="hi-cloud" fill="var(--ink)" opacity=".8" d="M72 35q5-7 13-6 10-19 25-1 12-4 18 7zM258 48q3-8 17-8 11-20 23-1 11-3 15 9z"/>
        <g class="hi-train">
          <path stroke="var(--ink)" stroke-width="2" d="M130 58l-12-11h19l-7 11M20 45h340"/>
          <path d="M63 90V63q0-6 6-6h128q12 0 18 5l18 14q8 7-4 13z" fill="var(--ink)"/>
          <path fill="#dc5037" d="M63 78h172q4 9-7 11H63z"/>
          <path fill="#163651" d="M72 63h16v10H72zm21 0h16v10H93zm21 0h16v10h-16zm33 0h16v10h-16zm21 0h16v10h-16zm21 0h21l13 10h-34zM136 57h4v32h-4zM68 89h155l-5 5H75z"/>
          <path stroke="var(--glint)" stroke-width="3" d="M225 81h8"/>
        </g>
        <path stroke="var(--ink)" stroke-width="3" d="M10 97h280"/>
        <path class="hi-track" stroke="var(--tint)" stroke-width="4" stroke-dasharray="8 12" d="M5 102h345"/>
      </g>
      <?php else: ?>
      <g stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
        <path stroke="var(--tint)" d="M67 99h62l21 7 21-7h62M79 94h46l25 8 25-8h46"/>
        <?php foreach (['','translate(300 0) scale(-1 1)'] as $flipBook): ?>
        <g transform="<?= $flipBook ?>">
          <path fill="var(--paper)" stroke="var(--ink)" d="M150 99Q178 80 218 86V33Q180 27 150 46Z"/>
          <path stroke="var(--tint)" opacity=".78" d="M163 53q20-10 42-8m-42 17q20-10 42-8m-42 17q20-10 33-8"/>
        </g>
        <?php endforeach; ?>
        <path d="M182 85v24l7-6 7 4V84z" fill="var(--glint)"/>
        <path class="hi-leaf" fill="var(--paper)" stroke="var(--tint)" d="M150 99Q181 72 212 76V23Q177 22 150 46Z"/>
        <path class="hi-light" stroke="var(--glint)" d="M150 7v22m-11-11h22m-18-7 14 14m0-14-14 14"/>
        <path stroke="var(--tint)" d="M54 69h-9m6-17 8 4m187 13h9m-6-17-8 4"/>
      </g>
      <?php endif; ?>
    </svg>
    <b><?= $introTitle ?></b>
    <small><?= $introRadio ? 'TUNING IN' : ($introRail ? ($clLab ? 'RELAY 08' : 'PLATFORM 07') : 'OPENING ISSUE') ?></small>
  </div>
</div>
<script>
(function () {
  const intro = document.getElementById('home-intro');
  const scene = document.documentElement.dataset.scene;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = performance.getEntriesByType('navigation')[0];
  if (scene !== '<?= $homeScene ?>' || location.hash || motion.matches || nav?.type === 'back_forward') {
    intro.remove();
    return;
  }

  // 首次出现时直接绘制。回访时等一拍，命中缓存就不闪屏。
  const key = window.BLOG_BASE + ':intro:' + scene;
  let seen = false, done = false;
  try { seen = !!sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch (_) {}
  const start = performance.now();
  let delay;
  if (seen) delay = setTimeout(() => { intro.hidden = false; }, 260);
  else intro.hidden = false;
  const limit = setTimeout(finish, 4200);
  const events = ['pointerdown', 'keydown', 'wheel', 'pagehide'];
  function skip() {
    done = true;
    clearTimeout(delay);
    clearTimeout(limit);
    document.removeEventListener('home:ready', finish);
    events.forEach(name => window.removeEventListener(name, skip, true));
    intro.remove();
  }
  function finish() {
    if (done) return;
    if (intro.hidden) return skip();
    done = true;
    clearTimeout(limit);
    // 本地瞬开也留一次翻页的起势。慢连接已经播完，立即交给首页。
    const lead = seen ? 0 : Math.max(0, 410 - (performance.now() - start));
    intro.style.setProperty('--lead', lead + 'ms');
    intro.classList.add('hi-exit');
    setTimeout(skip, lead + 430);
  }
  events.forEach(name => window.addEventListener(name, skip, {capture:true, passive:true}));
  <?php if ($homeScene === 'graphite'): ?>
  document.addEventListener('DOMContentLoaded', () => {
    const art = document.querySelector('.f-art img');
    if (art) art.decode().then(finish, finish);
    else finish();
  }, {once:true});
  <?php else: ?>
  document.addEventListener('home:ready', finish, {once:true});
  <?php endif; ?>
})();
</script>
