<?php
/* Graphite 首页。期号由有公开文章的月份生成，散篇和合集使用同一批元数据。 */
$gCollection = is_string($_GET['collection'] ?? null) ? $_GET['collection'] : '';
$gCollMeta = [];
foreach (jsonFileRead(__DIR__ . '/../collections.json') as $gc) {
    if (!empty($gc['id'])) $gCollMeta[$gc['id']] = $gc;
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
$plates = [
    ['cipher', 'The Cipher', '铜制密码轮与野花'],
    ['chest', 'Capture the Flag', '从宝箱中溢出的软盘与一把钥匙'],
    ['press', 'Keystrokes', '枫叶间的老式打字机'],
    ['wired', 'Into the Wired', 'Gura 趴在老式显示器上，身后是银杏枝和架空电线'],
];
// 首页保持 Gura 封面。往期按月份装订，即使补录更早的文章也不会串图。
[$plate, $caption, $alt] = $plates[match ($edition) {
    '2026-09' => 0, '2026-10' => 1, '2026-11' => 2, default => 3,
}];
$isArchive = $gCollection !== '' || ($_GET['archive'] ?? '') === '1';
if ($gCollection !== '') {
    $entries = $gCollections[$gCollection] ?? [];
    $heading = $gCollMeta[$gCollection]['title'] ?? $gCollection;
} elseif ($isArchive) {
    $entries = $publishedAll;
    $heading = '全部文章';
} elseif ($issue !== '') {
    $entries = $gMonths[$issue];
    $heading = '本期文章';
} else {
    $entries = array_slice($gSingles, 0, 5);
    $heading = '最新文章';
}
$topicFor = static function (array $post): string {
    $category = trim($post['category'] ?? '') ?: '笔记';
    if ($category === 'Thought') return '随笔';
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
$art = $BASE . '/assets/images/graphite/';
$folioHeading = static function (string $title, string $sub, string $id) use ($gE): void { ?>
    <h2 id="<?= $id ?>"><?= $gE($title) ?><small><?= $gE($sub) ?></small></h2>
<?php }; ?>
<div class="g-home">
  <?php $gNavContext = 'home'; require __DIR__ . '/graphite-nav.php'; ?>
  <main class="g-main">
    <?php if (!$isArchive): ?>
    <section class="f-cover" id="g-top" aria-label="期刊封面">
      <div class="f-copy">
        <div class="f-issue">
          <a href="<?= $issueUrl($pos) ?>#g-notes" title="阅读本期">
            <span class="f-star" aria-hidden="true">✳</span> ISSUE 0x<?= $issueNo ?>
          </a>
          <i></i><time datetime="<?= $edition ?>"><?= $issueDate ?></time>
        </div>
        <h1 aria-label="Cola's security blog">Cola’s<br><em>security</em> blog</h1>
        <p class="f-deck">网络安全学习笔记、CTF 题解与日常随笔。</p>
        <div class="f-social">
          <a href="https://github.com/Cola-Ca0" target="_blank" rel="noopener"><?= $icon('github') ?>GitHub</a>
          <a href="mailto:cola_ca0@qq.com"><?= $icon('mail') ?>Email</a>
          <a href="<?= $BASE ?>/feed.xml"><?= $icon('rss') ?>RSS</a>
        </div>
      </div>
      <figure class="f-figure">
        <div class="f-plate" style="--paper-art:url('<?= $art ?>wired-paper.webp')">
          <button type="button" class="f-art f-print" data-plate="<?= $plate ?>" aria-pressed="false" aria-label="<?= $gE($alt) ?>，切换 ASCII 字符画" title="切换 ASCII 字符画 (A)" disabled>
            <img src="<?= $art . ($plate === 'wired' ? 'wired' : 'plates') ?>.webp?v=2" width="1536" height="1024" alt="<?= $gE($alt) ?>" fetchpriority="high">
            <canvas aria-hidden="true" width="1200" height="800"></canvas>
          </button>
          <?php if ($plate === 'wired'): ?>
            <button type="button" data-open="f-terminal" class="f-screen" aria-label="从显示器进入终端" title="进入终端 (Ctrl + K)"></button>
          <?php endif; ?>
        </div>
        <figcaption>
          <?php if (count($months) > 1): ?><a class="f-prev" href="<?= $issueUrl($pos - 1) ?>" aria-label="上一期" title="上一期 (←)"><?= $icon('arrow') ?></a><?php endif; ?>
          <span><b>Fig. <?= sprintf('%02d', $pos + 1) ?></b> &nbsp;—&nbsp; <em><?= $caption ?></em></span>
          <?php if (count($months) > 1): ?><a class="f-next" href="<?= $issueUrl($pos + 1) ?>" aria-label="下一期" title="下一期 (→)"><?= $icon('arrow') ?></a><?php endif; ?>
        </figcaption>
      </figure>
    </section>
    <?php else: ?>
    <div class="f-breadcrumb" id="g-top"><a href="<?= $BASE ?>/">← 返回首页</a> / <?= $gCollection !== '' ? '合集' : '归档' ?></div>
    <?php endif; ?>

    <div class="f-index">
      <section id="g-notes" aria-labelledby="g-notes-h">
        <div class="f-heading">
          <?php $folioHeading($heading, $isArchive ? 'ARCHIVE' : 'WRITINGS', 'g-notes-h'); ?>
          <?php if (!$isArchive || $gCollection !== ''): ?>
          <a href="<?= $BASE ?>/?archive=1">全部文章 <?= $icon('arrow') ?></a>
          <?php else: ?><span><?= count($entries) ?> 篇</span><?php endif; ?>
        </div>
        <?php if (count($topics) > 1 && ($isArchive || $issue)): ?>
        <div class="f-filters" role="group" aria-label="按方向筛选">
          <button type="button" data-topic="" aria-pressed="true">全部 <?= count($entries) ?></button>
          <?php foreach ($topics as $topic => $n): ?>
          <button type="button" data-topic="<?= $gE((string) $topic) ?>" aria-pressed="false"><?= $gE((string) $topic) ?> <?= $n ?></button>
          <?php endforeach; ?>
        </div>
        <?php endif; ?>
        <div class="f-list">
          <?php foreach ($entries as $p): ?>
          <a class="f-entry" data-topic="<?= $gE($topicFor($p)) ?>" href="<?= $gE($BASE . '/post/' . rawurlencode($p['slug'])) ?>">
            <time datetime="<?= $gE(substr($p['date'], 0, 10)) ?>"><?= $gE($gD($p['date'])) ?></time>
            <div><h3><?= $gE($p['title']) ?></h3>
            <?php if (!$isArchive && empty($p['collection']) && $p['summary'] !== ''): ?><p><?= $gE($p['summary']) ?></p><?php endif; ?></div>
            <span><?= $gE($topicFor($p)) ?></span><?= $icon('up') ?>
          </a>
          <?php endforeach; ?>
          <?php if (!$entries): ?><p class="f-empty">这里暂时没有文章。<a href="<?= $BASE ?>/?archive=1">浏览全部文章 →</a></p><?php endif; ?>
        </div>
      </section>
      <aside id="g-topics" aria-label="合集与往期">
        <?php if ($gCollections): ?>
        <div class="f-heading"><?php $folioHeading('专题合集', 'COLLECTIONS', 'g-topics-h'); ?></div>
        <?php foreach ($gCollections as $id => $items): ?>
        <a class="f-collection" href="<?= $BASE ?>/?collection=<?= rawurlencode((string) $id) ?>">
          <span>
            <?php $parts = explode(' · ', $gCollMeta[$id]['title'] ?? (string) $id, 2); ?>
            <strong><?= $gE($parts[0]) ?></strong>
            <small><?= isset($parts[1]) ? $gE($parts[1]) . ' · ' : '' ?><?= count($items) ?> 篇</small>
            <?= $icon('arrow') ?>
          </span>
          <span class="f-print" data-plate="books"><img width="1536" height="1024" src="<?= $art ?>plates.webp?v=2" alt="" loading="lazy"></span>
        </a>
        <?php endforeach; endif; ?>
        <div class="f-heading f-past"><?php $folioHeading('往期索引', 'ISSUES', 'f-issues-h'); ?></div>
        <?php foreach (array_reverse($months, true) as $i => $month): ?>
        <a class="f-month" href="<?= $issueUrl($i) ?>" <?= $issue === $month ? 'aria-current="page"' : '' ?>>
          <span>0x<?= sprintf('%02X', $i + 1) ?></span>
          <time datetime="<?= $month ?>"><?= str_replace('-', ' / ', $month) ?></time>
          <small><?= count($gMonths[$month] ?? []) ?> 篇</small>
        </a>
        <?php endforeach; ?>
      </aside>
    </div>
    <?php if (count($gHonors) > 0): ?>
    <section class="g-sec" id="g-honors" aria-labelledby="g-honors-h">
      <div class="f-heading"><?php $folioHeading('竞赛荣誉', 'HONORS', 'g-honors-h'); ?></div>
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
      <div class="f-heading"><?php $folioHeading('个人项目', 'PROJECTS', 'g-works-h'); ?></div>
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
            <img src="<?= $gE($BASE . '/assets/images/graphite/' . $gDrawing) ?>" width="128" height="92" alt="" loading="lazy">
          </span>
          <?php endif; ?>
          <div class="g-work-copy">
            <h3><?= $gE((string) $pj['title']) ?></h3>
            <p><?= $gE((string) $pj['description']) ?></p>
          </div>
          <span class="g-meta"><?= $gE((string) ($pj['date'] ?? '')) ?><br><?= $gE($gInternal ? 'ENTER →' : ($gUrl !== '' ? 'OPEN SOURCE ↗' : (string) ($pj['note'] ?? 'LOCAL'))) ?></span>
        </<?= $gTag ?>>
        <?php endforeach; ?>
      </div>
    </section>

    <section class="g-sec" id="g-about" aria-labelledby="g-about-h">
      <div class="f-heading"><?php $folioHeading('关于可乐', 'ABOUT', 'g-about-h'); ?></div>
      <div class="g-about-grid">
        <div>
          <p><?= $gBioHtml ?></p>
        </div>
        <div class="g-contact">
          <dl>
            <dt>EMAIL</dt><dd><a href="mailto:cola_ca0@qq.com">cola_ca0@qq.com</a></dd>
            <dt>GitHub</dt><dd><a href="https://github.com/Cola-Ca0" target="_blank" rel="noopener">Cola-Ca0 ↗</a></dd>
            <dt>Bilibili</dt><dd><a href="https://space.bilibili.com/629007860" target="_blank" rel="noopener">629007860 ↗</a></dd>
          </dl>
          <figure class="g-about-portrait">
            <img src="<?= $gE($BASE . '/assets/images/graphite/gura-sketch.webp') ?>" width="640" height="640" alt="Gawr Gura 戴着鲨鱼兜帽的二创素描" loading="lazy">
            <figcaption><a href="https://hololive.hololivepro.com/en/talents/gawr-gura/" target="_blank" rel="noopener">Gawr Gura</a></figcaption>
          </figure>
        </div>
      </div>
    </section>

    <?php if (count($friendsData) > 0): ?>
    <section class="g-sec" id="g-friends" aria-labelledby="g-friends-h">
      <div class="f-heading"><?php $folioHeading('友链', 'FRIENDS', 'g-friends-h'); ?></div>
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
      <p><?= $gE($heroLine['text']) ?> <small>― <?= $gE($heroLine['from']) ?></small></p>
      <nav aria-label="账户">
        <?php if (!empty($isAdmin)): ?><a href="<?= $BASE ?>/admin/editor.php">写文章</a><?php endif; ?>
        <?php if (!empty($isLoggedIn)): ?><a href="<?= $BASE ?>/admin/account.php">账户</a>
        <?php else: ?><a href="<?= $BASE ?>/login.php">登录</a><?php endif; ?>
        <a href="#g-top">回到顶部 ↑</a>
      </nav>
    </div>
    <?php require __DIR__ . '/graphite-foot.php'; ?>
  </main>
</div>
