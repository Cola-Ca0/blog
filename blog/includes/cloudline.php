<?php
// Public station, independent of the reader's saved Graphite / legacy scene.
$clE = static fn($s): string => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
$clLab = ($_GET['stop'] ?? '') === 'lab';
$clLine = $BASE . '/?theme=cloudline';
$clAsset = static fn(string $s): string => $BASE . '/' . $s . '?v=' . filemtime(__DIR__ . '/../' . $s);
$clIcon = static function(string $name): string {
    $paths = [
        'sound' => 'M4 10v4m4-9v14m4-17v20m4-15v10m4-8v6',
        'fm' => 'M3 8 18 3M4 8h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2v-9q0-2 2-2ZM5 12h14m-4-1v2m-4 3.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm3 .5h5',
        'book' => 'M5 4h14v17H5zM9 4v9l3-2 3 2V4',
        'mute' => 'M3 10v4m4-8v12m4-15v18m4-12 6 6m0-6-6 6',
        'moon' => 'M21 14a9.35 9.35 0 1 1-11-11 9.2 9.2 0 0 0 11 11Z',
        'sun' => 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
        'layers' => 'm2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
        'pin' => 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
        'ticket' => 'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 5v2m0 4v2m0 4v2',
        'train' => 'M5 6q0-3 7-3t7 3v10q0 2-2 2H7q-2 0-2-2ZM5 11h14M12 4v6M8 14.5h.2m7.6 0h.2M8 18l-3 4m11-4 3 4M7 21h10',
        'left' => 'm14.5 6-6 6 6 6','right'=>'m9.5 6 6 6-6 6',
        'arrow'=>'M3 12h17m-7-7 7 7-7 7','out'=>'M5 19 19 5H7m12 0v12',
        'close'=>'m5 5 14 14M5 19 19 5','menu'=>'M2 7h20M2 16h20',
        'full'=>'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
        'exit'=>'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
        'camera'=>'M2 7h5l1.5-3h7L17 7h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
        'search'=>'M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0Zm-2 5 6 6',
        'orbit'=>'M9 8a4 4 0 1 0 6 0M5 10c-2 1-3 2-3 3 0 3 5 5 10 5s10-2 10-5c0-1-1-2-3-3m-9 5 3 3-3 3',
    ];
    return '<svg class="cl-i i-'.$name.'" aria-hidden="true" viewBox="0 0 24 24"><path d="'.$paths[$name].'"/></svg>';
};
$clGroups = [];
$clMonths = [];
foreach ($publishedAll as $item) {
    $group = ($item['collection'] ?? '') ?: ($item['category'] ?: 'Notes');
    $clGroups[$group] = ($clGroups[$group] ?? 0) + 1;
    $clMonth = substr((string)($item['date'] ?? ''), 0, 7);
    if (preg_match('/^\d{4}-(0[1-9]|1[0-2])$/D', $clMonth)) $clMonths[$clMonth] = true;
}
$clIssue = $clMonths ? max(array_keys($clMonths)) : '';
$clIssueName = sprintf('Issue 0x%02X', count($clMonths));
$clHonors = jsonFileRead(__DIR__ . '/../honors.json');
// AfterglowAudio.play 的编号和收音机面板上的频率顺序不同。
$clChannels = [
    1 => ['night', 'Lunar Drift', '88.8'],
    2 => ['morning', 'Sea Breeze', '96.0'],
    0 => ['dusk', 'Sunset Drive', '102.4'],
];
?>
<!DOCTYPE html>
<html lang="en" data-scene="cloudline" data-stop="<?= $clLab ? 'lab' : 'station' ?>">
<head>
<?php
$pageTitle = "Cola's security blog · Cloudline" . ($clLab ? ' · Relay 08' : '');
$pageDesc = 'Ride the Cloudline. CTF, web security and personal notes by Cola_CaO.';
$fonts = 'code';
require __DIR__ . '/head.php';
require __DIR__ . '/reading-assets.php';
?>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='3' y='2' width='26' height='26' rx='6' fill='%23dc4936'/%3E%3Cpath fill='%23fcf9ee' d='M6 6h9v9H6zm11 0h9v9h-9zM7 20h4v4H7zm14 0h4v4h-4z'/%3E%3C/svg%3E">
<link rel="stylesheet" href="<?= $cssV('cloudline.css') ?>">
<link rel="stylesheet" href="<?= $cssV('cloudline-lab.css') ?>">
<link rel="stylesheet" href="<?= $cssV('cloudline-hash.css') ?>">
<link rel="stylesheet" href="<?= $cssV('cloudline-fm.css') ?>">
<link rel="stylesheet" href="<?= $cssV('cloudline-travel.css') ?>">
<script defer src="<?= $clE($clAsset('js/afterglow-audio.js')) ?>"></script>
<?php foreach (['mesh','train','world','desk','lab','gl','audio','hash','dispatch','travel','station'] as $module): ?>
<script defer src="<?= $clE($clAsset('js/cloudline-'.$module.'.js')) ?>"></script>
<?php endforeach; ?>
</head>
<body class="cl-home" id="station">
<?php require __DIR__.'/preloader.php'; require __DIR__.'/background.php'; ?>
<a href="#journal" class="skip-link">Skip to journal</a>
<div class="cl-stage">
  <div class="cl-sky" aria-hidden="true">
    <?php foreach (['day'=>'sky', 'night-sky'=>'stars', 'city'=>'relay'] as $layer => $art): ?>
    <img id="cl-<?= $layer ?>" alt="" data-avif="<?= $clE($clAsset('assets/images/cloudline-'.$art.'.avif')) ?>"
         data-webp="<?= $clE($clAsset('assets/images/cloudline-'.$art.'.webp')) ?>">
    <?php endforeach; ?>
    <noscript><img src="<?= $clE($clAsset('assets/images/cloudline-'.($clLab ? 'relay' : 'sky').'.webp')) ?>" alt=""></noscript>
  </div>
  <div id="cl-print" role="img" aria-label="Cloudline · Sky railway">
    <img alt="" data-day="<?= $clE($clAsset('assets/images/cloudline-station.webp')) ?>"
         data-night="<?= $clE($clAsset('assets/images/cloudline-station-night.webp')) ?>"
         data-city="<?= $clE($clAsset('assets/images/cloudline-lab.webp')) ?>">
    <noscript><img src="<?= $clE($clAsset($clLab ? 'assets/images/cloudline-lab.webp' : 'assets/images/cloudline-station.webp')) ?>" alt=""></noscript>
  </div>
  <canvas id="cl-world" tabindex="0" aria-label="Cloudline station. Drag or use arrow keys to orbit. Plus and minus zoom. Home resets the camera."></canvas>
  <script>
  // 模块请求失败时也能看到车站。WebGL 可用时不请求备用插画。
  document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const poster = document.querySelector('#cl-print img');
    if (root.classList.contains('cl-live') || poster.hasAttribute('src')) return;
    const key = root.dataset.stop === 'lab' ? 'city' : root.dataset.night === '1' ? 'night' : 'day';
    const layer = document.getElementById(key === 'night' ? 'cl-night-sky' : 'cl-' + key);
    layer.src = layer.dataset.webp;
    poster.src = poster.dataset[key];
    Promise.allSettled([layer.decode(), poster.decode()]).then(() => document.dispatchEvent(new Event('home:ready')));
  }, {once:true});
  </script>
  <header class="cl-bar">
    <a href="#station" class="cl-mark" aria-label="Cola_CaO · Home">
      <svg viewBox="0 0 68 44" aria-hidden="true" fill="currentColor">
        <path d="M17 14H0l4 5h13zm0 7H6l4 5h7zm0 7h-5l5 5zm34-14h17l-4 5H51zm0 7h11l-4 5h-7zm0 7h5l-5 5z"/>
        <path d="m26 7 8-5 8 5-8 4zM29 34l-6 8m16-8 6 8m-20-3h18" stroke="currentColor" stroke-width="2.7" fill="none"/>
        <path fill-rule="evenodd" d="M19 16q0-7 7-7h16q7 0 7 7v12q0 6-6 6H25q-6 0-6-6zm4 5h10v-8h-6q-4 0-4 4zm12 0h10v-4q0-4-4-4h-6zM21 24h26v1.8H21zm6 5.5a2 2 0 1 0-4 0 2 2 0 1 0 4 0zm18 0a2 2 0 1 0-4 0 2 2 0 1 0 4 0z"/>
      </svg>Cola_CaO
    </a>
    <nav aria-label="Main navigation" id="cl-nav">
      <a href="#station" aria-current="page"><span class="cl-origin">Station</span><span class="cl-relay">Lab 08</span></a>
      <a href="#journal">Journal</a>
      <a href="#projects">Projects</a>
      <a href="#about">About</a>
    </nav>
    <div class="cl-tools">
      <button id="cl-sound" aria-pressed="false" title="Toggle music (M)" aria-label="Station music"><?= $clIcon('mute').$clIcon('sound') ?><span>Sound off</span></button>
      <button id="cl-tuner" type="button" aria-haspopup="dialog" title="Afterglow FM (R)" aria-label="Afterglow FM"><?= $clIcon('fm') ?></button>
      <button id="cl-night" aria-pressed="false" title="Day / night (N)" aria-label="Night sky"><?= $clIcon('moon').$clIcon('sun') ?></button>
      <details class="cl-themes">
        <summary title="Switch theme" aria-label="Switch theme"><?= $clIcon('layers') ?></summary>
        <div class="cl-pop">
          <b>Cloudline <?= $clIcon('train') ?></b>
          <a href="<?= $BASE ?>/?theme=afterglow">Afterglow <?= $clIcon('out') ?></a>
          <a href="<?= $BASE ?>/">Graphite <?= $clIcon('out') ?></a>
          <button type="button" data-reading-open aria-haspopup="dialog">Reading list <?= $clIcon('book') ?></button>
          <button type="button" data-board aria-haspopup="dialog">Weather &amp; rail <?= $clIcon('sun') ?></button>
        </div>
      </details>
      <button id="cl-menu" aria-controls="cl-nav" aria-expanded="false" aria-label="Menu"><?= $clIcon('menu').$clIcon('close') ?></button>
    </div>
  </header>
  <main class="cl-title">
    <div class="cl-loc"><span class="cl-origin"><?= $clIcon('pin') ?>Hangzhou, CN</span><span class="cl-relay"><?= $clIcon('sound') ?>Cloudline / Lab</span><i></i><button type="button" data-board aria-label="Hangzhou time, weather and departures" title="Weather &amp; departures (W)" aria-haspopup="dialog"><time id="cl-time"><?= gmdate('H:i',time()+8*3600) ?></time><?= $clIcon('right') ?></button></div>
    <h1 class="cl-origin">Cloudline<svg class="cl-trail" aria-hidden="true" viewBox="0 0 180 90" fill="none">
      <path d="M1 88C38 56 103 73 91 48S47 72 96 51Q120 40 135 23" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="5 6"/>
      <path d="m124 12 52-10-27 42-6-18 23-18-28 15zm18 17 3 10-6 4z" fill="currentColor"/>
    </svg></h1>
    <h1 class="cl-relay">Relay <em>08</em></h1>
    <p class="cl-origin">Cola’s security blog</p>
    <p class="cl-relay">Cola’s security lab</p>
    <div class="cl-actions">
      <a class="cl-origin" href="#journal"><?= $clIcon('ticket') ?>Open journal</a>
      <button class="cl-relay" id="cl-experiment" title="Open SHA-256 bit lab (H)"><svg class="cl-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h5l3-9 5 18 3-9h4"/></svg>Bit lab</button>
      <button class="cl-relay" id="cl-sign" title="Signed dispatch (D)"><svg class="cl-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg>Sign</button>
      <a class="cl-relay" id="cl-static-journal" href="#journal">Journal</a>
      <a data-trip title="Ride train 07 (T)" href="<?= $clLine . ($clLab ? '' : '&amp;stop=lab') ?>"><?= $clIcon('train') ?><span class="cl-origin">To lab</span><span class="cl-relay">Ride back</span></a>
    </div>
  </main>
  <div class="cl-journey" aria-live="polite">
    <span>07</span><i></i><strong>Relay 08</strong>
    <button id="cl-skip">Skip ride <?= $clIcon('arrow') ?></button>
  </div>
  <div class="cl-controls">
    <div class="cl-hint"><?= $clIcon('orbit') ?><span>Drag to orbit</span><i></i><span>Scroll to zoom</span></div>
    <div class="cl-views">
      <div class="cl-switch">
        <button id="cl-back" aria-label="Previous camera"><?= $clIcon('left') ?></button>
        <button id="cl-reset" title="Reset camera (Home)"><span><?= $clLab ? 'Lab deck' : 'Platform' ?></span></button>
        <button id="cl-next" aria-label="Next camera"><?= $clIcon('right') ?></button>
      </div>
      <button id="cl-shot" aria-label="Make a postcard" title="Make a postcard (P)"><?= $clIcon('camera') ?></button>
      <button id="cl-focus" aria-label="Scenic view" aria-pressed="false" title="Scenic view (F)"><?= $clIcon('full').$clIcon('exit') ?></button>
    </div>
  </div>
  <div id="cl-tip" hidden></div>
  <div id="cl-discover" hidden>
    <button type="button" class="cl-origin" aria-haspopup="dialog"><?= $clIcon('fm') ?>Tune in to Afterglow FM</button>
    <?php if ($clIssue): ?>
    <a class="cl-relay" href="<?= $BASE ?>/?issue=<?= $clE($clIssue) ?>#g-notes"><?= $clIcon('book') ?>Graphite · <?= $clIssueName ?><?= $clIcon('out') ?></a>
    <?php endif; ?>
  </div>
  <output id="cl-status" aria-live="polite"></output>
