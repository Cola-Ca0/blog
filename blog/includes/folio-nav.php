<?php
/* 首页刊头。搜索与阅读页共用 graphite.js 和站内全文搜索。 */
?>
<svg width="0" height="0" class="f-sprites" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <symbol id="f-fin" viewBox="0 0 48 40">
    <path fill="currentColor" fill-rule="evenodd" d="M2 29C14 24 15 7 36 2c-6 8-4 17 3 25-7 4-11-6-20-2L9 29q-4 2-7 0Zm13-5c5-4 9-13 17-18-10 4-14 12-17 18Z"/>
    <path d="M3 34c8 4 15-8 24-4s12 5 18 1" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"/>
    <path fill="currentColor" d="M8 6q.7 6 6 6-5.3.5-6 6-.5-5.5-6-6 5.5 0 6-6ZM42 9q.7 4 4 4-3.5.5-4 4-.5-3.5-4-4 3.5 0 4-4Z"/>
  </symbol>
  <symbol id="f-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.1"/><path d="m16 16 5 5"/></symbol>
  <symbol id="f-term" viewBox="0 0 24 24"><path d="m3 5 7 7-7 7m9 0h9"/></symbol>
  <symbol id="f-themes" viewBox="0 0 24 24"><path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/></symbol>
  <symbol id="f-down" viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></symbol>
  <symbol id="f-bookmark" viewBox="0 0 24 24"><path d="M5 3h14v18l-7-5-7 5Z"/></symbol>
  <symbol id="f-signal" viewBox="0 0 24 24"><path d="M3 10v4m4.5-9v14M12 2v20m4.5-15v10M21 9v6"/></symbol>
  <symbol id="f-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.2 2.2m11.6 11.6L20 20M4 20l2.2-2.2M17.8 6.2 20 4"/></symbol>
  <symbol id="f-moon" viewBox="0 0 24 24"><path d="M21 14A9.4 9.4 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z"/></symbol>
  <symbol id="f-arrow" viewBox="0 0 24 24"><path d="M2 12h19m-7-7 7 7-7 7"/></symbol>
  <symbol id="f-up" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></symbol>
  <symbol id="f-close" viewBox="0 0 24 24"><path d="m5 5 14 14M5 19 19 5"/></symbol>
  <symbol id="f-menu" viewBox="0 0 24 24"><path d="M3 8h18M3 16h18"/></symbol>
  <symbol id="f-github" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.07c-3.06.67-3.7-1.29-3.7-1.29-.5-1.27-1.23-1.61-1.23-1.61-1-.68.08-.67.08-.67 1.1.08 1.69 1.13 1.69 1.13.98 1.68 2.57 1.2 3.2.92.1-.71.38-1.2.69-1.48-2.44-.28-5.01-1.22-5.01-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.03 1.13a10.5 10.5 0 0 1 5.5 0c2.1-1.43 3.02-1.13 3.02-1.13.6 1.51.22 2.63.11 2.91.7.77 1.13 1.75 1.13 2.95 0 4.22-2.57 5.15-5.02 5.42.39.34.74 1.01.74 2.04v3.04c0 .29.2.64.76.53A11 11 0 0 0 12 1Z"/></symbol>
  <symbol id="f-mail" viewBox="0 0 24 24"><rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/></symbol>
  <symbol id="f-rss" viewBox="0 0 24 24"><circle cx="5" cy="19" r="1.4" fill="currentColor"/><path d="M4 4a16 16 0 0 1 16 16M4 10.5a9.5 9.5 0 0 1 9.5 9.5"/></symbol>
</svg>
<?php
$icon = static fn(string $name): string => '<svg class="f-icon" aria-hidden="true"><use href="#f-' . $name . '"/></svg>';
?>
<header class="f-bar">
  <div class="f-bar-in">
    <a class="f-logo" href="<?= $BASE ?>/" aria-label="Cola_CaO · Home"><?= $icon('fin') ?>Cola_CaO</a>
    <nav class="f-nav" id="f-nav" aria-label="Main navigation">
      <a href="<?= $BASE ?>/" <?= !$isArchive ? 'aria-current="page"' : '' ?>>Home</a>
      <a href="#g-notes" <?= $isArchive && $gCollection === '' ? 'aria-current="page"' : '' ?>>Articles</a>
      <a href="#g-topics" <?= $gCollection !== '' ? 'aria-current="page"' : '' ?>>Collections</a>
      <a href="#g-works">Projects</a>
      <?php if ($gHonors): ?><a href="#g-honors">Honors</a><?php endif; ?>
      <a href="#g-about">About</a>
    </nav>
    <div class="f-tools">
      <button type="button" data-open="f-find" aria-label="Search articles" title="Search articles (/)"><?= $icon('search') ?><kbd>/</kbd></button>
      <button type="button" data-open="f-terminal" aria-label="Open terminal" title="Open terminal (Ctrl + K)"><?= $icon('term') ?></button>
      <details class="f-themes">
        <summary aria-label="Choose theme" title="Choose theme"><?= $icon('themes') ?></summary>
        <div>
          <b aria-current="true">Graphite <?= $icon('fin') ?></b>
          <a href="<?= $BASE ?>/?theme=afterglow">Afterglow <?= $icon('up') ?></a>
          <a href="<?= $BASE ?>/?theme=cloudline">Cloudline <?= $icon('up') ?></a>
          <button type="button" data-reading-open aria-haspopup="dialog">Reading list <?= $icon('bookmark') ?></button>
        </div>
      </details>
      <button type="button" class="f-mode" aria-label="Toggle light and dark mode" title="Toggle light and dark mode"><?= $icon('sun') . $icon('moon') ?></button>
      <button type="button" class="f-menu" aria-expanded="false" aria-label="Navigation menu" aria-controls="f-nav"><?= $icon('menu') . $icon('close') ?></button>
    </div>
  </div>
</header>
<dialog class="f-dialog" id="f-find" aria-labelledby="f-find-title">
  <div class="f-dialog-head">
    <strong id="f-find-title">Search articles</strong><button type="button" data-close aria-label="Close search"><?= $icon('close') ?></button>
  </div>
  <form class="g-search" role="search" method="dialog" onsubmit="return false;">
    <label><?= $icon('search') ?><input type="search" id="gSearchInput" aria-label="Full-text search" placeholder="Search all articles…" autocomplete="off" autofocus></label>
    <div class="g-search-results" id="gSearchResults" aria-live="polite"></div>
  </form>
  <p class="f-dialog-help"><span>↑ ↓ Select</span><span>Enter Open</span><span>Esc Close</span></p>
</dialog>
<dialog class="f-dialog" id="f-terminal" aria-labelledby="f-terminal-title">
  <div class="f-dialog-head">
    <strong id="f-terminal-title"><?= $icon('term') ?> cola@graphite ~</strong>
    <button type="button" data-close aria-label="Close terminal"><?= $icon('close') ?></button>
  </div>
  <div class="f-history" role="log" aria-label="Terminal output" tabindex="0"></div>
  <form class="f-prompt" method="dialog">
    <label for="f-command">guest@cola:~$</label>
    <input id="f-command" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Blog command" autofocus>
    <button type="submit" aria-label="Run command"><?= $icon('arrow') ?></button>
  </form>
</dialog>
