(function () {
  'use strict';
  var open = document.getElementById('af-explore'), dialog = document.getElementById('af-world');
  if (!open || !dialog || !dialog.showModal) return;
  var files = JSON.parse(dialog.dataset.files), jobs = {};
  function load(key) {
    if (!jobs[key]) jobs[key] = new Promise(function (resolve, reject) {
      var url = files[key], css = /\.css\?/.test(url);
      var node = document.createElement(css ? 'link' : 'script');
      if (css) { node.rel = 'stylesheet'; node.href = url; }
      else node.src = url;
      function fail() {
        clearTimeout(timeout);
        delete jobs[key]; node.remove(); reject(new Error(key));
      }
      var timeout = setTimeout(fail, 15000);
      node.onload = function () { clearTimeout(timeout); resolve(); };
      node.onerror = fail;
      document.head.appendChild(node);
    });
    return jobs[key];
  }
  open.hidden = false;
  open.onclick = function () {
    var label = open.querySelector('span');
    open.disabled = true;
    label.textContent = '…';
    Promise.all(['style','world','sky','events'].map(load)).then(function () {
      window.afExplore(dialog, load);
      label.textContent = 'Explore';
    }).catch(function () {
      if (dialog.open) dialog.close();
      label.textContent = '重试';
    }).finally(function () { open.disabled = false; });
  };
}());