</div>
<dialog id="cl-receiver" aria-labelledby="cl-fm-title">
  <header><h2 id="cl-fm-title">Afterglow <i>FM</i></h2><span aria-hidden="true"></span><button type="button" aria-label="Close radio"><?= $clIcon('close') ?></button></header>
  <section aria-label="Tuner">
    <div class="cl-fm-display">
      <div class="cl-fm-dial" aria-hidden="true">
        <?php foreach (range(86, 106, 4) as $tick): ?><span><?= $tick ?></span><?php endforeach; ?>
      </div>
      <div class="cl-fm-screen" aria-live="polite"><strong></strong><span></span></div>
    </div>
    <button type="button" id="cl-fm-play" aria-label="Play radio" autofocus><svg class="cl-i" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3v18l15-9z"/></svg></button>
  </section>
  <div class="cl-presets" role="group" aria-label="Tune to a station">
    <?php foreach ($clChannels as $id => [$scene, $track, $freq]): ?>
    <button type="button" data-fm="<?= $id ?>" data-track="<?= $track ?>" data-frequency="<?= $freq ?>" data-link="<?= $BASE ?>/?theme=afterglow&amp;station=<?= $scene ?>"><b><?= $freq ?></b><?= $track ?></button>
    <?php endforeach; ?>
  </div>
  <footer>
    <button type="button" id="cl-fm-local"><?= $clIcon('train') ?>Station music</button>
    <a id="cl-fm-link" href="<?= $BASE ?>/?theme=afterglow">Open Afterglow <?= $clIcon('out') ?></a>
  </footer>
