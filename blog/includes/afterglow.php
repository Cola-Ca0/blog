<?php
// 独立电台主题，只消费 index.php 已筛选的公开文章和站点资料。
$afE = static fn($value): string => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
$afAsset = static fn(string $path): string => $BASE . '/' . $path . '?v=' . filemtime(__DIR__ . '/../' . $path);
$afPost = static fn(array $p): string => $BASE . '/post/' . rawurlencode($p['slug']) . '?theme=afterglow';
$afTopic = static function(array $p): string {
    $category = $p['category'] ?: 'Notes';
    if ($category === 'Thought') return 'Journal';
    if (in_array($category, ['Security','CTF'], true)) {
        foreach ($p['tags'] ?? [] as $tag) {
            if (in_array(strtolower($tag), ['web','crypto','misc','web3'], true)) return ucfirst(strtolower($tag));
        }
    }
    return $category;
};
$afArticles = $afCollections = $afTitles = [];
foreach ($publishedAll as $p) {
    if (empty($p['collection'])) $afArticles[] = $p;
    else $afCollections[$p['collection']][] = $p;
}
foreach (jsonFileRead(__DIR__ . '/../collections.json') as $collection) {
    $afTitles[$collection['id']] = explode(' · ', $collection['title'], 2)[0];
}
$afHonors = jsonFileRead(__DIR__ . '/../honors.json');
$afChannels = [
    ['dusk', 'Sunset Drive', '102.4'],
    ['night', 'Lunar Drift', '88.8'],
    ['morning', 'Sea Breeze', '96.0'],
];
$afDusk = $afAsset('assets/images/afterglow-host-dusk.webp');
// 图集在网格中只取一次。先保留版面，临近视口时才把 picture 交给浏览器。
$afThumb = static function (string $tile, bool $qctf = false) use ($afE, $afAsset): void {
    $name = 'assets/images/afterglow-' . ($qctf ? 'qctf' : 'covers');
    // 每张文章卡片用图集的一个象限，实际所需宽度是卡片的两倍。
    $sizes = $qctf ? '(max-width:740px) 90vw, min(42vw,580px)' : '(max-width:740px) 180vw, min(58vw,770px)';
    $alt = $qctf ? 'Gura at a CRT with a cassette and CTF notes overlooking Hangzhou' : '';
    $image = '<img width="1774" height="887" decoding="async" fetchpriority="low" alt="' . $alt
        . '" src="' . $afE($afAsset($name . '.webp')) . '">';
    ?>
    <span class="af-thumb <?= $afE($tile) ?>">
      <template><picture>
        <source type="image/avif" sizes="<?= $sizes ?>"
                srcset="<?= $afE($afAsset($name . '-960.avif')) ?> 960w, <?= $afE($afAsset($name . '.avif')) ?> 1774w">
        <?= $image ?>
      </picture></template>
      <noscript><?= $image ?></noscript>
    </span>
    <?php
};
// 每盘磁带是一条连续音轨。请求参数只用于页面选曲，不参与磁盘路径拼接。
// 线上只登记正式发布范围（编号 1 与 2）；本机额外登记 Demo 与场景电台，线上永不登记。
$afTapes = [];
$afNarvik = null;
$afOrbitalRadio = null;
$afLocal = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)
    && preg_match('/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/iD', $_SERVER['HTTP_HOST'] ?? '');
