/* 首屏偏好在 theme-init.php 读取，不能写入存储时保留页内切换。 */
(function () {
  var root = document.documentElement;
  var button = document.getElementById('cr-night');
  function display(night) {
    if (night) root.setAttribute('data-night', '1');
    else root.removeAttribute('data-night');
    button.setAttribute('aria-pressed', String(night));
    button.title = night ? 'Switch to day reading' : 'Switch to night reading';
  }
  display(root.getAttribute('data-night') === '1');
  button.addEventListener('click', function () {
    var night = root.getAttribute('data-night') !== '1';
    display(night);
    try { localStorage.setItem('cloudline-night', night ? '1' : '0'); } catch (err) {}
  });
  window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    try { display(localStorage.getItem('cloudline-night') === '1'); } catch (err) {}
  });
  window.addEventListener('storage', function (e) {
    if (e.key === 'cloudline-night') display(e.newValue === '1');
  });

  var contents = document.querySelector('.cl-reader .g-toc');
  if (!contents) return;
  var small = window.matchMedia('(max-width:900px)');
  contents.open = !small.matches;
  small.addEventListener('change', function () { contents.open = !small.matches; });

  // 长目录只滚动其自身。正文滚动和当前标题的检测仍由共用模块负责。
  var nav = contents.querySelector('nav');
  new MutationObserver(function () {
    if (small.matches || !contents.open) return;
    var active = nav.querySelector('[aria-current]');
    if (!active) return;
    var rect = active.getBoundingClientRect();
    var bounds = nav.getBoundingClientRect();
    if (rect.top < bounds.top || rect.bottom > bounds.bottom) {
      nav.scrollTop += rect.top - bounds.top - nav.clientHeight / 3;
    }
  }).observe(nav, { subtree:true, attributes:true, attributeFilter:['aria-current'] });
})();