</dialog>
<?php require __DIR__ . '/cloudline-hash.php'; ?>
<dialog id="cl-dispatch" aria-labelledby="cd-title">
  <header><span>RELAY 08 &nbsp; / &nbsp; ECDSA · P-256</span><button type="button" aria-label="Close dispatch"><?= $clIcon('close') ?></button></header>
  <h2 id="cd-title">Signed dispatch</h2>
  <p>Sign a message. Change one letter at the other end and check whether the signature still matches.</p>
  <label for="cd-sender">01 &nbsp; Cloudline station</label>
  <div class="cd-line">
    <input id="cd-sender" type="text" maxlength="160" autocomplete="off" spellcheck="false" value="Last train leaves at 22:08.">
    <button id="cd-sign" type="button">Sign <?= $clIcon('arrow') ?></button>
  </div>
  <div class="cd-wire"><i></i><span>Signature</span></div>
  <code id="cd-seal">Waiting for a signed message…</code>
  <label for="cd-receiver">02 &nbsp; Relay 08</label>
  <div class="cd-line">
    <input id="cd-receiver" type="text" maxlength="160" autocomplete="off" spellcheck="false" disabled placeholder="Received message">
    <button type="button" id="cd-check" disabled>Verify <?= $clIcon('arrow') ?></button>
  </div>
  <output aria-live="polite">Sign the message to begin.</output>
  <footer><span>Local simulation · No message leaves this tab</span><button id="cd-reset" type="button">Reset</button></footer>
