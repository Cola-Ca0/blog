/* Graphite — 主主题交互 (2026-11-08)
   - 深浅切换 (localStorage graphiteMode)
   - 石墨导航搜索 + Lain 口令
   - 文章目录当前位置高亮 (IntersectionObserver)
*/
(function () {
  var html = document.documentElement;
  var BASE = window.BLOG_BASE || '';

  /* ---- 深浅 ---- */
  var modeBtns = document.querySelectorAll('.g-mode button');
  function markMode(mode) {
    modeBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-g-mode') === mode));
    });
  }
  modeBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      if (window.setGraphiteMode) window.setGraphiteMode(b.getAttribute('data-g-mode'));
      markMode(b.getAttribute('data-g-mode'));
    });
  });
  markMode(html.getAttribute('data-g') || 'dark');

  /* ---- 中宽导航下拉 ---- */
  var menuBtn = document.querySelector('.g-menu-btn');
  var nav = document.getElementById('gNav');
  if (menuBtn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest && !e.target.closest('.g-bar')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ---- 代码块复制 ---- */
  document.querySelectorAll('.g-article pre[data-lang]').forEach(function (pre) {
    var wrap = document.createElement('div');
    wrap.className = 'g-codewrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'g-copy';
    btn.setAttribute('aria-label', 'Copy code');
    btn.textContent = 'COPY';
    wrap.appendChild(btn);
    var copyTimer = null;
    var reset = function (label) {
      btn.textContent = label;
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { btn.textContent = 'COPY'; }, 1200);
    };
    btn.addEventListener('click', function () {
      var text = pre.innerText;
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          reset('COPIED');
        } catch (err) {
          reset('FAILED');
        }
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { reset('COPIED'); }, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---- 搜索 / Lain 口令 ---- */
  var input = document.getElementById('gSearchInput');
  var results = document.getElementById('gSearchResults');
  if (input && results) {
    var LAIN_FLAG = 'flag{1_L0v3_L@1n!!!}';
    var timer = null;
    var requestId = 0;

    function close() {
      clearTimeout(timer);
      requestId++;
      results.innerHTML = '';
      results.classList.remove('is-open');
    }
    function esc(s) {
      return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function unlock(q) {
      if (q !== LAIN_FLAG) return false;
      clearTimeout(timer);
      input.value = '';
      input.blur();
      close();
      var dialog = input.closest('dialog');
      if (dialog) dialog.close();
      if (window.unlockLain) window.unlockLain();
      window.scrollTo(0, 0);
      if (window.playLainBoot) window.playLainBoot();
      return true;
    }
    function search(q) {
      var id = ++requestId;
      results.innerHTML = '<p class="g-sr-empty">Searching…</p>';
      results.classList.add('is-open');
      fetch(BASE + '/posts-api.php?action=search&q=' + encodeURIComponent(q))
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (id !== requestId) return;
          if (!data.results || !data.results.length) {
            results.innerHTML = '<p class="g-sr-empty">No posts found</p>';
            return;
          }
          results.innerHTML = data.results.map(function (p) {
            return '<a class="g-sr-item" href="' + BASE + '/post/' + encodeURIComponent(p.slug) + '">' +
              '<span class="g-sr-title">' + esc(p.title) + '</span>' +
              '<span class="g-sr-meta">' + esc(p.date) + ' · ' + esc(p.category) + '</span>' +
              '</a>';
          }).join('');
        })
        .catch(function () {
          if (id !== requestId) return;
          results.innerHTML = '<p class="g-sr-empty">Search failed</p>';
        });
    }

    input.addEventListener('input', function () {
      close();
      var q = input.value.trim();
      if (!q) { close(); return; }
      timer = setTimeout(function () { search(q); }, 250);
    });
    input.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (e.key === 'Enter' && unlock(input.value.trim())) e.preventDefault();
      if (e.key === 'Escape') { input.value = ''; close(); input.blur(); }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.g-search')) close();
    });
  }

  /* ---- 目录当前位置 ---- */
  var heads = document.querySelectorAll('.g-article h2[id], .g-article h3[id]');
  var tocLinks = document.querySelectorAll('.g-toc a');
  if (heads.length && tocLinks.length && typeof window.IntersectionObserver === 'function') {
    var byId = {};
    tocLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (id) byId[id] = a;
    });
    var current = null;
    function activate(id) {
      if (current === id || !byId[id]) return;
      current = id;
      tocLinks.forEach(function (a) {
        a.classList.remove('is-active');
        a.removeAttribute('aria-current');
      });
      byId[id].classList.add('is-active');
      byId[id].setAttribute('aria-current', 'true');
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) activate(e.target.id);
      });
    }, { rootMargin: '-84px 0px -70% 0px' });
    heads.forEach(function (h) { io.observe(h); });

    function activateAtPosition() {
      var best = null;
      heads.forEach(function (h) {
        if (h.getBoundingClientRect().top <= 100) best = h.id;
      });
      if (best) activate(best);
    }
    tocLinks.forEach(function (a) {
      a.addEventListener('click', function () {
        activate(a.getAttribute('href').slice(1));
      });
    });
    window.addEventListener('load', activateAtPosition);
    activateAtPosition();
  }
})();
