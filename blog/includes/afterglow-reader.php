<?php
/* 使用文章页共用的锚点、上下篇和阅读时长。代码复制及目录高亮由 graphite.js 绑定。 */
$radio = $BASE . '/?theme=afterglow';
$readerUrl = static fn(array $item): string =>
    $BASE . '/post/' . rawurlencode($item['slug']) . '?theme=afterglow';
?>
<link rel="stylesheet" href="<?= $cssV('afterglow-reader.css') ?>">
</head>
<body class="af-reader" id="top">
  <?php require __DIR__ . '/afterglow-art.php'; ?>
  <a class="skip-link" href="#story">Skip to article</a>
  <header class="ar-bar" lang="en">
    <div class="ar-frame">
      <a class="ar-brand" href="<?= $radio ?>" aria-label="Afterglow · Cola_CaO">
        <?= $afIcon('radio') . $afWord('Afterglow') ?><span> / Cola_CaO</span>
      </a>
      <a href="<?= $radio ?>#<?= ($_GET['from'] ?? '') === 'archive' ? 'archive' : 'articles' ?>">← Back to radio</a>
    </div>
    <div class="ar-progress" aria-hidden="true"></div>
  </header>

  <main class="ar-frame ar-grid">
    <header class="ar-intro">
      <p class="ar-meta" lang="en">
        <b><?= $gE($post['category'] ?: 'Notes') ?></b>
        <time datetime="<?= $gE(substr($post['date'], 0, 10)) ?>"><?= $gE($gD($post['date'])) ?></time>
        <span><?= $gReadMin ?> min read</span>
        <?php if ($isAdmin): ?><a href="<?= $BASE ?>/admin/editor-article.php?slug=<?= rawurlencode($slug) ?>">Edit</a><?php endif; ?>
      </p>
      <h1><?= $gE($post['title']) ?></h1>
      <?php if ($post['summary'] !== ''): ?><p class="ar-summary"><?= $gE($post['summary']) ?></p><?php endif; ?>
      <?php if ($post['tags']): ?>
      <ul class="ar-tags" aria-label="Tags">
        <?php foreach ($post['tags'] as $tag): ?><li>#<?= $gE($tag) ?></li><?php endforeach; ?>
      </ul>
      <?php endif; ?>
      <?php require __DIR__ . '/reading-tools.php'; ?>
    </header>
    <aside class="ar-side">
      <img class="ar-art" width="2172" height="724" alt="" src="<?= $BASE ?>/assets/images/afterglow-dusk.webp">
      <?php if ($gToc): ?>
      <details class="g-toc" open>
        <summary>Contents <span><?= count($gToc) ?></span></summary>
        <nav aria-label="Article contents">
          <?php foreach ($gToc as $item): ?>
          <a<?= $item['level'] === 3 ? ' class="ar-sub"' : '' ?> href="#<?= $item['id'] ?>"><?= $gE($item['text']) ?></a>
          <?php endforeach; ?>
        </nav>
      </details>
      <?php endif; ?>
    </aside>
    <article class="g-article" id="story"><?= $gBody ?></article>
    <footer class="ar-end" lang="en">
      <div class="ar-signoff">
        <span>Cola_CaO · Updated <?= $gE($gD($gUpdated)) ?></span>
        <a href="#top">Top ↑</a>
      </div>
      <?php if ($gPrev || $gNext): ?>
      <nav class="ar-more" aria-label="More articles">
        <?php if ($gPrev): ?><a href="<?= $gE($readerUrl($gPrev)) ?>">← Newer<b lang="zh-CN"><?= $gE($gPrev['title']) ?></b></a><?php endif; ?>
        <?php if ($gNext): ?><a class="ar-older" href="<?= $gE($readerUrl($gNext)) ?>">Older →<b lang="zh-CN"><?= $gE($gNext['title']) ?></b></a><?php endif; ?>
      </nav>
      <?php endif; ?>
    </footer>
  </main>
  <footer class="ar-frame ar-foot">
    <a href="<?= $radio ?>#articles">← Back to radio</a>
    <span>© <?= date('Y') ?> Cola_CaO · Cola's security blog</span>
    <span>
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">浙ICP备2026084546号-1</a> ·
      <a href="https://beian.mps.gov.cn/#/query/webSearch?code=33010502013684" target="_blank" rel="noreferrer">浙公网安备33010502013684号</a>
    </span>
  </footer>
</body>
</html>