</dialog>
<dialog id="cl-board" aria-labelledby="cl-board-name">
  <form method="dialog"><strong id="cl-board-name">Cloudline Railway</strong><button aria-label="Close timetable"><?= $clIcon('close') ?></button></form>
  <p>Hangzhou · UTC+8 <time></time></p>
  <section aria-label="Next departures"><h2>To <span class="cl-origin">Relay 08</span><span class="cl-relay">Cloudline</span></h2>
    <div class="cl-times"><time></time><time></time><time></time></div>
    <small>Scenic timetable · Ride any time</small>
  </section>
  <div class="cl-climate">
    <p>Sky effects</p>
    <div role="group" aria-label="Sky effects">
      <?php foreach (['Clear','Rain','Snow','Meteors'] as $sky => $label): ?>
      <button type="button" data-sky="<?= $sky ?>" aria-pressed="<?= $sky ? 'false':'true' ?>"><?= $label ?></button>
      <?php endforeach; ?>
    </div>
    <small>Meteors bring out the night sky.</small>
  </div>
</dialog>
<dialog id="cl-postcard" aria-label="Your postcard">
  <canvas aria-label="A souvenir from Cloudline"></canvas>
  <img alt="Saved Cloudline postcard" hidden>
  <nav aria-label="Postcards on this device"></nav>
  <form method="dialog"><button>Back</button><button type="button" id="cl-keep" hidden>Keep here</button><a download="Cloudline.png">Download <?= $clIcon('arrow') ?></a></form>
  <output aria-live="polite"></output>
