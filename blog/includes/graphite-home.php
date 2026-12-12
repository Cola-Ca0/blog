<?php
/* Graphite 首页。期号由有公开文章的月份生成，散篇和合集使用同一批元数据。 */
$gCollection = is_string($_GET['collection'] ?? null) ? $_GET['collection'] : '';
$gCollMeta = [];
foreach (jsonFileRead(__DIR__ . '/../collections.json') as $gc) {
    if (empty($gc['id'])) continue;
    $gCollMeta[$gc['id']] = str_replace(' · WP 合集', ' · Write-ups', $gc['title'] ?? $gc['id']);
}
$gMonths = $gCollections = $gSingles = [];
foreach ($publishedAll as $p) {
    $month = substr((string) $p['date'], 0, 7);
    if (preg_match('/^\d{4}-(0[1-9]|1[0-2])$/D', $month)) $gMonths[$month][] = $p;
    $id = $p['collection'] ?? '';
    if ($id === '') $gSingles[] = $p;
    else $gCollections[$id][] = $p;
}
ksort($gMonths);
$months = array_keys($gMonths) ?: [date('Y-m')];
$issue = is_string($_GET['issue'] ?? null) && isset($gMonths[$_GET['issue']]) ? $_GET['issue'] : '';
$edition = $issue ?: end($months);
$pos = array_search($edition, $months, true);
$issueNo = sprintf('%02X', $pos + 1);
$issueUrl = static fn(int $i) => $BASE . '/?issue=' . $months[($i + count($months)) % count($months)];
$issueDate = date('M Y', strtotime($edition . '-01'));
// 首页保持 Gura 封面。往期按月份装订，即使补录更早的文章也不会串图。
$coverFor = static fn(string $month): array => match ($month) {
    '2026-09' => ['atri', 'ATRI', 'Atri from ATRI -My Dear Moments- reaching out above the waves'],
    '2026-10' => ['philia', 'Philia', 'Philia from Stella of the End gazing at a star above her hands'],
    '2026-11' => ['kotomi', 'Kotomi Ichinose', 'Kotomi Ichinose from CLANNAD looking up from an open book'],
    default => ['wired', 'Into the Wired', 'Gura resting on a CRT monitor between a ginkgo sprig and a utility pole'],
};
[$plate, $caption, $alt] = $coverFor($edition);
$isArchive = $gCollection !== '' || ($_GET['archive'] ?? '') === '1';
if ($gCollection !== '') {
    $entries = $gCollections[$gCollection] ?? [];
    $heading = $gCollMeta[$gCollection] ?? $gCollection;
} elseif ($isArchive) {
    $entries = $publishedAll;
    $heading = 'All Articles';
} elseif ($issue !== '') {
    $entries = $gMonths[$issue];
    $heading = 'In This Issue';
} else {
    $entries = array_slice($gSingles, 0, 5);
    $heading = 'Latest Articles';
}
$topicFor = static function (array $post): string {
    $category = trim($post['category'] ?? '') ?: 'Notes';
    if ($category === 'Thought') return 'Essays';
    if ($category === 'CTF' || $category === 'Security') {
        foreach ($post['tags'] ?? [] as $tag) {
            $key = strtolower($tag);
            if (in_array($key, ['web', 'crypto', 'misc', 'web3'], true)) return ucfirst($key);
        }
    }
    return $category;
};
$topics = array_count_values(array_map($topicFor, $entries));

$gProjects = $projectsData;
usort($gProjects, fn($a, $b) => strcmp((string) ($b['date'] ?? ''), (string) ($a['date'] ?? '')));
$gProjectDrawings = [
    'misc-dashouzi' => 'misc-dashouzi.svg',
    'cola-hub' => 'cola-hub.svg',
    'cyber-toolkit' => 'cyber-toolkit.svg',
    'lighthouse' => 'lighthouse.svg',
];

$gD = fn(string $s): string => str_replace('-', '.', substr($s, 0, 10));
$gE = fn(?string $s): string => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
$gBioLines = preg_split('/\R/u', trim((string) ($aboutJson['bio'] ?? '')));
$gBioLines = array_values(array_filter(array_map('trim', $gBioLines), fn($line) => $line !== ''));
$gBioHtml = [];
foreach ($gBioLines as $gBioLine) {
    $gBioText = $gE($gBioLine);
    $gBioHtml[] = str_contains($gBioLine, 'SUSCTF2026') ? '<strong>' . $gBioText . '</strong>' : $gBioText;
}
$gBioHtml = implode('<br>', $gBioHtml);
$artUrl = static fn(string $name): string => $BASE . '/assets/images/graphite/' . $name
    . '?v=' . filemtime(__DIR__ . '/../assets/images/graphite/' . $name);
