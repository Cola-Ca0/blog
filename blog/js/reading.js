/* Public articles only. One list per deployment, shared by all three editions. */
(function () {
  'use strict';
  var root = document.documentElement;
  var base = window.BLOG_BASE;
  var key = base + ':reading:v1';
  var tools = document.querySelector('[data-reading-post]');
  var slug = tools && tools.dataset.readingPost;
  var article = tools && document.querySelector('.g-article');
  var dialog, entries, info, tab, save, choice, resume, previous, timer;
  var unavailable = 'Storage unavailable. Allow site data to save articles and reading progress.';

  function active() {
    return ['graphite', 'afterglow', 'cloudline'].indexOf(root.dataset.scene) >= 0;
  }
  function read() {
    try {
      var data = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(data)) return data.filter(function (item) {
        return item && typeof item.slug === 'string' && /^[a-z0-9-]+$/i.test(item.slug) &&
          typeof item.title === 'string' && (item.saved || item.recent);
      });
    } catch (err) {}
    return null;
  }
  function update(id, action) {
    var data = read();
    if (!data) return false;
    var item = data.find(function (row) { return row.slug === id; });
    if (!item) {
      if (id !== slug) return false;
      item = { slug:id, title:'' };
      data.push(item);
    }
    if (id === slug) item.title = tools.parentNode.querySelector('h1').textContent;
    action(item);
    // Trim history without evicting bookmarks or their positions.
    var recent = 0;
    data.sort(function (a, b) { return (b.recent || 0) - (a.recent || 0); });
    data = data.filter(function (row) {
      if (row.recent && ++recent > 32) delete row.recent;
      return row.recent || row.saved;
    });
    try {
      localStorage.setItem(key, JSON.stringify(data));
      if (id === slug) showSaved(item.saved);
      return true;
    } catch (err) { return false; }
  }
  function showSaved(on) {
    save.setAttribute('aria-pressed', String(!!on));
    save.querySelector('span').textContent = on ? 'Saved' : 'Save';
    save.title = on ? 'Remove from saved articles' : 'Save this article';
  }
  function current(data) {
    return data && data.find(function (row) { return row.slug === slug; });
  }
  function articleURL(id) {
    var scene = root.dataset.scene;
    var query = scene === 'graphite' ? '' : '?theme=' + scene;
    var stop = root.dataset.stop || new URL(location.href).searchParams.get('stop');
    if (scene === 'cloudline' && stop === 'lab') query += '&stop=lab';
    return base + '/post/' + encodeURIComponent(id) + query;
  }
  function add(parent, tag, label) {
    var node = document.createElement(tag);
    node.textContent = label;
    parent.appendChild(node);
    return node;
  }
  function buildList() {
    dialog = add(document.body, 'dialog', '');
    dialog.id = 'reading-list';
    dialog.lang = 'en';
    dialog.setAttribute('aria-labelledby', 'reading-title');
    var heading = add(dialog, 'div', '');
    heading.className = 'reading-head';
    add(heading, 'h2', 'Reading list').id = 'reading-title';
    var close = add(heading, 'button', '×');
    close.setAttribute('aria-label', 'Close reading list');
    close.onclick = function () { dialog.close(); };
    var filters = add(dialog, 'div', '');
    filters.className = 'reading-filters';
    ['saved', 'recent'].forEach(function (field) {
      var button = add(filters, 'button', field === 'saved' ? 'Saved' : 'Recent');
      button.dataset.readingTab = field;
      button.onclick = function () { tab = field; render(); };
    });
    entries = add(dialog, 'ul', '');
    info = add(dialog, 'small', '');
    info.setAttribute('role', 'status');
    dialog.addEventListener('click', function (e) {
      if (e.target !== dialog) return;
      var rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
    });
    // Keep page shortcuts from interfering with native dialog controls.
    window.addEventListener('keydown', function (e) {
      if (dialog.open) e.stopPropagation();
    }, true);
  }
  function render() {
    var data = read();
    entries.textContent = '';
    var links = (data || []).filter(function (row) { return row[tab]; })
      .sort(function (a,b) { return b[tab] - a[tab]; });
    dialog.querySelectorAll('[data-reading-tab]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.readingTab === tab));
    });
    info.textContent = data ? 'Stored in this browser only.' : unavailable;
    if (!links.length) {
      add(entries, 'li', !data ? 'Reading list unavailable' : tab === 'saved' ?
        'Choose Save on an article to keep it here.' : 'Articles you open will appear here.');
    }
    links.forEach(function (row, index) {
      var li = add(entries, 'li', '');
      var link = add(li, 'a', row.title);
      link.lang = 'zh-CN';
      link.href = articleURL(row.slug);
      if (document.querySelector('.af-deck:is([data-state="playing"],[data-state="loading"])')) {
        link.target = '_blank';
        link.rel = 'noopener';
        link.title = 'Open in a new tab and keep listening';
      }
      var pct = row.position && row.position.percent;
      var detail = pct ? (pct === 100 ? 'Finished' : pct + '% read') : 'Open article';
      add(link, 'span', detail).lang = 'en';
      var button = add(li, 'button', tab === 'saved' ? 'Unsave' : 'Remove');
      button.setAttribute('aria-label', button.textContent + ' · ' + row.title);
      button.onclick = function () {
        if (!update(row.slug, function (item) {
          delete item[tab];
          if (tab === 'recent') delete item.position;
        })) { info.textContent = unavailable; return; }
        if (row.slug === slug && tab === 'recent') {
          clearTimeout(timer);
          timer = 0;
          choice.hidden = true;
        }
        render();
        var next = entries.querySelectorAll('li button');
        (next[index] || next[index-1] || dialog.querySelector('[aria-pressed="true"]')).focus();
      };
    });
  }
  document.addEventListener('click', function (e) {
    if (!active() || !e.target.closest('[data-reading-open]')) return;
    e.preventDefault();
    var menu = e.target.closest('details');
    if (menu) {
      menu.open = false;
      menu.querySelector('summary').focus({preventScroll:true});
    }
    if (!dialog) buildList();
    var data = read();
    tab = data && data.length && !data.some(function (row) { return row.saved; }) ? 'recent' : 'saved';
    render();
    dialog.showModal();
  });

  function sync() {
    if (dialog && dialog.open) render();
    if (!article) return;
    var item = current(read());
    showSaved(item && item.saved);
    previous = item && item.position;
    choice.hidden = !(previous && previous.percent > 0);
    if (!choice.hidden) resume.textContent = previous.percent === 100 ? 'Last page' : 'Continue · ' + previous.percent + '%';
  }
  window.addEventListener('storage', function (e) {
    if (e.key === key || e.key === null) sync();
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) sync(); });
  if (!article) return;

  save = tools.querySelector('[data-reading-save]');
  choice = tools.querySelector('.reading-choice');
  resume = tools.querySelector('[data-reading-resume]');
  var notice = tools.querySelector('[data-reading-notice]');
  function visit(item) { item.recent = Date.now(); }
  if (active() && !update(slug, visit)) notice.textContent = unavailable;
  sync();
  tools.hidden = false;
  save.onclick = function () {
    var ok = update(slug, function (item) { item.saved = item.saved ? 0 : Date.now(); });
    notice.textContent = ok ? '' : unavailable;
  };

  // Save the current paragraph and the offset within it. A percentage alone
  // drifts when switching editions or reading a wide code block on a phone.
  var inset = 92, width = window.innerWidth, settleAt = 0;
  window.addEventListener('resize', function () {
    if (width === window.innerWidth) return;
    width = window.innerWidth;
    clearTimeout(timer);
    timer = 0;
    // Reflow and native scroll anchoring can emit a second, delayed scroll.
    settleAt = performance.now() + 300;
  });
  ['wheel','touchmove','pointerdown','keydown'].forEach(function (event) {
    window.addEventListener(event, function () { settleAt = 0; }, {passive:true});
  });
  function remember() {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    if (!active() || width !== window.innerWidth || performance.now() < settleAt) return;
    var box = article.getBoundingClientRect();
    if (box.top > inset || !box.height) return;
    var offset = Math.min(1, (inset - box.top) / box.height);
    var position = { offset:offset, percent:box.bottom <= innerHeight + 8 ? 100 : Math.min(99, Math.round(offset * 100)) };
    if (!position.percent) return;
    var blocks = article.children;
    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i].getBoundingClientRect();
      if (block.bottom <= inset || !block.height) continue;
      position.index = i;
      position.count = blocks.length;
      position.fraction = Math.max(0, (inset - block.top) / block.height);
      break;
    }
    if (!update(slug, function (item) { visit(item); item.position = position; })) notice.textContent = unavailable;
  }
  // No automatic jump on entry, refresh, history navigation or anchor links.
  // Only persist after movement; a second tab left at the title has no pending write.
  window.addEventListener('scroll', function () {
    if (performance.now() < settleAt || width !== window.innerWidth) return;
    clearTimeout(timer);
    timer = setTimeout(remember, 320);
  }, {passive:true});
  window.addEventListener('pagehide', remember);
  document.addEventListener('visibilitychange', function () { if (document.hidden) remember(); });
  function jump(start) {
    clearTimeout(timer);
    timer = 0;
    choice.hidden = true;
    if (start && !update(slug, function (item) { delete item.position; visit(item); })) notice.textContent = unavailable;
    var target = article;
    var fraction = start ? 0 : previous.offset;
    if (!start && previous.count === article.children.length && article.children[previous.index]) {
      target = article.children[previous.index];
      fraction = previous.fraction;
    }
    var bounds = target.getBoundingClientRect();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    target.focus({preventScroll:true});
    window.scrollTo({top:scrollY + bounds.top + bounds.height * fraction - inset, behavior:'instant'});
  }
  resume.onclick = function () { jump(false); };
  tools.querySelector('[data-reading-restart]').onclick = function () { jump(true); };
})();
