/* 本地文本示例。两个摘要按字节顺序从最高位开始比较。 */
(function () {
  'use strict';
  var dialog = document.getElementById('cl-hash');
  if (!dialog) return;
  var inputs = dialog.querySelectorAll('input');
  var hashes = dialog.querySelectorAll('output');
  var grid = dialog.querySelector('.ch-grid');
  var count = dialog.querySelector('.ch-summary strong');
  var percent = dialog.querySelector('.ch-summary span');
  var readout = dialog.querySelector('.ch-readout span');
  var reset = dialog.querySelector('.ch-reset');
  var warning = dialog.querySelector('.ch-warning');
  var active = 0;
  var revision = 0;

  function select(index, moveFocus) {
    var previous = grid.children[active];
    previous.tabIndex = -1;
    previous.removeAttribute('data-selected');
    active = index;
    var cell = grid.children[index];
    cell.tabIndex = 0;
    cell.setAttribute('data-selected', '');
    readout.textContent = cell.getAttribute('aria-label');
    if (moveFocus) cell.focus();
  }
  function render(a, b) {
    hashes[0].textContent = a;
    hashes[1].textContent = b;
    var changed = 0;
    for (var i = 0; i < 256; i++) {
      var mask = 8 >> (i % 4);
      var digit = Math.floor(i / 4);
      var left = (parseInt(a[digit], 16) & mask) ? 1 : 0;
      var right = (parseInt(b[digit], 16) & mask) ? 1 : 0;
      var cell = grid.children[i];
      cell.className = left === right ? '' : (right ? 'ch-up' : 'ch-down');
      cell.setAttribute('aria-label', 'Bit ' + (i + 1) + '  ·  ' + left + ' → ' + right);
      if (left !== right) changed++;
    }
    count.textContent = changed;
    percent.textContent = (100 * changed / 256).toFixed(1) + '%';
    select(active, false);
  }
  function defaults() {
    inputs.forEach(function (field) { field.value = field.defaultValue; });
  }
  function staticExample() {
    defaults();
    warning.textContent = 'Sample only. Live editing needs Web Crypto on HTTPS or localhost.';
    warning.hidden = false;
    inputs.forEach(function (field) { field.readOnly = true; });
    reset.hidden = true;
    // 仅在 Web Crypto 不可用时显示预先核验的示例。
    render('dd1ee6133349b587e184b10c3f98a7e6837688578cceccff390df610f052bbb8',
           'f2454e40a4fb9fbe3e55599d073b4ec206885373ca8cea0235fb0ba44068f1c9');
  }
  function digest(input) {
    return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.value))
      .then(function (bytes) {
        return Array.from(new Uint8Array(bytes), function (v) {
          return ('0' + v.toString(16)).slice(-2);
        }).join('');
      });
  }
  function update() {
    var request = ++revision;
    Promise.resolve().then(function () {
      return Promise.all([digest(inputs[0]), digest(inputs[1])]);
    }).then(function (values) {
      if (request === revision) render(values[0], values[1]);
    }, function () {
      if (request === revision) staticExample();
    });
  }
  function restore() {
    defaults();
    select(0, false);
    update();
  }

  var fragment = document.createDocumentFragment();
  for (var i = 0; i < 256; i++) {
    var bit = document.createElement('button');
    bit.type = 'button';
    bit.tabIndex = -1;
    bit.dataset.bit = i;
    fragment.appendChild(bit);
  }
  grid.appendChild(fragment);
  grid.addEventListener('click', function (event) {
    if (event.target.dataset.bit !== undefined) select(Number(event.target.dataset.bit), true);
  });
  grid.addEventListener('keydown', function (event) {
    var columns = Number(getComputedStyle(grid).getPropertyValue('--ch-cols')) || 32;
    var moves = {
      ArrowLeft:active - 1, ArrowRight:active + 1, ArrowDown:active + columns,
      ArrowUp:active - columns, Home:0, End:255
    };
    if (!Object.prototype.hasOwnProperty.call(moves, event.key)) return;
    event.preventDefault();
    var next = moves[event.key];
    if (next >= 0 && next < 256) select(next, true);
  });
  inputs.forEach(function (field) { field.addEventListener('input', update); });
  reset.addEventListener('click', restore);
  // 保留对话框的 Esc 与 Tab 默认行为，同时隔离站台快捷键。
  dialog.addEventListener('keydown', function (event) { event.stopPropagation(); });
  dialog.querySelector('.ch-close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', function () {
    if (dialog.open) return;
    revision++;
    defaults();
    hashes.forEach(function (hash) { hash.textContent = ''; });
    count.textContent = percent.textContent = readout.textContent = '';
    grid.querySelectorAll('button').forEach(function (cell) {
      cell.className = '';
      cell.removeAttribute('aria-label');
    });
  });
  window.CloudlineHash = {
    open:function () {
      if (dialog.open) return;
      restore();
      dialog.showModal();
      dialog.scrollTop = 0;
    }
  };
})();
