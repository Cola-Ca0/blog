<?php
// 入口只传递本站静态资源地址。探索、地图和电脑按首次使用加载。
$awFiles = [
    'style' => $cssV('afterglow-world.css'),
    'world' => $afAsset('js/afterglow-world.js'),
    'events' => $afAsset('js/afterglow-events.js'),
    'displays' => $afAsset('js/afterglow-displays.js'),
    'notes' => $afAsset('js/afterglow-notes.js'),
    'notesStyle' => $cssV('afterglow-notes.css'),
    'welcome' => $afAsset('js/afterglow-homecoming.js'),
    'festival' => $afAsset('js/afterglow-festival.js'),
    'outings' => $afAsset('js/afterglow-outings.js'),
    'scenery' => $afAsset('js/afterglow-scenery.js'),
    'nightline' => $afAsset('js/afterglow-nightline.js'),
    'liner' => $afAsset('js/afterglow-liner.js'),
    'orrery' => $afAsset('js/afterglow-orrery.js'),
    'trails' => $afAsset('js/afterglow-trails.js'),
    'wheel' => $afAsset('js/afterglow-wheel.js'),
    'festivalSky' => $afAsset('js/afterglow-festival-sky.js'),
    'starmap' => $afAsset('js/afterglow-starmap.js'),
    'cinema' => $afAsset('js/afterglow-cinema.js'),
    'cinemaStyle' => $cssV('afterglow-cinema.css'),
    'projection' => $afAsset('js/afterglow-projection.js'),
    'nocturne' => $afAsset('js/afterglow-nocturne.js'),
    'ticket' => $afAsset('js/afterglow-ticket.js'),
    'closeup' => $afAsset('js/afterglow-closeup.js'),
    'office' => $afAsset('js/afterglow-office.js'),
    'collection' => $afAsset('js/afterglow-collection.js'),
    'closeupStyle' => $cssV('afterglow-closeup.css'),
    'cat' => $afAsset('js/afterglow-housecat.js'),
    'whale' => $afAsset('js/afterglow-whale.js'),
    'camera' => $afAsset('js/afterglow-camera.js'),
    'cameraStyle' => $cssV('afterglow-camera.css'),
    'album' => $afAsset('js/afterglow-album.js'),
    'albumStyle' => $cssV('afterglow-album.css'),
    'sky' => $afAsset('js/afterglow-weather.js'),
    'bay' => $afAsset('assets/images/afterglow-bay.webp'),
    'chart' => $afAsset('js/afterglow-chart.js'),
    'coast' => $afAsset('js/afterglow-coast.js'),
    'carriage' => $afAsset('js/afterglow-carriage.js'),
    'passage' => $afAsset('js/afterglow-passage.js'),
    'dashboard' => $afAsset('js/afterglow-dashboard.js'),
    'city' => $afAsset('js/afterglow-city.js'),
    'nightshift' => $afAsset('js/afterglow-nightshift.js'),
    'far' => $afAsset('js/afterglow-far.js'),
    'passageFx' => $afAsset('js/afterglow-passage-fx.js'),
    'orbitalFx' => $afAsset('js/afterglow-orbital.js'),
    'orbitalScore' => $afAsset('js/afterglow-score.js'),
    'orbitalRadio' => $afOrbitalRadio,
    'front' => $afAsset('js/afterglow-front.js'),
    'squadron' => $afAsset('js/afterglow-squadron.js'),
    'orbitalAvif' => $afAsset('assets/images/afterglow-orbital.avif'),
    'orbitalWebp' => $afAsset('assets/images/afterglow-orbital.webp'),
    'narvikAvif' => $afAsset('assets/images/afterglow-narvik.avif'),
    'narvikWebp' => $afAsset('assets/images/afterglow-narvik.webp'),
    'cabinAvif' => $afAsset('assets/images/afterglow-cabin.avif'),
    'cabinWebp' => $afAsset('assets/images/afterglow-cabin.webp'),
    'cabinRadio' => $afNarvik,
    'winter' => $afAsset('js/afterglow-narvik.js'),
    'flyover' => $afAsset('js/afterglow-flyover.js'),
    'snowArmor' => $afAsset('assets/images/afterglow-snow-armor.webp'),
    'geofront' => $afAsset('js/afterglow-geofront.js'),
    'unit' => $afAsset('assets/images/afterglow-unit.webp'),
    'harbor' => $afAsset('js/afterglow-harbor.js'),
    'lyco' => $afAsset('js/afterglow-lyco.js'),
    'akiba' => $afAsset('js/afterglow-akiba.js'),
    'arcade' => $afAsset('js/afterglow-arcade.js'),
    'deck' => $afAsset('js/afterglow-deck.js'),
    'meter' => $afAsset('js/afterglow-meter.js'),
    'handover' => $afAsset('js/afterglow-handover.js'),
    'fuelAvif' => $afAsset('assets/images/afterglow-fuel.avif'),
    'fuelWebp' => $afAsset('assets/images/afterglow-fuel.webp'),
    'dutyAvif' => $afAsset('assets/images/afterglow-duty.avif'),
    'dutyWebp' => $afAsset('assets/images/afterglow-duty.webp'),
    'garageAvif' => $afAsset('assets/images/afterglow-garage.avif'),
    'garageWebp' => $afAsset('assets/images/afterglow-garage.webp'),
    'recordsAvif' => $afAsset('assets/images/afterglow-records.avif'),
    'recordsWebp' => $afAsset('assets/images/afterglow-records.webp'),
    'cafe' => $afAsset('js/afterglow-cafe.js'),
    'valley' => $afAsset('js/afterglow-valley.js'),
    'skyride' => $afAsset('js/afterglow-skyride.js'),
    'skyline' => $afAsset('assets/images/afterglow-skyline.webp'),
    'coastline' => $afAsset('assets/images/afterglow-coastline.webp'),
    'starlake' => $afAsset('assets/images/afterglow-starlake.webp'),
    'streetAvif' => $afAsset('assets/images/afterglow-street.avif'),
    'streetWebp' => $afAsset('assets/images/afterglow-street.webp'),
    'laneAvif' => $afAsset('assets/images/afterglow-lane.avif'),
    'laneWebp' => $afAsset('assets/images/afterglow-lane.webp'),
    'shrineAvif' => $afAsset('assets/images/afterglow-shrine.avif'),
    'shrineWebp' => $afAsset('assets/images/afterglow-shrine.webp'),
    'vistaAvif' => $afAsset('assets/images/afterglow-vista.avif'),
    'vistaWebp' => $afAsset('assets/images/afterglow-vista.webp'),
    'headland' => $afAsset('js/afterglow-headland.js'),
    'firefly' => $afAsset('js/afterglow-firefly.js'),
    'rocks' => $afAsset('js/afterglow-rocks.js'),
    'roadAvif' => $afAsset('assets/images/afterglow-road.avif'),
    'roadWebp' => $afAsset('assets/images/afterglow-road.webp'),
    'beaconAvif' => $afAsset('assets/images/afterglow-beacon.avif'),
    'beaconWebp' => $afAsset('assets/images/afterglow-beacon.webp'),
    'summitAvif' => $afAsset('assets/images/afterglow-summit.avif'),
    'summitWebp' => $afAsset('assets/images/afterglow-summit.webp'),
    'seaside' => $afAsset('js/afterglow-seaside.js'),
    'souvenirs' => $afAsset('js/afterglow-souvenirs.js'),
    'pierAvif' => $afAsset('assets/images/afterglow-pier.avif'),
    'pierWebp' => $afAsset('assets/images/afterglow-pier.webp'),
    'tideAvif' => $afAsset('assets/images/afterglow-tide.avif'),
    'tideWebp' => $afAsset('assets/images/afterglow-tide.webp'),
    'flat' => $afAsset('js/afterglow-flat.js'),
    'pixels' => $afAsset('js/afterglow-flat-pixels.js'),
    'flatStyle' => $cssV('afterglow-flat.css'),
    'flatAvif' => $afAsset('assets/images/afterglow-flat.avif'),
    'flatWebp' => $afAsset('assets/images/afterglow-flat.webp'),
    'figures' => $afAsset('assets/images/afterglow-figures.webp'),
    'selfie' => $afAsset('assets/images/afterglow-flat-photo.webp'),
    'crt' => $afAsset('js/afterglow-computer.js'),
    'screen' => $cssV('afterglow-computer.css'),
];
foreach (['tokyo', 'hangar', 'liyue', 'lyco', 'akiba', 'school', 'platform', 'dome', 'park',
          'grove', 'temple', 'hall', 'mailroom', 'shelf', 'highbay', 'listener',
          'teahouse', 'crossroads', 'overture', 'nighttrain', 'starroad', 'skywhale',
          'nebula', 'nightbay', 'liner', 'scorepaper', 'firegift', 'firecake', 'starprint',
          'letterset', 'newsstand', 'offering', 'sanctuary', 'workroom', 'nightdesk', 'homebay',
          'keepsakes-sea', 'keepsakes-city', 'keepsakes-home'] as $stop) {
    $awFiles[$stop . 'Avif'] = $afAsset('assets/images/afterglow-' . $stop . '.avif');
    $awFiles[$stop . 'Webp'] = $afAsset('assets/images/afterglow-' . $stop . '.webp');
}
unset($stop);
?>
<dialog id="af-world" lang="zh-CN" aria-labelledby="aw-place" data-files="<?= $afE(json_encode($awFiles)) ?>">
  <div class="aw-pan">
    <div class="aw-film">
      <img class="aw-picture" alt="" draggable="false">
      <canvas class="aw-weather" width="1086" height="362" aria-hidden="true"></canvas>
      <img class="aw-listener" alt="" draggable="false" hidden>
      <canvas class="aw-surf" hidden width="1200" height="471" aria-hidden="true"></canvas>
      <canvas class="aw-pixel" hidden aria-hidden="true"></canvas>
      <canvas class="aw-detail" width="320" height="256" hidden aria-hidden="true"></canvas>
      <div class="aw-points"></div>
    </div>
    <canvas class="aw-coast" hidden aria-hidden="true"></canvas>
    <canvas class="aw-carriage" hidden aria-hidden="true"></canvas>
    <div class="aw-scope" hidden aria-hidden="true">
      <span></span>
      <div class="aw-bay" hidden><canvas width="1024" height="512"></canvas></div>
    </div>
  </div>
  <div class="aw-hud">
    <header>
      <div><small id="aw-air">AFTERGLOW</small><h2 id="aw-place">Another Side</h2></div>
      <nav aria-label="探索">
        <button data-act="camera" aria-label="取景器" title="取景器 (C)" hidden><svg viewBox="0 0 24 24"><path d="M3 6h4l2-3h6l2 3h4v14H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 9h2"/></svg></button>
        <button data-act="map" aria-label="旅行地图" title="旅行地图 (M)"><svg viewBox="0 0 24 24"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/></svg><span>地图</span><b id="aw-count"></b></button>
        <button data-act="pause" aria-label="暂停动效" title="暂停动效"><svg viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="3"/></svg></button>
        <button data-act="exit" aria-label="退出探索" title="退出探索 (Esc)" autofocus><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5"/></svg></button>
      </nav>
    </header>
    <div class="aw-caption" role="status" aria-atomic="true"><strong></strong><p></p></div>
    <div class="aw-rail" hidden aria-hidden="true"><i></i></div>
    <div class="aw-controls"></div>
  </div>
  <div class="aw-overlay" hidden>
    <section class="aw-book" hidden aria-label="旅行地图">
      <header><div><small>AFTERGLOW / FIELD NOTES</small><h2>旅行地图</h2></div>
        <nav class="aw-pages" aria-label="地图分区" hidden>
          <button type="button" data-page="coast" aria-pressed="true">海岸</button>
          <button type="button" data-page="city" aria-pressed="false">城市</button>
          <button type="button" data-page="nightshift" aria-pressed="false" hidden>夜班</button>
          <button type="button" data-page="far" aria-pressed="false" hidden>远行</button>
          <button type="button" data-page="echo" aria-pressed="false" hidden>回响</button>
          <button type="button" data-page="nightline" aria-pressed="false" hidden>夜航</button>
          <button type="button" data-page="trails" aria-pressed="false" hidden>秘径</button>
        </nav>
        <span id="aw-progress"></span>
        <button data-act="back" aria-label="合上地图"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5"/></svg></button>
      </header>
      <div class="aw-sea"><canvas aria-hidden="true"></canvas><div class="aw-stops"></div></div>
      <footer><span></span><div>
        <button type="button" data-act="bag" hidden>旅行背包</button>
        <button type="button" data-act="notes" title="旅行手账 (J)">手账</button>
        <button type="button" data-act="album">相册</button>
      </div><span>选择已发现的地点传送</span></footer>
    </section>
    <div class="aw-machine" hidden></div>
    <section class="aw-visit" aria-label="合租日常" hidden></section>
    <section class="aw-cafe" aria-labelledby="aw-visit-title" hidden>
      <header><h2 id="aw-visit-title"></h2><button type="button">×</button></header>
      <canvas width="640" height="300" aria-hidden="true"></canvas>
      <p role="status"></p>
      <nav><button type="button"></button><button type="button"></button></nav>
    </section>
    <section class="aw-bag" aria-label="旅行背包" hidden></section>
    <section class="aw-notes" aria-label="旅行手账" hidden></section>
    <section class="aw-welcome" aria-label="回家欢迎会" hidden></section>
    <section class="aw-closeup" aria-labelledby="aw-closeup-title" hidden></section>
    <section class="aw-cinema" aria-label="夜航组曲" hidden></section>
    <section class="aw-camera" aria-label="取景器" hidden></section>
    <section class="aw-album" aria-label="旅行相册" hidden></section>
    <section class="aw-paper" aria-label="海湾邮报" hidden></section>
  </div>
</dialog>
