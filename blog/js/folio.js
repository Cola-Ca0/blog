/* Graphite 刊物首页交互。所有命令都是页面内操作，不执行系统命令。 */
(function () {
  'use strict';
  var html = document.documentElement;
  var home = document.querySelector('.g-home');
  if (!home) return;
  var nav = home.querySelector('.f-nav');
  var menu = home.querySelector('.f-menu');
  var themes = home.querySelector('.f-themes');
  var issues = home.querySelector('#f-issues');
  var art = home.querySelector('.f-art');
  var search = home.querySelector('#f-find');
  var terminal = home.querySelector('#f-terminal');
  var field = home.querySelector('#gSearchInput');
  var results = home.querySelector('#gSearchResults');
  var input = home.querySelector('#f-command');
  var output = home.querySelector('.f-history');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function active() { return html.getAttribute('data-scene') === 'graphite'; }
  function showMenu(open) {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', function () { showMenu(!nav.classList.contains('is-open')); });
  var sections = nav.querySelectorAll('a[href^="#"]');
  var initial = nav.querySelector('[aria-current]');
  function markSection() {
    var selected = initial;
    sections.forEach(function (a) {
      if (a.hash === location.hash) selected = a;
    });
    nav.querySelectorAll('a').forEach(function (a) {
      if (a === selected) a.setAttribute('aria-current', a === initial ? 'page' : 'location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange', markSection);
  markSection();
  document.addEventListener('click', function (event) {
    if (!menu.contains(event.target)) showMenu(false);
    if (!themes.contains(event.target)) themes.open = false;
  });
  themes.addEventListener('focusout', function (event) {
    if (event.relatedTarget && !themes.contains(event.relatedTarget)) themes.open = false;
  });
  function openPanel(panel) {
    showMenu(false);
    themes.open = false;
    panel.showModal();
    var target = panel.querySelector('[autofocus], [role="tab"][aria-selected="true"]');
    target.focus();
    if (panel === issues) centerCover(target);
  }
  home.querySelectorAll('[data-open]').forEach(function (button) {
    button.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      var panel = document.getElementById(button.dataset.open);
      if (!panel.showModal) return;
      event.preventDefault();
      openPanel(panel);
    });
  });
  home.querySelectorAll('dialog.f-dialog').forEach(function (panel) {
    panel.querySelector('[data-close]').addEventListener('click', function () { panel.close(); });
    panel.addEventListener('click', function (event) {
      if (event.target !== panel) return;
      var r = panel.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) panel.close();
    });
  });
  function centerCover(cover) {
    cover.scrollIntoView({ block:'nearest', inline:'center', behavior:'instant' });
  }
  if (issues) {
    var shelf = issues.querySelector('.f-shelf');
    var covers = shelf.querySelectorAll('[role="tab"]');
    function chooseIssue(index, focusTab) {
      var chosen = covers[(index + covers.length) % covers.length];
      covers.forEach(function (cover) {
        var selected = cover === chosen;
        cover.tabIndex = selected ? 0 : -1;
        cover.setAttribute('aria-selected', String(selected));
        document.getElementById(cover.getAttribute('aria-controls')).hidden = !selected;
      });
      if (focusTab) chosen.focus({ preventScroll:true });
      centerCover(chosen);
    }
    issues.querySelectorAll('[data-step]').forEach(function (button) {
      button.addEventListener('click', function () {
        var current = shelf.querySelector('[aria-selected="true"]');
        chooseIssue(Array.prototype.indexOf.call(covers, current) + Number(button.dataset.step), false);
      });
    });
    covers.forEach(function (cover, i) {
      cover.addEventListener('click', function () { chooseIssue(i, true); });
      cover.addEventListener('keydown', function (event) {
        var next = { ArrowLeft:i - 1, ArrowRight:i + 1, Home:0, End:covers.length - 1 }[event.key];
        if (typeof next !== 'number') return;
        event.preventDefault();
        chooseIssue(next, true);
      });
    });
    issues.querySelectorAll('.f-issue-actions a').forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey) issues.close();
      });
    });
    issues.querySelectorAll('[data-copy-issue]').forEach(function (button) {
      var reset;
      button.addEventListener('click', function () {
        var url = button.parentNode.querySelector('a').href.split('#')[0];
        function manual() {
          var field = document.createElement('input');
          field.readOnly = true;
          field.value = url;
          field.setAttribute('aria-label', 'Issue link');
          button.parentNode.after(field);
          field.select();
          field.addEventListener('blur', function () { field.remove(); });
        }
        if (!navigator.clipboard || !navigator.clipboard.writeText) return manual();
        navigator.clipboard.writeText(url).then(function () {
          button.textContent = 'Copied!';
          clearTimeout(reset);
          reset = setTimeout(function () { button.textContent = 'Copy link'; }, 1600);
        }, manual);
      });
    });
  }
  search.addEventListener('close', function () {
    field.value = '';
    field.dispatchEvent(new Event('input'));
  });
  field.addEventListener('keydown', function (event) {
    if (event.defaultPrevented || event.isComposing) return;
    var links = results.querySelectorAll('a');
    if (!links.length) return;
    var current = results.querySelector('.selected');
    if (event.key === 'Enter') {
      event.preventDefault();
      (current || links[0]).click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      var step = event.key === 'ArrowDown' ? 1 : -1;
      var index = current ? Array.prototype.indexOf.call(links, current) : (step < 0 ? 0 : -1);
      var next = links[(index + step + links.length) % links.length];
      if (current) current.classList.remove('selected');
      next.classList.add('selected');
      next.scrollIntoView({ block:'nearest' });
    }
  });
  var entries = home.querySelectorAll('.f-entry');
  var filters = home.querySelectorAll('.f-filters button');
  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      entries.forEach(function (row) { row.hidden = !!button.dataset.topic && row.dataset.topic !== button.dataset.topic; });
    });
  });

  /* 图版按真实亮度排字。仅在第一次请求字符画或切换纸色时绘制。 */
  function drawPlate() {
    var image = art.querySelector('img');
    var sample = document.createElement('canvas');
    sample.width = 150;
    sample.height = 60;
    var read = sample.getContext('2d');
    var canvas = art.querySelector('canvas');
    read.drawImage(image, 0, 0, sample.width, sample.height);
    var pixels = read.getImageData(0, 0, sample.width, sample.height).data;
    var ink = canvas.getContext('2d');
    ink.clearRect(0, 0, canvas.width, canvas.height);
    ink.fillStyle = getComputedStyle(home).getPropertyValue('--g-accent').trim();
    ink.font = 'bold 13px Consolas, monospace';
    ink.textBaseline = 'top';
    var glyphs = ' .:;~-+=ox*%8#@';
    for (var y = 0; y < sample.height; y++) {
      for (var x = 0; x < sample.width; x++) {
        var i = (y * sample.width + x) * 4;
        // 透明边缘按覆盖度取样，避免发丝和水花旁出现杂点。
        var light = (.213 * pixels[i] + .715 * pixels[i + 1] + .072 * pixels[i + 2]) * pixels[i + 3] / 255;
        var g = Math.min(glyphs.length - 1, Math.max(0, Math.floor((light - 20) / 13)));
        if (!g) continue;
        ink.globalAlpha = Math.min(1, g / 10 + .32);
        ink.fillText(glyphs[g], x * 8, y * 13.33);
      }
    }
  }
  function printMode(ascii) {
    if (!art || art.disabled) return;
    if (ascii) drawPlate();
    art.setAttribute('aria-pressed', String(ascii));
    art.title = ascii ? 'Show illustration (A)' : 'Show ASCII art (A)';
  }
  function flipArt() { printMode(art.getAttribute('aria-pressed') !== 'true'); }
  if (art) {
    var image = art.querySelector('img');
    function enablePlate() {
      art.disabled = !image.naturalWidth;
      if (location.hash === '#ascii') printMode(true);
    }
    if (image.complete) enablePlate();
    else image.addEventListener('load', enablePlate, { once:true });
    art.addEventListener('click', flipArt);
  }
  function changeMode() {
    window.toggleGraphiteMode();
    if (art && art.getAttribute('aria-pressed') === 'true') drawPlate();
  }
  home.querySelector('.f-mode').addEventListener('click', changeMode);
  home.querySelector('.g-foot .g-old').addEventListener('click', function () {
    window.scrollTo({top:0,behavior:'instant'});
  });
  var back = document.querySelector('.legacy-home .legacy-switch');
  if (back) back.addEventListener('click', function () {
    window.scrollTo({top:0,behavior:'instant'});
  });

  /* 只在首页视图捕获快捷键，不占用输入框、浏览器导航和旧场景。 */
  document.addEventListener('keydown', function (event) {
    if (!active() || event.defaultPrevented || event.altKey || event.isComposing) return;
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      showMenu(false);
      menu.focus();
    }
    if (document.querySelector('dialog[open]') || event.target.closest('input, textarea, [contenteditable]')) return;
    if (themes.open) {
      if (event.key === 'Escape') {
        themes.open = false;
        themes.querySelector('summary').focus();
      }
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      event.stopPropagation();
      openPanel(terminal);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
    if (event.key === '/') {
      event.preventDefault();
      openPanel(search);
    }
    if (!art || art.getBoundingClientRect().bottom < 0) return;
    if (event.key === 'a') flipArt();
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      var turn = home.querySelector(event.key === 'ArrowLeft' ? '.f-prev' : '.f-next');
      if (turn) { event.preventDefault(); turn.click(); }
    }
  }, true);

  function line(content, type, url) {
    var el = document.createElement(url ? 'a' : 'p');
    if (type) el.className = type;
    el.textContent = content;
    if (url) el.href = url;
    output.appendChild(el);
  }
  function list(selector) {
    var rows = home.querySelectorAll(selector);
    rows.forEach(function (row) {
      var heading = row.querySelector('h3');
      line(heading ? heading.textContent : row.innerText.replace(/\s+/g, ' '), '', row.href);
    });
    if (!rows.length) line('No entries here yet.');
  }
  function goTo(id) {
    terminal.close();
    location.hash = id;
  }
  var commands = {
    help: ['List commands', function () {
      Object.keys(commands).forEach(function (name) {
        var item = document.createElement('button');
        var label = document.createElement('b');
        item.type = 'button';
        label.textContent = name;
        item.appendChild(label);
        item.appendChild(document.createTextNode(commands[name][0]));
        item.addEventListener('click', function () { run(name); });
        output.appendChild(item);
      });
    }],
    ls: ['List visible articles', function () { list('.f-entry:not([hidden])'); }],
    issues: ['Browse issues', function () { list('.f-month'); }],
    find: ['Search articles', function () { terminal.close(); openPanel(search); }],
    whoami: ['About Cola_CaO', function () { goTo('g-about'); }],
    projects: ['View projects', function () { goTo('g-works'); }],
    ascii: ['Toggle ASCII art', function () {
      if (!art) { location.href = window.BLOG_BASE + '/#ascii'; return; }
      terminal.close();
      flipArt();
      art.scrollIntoView({block:'center'});
    }],
    theme: ['Toggle color mode', changeMode],
    clear: ['Clear terminal', function () { output.textContent = ''; }],
    exit: ['Close terminal', function () { terminal.close(); }]
  };
  var history = [];
  var index = 0;
  function run(raw) {
    var key = raw.trim().toLowerCase();
    input.value = '';
    if (!key) return;
    history.push(key);
    index = history.length;
    line('$ ' + key, 'echo');
    if (Object.prototype.hasOwnProperty.call(commands, key)) commands[key][1]();
    else line('Unknown command. Type help to see available commands.');
    output.scrollTop = output.scrollHeight;
    if (terminal.open) input.focus();
  }
  commands.help[1]();
  input.form.addEventListener('submit', function (event) { event.preventDefault(); run(input.value); });
  input.addEventListener('keydown', function (event) {
    if (event.isComposing || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    index = Math.min(history.length, Math.max(0, index + (event.key === 'ArrowDown' ? 1 : -1)));
    input.value = history[index] || '';
  });

  /* 刊头一次短暂的十六进制解码，不循环。 */
  var logo = home.querySelector('.f-logo');
  var text = logo.lastChild;
  var name = text.data;
  if (active() && !reduce.matches && name) {
    var step = 0;
    var reveal = setInterval(function () {
      if (reduce.matches || step >= name.length) {
        clearInterval(reveal);
        text.data = name;
        return;
      }
      text.data = name.slice(0, step) + name.slice(step).replace(/./g, function () {
        return '0123456789ABCDEF'[Math.floor(Math.random() * 16)];
      });
      step++;
    }, 55);
  }
})();