$articleCount = static fn(int $n): string => $n . ($n === 1 ? ' article' : ' articles');
?>
<div class="g-home" lang="en">
  <?php $gNavContext = 'home'; require __DIR__ . '/graphite-nav.php'; ?>
  <?php if ($gMonths && !$isArchive) require __DIR__ . '/folio-issues.php'; ?>
  <main class="g-main">
    <?php if (!$isArchive): ?>
    <section class="f-cover" id="g-top" aria-label="Issue cover">
      <div class="f-copy">
        <div class="f-issue">
          <?php if ($gMonths): ?>
          <a href="<?= $issueUrl($pos) ?>#g-notes" title="Browse monthly issues" aria-haspopup="dialog" aria-controls="f-issues" data-open="f-issues">
            <span class="f-star" aria-hidden="true">✳</span> ISSUE 0x<?= $issueNo ?> <?= $icon('down') ?>
          </a>
          <i></i><time datetime="<?= $edition ?>"><?= $issueDate ?></time>
          <?php else: ?><span class="f-star" aria-hidden="true">✳</span> Graphite<?php endif; ?>
        </div>
        <h1 aria-label="Cola's security blog">Cola’s<br><em>security</em> blog</h1>
        <figure class="f-lyric">
          <blockquote><?= $gE($heroLine['text']) ?></blockquote>
          <figcaption>
            <svg viewBox="0 0 26 16" aria-hidden="true"><path d="M1 7v2m4-5v8m4-11v14m4-10v6m4-9v12m4-9v6m4-4v2"/></svg>
            <cite><?= $gE($heroLine['from']) ?></cite>
          </figcaption>
        </figure>
        <div class="f-social">
          <a href="https://github.com/Cola-Ca0" target="_blank" rel="noopener"><?= $icon('github') ?>GitHub</a>
          <a href="mailto:cola_ca0@qq.com"><?= $icon('mail') ?>Email</a>
          <a href="<?= $BASE ?>/feed.xml"><?= $icon('rss') ?>RSS</a>
        </div>
      </div>
      <figure class="f-figure">
        <div class="f-plate">
          <button type="button" class="f-art f-print" data-plate="<?= $plate ?>" aria-pressed="false" aria-label="<?= $gE($alt) ?>. Toggle ASCII art" title="Show ASCII art (A)" disabled>
            <img src="<?= $gE($artUrl($plate . '.webp')) ?>"
                 srcset="<?= $gE($artUrl($plate . '-768.webp')) ?> 768w, <?= $gE($artUrl($plate . '.webp')) ?> 1536w"
                 sizes="(max-width:700px) min(91vw,425px), min(46.41vw,604px)"
                 width="1536" height="1024" alt="<?= $gE($alt) ?>" fetchpriority="high">
            <canvas aria-hidden="true" width="1200" height="800"></canvas>
          </button>
          <?php if ($plate === 'wired'): ?>
            <a class="f-screen" href="<?= $BASE ?>/?theme=afterglow&amp;station=sideb" aria-label="Tune in to Afterglow · Side B" title="Afterglow · Side B">
              <?= $icon('signal') ?><span>Side B ↗</span>
            </a>
          <?php endif; ?>
        </div>
        <figcaption>
          <?php if (count($months) > 1): ?><a class="f-prev" href="<?= $issueUrl($pos - 1) ?>" aria-label="Previous issue" title="Previous issue (←)"><?= $icon('arrow') ?></a><?php endif; ?>
          <span><b>Fig. <?= sprintf('%02d', $pos + 1) ?></b> &nbsp;—&nbsp; <em><?= $caption ?></em></span>
          <?php if (count($months) > 1): ?><a class="f-next" href="<?= $issueUrl($pos + 1) ?>" aria-label="Next issue" title="Next issue (→)"><?= $icon('arrow') ?></a><?php endif; ?>
        </figcaption>
      </figure>
    </section>
    <?php else: ?>
    <div class="f-breadcrumb" id="g-top"><a href="<?= $BASE ?>/">← Home</a> / <?= $gCollection !== '' ? 'Collections' : 'Archive' ?></div>
    <?php endif; ?>

    <div class="f-index">
      <section id="g-notes" aria-labelledby="g-notes-h">
        <div class="f-heading">
          <h2 id="g-notes-h"><?= $gE($heading) ?></h2>
          <?php if (!$isArchive || $gCollection !== ''): ?>
          <a href="<?= $BASE ?>/?archive=1">All articles <?= $icon('arrow') ?></a>
          <?php else: ?><span><?= $articleCount(count($entries)) ?></span><?php endif; ?>
        </div>
        <?php if (count($topics) > 1 && ($isArchive || $issue)): ?>
        <div class="f-filters" role="group" aria-label="Filter by topic">
          <button type="button" data-topic="" aria-pressed="true">All <?= count($entries) ?></button>
          <?php foreach ($topics as $topic => $n): ?>
          <button type="button" data-topic="<?= $gE((string) $topic) ?>" aria-pressed="false"><?= $gE((string) $topic) ?> <?= $n ?></button>
          <?php endforeach; ?>
        </div>
        <?php endif; ?>
        <div class="f-list">
          <?php foreach ($entries as $p): ?>
          <a class="f-entry" data-topic="<?= $gE($topicFor($p)) ?>" href="<?= $gE($BASE . '/post/' . rawurlencode($p['slug'])) ?>">
            <time datetime="<?= $gE(substr($p['date'], 0, 10)) ?>"><?= $gE($gD($p['date'])) ?></time>
            <div lang="zh-CN"><h3><?= $gE($p['title']) ?></h3>
            <?php if (!$isArchive && empty($p['collection']) && $p['summary'] !== ''): ?><p><?= $gE($p['summary']) ?></p><?php endif; ?></div>
            <span><?= $gE($topicFor($p)) ?></span><?= $icon('up') ?>
          </a>
          <?php endforeach; ?>
          <?php if (!$entries): ?><p class="f-empty">No articles yet. <a href="<?= $BASE ?>/?archive=1">Browse all articles →</a></p><?php endif; ?>
        </div>
      </section>
      <aside id="g-topics" aria-label="Collections and issues">
        <?php if ($gCollections): ?>
        <div class="f-heading"><h2 id="g-topics-h">Collections</h2></div>
        <?php foreach ($gCollections as $id => $items): ?>
        <a class="f-collection" href="<?= $BASE ?>/?collection=<?= rawurlencode((string) $id) ?>">
          <span>
            <?php $parts = explode(' · ', $gCollMeta[$id] ?? (string) $id, 2); ?>
            <strong><?= $gE($parts[0]) ?></strong>
            <small><?php
              if (($parts[1] ?? '') === 'Write-ups') {
                  echo count($items) . (count($items) === 1 ? ' write-up' : ' write-ups');
              } else {
                  echo (isset($parts[1]) ? $gE($parts[1]) . ' · ' : '') . $articleCount(count($items));
              }
            ?></small>
            <?= $icon('arrow') ?>
          </span>
          <span class="f-print" data-plate="books" aria-hidden="true"
                style="--ink-art:url('<?= $gE($artUrl('plates-768.webp')) ?>');--paper-art:url('<?= $gE($artUrl('plates-paper-768.webp')) ?>')"></span>
        </a>
        <?php endforeach; endif; ?>
        <?php if ($gMonths): ?>
        <div class="f-heading f-past"><h2 id="f-issues-h">Issue Index</h2></div>
        <?php foreach (array_reverse($months, true) as $i => $month): ?>
        <a class="f-month" href="<?= $issueUrl($i) ?>" <?= $issue === $month ? 'aria-current="page"' : '' ?>>
          <span>0x<?= sprintf('%02X', $i + 1) ?></span>
          <time datetime="<?= $month ?>"><?= str_replace('-', ' / ', $month) ?></time>
          <small><?= $articleCount(count($gMonths[$month] ?? [])) ?></small>
        </a>
        <?php endforeach; endif; ?>
      </aside>
    </div>
    <?php if (count($gHonors) > 0): ?>
    <section class="g-sec" id="g-honors" aria-labelledby="g-honors-h">
      <div class="f-heading"><h2 id="g-honors-h">Honors</h2></div>
      <ul class="g-ledger g-honors">
        <?php foreach ($gHonors as $honor): ?>
        <li class="g-honor-row">
          <time datetime="<?= $gE($honor['date']) ?>"><?= $gE($gD($honor['date'])) ?></time>
          <div class="g-honor-body">
            <h3><?= $gE($honor['title']) ?></h3>
            <?php if (($honor['note'] ?? '') !== ''): ?>
            <p class="g-honor-note"><?= $gE($honor['note']) ?></p>
            <?php endif; ?>
          </div>
          <span class="g-honor-rank"><?= $gE($honor['rank']) ?></span>
        </li>
        <?php endforeach; ?>
      </ul>
    </section>
    <?php endif; ?>

    <section class="g-sec" id="g-works" aria-labelledby="g-works-h">
      <div class="f-heading"><h2 id="g-works-h">Projects</h2></div>
      <div>
        <?php foreach ($gProjects as $pj): ?>
        <?php
          $gUrl = (string) ($pj['url'] ?? '');
          $gTag = $gUrl !== '' ? 'a' : 'div';
          // 站内条目 (2026-11-23): url 以 / 开头表示站内页面, 用 $BASE 前缀且同标签页打开
          $gInternal = str_starts_with($gUrl, '/');
          $gHref = $gInternal ? $BASE . $gUrl : $gUrl;
          $gDrawing = $gProjectDrawings[$pj['id'] ?? ''] ?? null;
        ?>
        <<?= $gTag ?> class="g-work<?= $gDrawing !== null ? ' g-work-illustrated' : '' ?>"<?= $gTag === 'a' ? ' href="' . $gE($gHref) . '"' . ($gInternal ? '' : ' target="_blank" rel="noopener"') : '' ?>>
          <?php if ($gDrawing !== null): ?>
          <span class="g-work-drawing" aria-hidden="true">
            <img src="<?= $gE($artUrl($gDrawing)) ?>" width="128" height="92" alt="" loading="lazy">
          </span>
          <?php endif; ?>
          <div class="g-work-copy" lang="zh-CN">
            <h3><?= $gE((string) $pj['title']) ?></h3>
            <p><?= $gE((string) $pj['description']) ?></p>
          </div>
          <span class="g-meta"><?= $gE((string) ($pj['date'] ?? '')) ?><br><?= $gE($gInternal ? 'ENTER →' : ($gUrl !== '' ? 'OPEN SOURCE ↗' : (string) ($pj['note'] ?? 'LOCAL'))) ?></span>
        </<?= $gTag ?>>
        <?php endforeach; ?>
      </div>
    </section>

    <section class="g-sec" id="g-about" aria-labelledby="g-about-h">
      <div class="f-heading"><h2 id="g-about-h">About Cola_CaO</h2></div>
      <div class="g-about-grid">
        <div>
          <p lang="zh-CN"><?= $gBioHtml ?></p>
        </div>
        <div class="g-contact">
          <dl>
            <dt>EMAIL</dt><dd><a href="mailto:cola_ca0@qq.com">cola_ca0@qq.com</a></dd>
            <dt>GitHub</dt><dd><a href="https://github.com/Cola-Ca0" target="_blank" rel="noopener">Cola-Ca0 ↗</a></dd>
            <dt>Bilibili</dt><dd><a href="https://space.bilibili.com/629007860" target="_blank" rel="noopener">629007860 ↗</a></dd>
          </dl>
          <figure class="g-about-portrait">
            <img src="<?= $gE($artUrl('gura-sketch.webp')) ?>" width="640" height="640" alt="A sketch of Gawr Gura in her shark hoodie" loading="lazy">
            <figcaption><a href="https://hololive.hololivepro.com/en/talents/gawr-gura/" target="_blank" rel="noopener">Gawr Gura</a></figcaption>
          </figure>
        </div>
      </div>
    </section>

    <?php if (count($friendsData) > 0): ?>
    <section class="g-sec" id="g-friends" aria-labelledby="g-friends-h">
      <div class="f-heading"><h2 id="g-friends-h">Friends</h2></div>
      <ul class="g-friends">
        <?php foreach ($friendsData as $friend): ?>
        <?php $gFriendDetail = trim($friend['desc'] ?? '') !== '' ? $friend['desc'] : (string) parse_url($friend['url'], PHP_URL_HOST); ?>
        <li>
          <a class="g-friend" href="<?= $gE($friend['url']) ?>" target="_blank" rel="noopener noreferrer">
            <span class="g-friend-name"><?= $gE($friend['name']) ?></span>
            <span class="g-friend-detail"><?= $gE($gFriendDetail) ?></span>
            <span class="g-friend-arrow" aria-hidden="true">↗</span>
          </a>
        </li>
        <?php endforeach; ?>
      </ul>
    </section>
    <?php endif; ?>

    <div class="f-tail">
      <nav aria-label="Account">
        <?php if (!empty($isAdmin)): ?><a href="<?= $BASE ?>/admin/editor.php">New post</a><?php endif; ?>
        <?php if (!empty($isLoggedIn)): ?><a href="<?= $BASE ?>/admin/account.php">Account</a>
        <?php else: ?><a href="<?= $BASE ?>/login.php">Sign in</a><?php endif; ?>
        <a href="#g-top">Back to top ↑</a>
      </nav>
    </div>
    <?php require __DIR__ . '/graphite-foot.php'; ?>
  </main>
</div>