if ($afLocal) {
    // 两个场景的本机试听不进入首页磁带列表或续播存档。
    $afTrack = 'assets/music/afterglow-orbital.mp3';
    if (is_file(__DIR__ . '/../' . $afTrack)) {
        $afOrbitalRadio = $afAsset($afTrack);
    }
    $afTrack = 'assets/music/afterglow-narvik.mp3';
    $afPath = __DIR__ . '/../' . $afTrack;
    if (is_file($afPath)) {
        $afNarvik = $afAsset($afTrack);
        if (PHP_SAPI === 'cli-server') {
            $afNarvik = $BASE . '/?theme=afterglow&af_audio=narvik&v=' . filemtime($afPath);
            if (($_GET['af_audio'] ?? null) === 'narvik') {
                require_once __DIR__ . '/afterglow-stream.php';
                afStreamPreview($afPath);
                return;
            }
        }
    }
}
$afRegistry = $afLocal ? [1 => '', 'demo' => '-02-demo', 2 => '-02'] : [1 => '', 2 => '-02'];
foreach ($afRegistry as $afNo => $afSuffix) {
    $afStem = 'assets/music/afterglow-mixtape' . $afSuffix;
    $afCuePath = __DIR__ . '/../' . $afStem . '.json';
    if (!is_file(__DIR__ . '/../' . $afStem . '.mp3') || !is_file($afCuePath)) continue;
    $afCues = jsonFileRead($afCuePath)['chapters'] ?? [];
    if (!is_array($afCues) || !$afCues || !array_is_list($afCues)) continue;
    $afLast = -1;
    foreach ($afCues as $cue) {
        if (!is_numeric($cue['at'] ?? null) || !is_finite((float) $cue['at'])
            || $cue['at'] <= $afLast || ($afLast < 0 && $cue['at'] != 0)
            || !is_string($cue['title'] ?? null)
            || !in_array($cue['scene'] ?? null, ['dusk','night','morning','sideb'], true)) {
            continue 2;
        }
        $afLast = $cue['at'];
    }
    $afFile = __DIR__ . '/../' . $afStem . '.mp3';
    $afVersion = filemtime($afFile);
    $afTapes[$afNo] = ['audio' => $afAsset($afStem . '.mp3'), 'chapters' => $afCues,
        'date' => gmdate('Y.m.d', $afVersion + 28800)];
    // PHP 内置预览服务直接返回静态 MP3 时忽略 Range。保留原始资源地址作为存档版本。
    if (PHP_SAPI === 'cli-server') {
        $afTapes[$afNo]['stream'] = $BASE . '/?theme=afterglow&af_audio=' . $afNo . '&v=' . $afVersion;
        if (($_GET['af_audio'] ?? null) === (string)$afNo) {
            require_once __DIR__ . '/afterglow-stream.php';
            afStreamPreview($afFile);
            return;
        }
    }
}
if (PHP_SAPI === 'cli-server' && isset($_GET['af_audio'])) {
    http_response_code(404);
    return;
}
?>
<!DOCTYPE html>
<html lang="en" data-scene="afterglow">
<head>
<?php
$pageTitle = "Cola's security blog · Afterglow";
$pageDesc = 'CTF write-ups, web security and notes from Cola_CaO.';
$fonts = 'code';
require __DIR__ . '/head.php';
require __DIR__ . '/reading-assets.php';
?>
<link rel="stylesheet" href="<?= $cssV('afterglow.css') ?>">
<style>
/* 低速连接先印一层小样。每组一份，和正文一起传输。 */
.af-home .af-thumb { --proof:url("data:image/webp;base64,<?= base64_encode(file_get_contents(__DIR__.'/../assets/images/afterglow-covers-preview.webp')) ?>") }
.af-home .af-qctf { --proof:url("data:image/webp;base64,<?= base64_encode(file_get_contents(__DIR__.'/../assets/images/afterglow-qctf-preview.webp')) ?>") }
</style>
<?php if ($afTapes): ?>
<link rel="stylesheet" href="<?= $cssV('afterglow-shelf.css') ?>">
<script defer src="<?= $afE($afAsset('js/afterglow-shelf.js')) ?>"></script>
<?php endif; ?>
<script defer src="<?= $afE($afAsset('js/afterglow-audio.js')) ?>"></script>
<script defer src="<?= $afE($afAsset('js/afterglow-sky.js')) ?>"></script>
<script defer src="<?= $afE($afAsset('js/afterglow.js')) ?>"></script>
<script defer src="<?= $afE($afAsset('js/afterglow-explore.js')) ?>"></script>
</head>
<body class="af-home" id="top">
<?php require __DIR__ . '/preloader.php'; require __DIR__ . '/background.php'; require __DIR__ . '/afterglow-art.php'; ?>
<a href="#articles" class="skip-link">Skip to articles</a>
<header class="af-bar">
  <div class="af-wrap af-toolbar">
    <a class="af-logo" href="#top" aria-label="Afterglow · Home"><?= $afIcon('radio') . $afWord('Afterglow') ?></a>
    <nav id="af-nav" aria-label="Main navigation">
      <a href="#top" aria-current="location">Home</a>
      <a href="#articles">Articles</a>
      <?php if ($afCollections): ?><a href="#collections">Collections</a><?php endif; ?>
      <a href="#projects">Projects</a>
      <a href="#about">About</a>
    </nav>
    <div class="af-tools">
      <?php if ($afTapes): ?>
      <button type="button" id="af-cabinet" aria-label="Tape shelf" aria-haspopup="dialog" title="Tape shelf"><?= $afIcon('tape') ?><span>Tapes</span></button>
      <?php endif; ?>
      <a href="#archive" data-archive aria-label="Search articles" title="Search articles (/)"><?= $afIcon('search') ?><kbd>/</kbd></a>
      <details class="af-themes">
        <summary aria-label="Choose theme"><?= $afIcon('themes') ?><span>Theme</span><?= $afIcon('down') ?></summary>
        <div><b aria-current="true"><?= $afIcon('radio') ?> Afterglow</b><a href="<?= $BASE ?>/">Graphite <?= $afIcon('up') ?></a><a href="<?= $BASE ?>/?theme=cloudline">Cloudline <?= $afIcon('up') ?></a>
          <button type="button" data-reading-open aria-haspopup="dialog">Reading list</button>
        </div>
      </details>
      <button id="af-menu" type="button" aria-controls="af-nav" aria-expanded="false" aria-label="Menu"><?= $afIcon('menu') . $afIcon('cross') ?></button>
    </div>
  </div>
