<?php
/* The same public month groups and covers drive the shelf and the full issues. */
$shelf = array_reverse($months, true);
?>
<dialog class="f-dialog" id="f-issues" aria-labelledby="f-issues-title">
  <div class="f-dialog-head">
    <strong id="f-issues-title"><span class="f-star" aria-hidden="true">✳</span> Issue archive</strong>
    <?php if (count($shelf) > 1): ?>
    <div class="f-turn" role="group" aria-label="Browse covers">
      <button type="button" data-step="-1" aria-label="Previous cover"><?= $icon('arrow') ?></button>
      <button type="button" data-step="1" aria-label="Next cover"><?= $icon('arrow') ?></button>
    </div>
    <?php endif; ?>
    <button type="button" data-close aria-label="Close issue archive"><?= $icon('close') ?></button>
  </div>
  <div class="f-shelf" role="tablist" aria-label="Monthly issues">
    <?php foreach ($shelf as $i => $month):
        [$cover, $name] = $coverFor($month);
        $stamp = strtotime($month . '-01');
    ?>
    <button type="button" role="tab" id="f-tab-<?= $month ?>" aria-controls="f-contents-<?= $month ?>"
            aria-selected="<?= $i === $pos ? 'true' : 'false' ?>" tabindex="<?= $i === $pos ? '0' : '-1' ?>">
      <span>0x<?= sprintf('%02X', $i + 1) ?> <time datetime="<?= $month ?>"><?= date('Y', $stamp) ?></time></span>
      <b><?= date('F', $stamp) ?></b>
      <img width="1536" height="1024" src="<?= $gE($artUrl($cover . '.webp')) ?>" alt="" loading="lazy">
      <em><?= $gE($name) ?></em>
    </button>
    <?php endforeach; ?>
  </div>
  <?php foreach ($shelf as $i => $month): ?>
  <div class="f-contents" role="tabpanel" id="f-contents-<?= $month ?>" aria-labelledby="f-tab-<?= $month ?>" <?= $i === $pos ? '' : 'hidden' ?>>
    <div class="f-summary">
      <h2><?= date('M Y', strtotime($month . '-01')) ?></h2>
      <span><?= $articleCount(count($gMonths[$month])) ?></span>
    </div>
    <?php foreach (array_slice($gMonths[$month], 0, 3) as $item): ?>
    <a class="f-headline" href="<?= $gE($BASE . '/post/' . rawurlencode($item['slug'])) ?>">
      <time datetime="<?= $gE(substr($item['date'], 0, 10)) ?>"><?= $gE(substr($item['date'], 8, 2)) ?></time>
      <span lang="zh-CN"><?= $gE($item['title']) ?></span><?= $icon('up') ?>
    </a>
    <?php endforeach; ?>
    <div class="f-issue-actions">
      <a href="<?= $issueUrl($i) ?>#g-notes">Read this issue <?= $icon('arrow') ?></a>
      <button type="button" data-copy-issue aria-live="polite">Copy link</button>
    </div>
  </div>
  <?php endforeach; ?>
</dialog>