</dialog>
<div class="cl-overlay" id="cl-overlay">
  <a href="#station" tabindex="-1" class="cl-shade" aria-label="Return to station"></a>
  <div class="cl-drawer" role="region" aria-label="Station desk">
    <div class="cl-dhead">
      <a href="#station" id="cl-close"><?= $clIcon('left') ?><span class="cl-origin">Station</span><span class="cl-relay">Lab</span></a>
      <nav aria-label="Explore"><a href="#journal">Journal</a><a href="#projects">Projects</a><a href="#about">About</a></nav>
    </div>
    <section id="journal" class="cl-sheet">
      <h2>Journal</h2>
      <?php if ($clIssue): ?>
      <a class="cl-relay cl-issue" href="<?= $BASE ?>/?issue=<?= $clE($clIssue) ?>#g-notes"><?= $clIcon('book') ?> Graphite · <?= $clIssueName ?> <time><?= $clE($clIssue) ?></time><?= $clIcon('out') ?></a>
      <?php endif; ?>
      <div id="cl-atlas" class="cl-relay">
        <div class="cl-orbits" role="group" aria-label="Article map"></div>
        <div class="cl-entry"><small></small><a lang="zh-CN"></a><button type="button">Next signal <?= $clIcon('right') ?></button></div>
      </div>
      <label class="cl-search"><?= $clIcon('search') ?><input id="cl-search" type="search" placeholder="Search title, summary or tag…" aria-label="Search journal" autocomplete="off"></label>
      <div class="cl-groups" aria-label="Filter articles">
        <button aria-pressed="true" data-group="">All</button>
        <?php foreach ($clGroups as $name=>$count): ?>
        <button aria-pressed="false" data-group="<?= $clE($name) ?>"><?= $clE($name) ?></button>
        <?php endforeach; ?>
      </div>
      <p class="cl-count" aria-live="polite"><span><?= count($publishedAll) ?></span> entries</p>
      <div class="cl-list">
        <?php foreach ($publishedAll as $p):
          $group=($p['collection'] ?? '') ?: ($p['category'] ?: 'Notes');
        ?>
        <a href="<?= $BASE ?>/post/<?= rawurlencode($p['slug']) ?>?theme=cloudline<?= $clLab?'&amp;stop=lab':'' ?>" data-section="<?= $clE($group) ?>" data-key="<?= $clE(implode(' ', $p['tags'] ?? []).' '.$p['summary']) ?>">
          <small><?= $clE($group) ?> <time><?= $clE(substr($p['date'],0,10)) ?></time></small>
          <h3 lang="zh-CN"><?= $clE($p['title']) ?></h3>
          <?= $clIcon('arrow') ?>
        </a>
        <?php endforeach; ?>
      </div>
      <button id="cl-empty" hidden>Clear filters and show all entries</button>
    </section>
    <section id="projects" class="cl-sheet">
      <h2>Projects</h2>
      <div class="cl-list">
        <?php foreach ($projectsData as $project):
          $url=trim((string)($project['url'] ?? ''));
          $internal = str_starts_with($url,'/') && !str_starts_with($url,'//');
          $href = $internal ? $BASE . $url : (preg_match('~^https?://~i',$url) ? $url : '');
          $tag=$href ? 'a' : 'div'; ?>
        <<?= $tag ?><?= $href?' href="'.$clE($href).'"'.($internal?'':' target="_blank" rel="noopener"'):'' ?>>
          <small><?= $clE(implode(' · ', $project['tags'] ?? [])) ?></small>
          <h3><?= $clE($project['title']) ?></h3>
          <p lang="zh-CN"><?= $clE($project['description']) ?></p>
          <?= $href ? $clIcon('out') : '' ?>
        </<?= $tag ?>>
        <?php endforeach; ?>
      </div>
    </section>
    <section id="about" class="cl-sheet">
      <h2>Cola_CaO</h2>
      <p lang="zh-CN"><?= nl2br($clE(trim($aboutJson['bio'] ?? ''))) ?></p>
      <div class="cl-links">
        <a href="https://github.com/Cola-Ca0" rel="noopener" target="_blank">GitHub</a>
        <a href="mailto:cola_ca0@qq.com">Email</a>
        <a href="https://space.bilibili.com/629007860" rel="noopener" target="_blank">Bilibili</a>
        <a href="<?= $BASE ?>/feed.xml">RSS</a>
      </div>
      <?php if ($clHonors): ?>
      <h3>Honors</h3>
      <ol class="cl-honors">
        <?php foreach ($clHonors as $clHonor): ?>
        <li><time><?= $clE($clHonor['date']) ?></time><span lang="zh-CN"><?= $clE($clHonor['title']) ?><small><?= $clE($clHonor['note'] ?? '') ?></small></span><b><?= $clE($clHonor['rank']) ?></b></li>
        <?php endforeach; ?>
      </ol>
      <?php endif; ?>
      <?php if ($friendsData): ?>
      <h3>Friends</h3>
      <div class="cl-links">
        <?php foreach ($friendsData as $friend): ?>
        <a href="<?= $clE($friend['url']) ?>" rel="noopener" target="_blank"><?= $clE($friend['name']) ?> ↗</a>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
      <footer>© <?= date('Y') ?> Cola_CaO · Cola's security blog<br>
        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">浙ICP备2026084546号-1</a> ·
        <a href="https://beian.mps.gov.cn/#/query/webSearch?code=33010502013684" target="_blank" rel="noreferrer">浙公网安备33010502013684号</a>
      </footer>
    </section>
  </div>
</div>
</body>
</html>