</header>
<main>
  <section class="af-hero" aria-labelledby="af-name">
    <div class="af-scenery">
      <div class="af-frame">
        <img id="af-landscape" width="2172" height="724" fetchpriority="high" alt="Xiao Ke watches the sunset from the rooftop, a daisy and black ribbon in her long copper hair">
        <noscript><img width="2172" height="724" src="<?= $afE($afDusk) ?>" alt="Sunset at the rooftop radio station"></noscript>
        <script>
        // 主脚本未送达时仍保留可阅读的静态首页。
        document.addEventListener('DOMContentLoaded', () => {
          if (document.body.dataset.station) return;
          const image = document.getElementById('af-landscape');
          image.src = document.querySelector('[data-channel="dusk"]').dataset.cover;
          document.body.dataset.station = 'dusk';
          image.decode().finally(() => document.dispatchEvent(new Event('home:ready'))).catch(() => {});
        }, {once:true});
        </script>
        <canvas id="af-cord" width="340" height="460" data-src="<?= $afE($afAsset('assets/images/afterglow-cord.webp')) ?>" aria-hidden="true"></canvas>
        <canvas id="af-sky" width="1086" height="362" aria-hidden="true"></canvas>
        <a class="af-rail" href="<?= $BASE ?>/?theme=cloudline" aria-label="Board Cloudline" title="Cloudline · Train 07">
          <svg viewBox="0 0 58 8" shape-rendering="crispEdges" aria-hidden="true">
            <path fill="#211832" d="M0 1h56v2h2v5H0z"/>
            <path fill="#c05d51" d="M0 2h17v5H0zm19 0h17v5H19zm19 0h17v1h1v4H38z"/>
            <path fill="#ffe8a3" d="M1 3h3v2H1zm5 0h3v2H6zm5 0h4v2h-4zm9 0h3v2h-3zm5 0h3v2h-3zm5 0h4v2h-4zm9 0h3v2h-3zm5 0h3v2h-3zm6 0h5v2h-5zm6 2h2v1h-2z"/>
          </svg>
        </a>
        <a id="af-portal" href="<?= $BASE ?>/" aria-label="Return to Graphite" title="Into the Wired ↗" hidden></a>
      </div>
    </div>
    <div class="af-wrap af-stage">
      <div class="af-intro">
        <div class="af-place"><?= $afIcon('location') ?> Hangzhou, CN <i></i><button id="af-late" type="button" title="Tune to Midnight Local" aria-label="Midnight Local radio" aria-pressed="false"><time id="af-time"><?= gmdate('H:i:s', time()+28800) ?></time></button></div>
        <div class="af-title">
          <h1 id="af-name"><span class="af-sr">Cola_CaO</span><?= $afWord('Cola_CaO') ?></h1>
          <button id="af-flip" title="Flip the tape (B)" aria-label="Flip to side B" aria-pressed="false" data-channel="sideb" data-song="Homecoming" data-fm="Side B" data-cover="<?= $afE($afAsset('assets/images/afterglow-sideb.webp')) ?>" data-avif="<?= $afE($afAsset('assets/images/afterglow-sideb.avif')) ?>"><?= $afIcon('star') . $afIcon('star') ?></button>
        </div>
        <p class="af-sub"><span>&gt;</span> Cola's security blog<i aria-hidden="true"></i></p>
      </div>
      <div class="af-deck<?= $afTapes ? ' af-local' : '' ?>" role="group" aria-label="Afterglow radio" data-state="paused">
        <?php if ($afTapes): ?>
        <button type="button" id="af-mixtape" aria-label="Play Memory Tape" title="Play Memory Tape" aria-pressed="false">
          <span><?= $afIcon('tape') ?>Mixtape</span>
          <span><?= $afIcon('radio') ?>Radio</span>
        </button>
        <?php else: ?>
        <div class="af-cassette"><?= $afIcon('tape') ?></div>
        <?php endif; ?>
        <div class="af-track" aria-live="polite">
          <div class="af-song">
            <strong id="af-track">Sunset Drive</strong>
            <?php if ($afTapes): ?>
            <select id="af-chapters" aria-label="Memory Tape chapters" hidden></select>
            <?php endif; ?>
          </div>
          <small>
            <?php if ($afTapes): ?>
            <span class="af-tape-picker" hidden>
              <span id="af-tape-name"></span>
              <select id="af-tapes" aria-label="Choose a tape"<?= count($afTapes) < 2 ? ' disabled' : '' ?>>
                <?php foreach ($afTapes as $afNo => $afEntry): ?>
                <option value="<?= $afNo ?>" data-audio="<?= $afE($afEntry['audio']) ?>"
                        <?php if (isset($afEntry['stream'])): ?>data-stream="<?= $afE($afEntry['stream']) ?>"<?php endif; ?>
                        data-cues="<?= $afE(json_encode($afEntry['chapters'], JSON_UNESCAPED_UNICODE)) ?>"<?= $afNo === array_key_last($afTapes) ? ' selected' : '' ?>><?= $afNo === 'demo' ? 'Memory Tape 02 · Demo' : sprintf('Memory Tape %02d', $afNo) ?></option>
                <?php endforeach; ?>
              </select>
            </span>
            <?php endif; ?>
            <span id="af-frequency">FM 102.4</span>
            <span class="af-levels" aria-hidden="true"><?php foreach ([4,7,10,6,4,8,12,9,5,8,4,6] as $i=>$height): ?><i style="height:<?= $height ?>px;animation-delay:-<?= $i * 147 ?>ms"></i><?php endforeach; ?></span>
          </small>
        </div>
        <button id="af-prev" aria-label="Previous station" title="Previous station (←)"><?= $afIcon('next') ?></button>
        <button id="af-play" aria-label="Play radio" title="Play radio (K)"><?= $afIcon('play') . $afIcon('pause') ?></button>
        <button id="af-next" aria-label="Next station" title="Next station (→)"><?= $afIcon('next') ?></button>
        <div class="af-speaker">
          <button id="af-mute" aria-label="Mute" title="Mute"><?= $afIcon('volume') . $afIcon('muted') ?></button>
          <label><span class="af-sr">Volume</span><input id="af-volume" type="range" min="0" max="100" value="40"></label>
        </div>
        <?php if ($afTapes): ?>
        <div class="af-timeline" hidden>
          <span id="af-elapsed">0:00</span>
          <div><input type="range" id="af-seek" aria-label="Seek Memory Tape" min="0" max="1" step="0.1" value="0" disabled></div>
          <span id="af-duration">–:––</span>
          <button type="button" id="af-moment" title="Save this moment" aria-haspopup="dialog" aria-label="Save this moment"><svg class="af-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v14H3zM7 6l2-3h6l2 3"/><circle cx="12" cy="13" r="4"/></svg></button>
        </div>
        <audio id="af-recording" preload="none"></audio>
        <?php endif; ?>
        <p id="af-error" role="status"></p>
      </div>
    </div>
    <div class="af-presets" role="group" aria-label="Station presets">
      <?php foreach ($afChannels as $i => [$scene,$song,$frequency]): ?>
      <button type="button" aria-pressed="<?= $i ? 'false' : 'true' ?>" data-channel="<?= $scene ?>" data-song="<?= $song ?>" data-fm="<?= $frequency ?>" data-cover="<?= $afE($afAsset('assets/images/afterglow-host-' . $scene . '.webp')) ?>" data-avif="<?= $afE($afAsset('assets/images/afterglow-host-' . $scene . '.avif')) ?>" title="<?= $song ?>" aria-label="<?= $song ?>"></button>
      <?php endforeach; ?>
      <button id="af-motion" hidden aria-label="Pause scenery motion" title="Pause scenery motion" aria-pressed="false"><?= $afIcon('pause') . $afIcon('play') ?></button>
      <button id="af-focus" title="View scenery (F)" aria-label="View scenery" aria-pressed="false"><?= $afIcon('scene') ?></button>
      <button hidden id="af-explore" aria-haspopup="dialog" aria-label="探索 Another Side" title="探索 Another Side" type="button">
        <svg viewBox="0 0 20 20" width="19" height="19" fill="currentColor" aria-hidden="true" shape-rendering="crispEdges">
          <path fill-rule="evenodd" d="M6 1h8v1h2v2h2v2h1v8h-1v2h-2v2h-2v1H6v-1H4v-2H2v-2H1V6h1V4h2V2h2zm0 2v1H4v2H3v8h1v2h2v1h8v-1h2v-2h1V6h-1V4h-2V3z"/>
          <path d="M15 5l-3 7-7 3 3-7zm-6 4v2h2V9z" fill-rule="evenodd"/>
        </svg><span>Explore</span>
      </button>
    </div>
  </section>
  <div class="af-wrap af-sections">
    <section id="articles">
      <div class="af-heading">
        <h2><?= $afIcon('folder') ?>Latest posts</h2>
        <a href="#archive" data-archive>All articles <?= $afIcon('arrow') ?></a>
      </div>
      <div class="af-grid">
        <?php foreach (array_slice($afArticles, 0, 3) as $i=>$p):
            $afTile = ['web-file-upload'=>0,'web-php-features-1'=>1,'casual-talk'=>2][$p['slug']] ?? $i;
        ?>
        <a class="af-card" href="<?= $afE($afPost($p)) ?>">
          <?php $afThumb('tile-' . $afTile); ?>
          <div class="af-meta"><span><?= $afE($afTopic($p)) ?></span><time datetime="<?= $afE($p['date']) ?>"><?= $afE(str_replace('-','.',$p['date'])) ?></time></div>
          <h3 lang="zh-CN"><?= $afE($p['title']) ?> <?= $afIcon('up') ?></h3>
          <?php if ($p['summary'] !== ''): ?><p lang="zh-CN"><?= $afE($p['summary']) ?></p><?php endif; ?>
        </a>
        <?php endforeach; ?>
      </div>
    </section>
    <div class="af-columns">
      <?php if ($afCollections): ?>
      <section id="collections">
        <div class="af-heading"><h2><?= $afIcon('tape') ?>Collections</h2></div>
        <?php foreach ($afCollections as $id=>$items): ?>
        <div class="af-set">
          <a href="#archive" data-archive="<?= $afE($id) ?>" class="af-collection">
            <?php $afThumb($id === 'QCTF2026' ? 'af-qctf' : 'tile-3', $id === 'QCTF2026'); ?>
            <div><h3><?= $afE($afTitles[$id] ?? $id) ?></h3><span><?= count($items) ?> articles <?= $afIcon('arrow') ?></span></div>
          </a>
          <div class="af-breakdown">
            <?php foreach (array_count_values(array_map($afTopic,$items)) as $topic=>$n): ?>
            <a href="#archive" data-archive="<?= $afE($id) ?>" data-filter="<?= $afE($topic) ?>"><?= $afE($topic) ?> <span><?= $n ?></span></a>
            <?php endforeach; ?>
          </div>
        </div>
        <?php endforeach; ?>
      </section>
      <?php endif; ?>
      <section id="projects">
        <div class="af-heading"><h2><span aria-hidden="true">&gt;_</span> Projects</h2></div>
        <?php foreach ($projectsData as $pj):
          $url = trim((string)($pj['url'] ?? ''));
          $internal = str_starts_with($url,'/') && !str_starts_with($url,'//');
          $href = $internal ? $BASE . $url : (preg_match('~^https?://~i',$url) ? $url : '');
          $tag = $href === '' ? 'div' : 'a';
        ?>
        <<?= $tag ?> class="af-project"<?= $href ? ' href="' . $afE($href) . '"' . ($internal ? '' : ' target="_blank" rel="noopener"') : '' ?>>
          <h3><?= $afE($pj['title']) ?></h3>
          <small><?= $afE($pj['tags'][0] ?? '') ?></small>
          <?= $href ? $afIcon($internal ? 'arrow' : 'up') : '' ?>
          <p lang="zh-CN"><?= $afE($pj['description']) ?></p>
        </<?= $tag ?>>
        <?php endforeach; ?>
      </section>
    </div>
    <section id="about">
      <div class="af-heading"><h2><?= $afIcon('star') ?>About Cola_CaO</h2></div>
      <div class="af-columns">
        <div>
          <p lang="zh-CN"><?= nl2br($afE(trim($aboutJson['bio'] ?? ''))) ?></p>
          <div class="af-links"><a href="https://github.com/Cola-Ca0" rel="noopener" target="_blank">GitHub</a>
          <a href="mailto:cola_ca0@qq.com">Email</a><a href="https://space.bilibili.com/629007860" rel="noopener" target="_blank">Bilibili</a><a href="<?= $BASE ?>/feed.xml">RSS</a></div>
        </div>
        <div>
          <?php if ($afHonors): ?>
          <h3>Honors</h3>
          <?php foreach ($afHonors as $record): ?>
          <div class="af-award"><time><?= $afE($record['date']) ?></time><span lang="zh-CN"><?= $afE($record['title']) ?></span><b><?= $afE($record['rank']) ?></b></div>
          <?php endforeach; endif; ?>
          <?php if ($friendsData): ?>
          <h3>Friends</h3>
          <div class="af-links"><?php foreach ($friendsData as $friend): ?>
          <a href="<?= $afE($friend['url']) ?>" target="_blank" rel="noopener noreferrer"><?= $afE($friend['name']) ?> ↗</a>
          <?php endforeach; ?></div>
          <?php endif; ?>
        </div>
      </div>
    </section>
    <section id="archive" aria-labelledby="af-archive-title">
      <div class="af-heading"><h2 id="af-archive-title">All articles</h2><button aria-label="Close archive" id="af-close"><?= $afIcon('cross') ?></button></div>
      <div class="af-query">
        <label><?= $afIcon('search') ?><input type="search" id="af-search" aria-label="Search titles, tags and summaries" placeholder="Search titles, tags and summaries…" autocomplete="off"></label>
        <select id="af-group" aria-label="Collection"><option value="">All articles</option><option value="single">Standalone posts</option>
        <?php foreach ($afCollections as $id=>$items): ?>
        <option value="<?= $afE($id) ?>"><?= $afE($afTitles[$id] ?? $id) ?></option>
        <?php endforeach; ?></select>
      </div>
      <div class="af-topics" role="group" aria-label="Filter by topic">
        <button data-topic="" aria-pressed="true">All</button>
        <?php foreach (array_unique(array_map($afTopic, $publishedAll)) as $topic): ?>
        <button data-topic="<?= $afE($topic) ?>" aria-pressed="false"><?= $afE($topic) ?></button>
        <?php endforeach; ?>
      </div>
      <div id="af-found" role="status"></div>
      <div class="af-results">
      <?php foreach ($publishedAll as $p): ?>
        <a href="<?= $afE($afPost($p)) ?>" data-group="<?= $afE(($p['collection'] ?? '') ?: 'single') ?>" data-topic="<?= $afE($afTopic($p)) ?>" data-match="<?= $afE(implode(' ', $p['tags'] ?? []) . ' ' . $p['summary']) ?>">
          <time><?= $afE($p['date']) ?></time><b lang="zh-CN"><?= $afE($p['title']) ?></b><small><?= $afE($afTopic($p)) ?></small>
        </a>
      <?php endforeach; ?>
      </div>
    </section>
  </div>
</main>
<dialog id="af-library" aria-labelledby="af-archive-title"></dialog>
<?php require __DIR__ . '/afterglow-world.php'; ?>
<?php if ($afTapes) require __DIR__ . '/afterglow-shelf.php'; ?>
<footer class="af-wrap af-footer">
  <span>© <?= date('Y') ?> Cola_CaO · Cola's security blog</span>
  <nav aria-label="More"><a href="<?= $BASE ?>/">Graphite</a>
    <?php if ($isAdmin): ?><a href="<?= $BASE ?>/admin/editor.php">New post</a><?php endif; ?>
    <?php if ($isLoggedIn): ?><a href="<?= $BASE ?>/admin/account.php">Account</a><?php else: ?><a href="<?= $BASE ?>/login.php">Sign in</a><?php endif; ?>
    <a href="#top">Back to top ↑</a>
  </nav>
  <small><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">浙ICP备2026084546号-1</a> · <a href="https://beian.mps.gov.cn/#/query/webSearch?code=33010502013684" target="_blank" rel="noreferrer">浙公网安备33010502013684号</a></small>
</footer>
</body>
</html>
