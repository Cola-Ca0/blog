/**
 * Dynamic Post Loading — fetches from posts-api, renders cards + pagination + tag cloud.
 * Exposes: window.filterByTag(tag)
 */
(function() {
  // 2026-09-28: 由 includes/head.php 注入(= PHP 的 $BASE)。此前本文件 11 处硬编码 '/blog/',
  // 域名根部署下首页卡片链接全部指向不存在的 /blog/post/... → Apache Not Found。
  // ⚠️ 必须用绝对前缀: 本脚本在 /page/2 上也会跑, 那里地址栏不是根目录, 相对路径会解析错。
  var BASE = window.BLOG_BASE || '';

  var grid = document.getElementById('postsGrid');
  var pagination = document.getElementById('pagination');
  if (!grid) return;

  var urlParams = new URLSearchParams(window.location.search);
  // 分页地址栏是 /page/N（.htaccess 内部重写到 index.php?page=N），location.search 里读不到，
  // 原来的 urlParams.get('page') 永远拿不到值 —— 在 /page/2 上刷新或按后退会掉回第 1 页。
  var pathPage = (window.location.pathname.match(/\/page\/(\d+)/) || [])[1];
  var currentPage = parseInt(urlParams.get('page')) || parseInt(pathPage) || 1;
  var activeTag = urlParams.get('tag') || '';
  // 合集：?collection=<id> 看分类，&cat=<分类> 看该分类下的文章（三层复用同一套卡片）
  var activeCollection = urlParams.get('collection') || '';
  var activeCat = urlParams.get('cat') || '';

  // Escape HTML entities to prevent XSS in tag/user-content injection
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // Attribute-context escaping (quotes included) — 2026-08 审计 §1.2
  // 2026-12-03: 单引号也要转义（CSS url('…') 与 JS 字符串上下文）
  function escAttr(str) {
    return escapeHtml(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // 2026-12-03 审计: 标签不再拼进内联 onclick（反斜杠可逃逸 JS 字符串）。
  // 统一用 data-filter-tag + 事件委托。
  document.addEventListener('click', function(e) {
    var chip = e.target.closest('[data-filter-tag]');
    if (!chip) return;
    e.preventDefault();
    if (window.filterByTag) window.filterByTag(chip.getAttribute('data-filter-tag'));
  });

  function loadPosts(page, tag, andScroll) {
    if (typeof tag === 'undefined') tag = activeTag;
    grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Loading transmissions... / 加载信号中...</p>';
    pagination.style.display = 'none';

    // 2026-10-31: 取消「量右栏高度自适应页大小」——它只在第 1 页生效，第 2 页掉回默认条数，
    // 两页区间重叠、总页数跳变。现固定一页 10 条，由后端默认值决定，前端不再传 per。
    var apiUrl = BASE + '/posts-api.php?action=list&page=' + page;
    if (tag) apiUrl += '&tag=' + encodeURIComponent(tag);
    if (activeCollection) apiUrl += '&collection=' + encodeURIComponent(activeCollection);
    if (activeCat) apiUrl += '&category=' + encodeURIComponent(activeCat);

    var controller = new AbortController();
    var timeoutId = setTimeout(function() { controller.abort(); }, 10000);

    fetch(apiUrl, { signal: controller.signal })
      .then(function(r) { clearTimeout(timeoutId); return r.json(); })
      .then(function(data) {
        if (!data.posts || data.posts.length === 0) {
          grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:60px">No transmissions received yet / 暂无信号</p>';
          if (activeTag) {
            grid.innerHTML = '<div class="tag-filter-bar"><span>Filtered by: <strong>' + escapeHtml(activeTag) + '</strong></span> <a href="' + BASE + '/#postsGrid" class="tag-filter-clear">Clear filter / 清除筛选</a></div>' + grid.innerHTML;
          }
          return;
        }

        var cards = data.posts.map(function(p) {
          var tagsHtml = (p.tags || []).map(function(t) {
            return '<span class="tag-chip" data-filter-tag="' + escAttr(t) + '" style="cursor:pointer" title="Filter by ' + escAttr(t) + '">' + escapeHtml(t) + '</span>';
          }).join('');
          var coverAttr = p.cover ? ' style="--card-cover:url(' + escAttr(p.cover) + ')"' : '';

          return { date: p.date || '', html: '<article class="article-card"' + coverAttr + '>' +
            '<div class="card-body">' +
            '<div class="card-glow-line"></div>' +
            '<div class="card-meta">' +
              '<span class="meta-cat">' + escapeHtml(p.category) + '</span>' +
              '<span class="meta-date">' + escapeHtml(p.date) + '</span>' +
              '<span class="meta-comments">' + (p.comment_count || 0) + ' signals</span>' +
            '</div>' +
            '<a href="' + BASE + '/post/' + escapeHtml(p.slug) + '" class="card-title-link"><h3>' + escapeHtml(p.title) + '</h3></a>' +
            '<p>' + escapeHtml(p.summary) + '</p>' +
            '<div class="card-footer-row">' +
              '<div class="card-tags">' + tagsHtml + '</div>' +
              '<a href="' + BASE + '/post/' + escapeHtml(p.slug) + '" class="card-read-more">DECODE <span class="arrow">→</span></a>' +
            '</div>' +
            '</div>' + // /card-body
            (p.cover ? '<div class="card-cover-side"><img src="' + escAttr(p.cover) + '" alt="" loading="lazy"></div>' : '') +
          '</article>' };
        });

        var pinnedHtml = '';
        if (data.collections && data.collections.length) {
          data.collections.forEach(function(c) {
            var html = collectionCardHtml(c);
            if (c.pinned === false) {
              // 不置顶：按日期插进文章列表
              cards.push({ date: c.sort_date || c.date || '', html: html });
            } else {
              pinnedHtml += html;
            }
          });
        }
        cards.sort(function(a, b) { return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
        var cardsHtml = pinnedHtml + cards.map(function(x) { return x.html; }).join('');

        if (activeTag) {
          cardsHtml = '<div class="tag-filter-bar"><span>Filtered by: <strong>' + escapeHtml(activeTag) + '</strong></span> <a href="' + BASE + '/#postsGrid" class="tag-filter-clear">Clear filter / 清除筛选</a></div>' + cardsHtml;
        }
        if (activeCollection) {
          // 第二层：合集内某个分类，给一条返回合集的路径
          var crumb = escapeHtml(activeCollection) + (activeCat ? ' · ' + escapeHtml(activeCat) : '');
          cardsHtml = '<div class="tag-filter-bar"><span><strong>' + crumb + '</strong></span> <a href="' + BASE + '/?collection=' + encodeURIComponent(activeCollection) + '#postsGrid" class="tag-filter-clear">Back / 返回合集</a></div>' + cardsHtml;
        }
        grid.innerHTML = cardsHtml;

        if (data.totalPages > 1) {
          pagination.style.display = 'flex';
          // 分页链接必须带全上下文，否则翻页会掉出合集
          var qp = [];
          if (activeTag) qp.push('tag=' + encodeURIComponent(activeTag));
          if (activeCollection) qp.push('collection=' + encodeURIComponent(activeCollection));
          if (activeCat) qp.push('cat=' + encodeURIComponent(activeCat));
          var tagParam = qp.length ? '?' + qp.join('&') : '';
          var html = '';
          if (data.page > 1) { html += '<a href="' + BASE + '/page/' + (data.page - 1) + tagParam + '">&larr;</a>'; }
          else { html += '<span class="disabled">&larr;</span>'; }
          for (var i = 1; i <= data.totalPages; i++) {
            if (i === data.page) { html += '<span class="current">' + i + '</span>'; }
            else { html += '<a href="' + BASE + '/page/' + i + tagParam + '">' + i + '</a>'; }
          }
          if (data.page < data.totalPages) { html += '<a href="' + BASE + '/page/' + (data.page + 1) + tagParam + '">&rarr;</a>'; }
          else { html += '<span class="disabled">&rarr;</span>'; }
          pagination.innerHTML = html;
        }

        currentPage = data.page;
        activeTag = tag;
        // 2026-10-31: 必须等卡片渲染完再滚 —— 此前在请求发出时就滚，
        // 那一刻网格只剩一行「加载中」，文档变矮，scrollTo 被截断到顶部（hero）。
        if (andScroll) scrollToGrid();
      })
      .catch(function() {
        clearTimeout(timeoutId);
        grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Signal interference / 信号干扰 — <a href="javascript:void(0)" onclick="location.reload()" style="color:var(--accent);text-decoration:underline;cursor:pointer">Retry / 重试</a></p>';
      });
  }

  // 合集入口卡：复用 .article-card 全部样式，只换内容与链接
  function collectionCardHtml(c) {
    var href = BASE + '/?collection=' + encodeURIComponent(c.id) + '#postsGrid';
    var tagsHtml = (c.tags || []).map(function(t) { return '<span>' + escapeHtml(t) + '</span>'; }).join('');
    return '<article class="article-card is-collection">' +
      '<div class="card-body">' +
      '<div class="card-glow-line"></div>' +
      '<div class="card-meta">' +
        '<span class="meta-cat">COLLECTION</span>' +
        '<span class="meta-date">' + escapeHtml(c.date || '') + '</span>' +
        '<span class="meta-comments">' + (c.total || 0) + ' WPs</span>' +
      '</div>' +
      '<a href="' + href + '" class="card-title-link"><h3>' + escapeHtml(c.title) + '</h3></a>' +
      '<p>' + escapeHtml(c.description || '') + '</p>' +
      '<div class="card-footer-row">' +
        '<div class="card-tags">' + tagsHtml + '</div>' +
        '<a href="' + href + '" class="card-read-more">OPEN <span class="arrow">&rarr;</span></a>' +
      '</div>' +
      '</div></article>';
  }

  // 合集第一层：分类卡
  function categoryCardHtml(collId, cat) {
    var href = BASE + '/?collection=' + encodeURIComponent(collId) + '&cat=' + encodeURIComponent(cat.name) + '#postsGrid';
    return '<article class="article-card">' +
      '<div class="card-body">' +
      '<div class="card-glow-line"></div>' +
      '<div class="card-meta">' +
        '<span class="meta-cat">' + escapeHtml(cat.name) + '</span>' +
        '<span class="meta-comments">' + cat.count + ' 篇</span>' +
      '</div>' +
      '<a href="' + href + '" class="card-title-link"><h3>' + escapeHtml(cat.name) + '</h3></a>' +
      '<p>共 ' + cat.count + ' 篇题解。</p>' +
      '<div class="card-footer-row">' +
        '<div class="card-tags"></div>' +
        '<a href="' + href + '" class="card-read-more">OPEN <span class="arrow">&rarr;</span></a>' +
      '</div>' +
      '</div></article>';
  }

  function loadCollectionView() {
    grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Loading collection... / 加载合集...</p>';
    pagination.style.display = 'none';
    var controller = new AbortController();
    var timeoutId = setTimeout(function() { controller.abort(); }, 10000);
    fetch(BASE + '/posts-api.php?action=collections', { signal: controller.signal })
      .then(function(r) { clearTimeout(timeoutId); return r.json(); })
      .then(function(data) {
        var list = data.collections || [];
        var c = list.filter(function(x) { return x.id === activeCollection; })[0];
        if (!c) {
          grid.innerHTML = '<div class="tag-filter-bar"><span>合集 <strong>' + escapeHtml(activeCollection) + '</strong> 不存在</span> <a href="' + BASE + '/#postsGrid" class="tag-filter-clear">Back / 返回首页</a></div>';
          return;
        }
        var body = (c.categories || []).map(function(cat) { return categoryCardHtml(c.id, cat); }).join('');
        if (!body) body = '<p style="color:var(--text-muted);text-align:center;padding:60px">这个合集还没有题解 / empty collection</p>';
        grid.innerHTML = '<div class="tag-filter-bar"><span><strong>' + escapeHtml(c.title) + '</strong> · ' + (c.total || 0) + ' 篇</span> <a href="' + BASE + '/#postsGrid" class="tag-filter-clear">Clear / 返回首页</a></div>' + body;
      })
      .catch(function() {
        clearTimeout(timeoutId);
        grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:40px">Signal interference / 信号干扰</p>';
      });
  }

  // 用 getBoundingClientRect 而不是 offsetTop —— offsetTop 是相对 offsetParent 的，
  // 中间任何一层加了 position 就会算错。减 82 = 固定导航 66px + 16px 留白。
  function scrollToGrid() {
    var el = document.getElementById('postsGrid');
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - 82;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  if (activeCollection && !activeCat) loadCollectionView();
  else loadPosts(currentPage, activeTag);

  pagination.addEventListener('click', function(e) {
    var link = e.target.closest('a');
    if (!link) return;
    var match = link.href.match(/\/page\/(\d+)/);
    if (match) {
      e.preventDefault();
      var page = parseInt(match[1]);
      var tagFromUrl = new URL(link.href).searchParams.get('tag') || '';
      loadPosts(page, tagFromUrl, true); // 滚动画在渲染之后，见 loadPosts 尾部
      var newUrl = BASE + '/page/' + page;
      var np = [];
      if (tagFromUrl) np.push('tag=' + encodeURIComponent(tagFromUrl));
      if (activeCollection) np.push('collection=' + encodeURIComponent(activeCollection));
      if (activeCat) np.push('cat=' + encodeURIComponent(activeCat));
      if (np.length) newUrl += '?' + np.join('&');
      window.history.pushState({}, '', newUrl);
    }
  });

  window.filterByTag = function(tag) {
    activeTag = tag;
    // 2026-10-31 修：标签是全局筛选。此前在 ?collection= 页面点标签会把合集条件一起带上，
    // 变成 tag AND collection，几乎必然 0 条 —— 表现就是「点 Web3 筛不出东西」。
    activeCollection = '';
    activeCat = '';
    currentPage = 1;
    loadPosts(1, tag, true);
    var newUrl = BASE + '/';
    if (tag) newUrl += '?tag=' + encodeURIComponent(tag);
    window.history.pushState({}, '', newUrl);
  };

  // Load dynamic tag cloud
  var tagCtrl = new AbortController();
  var tagTimeout = setTimeout(function() { tagCtrl.abort(); }, 8000);
  fetch(BASE + '/posts-api.php?action=tags', { signal: tagCtrl.signal })
    .then(function(r) { clearTimeout(tagTimeout); return r.json(); })
    .then(function(data) {
      var cloud = document.getElementById('tagCloud');
      if (!cloud || !data.tags) return;
      var entries = Object.entries(data.tags);
      if (!entries.length) { cloud.innerHTML = '<span style="font-size:0.7rem;color:var(--text-muted)">No tags yet / 暂无标签</span>'; return; }
      cloud.innerHTML = entries.map(function(e) {
        return '<a href="' + BASE + '/?tag=' + encodeURIComponent(e[0]) + '" data-filter-tag="' + escAttr(e[0]) + '">' + escapeHtml(e[0]) + '</a>';
      }).join('');
    })
    .catch(function() {
      clearTimeout(tagTimeout);
      var cloud = document.getElementById('tagCloud');
      if (cloud) cloud.innerHTML = '<span style="font-size:0.7rem;color:var(--text-muted)">Tags unavailable / 标签不可用 — <a href="javascript:void(0)" onclick="location.reload()" style="color:var(--accent);text-decoration:underline;cursor:pointer">Retry</a></span>';
    });
})();
