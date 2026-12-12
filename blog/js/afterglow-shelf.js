/* 只用播放器已有的曲目和位置。查看别的盒带时不打断播放。 */
window.afterglowShelf = function (deck) {
  'use strict';
  function $(s) { return document.querySelector(s); }
  function stamp(t) { return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'); }
  function option(id) {
    return Array.from($('#af-tapes').options).find(function (o) { return o.value === id; });
  }
  var shelf = $('#af-shelf'), card = $('#af-card-maker'), selected, link;
  var labels = Array.from(shelf.querySelectorAll('[data-tape]'));
  var tracks = $('.as-tracks'), listen = $('.as-listen'), rewind = $('.as-rewind');
  [shelf,card].forEach(function (d) {
    d.querySelector('[data-dismiss]').onclick = function () { d.close(); };
    d.addEventListener('click', function (e) {
      var r = d.getBoundingClientRect();
      if (e.target === d && (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom)) d.close();
    });
  });
  function play(at) {
    shelf.close();
    deck.listen(selected, at);
  }
  function browse(label) {
    selected = label.dataset.tape;
    var cues = JSON.parse(option(selected).dataset.cues);
    var pos = deck.position(selected);
    var current = cues.reduce(function (j, cue, i) { return pos + .001 >= cue.at ? i : j; }, 0);
    labels.forEach(function (btn) { btn.setAttribute('aria-pressed', String(label === btn)); });
    shelf.dataset.selected = selected;
    $('.as-label').style.backgroundImage = 'url("' + label.dataset.art + '")';
    $('.as-label strong').textContent = label.querySelector('span').textContent;
    $('.as-label small span').textContent = label.querySelector('b').textContent;
    $('.as-message').textContent = label.dataset.note;
    $('.as-meta').textContent = label.dataset.date + '  /  COLA_CAO';
    $('.as-list-title small').textContent = cues.length + ' chapters';
    listen.textContent = pos > 0 ? 'Resume · ' + stamp(pos) : 'Play tape';
    if (selected === deck.current() && !$('#af-recording').paused) listen.textContent = 'Now playing';
    rewind.hidden = pos <= 0;
    tracks.replaceChildren();
    cues.forEach(function (cue, i) {
      var button = document.createElement('button');
      var time = document.createElement('time'), name = document.createElement('span');
      time.textContent = stamp(cue.at);
      name.textContent = cue.title;
      button.append(String(i + 1).padStart(2,'0'), name, time);
      if (i === current) button.setAttribute('aria-current','true');
      button.onclick = function () { play(cue.at); };
      tracks.appendChild(button);
    });
    tracks.scrollTop = tracks.children[current].offsetTop - tracks.clientHeight / 3;
  }
  labels.forEach(function (btn) { btn.onclick = function () { browse(btn); }; });
  listen.onclick = function () { play(deck.position(selected)); };
  rewind.onclick = function () { play(0); };
  $('#af-cabinet').onclick = function () {
    shelf.showModal();
    var id = deck.current() || $('#af-tapes').value;
    browse(labels.find(function (l) { return l.dataset.tape === id; }));
  };

  // 定格按下按钮时的场景和秒数，保存和复制使用同一时刻。
  var canvas = card.querySelector('canvas'), status = card.querySelector('[role=status]');
  var save = $('#af-save-art'), field = card.querySelector('input');
  $('#af-moment').onclick = function () {
    // 切点精确到毫秒，向下取整到十分之一秒会把刚切换的曲目分享成上一首。
    var id = deck.current(), seconds = Math.round(deck.position(id) * 1000) / 1000;
    var url = new URL(window.BLOG_BASE + '/', location.origin);
    url.searchParams.set('theme', 'afterglow');
    url.searchParams.set('tape', id);
    url.searchParams.set('at', seconds);
    link = field.value = url.href;
    field.hidden = true;
    status.textContent = 'Local playback · The link opens on this computer.';
    var ctx = canvas.getContext('2d');
    var title = $('#af-track').textContent;
    var chapter = $('#af-frequency').textContent;
    var art = $('#af-landscape');
    canvas.setAttribute('aria-label', title + ' · ' + stamp(seconds));
    ctx.fillStyle = '#171329';
    ctx.fillRect(0,0,1200,630);
    if (art.naturalWidth) ctx.drawImage(art,0,0,1200,400);
    if (document.body.dataset.station !== 'sideb') {
      var scale = 1200 / 2172;
      ctx.drawImage($('#af-cord'),1696*scale,480*scale,170*scale,230*scale);
    }
    var ink = getComputedStyle(document.body).getPropertyValue('--sun').trim();
    ctx.fillStyle = ink;
    ctx.fillRect(0,400,1200,6);
    ctx.font = 'bold 25px Consolas, monospace';
    ctx.fillText('AFTERGLOW  /  ' + option(id).textContent.toUpperCase(),52,466);
    ctx.textAlign = 'right';
    ctx.fillText(chapter + '    ' + stamp(seconds),1148,466);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffefd9';
    ctx.font = 'bold 54px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText(title,50,549,1090);
    ctx.fillStyle = '#aba1c4';
    ctx.font = '23px Consolas, monospace';
    ctx.fillText('Cola_CaO   /   Hangzhou, CN    ' + $('#af-time').textContent,52,598);
    card.showModal();
  };
  save.onclick = function () {
    canvas.toBlob(function (blob) {
      if (!blob) { status.textContent = 'Could not create the postcard.'; return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'Afterglow-' + new URL(link).searchParams.get('at') + '.png';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
    });
  };
  $('#af-copy-cue').onclick = function () {
    function manual() {
      field.hidden = false;
      field.select();
      status.textContent = 'Select and copy this local link.';
    }
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(link).then(function () { status.textContent = 'Link copied.'; }, manual);
  };
};
