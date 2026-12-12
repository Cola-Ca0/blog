/* Afterglow · 电台与本地磁带共用一套播放控制，等用户主动播放。 */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.from(document.querySelectorAll(s)); };
  var root = document.documentElement, body = document.body;
  var menu = $('#af-menu'), nav = $('#af-nav'), themes = $('.af-themes');
  var clock = $('#af-time');
  function tick() {
    clock.textContent = new Date(Date.now() + 8 * 3600000).toISOString().slice(11, 19);
  }
  tick();
  setInterval(tick, 1000);

  function toggleMenu(open) {
    nav.classList.toggle('af-open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.onclick = function () { toggleMenu(!nav.classList.contains('af-open')); };
  document.addEventListener('click', function (ev) {
    if (!themes.contains(ev.target)) themes.open = false;
    if (!menu.contains(ev.target)) toggleMenu(false);
  });
  var links = all('#af-nav a');
  function markSection(id) {
    links.forEach(function (a) {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', function () {
    if (links.some(function (link) { return link.hash === location.hash; })) markSection(location.hash.slice(1));
  });
  if (window.IntersectionObserver) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id || 'top';
        // 两列在同一高度时让显式选择的入口优先。
        if ((id === 'collections' || id === 'projects') && window.matchMedia('(min-width:741px)').matches && $('#collections')) {
          id = location.hash === '#projects' ? 'projects' : 'collections';
        }
        markSection(id);
      });
    }, { rootMargin:'-70px 0px -62% 0px' });
    links.forEach(function (a) { observer.observe($(a.hash === '#top' ? '.af-hero' : a.hash)); });
  }

  var channels = all('.af-presets [data-channel]'), deck = $('.af-deck'), play = $('#af-play');
  var flip = $('#af-flip'), portal = $('#af-portal'), lastStation = 0;
  var landscape = $('#af-landscape'), focus = $('#af-focus');
  var error = $('#af-error'), volume = $('#af-volume'), mute = $('#af-mute');
  var audio = window.AfterglowAudio;
  var mix = $('#af-mixtape'), recording = $('#af-recording'), chapters = $('#af-chapters');
  var tapes = $('#af-tapes'), activeTape = '', positions = {};
  var seek = $('#af-seek'), timeline = $('.af-timeline'), tape = false, chapter = -1, pendingCue = null;
  var index = 0, savedVolume = 40, playing = false, tuneId = 0, soundId = 0;
  var key = window.BLOG_BASE + ':afterglow-channel';
  var descriptions = [
    landscape.alt,
    'A crescent moon above the rooftop, with the Milky Way over the city',
    'Gulls glide above the ocean in the morning light',
    'A shark plush rests on a CRT beside a tiny violin, a flower and a photo of the sea'
  ];

  function setPlayback(on) {
    var action = ++soundId;
    playing = on;
    // 播放期间在新页阅读，留住正在播放的电台。
    all('.af-card, .af-results a').forEach(function (link) {
      if (on) {
        link.target = '_blank';
        link.rel = 'noopener';
        link.title = 'Open in a new tab and keep listening';
      } else {
        link.removeAttribute('target');
        link.removeAttribute('rel');
        link.removeAttribute('title');
      }
    });
    play.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + (tape ? tapes.selectedOptions[0].textContent : 'radio'));
    play.title = play.getAttribute('aria-label') + ' (K)';
    deck.dataset.state = on ? 'loading' : 'paused';
    error.textContent = '';
    if (!on) {
      if (tape) recording.pause();
      else if (audio) audio.pause();
      return;
    }
    function failed() {
      if (action !== soundId) return;
      setPlayback(false);
      error.textContent = 'Audio unavailable. Press play to try again.';
    }
    if (!tape && !audio) { failed(); return; }
    var playback = tape ? recording.play() : audio.play(index);
    playback.then(function () {
      if (action === soundId) deck.dataset.state = 'playing';
    }, failed);
  }

  function showScene(channel) {
    var token = ++tuneId;
    if (channel.dataset.channel === body.dataset.station) return;
    var next = new Image();
    next.onload = function () {
      if (token !== tuneId) return;
      if (tape && landscape.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var old = landscape.cloneNode(false);
        old.removeAttribute('id');
        old.alt = '';
        old.className = 'af-dissolve';
        landscape.after(old);
        old.animate([{ opacity:1 }, { opacity:0 }], { duration:1150, fill:'forwards' }).onfinish = function () { old.remove(); };
      }
      landscape.src = next.src;
      landscape.alt = descriptions[channel === flip ? channels.length : channels.indexOf(channel)];
      body.dataset.station = channel.dataset.channel;
      portal.hidden = channel !== flip;
    };
    next.onerror = function () {
      if (token === tuneId) error.textContent = 'Scene unavailable. Try tuning again.';
    };
    next.src = channel.dataset.cover;
  }

  function tune(n) {
    var sideB = n === 'b';
    index = sideB ? channels.length : (n + channels.length) % channels.length;
    if (!sideB) lastStation = index;
    var channel = sideB ? flip : channels[index];
    if (tape) {
      recording.pause();
      tapeMode(false);
    }
    flip.setAttribute('aria-pressed', String(sideB));
    channels.forEach(function (btn) { btn.setAttribute('aria-pressed', String(btn === channel)); });
    $('#af-track').textContent = channel.dataset.song;
    $('#af-frequency').textContent = sideB ? channel.dataset.fm : 'FM ' + channel.dataset.fm;
    setPlayback(playing);
    try { sessionStorage.setItem(key, sideB ? 'b' : String(index)); } catch (e) {}
    showScene(channel);
  }

  // 各段共享同一音轨。读当前播放位置来换景，不靠定时器预测切点。
  function tapeMode(on) {
    tape = on;
    chapter = -1;
    chapters.hidden = timeline.hidden = tapes.parentNode.hidden = !on;
    mix.setAttribute('aria-pressed', String(on));
    mix.title = on ? 'Return to radio' : 'Play Memory Tape';
    mix.setAttribute('aria-label', mix.title);
    var prev = $('#af-prev'), next = $('#af-next'), noun = on ? 'chapter' : 'station';
    prev.setAttribute('aria-label', 'Previous ' + noun);
    next.setAttribute('aria-label', 'Next ' + noun);
    prev.title = 'Previous ' + noun + ' (←)';
    next.title = 'Next ' + noun + ' (→)';
  }
  // 第一版的标题有 Sketch 后缀，Luv(sic) 的分隔符也不同。
  function songName(label) {
    return label.replace(/ · Sketch$/, '').replace(' · Pt.', ' Pt.');
  }
  // 跨盘时保留各自进度。同一盘对比新旧编曲时，从同一首的开头听。
  function loadTape() {
    if (activeTape === tapes.value) return;
    var compare = (activeTape === '2' && tapes.value === 'demo') ||
      (activeTape === 'demo' && tapes.value === '2');
    var song = compare && chapters.options[chapter] ? songName(chapters.options[chapter].textContent) : '';
    if (activeTape) {
      positions[activeTape] = pendingCue !== null ? pendingCue : (recording.ended ? 0 : recording.currentTime);
      recording.pause();
    }
    var selected = tapes.selectedOptions[0];
    activeTape = selected.value;
    pendingCue = positions[activeTape] || 0;
    $('#af-tape-name').textContent = activeTape === 'demo' ? 'Demo 02' : 'Tape ' + activeTape.padStart(2, '0');
    chapters.setAttribute('aria-label', selected.textContent + ' chapters');
    chapters.replaceChildren();
    JSON.parse(selected.dataset.cues).forEach(function (cue) {
      if (song && songName(cue.title) === song) pendingCue = Number(cue.at);
      var option = new Option(cue.title, String(cue.at));
      option.dataset.scene = cue.scene;
      chapters.add(option);
    });
    seek.disabled = true;
    $('#af-duration').textContent = '–:––';
    all('.af-timeline i').forEach(function (tick) { tick.remove(); });
    recording.preload = 'metadata';
    recording.src = selected.dataset.audio;
  }
  function cueTape(on) {
    if (audio) audio.pause();
    loadTape();
    tapeMode(true);
    channels.concat(flip).forEach(function (btn) { btn.setAttribute('aria-pressed', 'false'); });
    updateTape();
    setPlayback(on);
  }
  function stamp(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  function updateTape() {
    if (!tape) return;
    var pos = pendingCue === null ? recording.currentTime : pendingCue, options = chapters.options, i = 0;
    while (i + 1 < options.length && pos + .001 >= Number(options[i + 1].value)) i++;
    if (chapter !== i) {
      chapter = chapters.selectedIndex = i;
      $('#af-track').textContent = chapters.title = options[i].textContent;
      $('#af-frequency').textContent = String(i + 1).padStart(2, '0') + '/' + String(options.length).padStart(2, '0');
      showScene($('[data-channel="' + options[i].dataset.scene + '"]'));
    }
    seek.value = pos;
    seek.style.setProperty('--played', (seek.disabled ? 0 : 100 * pos / seek.max) + '%');
    seek.setAttribute('aria-valuetext', stamp(pos));
    $('#af-elapsed').textContent = stamp(pos);
  }
  function jump(i) {
    var options = chapters.options, at = Number(options[(i + options.length) % options.length].value);
    if (!seek.disabled) recording.currentTime = at;
    else pendingCue = at;
    updateTape();
  }

  function setVolume(value) {
    if (value > 0) savedVolume = value;
    volume.value = String(value);
    mute.setAttribute('aria-pressed', String(!value));
    mute.title = value ? 'Mute' : 'Unmute';
    if (audio) audio.setVolume(value / 100);
    if (recording) recording.volume = value / 100;
  }
  volume.oninput = function () { setVolume(Number(volume.value)); };
  mute.onclick = function () { setVolume(Number(volume.value) ? 0 : savedVolume); };
  play.onclick = function () { setPlayback(!playing); };
  $('#af-prev').onclick = function () { if (tape) jump(chapter - 1); else tune(index - 1); };
  $('#af-next').onclick = function () { if (tape) jump(chapter + 1); else tune(index === channels.length ? 0 : index + 1); };
  flip.onclick = function () { tune(!tape && index === channels.length ? lastStation : 'b'); };
  channels.forEach(function (btn, i) { btn.onclick = function () { tune(i); }; });
  try {
    var previous = sessionStorage.getItem(key);
    if (previous === 'b') tune('b');
    else if (Number(previous) && channels[Number(previous)]) tune(Number(previous));
  } catch (e) {}
  if (mix) {
    recording.volume = Number(volume.value) / 100;
    mix.onclick = function () {
      if (tape) tune(index === channels.length ? 'b' : index);
      else cueTape(true);
    };
    tapes.onchange = function () { cueTape(playing); };
    chapters.onchange = function () { jump(chapters.selectedIndex); };
    seek.oninput = function () { recording.currentTime = Number(seek.value); updateTape(); };
    recording.ontimeupdate = updateTape;
    recording.onloadedmetadata = function () {
      if (!Number.isFinite(recording.duration) || !recording.duration) return;
      if (pendingCue !== null) {
        if (pendingCue > 0) recording.currentTime = pendingCue;
        pendingCue = null;
      }
      seek.max = recording.duration;
      seek.disabled = false;
      $('#af-duration').textContent = stamp(recording.duration);
      all('#af-chapters option').slice(1).forEach(function (cue) {
        if (Number(cue.value) >= recording.duration) return;
        var tick = document.createElement('i');
        tick.style.left = (100 * cue.value / recording.duration) + '%';
        seek.parentNode.appendChild(tick);
      });
      updateTape();
    };
    recording.onended = function () { if (tape) setPlayback(false); };
    var query = new URLSearchParams(location.search), cue = Number(query.get('cue')), requested = query.get('tape');
    if (all('#af-tapes option').some(function (opt) { return opt.value === requested; })) {
      tapes.value = requested;
      cueTape(false);
      if (Number.isInteger(cue) && cue > 0 && cue <= chapters.length) jump(cue - 1);
    }
  }

  var readingPosition = 0;
  function setFocus(on) {
    if (on) readingPosition = window.scrollY;
    root.classList.toggle('af-focus', on);
    focus.setAttribute('aria-pressed', String(on));
    focus.setAttribute('aria-label', on ? 'Leave scenery' : 'View scenery');
    focus.title = focus.getAttribute('aria-label') + ' (F)';
    focus.focus({preventScroll:true});
    if (!on) window.scrollTo({top:readingPosition, behavior:'instant'});
  }
  focus.onclick = function () { setFocus(!root.classList.contains('af-focus')); };

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var lights = $('.af-lights');
    // 只点亮天空与塔尖，不挪动原画。
    [[8,12],[24,9],[32,15],[42,7],[40,29],[13,32],[3,42],[65,45],[49,72]].forEach(function (xy,i) {
      var light = document.createElement('i');
      light.style.cssText = 'left:'+xy[0]+'%;top:'+xy[1]+'%;animation-delay:-'+(i * .76)+'s';
      lights.appendChild(light);
    });
  }

  // 复用服务端文章索引。无脚本时在页面末尾提供普通链接。
  var library = $('#af-library'), search = $('#af-search'), group = $('#af-group');
  var rows = all('.af-results a'), topics = all('.af-topics button'), topic = '';
  var results = $('.af-results');
  rows.forEach(function (item) {
    item.dataset.match = (item.textContent + ' ' + item.dataset.match).toLowerCase();
  });
  function filter() {
    var query = search.value.trim().toLowerCase().split(/\s+/);
    var matches = 0, available = new Set();
    rows.forEach(function (item) {
      var data = item.dataset;
      var inGroup = !group.value || group.value === data.group;
      if (inGroup) available.add(data.topic);
      item.hidden = !inGroup || (topic && topic !== data.topic) ||
        !query.every(function (s) { return data.match.includes(s); });
      if (!item.hidden) matches++;
    });
    topics.forEach(function (btn) {
      btn.hidden = !!btn.dataset.topic && !available.has(btn.dataset.topic);
      btn.setAttribute('aria-pressed', String(btn.dataset.topic === topic));
    });
    results.scrollTop = 0;
    $('#af-found').textContent = matches ? matches + (matches === 1 ? ' article' : ' articles') : 'No matches. Try another keyword or topic.';
  }
  function openLibrary(collection, filterTopic) {
    search.value = '';
    group.value = collection || '';
    topic = filterTopic || '';
    filter();
    library.showModal();
    search.focus();
  }
  if (library.showModal) {
    library.appendChild($('#archive'));
    all('[data-archive]').forEach(function (btn) {
      btn.onclick = function (ev) {
        ev.preventDefault();
        openLibrary(btn.dataset.archive, btn.dataset.filter);
      };
    });
    $('#af-close').onclick = function () { library.close(); };
    library.onclick = function (ev) {
      if (ev.target !== library) return;
      var b = library.getBoundingClientRect();
      if (ev.clientX < b.left || ev.clientX > b.right || ev.clientY < b.top || ev.clientY > b.bottom) library.close();
    };
  }
  topics.forEach(function (btn) {
    btn.onclick = function () { topic = btn.dataset.topic; filter(); };
  });
  search.oninput = filter;
  group.onchange = function () { topic = ''; filter(); };
  library.onkeydown = function (e) {
    if (e.isComposing) return;
    var visible = rows.filter(function (row) { return !row.hidden; });
    if (e.target === search && e.key === 'Enter' && visible.length) {
      e.preventDefault();
      visible[0].click();
    }
    if (e.target !== search && !results.contains(e.target)) return;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    var next = visible.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
    if (next < 0) search.focus();
    else if (visible[next]) visible[next].focus();
  };
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || library.open) return;
    if (e.key === 'Escape') {
      themes.open = false;
      toggleMenu(false);
      if (root.classList.contains('af-focus')) setFocus(false);
      return;
    }
    if (e.target.matches('input,select,textarea,[contenteditable]')) return;
    if (e.key === '/' && library.showModal && !root.classList.contains('af-focus')) {
      e.preventDefault(); openLibrary(); return;
    }
    if (e.repeat) return;
    if (e.key.toLowerCase() === 'k') play.click();
    if (e.key.toLowerCase() === 'f') focus.click();
    if (e.key.toLowerCase() === 'b') flip.click();
    if (e.key === 'ArrowLeft') $('#af-prev').click();
    if (e.key === 'ArrowRight') $('#af-next').click();
  });
}());
