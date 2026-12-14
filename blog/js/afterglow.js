/* Afterglow · 电台与本地磁带共用一套播放控制，等用户主动播放。 */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.from(document.querySelectorAll(s)); };
  var root = document.documentElement, body = document.body;
  var menu = $('#af-menu'), nav = $('#af-nav'), themes = $('.af-themes');
  var clock = $('#af-time');
  var query = new URLSearchParams(location.search);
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
    if (!themes.contains(ev.target) || ev.target.closest('[data-reading-open]')) themes.open = false;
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
  var late = $('#af-late'), isLate = false;
  var landscape = $('#af-landscape'), focus = $('#af-focus');
  var error = $('#af-error'), volume = $('#af-volume'), mute = $('#af-mute');
  var audio = window.AfterglowAudio;
  var mix = $('#af-mixtape'), recording = $('#af-recording'), chapters = $('#af-chapters');
  var tapes = $('#af-tapes'), activeTape = '', positions = {};
  var seek = $('#af-seek'), timeline = $('.af-timeline'), tape = false, chapter = -1, pendingCue = null;
  var scrubbing = false;
  var index = 0, savedVolume = 40, playing = false, tuneId = 0, soundId = 0;
  var memoryKey = window.BLOG_BASE + ':afterglow:';
  // 分开记录每盘的音轨版本，替换母带后不能用旧的切点。
  function remember(k, value) {
    try { localStorage.setItem(memoryKey + k, JSON.stringify(value)); } catch (e) {}
  }
  function recall(k) {
    try { return JSON.parse(localStorage.getItem(memoryKey + k)); } catch (e) { return null; }
  }
  function position() {
    return pendingCue !== null ? pendingCue : (recording.ended ? 0 : recording.currentTime);
  }
  function savePosition() {
    if (!activeTape || !tape) return;
    positions[activeTape] = position();
    var source = Array.from(tapes.options).find(function (o) { return o.value === activeTape; });
    remember('tape-' + activeTape, {src:source.dataset.audio, pos:positions[activeTape]});
  }
  function saveMode() {
    var state = tape ? {tape:activeTape} : {station:isLate ? 'late' : (index === channels.length ? 'sideb' : channels[index].dataset.channel)};
    remember('mode', state);
    try { history.replaceState({afMode:state}, ''); } catch (e) {}
  }
  var descriptions = [
    landscape.alt,
    'Da Fei Yu wears a blue bow on her headphones and a tiny whale on her sleeve under the Milky Way',
    'A silver-haired dragon host with ivory horns and pale wings watches gulls glide over the morning sea',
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
      if (tape) { recording.pause(); savePosition(); }
      else if (audio) audio.pause();
      return;
    }
    function failed() {
      if (action !== soundId) return;
      setPlayback(false);
      error.textContent = 'Audio unavailable. Press play to try again.';
    }
    if (!tape && !audio) { failed(); return; }
    var playback = tape ? recording.play() : audio.play(isLate ? 4 : index);
    playback.then(function () {
      if (action === soundId) deck.dataset.state = 'playing';
    }, failed);
  }

  // Hand the speakers to the cabin without changing the selected station or tape.
  window.afHoldStation = function () {
    if (!playing) return null;
    setPlayback(false);
    var held = soundId;
    return function () { if (held === soundId) setPlayback(true); };
  };

  // 优先显示长卷。它加载得再慢，也让下方的文章插图独立开始下载。
  var thumbnailTimer = setTimeout(loadThumbnails, 2000);
  function loadThumbnails() {
    if (!thumbnailTimer) return;
    clearTimeout(thumbnailTimer);
    thumbnailTimer = null;
    var cards = all('.af-thumb');
    function show(card) {
      var template = card.querySelector('template');
      if (!template) return;
      var img = template.content.querySelector('img');
      img.addEventListener('error', function () {
        card.querySelector('source')?.remove();
      }, {once:true});
      template.replaceWith(template.content);
    }
    if (!window.IntersectionObserver) return cards.forEach(show);
    var nearby = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        show(entry.target);
        nearby.unobserve(entry.target);
      });
    }, {rootMargin:'160px 0px'});
    cards.forEach(function (card) { nearby.observe(card); });
  }

  // 先恢复磁带/电台，再请求当前长卷。冷启动只下载一张，旧浏览器回退 WebP。
  var opening = true;
  function openStation() {
    if (!opening) return;
    opening = false;
    document.dispatchEvent(new Event('home:ready'));
    loadThumbnails();
  }
  function showScene(channel) {
    var token = ++tuneId;
    if (landscape.hasAttribute('src') && channel.dataset.channel === body.dataset.station) return;
    if (opening) body.dataset.station = channel.dataset.channel;
    var next = new Image();
    next.fetchPriority = 'high';
    next.onload = function () {
      if (token !== tuneId) return;
      if (!opening && tape && landscape.animate && !body.classList.contains('af-still') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
      if (opening) landscape.decode().then(openStation, openStation);
    };
    next.onerror = function () {
      if (token !== tuneId) return;
      if (next.getAttribute('src') !== channel.dataset.cover) {
        next.src = channel.dataset.cover;
        return;
      }
      error.textContent = 'Scene unavailable. Try tuning again.';
      openStation();
    };
    next.src = channel.dataset.avif;
  }

  function tune(n, automatic) {
    isLate = n === 'late';
    if (isLate) n = 1;
    var sideB = n === 'b';
    index = sideB ? channels.length : (n + channels.length) % channels.length;
    if (!sideB) lastStation = index;
    var channel = sideB ? flip : channels[index];
    if (tape) {
      savePosition();
      recording.pause();
      tapeMode(false);
    }
    late.setAttribute('aria-pressed', String(isLate));
    late.title = isLate ? 'Return to Lunar Drift' : 'Tune to Midnight Local';
    body.classList.toggle('af-after-hours', isLate);
    flip.setAttribute('aria-pressed', String(sideB));
    channels.forEach(function (btn) { btn.setAttribute('aria-pressed', String(btn === channel)); });
    $('#af-track').textContent = isLate ? 'Midnight Local' : channel.dataset.song;
    $('#af-frequency').textContent = isLate ? 'AM 00:07' : sideB ? channel.dataset.fm : 'FM ' + channel.dataset.fm;
    setPlayback(playing);
    if (!automatic) saveMode();
    showScene(channel);
  }

  // 各段共享同一音轨。读当前播放位置来换景，不靠定时器预测切点。
  function tapeMode(on) {
    scrubbing = false;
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
  function loadTape(matchSong) {
    if (activeTape === tapes.value) return;
    var compare = (activeTape === '2' && tapes.value === 'demo') ||
      (activeTape === 'demo' && tapes.value === '2');
    var song = matchSong && compare && chapters.options[chapter] ? songName(chapters.options[chapter].textContent) : '';
    if (activeTape) {
      savePosition();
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
    recording.src = selected.dataset.stream || selected.dataset.audio;
  }
  function cueTape(on, at, matchSong) {
    if (audio) audio.pause();
    loadTape(matchSong);
    tapeMode(true);
    isLate = false;
    body.classList.remove('af-after-hours');
    late.setAttribute('aria-pressed', 'false');
    late.title = 'Tune to Midnight Local';
    if (Number.isFinite(at)) {
      if (seek.disabled) pendingCue = at;
      else recording.currentTime = at;
    }
    saveMode();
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
      var scene = options[i].dataset.scene;
      var song = songName(options[i].textContent);
      if (song === '潮鳴り' || song === '鳥の詩') scene = 'morning';
      showScene($('[data-channel="' + scene + '"]'));
    }
    seek.value = pos;
    showTime(pos);
  }
  function showTime(pos) {
    seek.style.setProperty('--played', (seek.disabled ? 0 : 100 * pos / seek.max) + '%');
    seek.setAttribute('aria-valuetext', stamp(pos));
    $('#af-elapsed').textContent = stamp(pos);
  }
  function jump(i) {
    var options = chapters.options, at = Number(options[(i + options.length) % options.length].value);
    if (!seek.disabled) recording.currentTime = at;
    else pendingCue = at;
    updateTape();
    savePosition();
  }

  function setVolume(value) {
    if (value > 0) savedVolume = value;
    volume.value = String(value);
    mute.setAttribute('aria-pressed', String(!value));
    mute.title = value ? 'Mute' : 'Unmute';
    if (audio) audio.setVolume(value / 100);
    if (recording) recording.volume = value / 100;
    remember('volume', value);
  }
  volume.oninput = function () { setVolume(Number(volume.value)); };
  mute.onclick = function () { setVolume(Number(volume.value) ? 0 : savedVolume); };
  play.onclick = function () { setPlayback(!playing); };
  $('#af-prev').onclick = function () { if (tape) jump(chapter - 1); else tune(index - 1); };
  $('#af-next').onclick = function () { if (tape) jump(chapter + 1); else tune(index === channels.length ? 0 : index + 1); };
  flip.onclick = function () { tune(!tape && index === channels.length ? lastStation : 'b'); };
  channels.forEach(function (btn, i) { btn.onclick = function () { tune(i); }; });
  late.onclick = function () { tune(isLate ? 1 : 'late'); };
  var initialVolume = recall('volume');
  if (Number.isFinite(initialVolume) && initialVolume >= 0 && initialVolume <= 100) setVolume(initialVolume);
  var reload = performance.getEntriesByType('navigation')[0];
  var resume = reload && reload.type === 'reload' && history.state && history.state.afMode;
  var mode = resume || (query.has('station') || query.has('tape')
    ? {station:query.get('station'), tape:query.get('tape')} : recall('mode')) || {};
  var stations = {dusk:0,night:1,morning:2,sideb:'b',late:'late'};
  if (Object.prototype.hasOwnProperty.call(stations,mode.station)) tune(stations[mode.station]);
  else if (!mode.tape) {
    // 杭州时间只决定初次值班，手动选台、磁带和分享链接优先。
    var hour = Number(clock.textContent.slice(0,2));
    tune(hour < 5 ? 'late' : hour < 12 ? stations.morning : hour < 19 ? stations.dusk : stations.night,true);
  }
  if (mix) {
    Array.from(tapes.options).forEach(function (o) {
      var value = recall('tape-' + o.value);
      if (value && value.src === o.dataset.audio && Number.isFinite(value.pos) && value.pos >= 0) {
        positions[o.value] = value.pos;
      }
    });
    recording.volume = Number(volume.value) / 100;
    mix.onclick = function () {
      if (tape) tune(index === channels.length ? 'b' : index);
      else cueTape(true);
    };
    tapes.onchange = function () { cueTape(playing, null, true); };
    chapters.onchange = function () { jump(chapters.selectedIndex); };
    // 拖动中只预览时间，松手后再跳转、换景和保存。
    seek.oninput = function () {
      scrubbing = true;
      showTime(Number(seek.value));
    };
    seek.onchange = seek.onpointerup = seek.onblur = function () {
      if (!scrubbing) return;
      scrubbing = false;
      recording.currentTime = Number(seek.value);
      updateTape();
      savePosition();
    };
    seek.onpointercancel = function () { scrubbing = false; updateTape(); };
    recording.ontimeupdate = function () {
      if (scrubbing) return;
      updateTape();
      if (tape && Math.abs(position() - (positions[activeTape] || 0)) >= 3) savePosition();
    };
    window.addEventListener('pagehide', savePosition);
    document.addEventListener('visibilitychange', function () { if (document.hidden) savePosition(); });
    recording.onloadedmetadata = function () {
      if (!Number.isFinite(recording.duration) || !recording.duration) return;
      if (pendingCue !== null) {
        if (pendingCue > 0 && pendingCue < recording.duration) recording.currentTime = pendingCue;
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
    if (all('#af-tapes option').some(function (opt) { return opt.value === mode.tape; })) {
      tapes.value = mode.tape;
      var at = !resume && query.has('at') ? Number(query.get('at')) : null;
      var cue = !resume && Number(query.get('cue'));
      cueTape(false, Number.isFinite(at) && at >= 0 ? at : null);
      if (at === null && Number.isInteger(cue) && cue > 0 && cue <= chapters.length) jump(cue - 1);
    }
    if (window.afterglowShelf) window.afterglowShelf({
      current:function () { return tape ? activeTape : ''; },
      position:function (id) { return id === activeTape ? position() : positions[id] || 0; },
      listen:function (id, at) { tapes.value = id; cueTape(true, at); }
    });
  }

  if (!tuneId) showScene(channels[0]);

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
  function openLibrary(collection, filterTopic, term) {
    search.value = term || '';
    group.value = collection || '';
    topic = filterTopic || '';
    filter();
    library.showModal();
    search.focus();
  }
  if (library.showModal) {
    library.appendChild($('#archive'));
    var returnKey = memoryKey + 'archive';
    results.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey || playing) return;
      var url = new URL(link.href);
      url.searchParams.set('from','archive');
      link.href = url.href;
      try {
        sessionStorage.setItem(returnKey, JSON.stringify({
          group:group.value, topic:topic, term:search.value,
          top:results.scrollTop, row:rows.indexOf(link)
        }));
      } catch (err) {}
    });
    if (location.hash === '#archive') {
      var back;
      try { back = JSON.parse(sessionStorage.getItem(returnKey)); sessionStorage.removeItem(returnKey); } catch (err) {}
      if (back && typeof back.term === 'string') {
        openLibrary(back.group, back.topic, back.term);
        if (rows[back.row] && !rows[back.row].hidden) rows[back.row].focus({preventScroll:true});
        results.scrollTop = back.top;
      } else openLibrary();
      history.replaceState(history.state, '', location.pathname + location.search + '#articles');
    }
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
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || $('dialog[open]')) return;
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
