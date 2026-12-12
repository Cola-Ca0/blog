<?php
// 本地音轨通过主播放器同一份清单选择，打开柜子不预加载音频。
$afLabels = [
    1      => ['01', 'First Light', 'morning', 'From the first bell to the last train home.'],
    'demo' => ['02 / Demo', 'Rough Cuts', 'night', 'An early sketch, kept for the little things that changed.'],
    2      => ['02', 'Somewhere, That Summer', 'dusk', 'For the summer we can still hear.'],
];
?>
<dialog id="af-shelf" aria-labelledby="af-shelf-title">
  <header class="as-head">
    <h2 id="af-shelf-title"><?= $afIcon('tape') ?> Tape shelf</h2>
    <button type="button" data-dismiss aria-label="Close tape shelf"><?= $afIcon('cross') ?></button>
  </header>
  <div class="as-picks" role="group" aria-label="Choose a cassette">
    <?php foreach ($afTapes as $number => $entry):
        [$label,$title,$scene,$message] = $afLabels[$number]; ?>
    <button type="button" data-tape="<?= $number ?>" data-art="<?= $afE($afAsset('assets/images/afterglow-'.$scene.'.webp')) ?>" data-date="<?= $entry['date'] ?>" data-note="<?= $afE($message) ?>" aria-pressed="false">
      <b><?= $label ?></b><span><?= $afE($title) ?></span>
    </button>
    <?php endforeach; ?>
  </div>
  <div class="as-body">
    <div class="as-sleeve">
      <div class="as-tape" aria-hidden="true">
        <i></i><i></i><i></i><i></i>
        <div class="as-label">
          <div><strong></strong><small>AF / <span></span></small></div>
          <div class="as-window"><i></i><b></b><i></i></div>
          <div class="as-print"><span>AFTERGLOW FM</span><span>STEREO</span></div>
        </div>
        <div class="as-base"><i></i><b></b><b></b><i></i></div>
      </div>
      <div class="as-copy">
        <p class="as-message"></p>
        <p class="as-meta"></p>
      </div>
      <div class="as-actions">
        <button type="button" class="as-listen"></button>
        <button type="button" class="as-rewind">From start</button>
      </div>
    </div>
    <div class="as-index">
      <div class="as-list-title"><span>Tracklist</span><small></small></div>
      <div class="as-tracks"></div>
    </div>
  </div>
</dialog>
<dialog id="af-card-maker" aria-labelledby="af-photo-title">
  <header class="as-head">
    <h2 id="af-photo-title">Now playing</h2>
    <button type="button" data-dismiss aria-label="Close postcard"><?= $afIcon('cross') ?></button>
  </header>
  <canvas width="1200" height="630" role="img"></canvas>
  <div class="as-actions"><button type="button" id="af-save-art">Save PNG</button><button type="button" id="af-copy-cue">Copy local link</button></div>
  <p role="status"></p>
  <input type="text" aria-label="Link to this moment" readonly hidden>
</dialog>
