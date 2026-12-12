<?php
/* Cloudline 阅读页。沿用公开文章目录及 graphite.js 的代码复制和章节高亮。 */
$lineQuery = '?theme=cloudline' . (($_GET['stop'] ?? '') === 'lab' ? '&amp;stop=lab' : '');
$lineHome = $BASE . '/' . $lineQuery;
$linePost = static fn(array $item): string =>
    $BASE . '/post/' . rawurlencode($item['slug']) . $lineQuery;
?>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='3' y='2' width='26' height='26' rx='6' fill='%23dc4936'/%3E%3Cpath fill='%23fcf9ee' d='M6 6h9v9H6zm11 0h9v9h-9zM7 20h4v4H7zm14 0h4v4h-4z'/%3E%3C/svg%3E">
<script defer src="<?= $BASE ?>/js/cloudline-reader.js?v=<?= filemtime(__DIR__ . '/../js/cloudline-reader.js') ?>"></script>
<link rel="stylesheet" href="<?= $cssV('cloudline-reader.css') ?>">
</head>
<body class="cl-reader" id="top">
  <a class="skip-link" href="#story">Skip to article</a>
  <header class="cr-bar" lang="en">
    <div class="cr-frame">
      <a href="<?= $lineHome ?>" class="cr-mark">
        <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
          <path d="M10 34l4-6m12 6-4-6m-11 4h14M12 5l6-4 6 4-6 4z"/>
          <rect x="6" y="7" width="24" height="22" rx="6" fill="currentColor" stroke="none"/>
          <path d="M9 17v-4q0-3 3-3h5v7zm10 0v-7h5q3 0 3 3v4z" stroke="none" fill="var(--cr-paper)"/>
          <g stroke="var(--cr-paper)"><path d="M7 20h22"/><circle cx="11" cy="24" r="1"/><circle cx="25" cy="24" r="1"/></g>
        </svg>
        Cloudline
      </a>
      <a class="cr-journal" href="<?= $lineHome ?>#journal">← Journal</a>
      <button id="cr-night" type="button" aria-label="Night reading" aria-pressed="false">
        <svg width="20" height="20" class="cr-day" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 10 11Z"/></svg>
        <svg width="20" height="20" class="cr-dark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>
        <span class="cr-day">Night</span><span class="cr-dark">Day</span>
      </button>
    </div>
    <div class="cr-progress" aria-hidden="true"></div>
  </header>

  <main class="cr-frame cr-layout">
    <header class="cr-intro">
      <div class="cr-kicker" lang="en">
        <strong><?= $gE($post['category'] ?: 'Notes') ?></strong>
        <time datetime="<?= $gE(substr($post['date'], 0, 10)) ?>"><?= $gE($gD($post['date'])) ?></time>
        <span><?= $gReadMin ?> min read</span>
        <?php if ($isAdmin): ?><a href="<?= $BASE ?>/admin/editor-article.php?slug=<?= rawurlencode($slug) ?>">Edit</a><?php endif; ?>
      </div>
      <h1><?= $gE($post['title']) ?></h1>
      <?php if ($post['summary'] !== ''): ?><p><?= $gE($post['summary']) ?></p><?php endif; ?>
      <div class="cr-byline" lang="en">
        <a href="<?= $lineHome ?>">Cola_CaO</a>
        <?php foreach ($post['tags'] ?? [] as $tag): ?><span>#<?= $gE($tag) ?></span><?php endforeach; ?>
      </div>
      <?php require __DIR__ . '/reading-tools.php'; ?>
    </header>

    <aside class="cr-side">
      <a class="cr-ticket" href="<?= $lineHome ?>#journal" aria-label="Return to the Cloudline journal">
        <svg viewBox="0 0 300 111" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 0h300v111H0z" fill="var(--cr-sky)"/>
          <circle class="cr-day" fill="#feebae" cx="229" cy="31" r="18"/>
          <g class="cr-dark" fill="#ffe6a3">
            <path d="M237 14a18 18 0 1 0 9 28 16 16 0 0 1-9-28Z"/>
            <path d="M85 13l1 4 4 1-4 1-1 4-1-4-4-1 4-1zm98 6 1 3 3 1-3 1-1 3-1-3-3-1 3-1zm87-5 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>
          </g>
          <g fill="var(--cr-cloud)">
            <path d="M0 24q11-5 19 2 16-20 32 2 14-2 16 8h16q6 0 8 4H0zM300 30q-18-7-31 9-11-2-18 7h-32l-12 5h93z"/>
            <path d="M0 68q26-12 41-2 39-17 54 0 31-10 42 5 18-6 29-3 21-13 34-1 26-21 48-8 16-5 24 2 12-10 28-7v57H0Z"/>
          </g>
          <path d="M0 80l18-7 6 1 19-9 16 12 24-8 26 17 122-8 24-10 15 2 23-8 7 3v46H0Z" fill="var(--cr-peak)"/>
          <path d="M0 74q36 0 73 19h117q66-4 110-20v38H0z" fill="var(--cr-hill)"/>
          <g stroke="var(--cr-rail)" stroke-width="1.4">
            <path d="M0 77l300 7M0 82l300 7M44 86V20m-7 8h24m-17 9 14-9m208 60V26m-16 7h23m-7 9-14-9"/>
            <path d="M0 31L58 28Q150 43 252 33L300 39" stroke-width=".85"/>
            <path d="M81 89v22m9-22v22m119-20v20m9-20v20m-185-27 10 20m203-17-10 18"/>
          </g>
          <g transform="translate(76 42) rotate(1.4)">
            <path d="M8 32h136v6H8zM4 3h144v5H4Z" fill="#183f4d"/>
            <path d="M52 3 64-6 76 3m24 0 12-8 12 8" stroke="#254957" stroke-width="1.5"/>
            <rect x="1" y="6" width="150" height="28" rx="3" fill="#c2452e"/>
            <path d="M1 23h150v3H1zM8 10h3v20H8zm131 0h3v20h-3z" fill="#f9e8bc"/>
            <path d="M17 10h13v10H17zm16 0h13v10H33zm16 0h13v10H49zm16 0h6v20h-6zm16 0h6v20h-6zm9 0h13v10H90zm16 0h13v10h-13zm16 0h12v10h-12z" fill="var(--cr-window)"/>
            <path d="M76 6v28" stroke="#722b27" stroke-width="2"/>
            <path d="M3 28h3v3H3zm142 0h3v3h-3z" fill="#fff1ae"/>
          </g>
          <path d="M0 94q21-7 57 5t84 12H0zm300-6q-33 4-61 15l-31 8h92z" fill="var(--cr-grass)"/>
          <g stroke="#f7d278" stroke-linecap="round" stroke-width="3"><path d="M16 101h1m10-3h1m16 7h1m219 0h1m14-8h1m12 5h1"/></g>
        </svg>
        <span><i>Cloudline</i><small><?= $gE($gFolio) ?></small></span>
      </a>
      <?php if ($gToc): ?>
      <details open class="g-toc">
        <summary>Contents</summary>
        <nav aria-label="Article contents">
          <?php foreach ($gToc as $item): ?>
          <a<?= $item['level'] === 3 ? ' class="cr-sub"' : '' ?> href="#<?= $item['id'] ?>"><?= $gE($item['text']) ?></a>
          <?php endforeach; ?>
        </nav>
      </details>
      <?php endif; ?>
    </aside>

    <article class="g-article" id="story"><?= $gBody ?></article>
    <footer class="cr-end" lang="en">
      <div><span>Updated <?= $gE($gD($gUpdated)) ?></span><a href="#top">Back to top ↑</a></div>
      <?php if ($gPrev || $gNext): ?>
      <nav aria-label="More articles">
        <?php if ($gPrev): ?><a href="<?= $gE($linePost($gPrev)) ?>">← Newer<b lang="zh-CN"><?= $gE($gPrev['title']) ?></b></a><?php endif; ?>
        <?php if ($gNext): ?><a class="cr-older" href="<?= $gE($linePost($gNext)) ?>">Older →<b lang="zh-CN"><?= $gE($gNext['title']) ?></b></a><?php endif; ?>
      </nav>
      <?php endif; ?>
    </footer>
  </main>
  <footer class="cr-frame cr-foot">
    <a href="<?= $lineHome ?>#journal">← Back to journal</a>
    <span>© <?= date('Y') ?> Cola_CaO · Cola's security blog</span>
    <span>
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">浙ICP备2026084546号-1</a> ·
      <a href="https://beian.mps.gov.cn/#/query/webSearch?code=33010502013684" target="_blank" rel="noreferrer">浙公网安备33010502013684号</a>
    </span>
  </footer>
</body>
</html>
