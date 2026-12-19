/* Side B 的旧电脑。所有窗口共用一张桌面，关机时连同计时器一起卸载。 */
(function () {
  'use strict';
  function node(parent, tag, className, label) {
    var el = document.createElement(tag);
    if (className) el.className = 'crt-' + className;
    if (label) el.textContent = label;
    parent.appendChild(el);
    return el;
  }
  function button(parent, label, action, style) {
    var el = node(parent, 'button', style || 'action', label);
    el.type = 'button';
    if (style === 'row') el.setAttribute('aria-label',label);
    el.onclick = action;
    return el;
  }
  // 单色显像管上的位图图标。每行四个十六进制数位，最高位在左。
  var glyphs = {
    terminal: '0000 7ffe ffff c003 d003 c803 c403 c803 d0f3 c003 ffff 7ffe 0180 07e0 0ff0 0000',
    mail:     '0000 0000 7ffe ffff e007 d00b c813 c423 ca53 d18b e007 ffff 7ffe 0000 0000 0000',
    note:     '0000 2490 7ffe 5b6a 4002 4002 5ffa 4002 5fe2 4002 5f9e 4012 4014 4018 7ff0 0000',
    bin:      '0000 07e0 0420 7ffe 7ffe 2004 2a54 2a54 2a54 2a54 2a54 2a54 2004 1ff8 0000 0000',
    archive:  '0000 7ffe 7ffe 4002 7ffe 4002 47e2 47e2 4422 47e2 4002 4002 7ffe 7ffe 0000 0000',
    monitor:  '0000 7ffe ffff c003 c103 c283 c283 d457 c823 c003 ffff 7ffe 2184 2ff4 3ffc 0000',
    games:    '0000 0000 0ff0 1ff8 318c 6426 6406 ee17 c427 c403 cff3 f81f 700e 0000 0000 0000',
    history:  '0000 6006 9009 9009 6006 2004 2004 2008 3010 4830 49c0 3200 2000 2000 7000 0000',
    draft:    '0000 7ffe 4002 4e02 4e42 4042 40a2 4112 4a0a 5406 6002 4002 7ffe 0000 0000 0000',
    fish:     '0000 0900 0600 0000 0fc0 3fe0 7ff9 7ffb dfff ffff fbff fcf8 7ff0 3fc0 0000 0000',
    signal:   '0000 0ff0 300c 47e2 4812 9189 9249 9189 4812 4422 2424 0810 1ff8 1008 2004 0000'
  };
  function icon(parent, id) {
    var canvas = node(parent, 'canvas', 'glyph');
    canvas.width = canvas.height = 16;
    canvas.setAttribute('aria-hidden', 'true');
    var pen = canvas.getContext('2d');
    if (!pen) return;
    glyphs[id].split(' ').forEach(function (bits, y) {
      var mask = parseInt(bits, 16);
      pen.fillStyle = y < 8 ? '#d8eaf8' : '#98bcd8';
      for (var x = 0; x < 16; x++) if (mask & (32768 >> x)) pen.fillRect(x, y, 1, 1);
    });
  }

  // 同一座港口的两张照片。用同一个种子保留建筑和窗户的位置。
  function harbor(canvas, dawn) {
    var w = canvas.width = 360, h = canvas.height = 216, c = canvas.getContext('2d');
    if (!c) return;
    var seed = 77, ink = '#081828', blue = '#5ba0e0', ice = '#d8eaf8', frost = '#98bcd8';
    function rand(n) {
      seed = (seed * 16807) % 2147483647;
      return Math.floor(seed / 2147483647 * n);
    }
    function rect(x,y,width,height,color) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), width, height);
    }
    function line(x,y,ex,ey,color) {
      var n = Math.max(Math.abs(ex-x), Math.abs(ey-y), 1);
      for (var i = 0; i <= n; i++) rect(x+(ex-x)*i/n, y+(ey-y)*i/n, 1, 1, color);
    }
    var sea = dawn ? '#5886a8' : '#254f81';
    var sky = c.createLinearGradient(0, 0, 0, 156);
    sky.addColorStop(0, dawn ? '#3d699a' : ink);
    sky.addColorStop(.64, dawn ? '#8ec1df' : '#244f87');
    sky.addColorStop(1, dawn ? ice : blue);
    rect(0,0,w,h,sky);
    for (var i = 0; i < 190; i++) {
      var x = rand(w), y = rand(107);
      if (!dawn) {
        rect(x,y,1,1, i%3 ? '#86aad2' : ice);
        if (i%29 === 0) {
          rect(x-1,y,3,1,ice);
          rect(x,y-2,1,5,ice);
        }
      }
    }
    var mx = dawn ? 196 : 243, my = dawn ? 140 : 64;
    var halo = c.createRadialGradient(mx,my,18,mx,my,75);
    halo.addColorStop(0, '#83bdee60');
    halo.addColorStop(1, '#83bdee00');
    rect(0,0,w,h,halo);
    for (i = -22; i <= 22; i++) {
      var span = Math.round(Math.sqrt(22*22-i*i));
      rect(mx-span,my+i,2*span+1,1,ice);
    }
    for (i = 0; i < 18; i++) {
      x = rand(w); y = 61 + rand(67);
      for (var j = 0; j < 10; j++)
        rect(x+rand(23)-10,y+rand(4),rand(38)+2,1,dawn ? '#cde1ec95' : '#789ad058');
    }
    for (i = 0; i < 2; i++) {
      for (x = 0; x < w; x++) {
        y = 128 + 11*i + Math.cos(x/37+i*2)*7 + Math.sin(x/13)*3 + rand(2);
        rect(x,y,1,40,i ? '#2c5076' : sea);
      }
    }
    for (x = 0; x < w; x += 4 + rand(7)) {
      y = 131 + rand(21);
      var width = 5 + rand(9);
      rect(x,y,width,35,rand(2) ? '#163451' : '#1f3b60');
      rect(x+2,y-3,1,4,'#163451');
      for (var k = x+1; k < x+width-1; k+=3)
        for (j = y+2; j < 153; j+=3) if (!rand(3)) rect(k,j,1,1,rand(3) ? frost : ice);
    }
    // 岬角灯塔、灯室和环廊。
    rect(280,96,1,8,ink);
    for (i = 0; i < 7; i++) rect(280-i,101+i,2*i+1,1,ink);
    rect(275,108,11,40,ink);
    rect(277,108,7,5,ice);
    rect(271,114,19,2,ink);
    rect(273,132,15,16,ink);
    rect(271,141,19,7,ink);
    for (i = 0; i < 5; i++) rect(275-i,116+i*6,3,6,'#345478');
    for (i = 0; i < 4; i++) rect(281,118+i*7,1,2,frost);
    for (i = 0; i < 16; i++) rect(251+rand(52),144+rand(8),12,10,ink);
    rect(0,154,w,h-154,sea);
    for (i = 0; i < 540; i++) {
      x = rand(w); y = rand(59);
      var shine = Math.abs(x-mx) < 6+y/4;
      rect(x,y+156,rand(8)+1,1,shine ? ice : (rand(3) ? '#0e25425c' : '#86acd190'));
    }
    // 近景的电缆和沿海铁路。
    for (i = 0; i < 3; i++) {
      for (x = 0; x < w; x++) {
        var dx = x-315;
        rect(x,18+9*i-dx*.44-dx*dx*.0018,1,1,ink);
      }
    }
    rect(313,11,5,h,ink);
    for (i = 0; i < 3; i++) {
      rect(305,18+9*i,21,2,ink);
      rect(307,15+9*i,2,3,ink);
      rect(322,15+9*i,2,3,ink);
    }
    for (x = 0; x < w; x+=18) rect(x,188,2,24,ink);
    rect(0,189,w,2,ink);
    rect(0,199,w,1,ink);
    rect(0,207,w,9,ink);
  }

  // 离线日记明信片，QR v4-M，内容仅为下方的英文正文。行宽 33 位。
  function diary(el) {
    var message = '00:07 / I missed the train. The stars stayed with me. - B';
    var rows = ('1fde1be7f 105945341 1748c265d 175e2c55d 174e9b45d 1040b7c41 1fd55557f 001178700 ' +
      '16ee6e94b 0e11b2a67 1d6288f7b 1e8013061 07cb7c798 1e274a1a2 1ad40b192 0ab865c2c ' +
      '066f07edd 179939f95 11c1208a2 0a177d749 1aeab8a0e 1a3477e67 065d69731 0ab666418 ' +
      '156a883f9 001c6a318 1fdb12352 105355b16 174c6dff7 175bd8481 1757a4960 10432d171 1fd9dda3c').split(' ');
    var canvas = node(el,'canvas','qr');
    canvas.width = canvas.height = 164;
    canvas.setAttribute('aria-label',message);
    var c = canvas.getContext('2d');
    if (!c) { canvas.remove(); node(el,'p','',message); return; }
    c.fillStyle = '#d8eaf8';
    c.fillRect(0,0,164,164);
    c.fillStyle = '#081828';
    rows.forEach(function (row, y) {
      var bits = parseInt(row,16).toString(2).padStart(33,'0');
      for (var i = 0; i < 33; i++) if (bits[i] === '1') c.fillRect(16+i*4,16+y*4,4,4);
    });
  }

  // An earlier layout, in the same 360 × 216 coordinate system as the desktop.
  function blueprint(canvas, overlay) {
    var c=canvas.getContext('2d');
    if (!c) return;
    if (overlay) harbor(canvas,false);
    else {canvas.width=360;canvas.height=216;}
    c.save();
    c.fillStyle=overlay?'#08182855':'#102f4c';
    c.fillRect(0,0,360,216);
    function path(pts,color) {
      c.beginPath();c.strokeStyle=color||'#98bcd8';c.lineWidth=.85;
      for (var j=0;j<pts.length;j+=2) c.lineTo(pts[j]+.5,pts[j+1]+.5);
      c.stroke();
    }
    function circle(x,y,r) {
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
    }
    if (!overlay) {
      for (var x=0;x<360;x+=12) path([x,0,x,216],'#5ba0e02f');
      for (var y=0;y<216;y+=12) path([0,y,360,y],'#5ba0e02f');
      path([0,132,30,126,50,132,74,120,97,122,120,117,161,132,196,127,230,136,264,123,323,135,360,130]);
      for (x=1;x<360;x+=11) {
        y=134+Math.round(6*Math.cos(x*7));
        path([x,154,x,y+3,x+4,y,x+9,y+3,x+9,154]);
        if (x%4===0) path([x+3,y+6,x+6,y+6]);
      }
      for (y=158;y<202;y+=3) {
        x=235+Math.sin(y)*9;
        path([x,y,x+4+y%19,y],'#d8eaf8');
        path([x-54,y,x-29+y%11,y],'#5ba0e0');
      }
      path([0,154,360,154],'#d8eaf8');
      path([0,189,360,189]);path([0,206,360,206]);
      for (x=0;x<360;x+=18) path([x,188,x,211]);
      path([312,210,312,14,318,14,318,210]);
      for(y=20;y<40;y+=9) {
        path([305,y,326,y]);c.beginPath();c.moveTo(0,y-36);c.quadraticCurveTo(159,y+74,315,y);c.stroke();
      }
    }
    var ice='#d8eaf8';
    c.strokeStyle=ice;circle(243,64,31);circle(243,64,22);
    path([204,64,282,64]);path([243,25,243,103]);
    path([271,149,276,115,273,115,273,108,280,101,287,108,287,115,284,115,289,149,271,149],ice);
    path([270,114,291,114]);path([275,108,286,108]);
    path([210,42,175,19,97,19],ice);path([276,110,247,110,230,94,145,94],ice);
    c.font='bold 9px monospace';c.fillStyle=ice;
    c.fillText('01 / MOON  R31',98,15);c.fillText('02 / BEACON',146,90);
    c.fillStyle='#081828';c.fillRect(9,163,103,19);
    c.fillStyle=ice;c.fillText('SIDE B   001-A',19,176);c.restore();
  }

  window.afComputer = function (host, api) {
    var root = node(host, 'div');
    root.className = 'af-crt';
    root.lang = 'zh-CN';
    var bar = node(root, 'div', 'bar');
    icon(bar, 'signal');
    node(bar, 'b', '', '潮汐 OS');
    node(bar, 'span', 'freq', 'SIDE B');
    var clock = node(bar, 'span', 'clock');
    button(bar, '关机', api.close, 'off');
    var scene = node(root, 'div', 'scene');
    var wall = node(scene, 'canvas', 'wall');
    wall.setAttribute('aria-hidden', 'true');
    harbor(wall, false);
    var apps = node(scene, 'div', 'apps');
    var panel = node(root, 'div', 'panel');
    panel.hidden = true;
    var previous, desk = {}, idle, clockTimer, chime, pendingLine;
    // 只在首次发现时通知外层，进度由世界存档持有。
    function found(id) { if (!api.has(id)) api.found(id); }
    function label(el, text) { return node(el, 'p', '', text); }
    function stamp(el, text) { return node(el, 'div', 'stamp', text); }
    function action(el, text, fn) { return button(el, text, fn); }
    function cancelLine() {
      clearTimeout(chime);
      pendingLine=null;
    }
    function back() {
      cancelLine();
      panel.hidden = true;
      panel.replaceChildren();
      scene.inert = false;
      previous.focus({preventScroll:true});
      wait();
    }
    function open(id, title, draw) {
      cancelLine();
      clearTimeout(idle);
      previous = desk[id];
      scene.inert = true;
      panel.hidden = false;
      panel.replaceChildren();
      var head = node(panel, 'div', 'head');
      icon(head, id);
      node(head, 'b', '', title);
      var close = button(head, '×', back, 'close');
      close.setAttribute('aria-label', '返回电脑桌面');
      var body = node(panel, 'div', 'page');
      body.tabIndex = 0;
      body.setAttribute('role', 'region');
      body.setAttribute('aria-label', title);
      draw(body);
      var field = body.querySelector('input');
      if (field && window.matchMedia('(pointer:fine)').matches) field.focus({preventScroll:true});
      else close.focus({preventScroll:true});
    }
    function app(id, title, draw) {
      var b = button(apps, '', function () { open(id, title, draw); }, 'app');
      icon(b, id);
      node(b, 'span', '', title);
      desk[id] = b;
    }
    var fragments = [['i05','便签'],['crt-mail','收件箱'],['i09','回收站']];
    function count() {
      return fragments.filter(function (part) { return api.has(part[0]); }).length;
    }
    function fragment(el, id, msg) {
      found(id);
      label(el, msg);
      stamp(el, '「末班车」录音残片  ' + count() + ' / 3');
      if (count() === 3) action(el, '去拼合录音', desk.archive.click.bind(desk.archive));
    }
    function terminal(el) {
      found('i02');
      el.classList.add('crt-console');
      var log = node(el, 'div', 'log');
      log.setAttribute('role','log');
      var quick = node(el, 'div', 'quick');
      var form = node(el, 'form', 'prompt');
      node(form, 'span', '', '>_');
      var field = node(form, 'input');
      field.setAttribute('aria-label', '输入电台短语');
      field.placeholder = '输入短语';
      field.maxLength = 48;
      field.autocomplete = 'off';
      field.spellcheck = false;
      field.autocapitalize = 'none';
      var submit = node(form, 'button', 'action', '发送');
      submit.type = 'submit';
      function line(text) {
        label(log, text);
        if (log.childElementCount > 48) log.firstChild.remove();
        log.scrollTop = log.scrollHeight;
      }
      // 只是剧情短语匹配，不解释用户输入，不接触文件或网络。
      function reply(value) {
        var phrase = value.trim().toLowerCase();
        if (!phrase) return;
        line('> ' + phrase);
        switch (phrase) {
        case 'help':
          line('去桌面搜集录音残片。收齐后，打开「录音包」听听有人说了什么。');
          break;
        case 'sudo':
          found('i17');
          line(' /ᐠ｡ꞈ｡ᐟ\\   先交猫粮，再谈别的。');
          break;
        case 'cat flag':
          if (!api.has('i11')) { line('磁带里全是沙沙声。还差一段完整的录音。'); break; }
          found('i01');
          line('L@1n{Y0u_f0und_@_l177l3_P13c3_0f_my_W0rld!}');
          line('列车已经开走了。我还在这里。');
          break;
        default:
          line('这个频段没有回音。试试 help。');
        }
      }
      function suggestion(text) { action(quick, text, function () { reply(text); }); }
      suggestion('help');
      suggestion('sudo');
      if (api.has('i11')) suggestion('cat flag');
      line('SIDE B   //   深夜收发室');
      line(api.has('i11') ? '磁带就绪。' : '收到了吗？试试 help。');
      if (api.has('i16')) line('Lain > 上次留下的信还在桌面。');
      else {
        // Leave the input and its text alone when the second voice arrives.
        chime=setTimeout(function deliver() {
          if (!el.isConnected || panel.hidden) return;
          // Returning to the same terminal should not lose a late message.
          if (document.hidden) {pendingLine=deliver;return;}
          if (api.has('i16')) {desk.signal.hidden=false;return;}
          desk.signal.hidden=false;found('i16');
          line('Lain > 你那边也在下雨吗？我在桌面留了一个文件。');
          action(quick,'未知来信',function () {desk.signal.click();});
        },8500);
      }
      form.onsubmit = function (e) {
        e.preventDefault();
        reply(field.value);
        field.value = '';
      };
    }
    app('terminal', '终端', terminal);
    app('mail', '收件箱', function (el) {
      if (api.has('l13')) {
        stamp(el,'00:00   ·   无发件人');
        node(el,'h3','','STILL HERE?');
        label(el,'「收到。试试转一下桌子上方的收音机旋钮。」');
      }
      stamp(el,'00:07   ·   海岬值班室');
      node(el,'h3','','那晚的灯号还在吗？');
      label(el,'末班车开走的时候，港口停了电。我拿手电筒朝你的窗子闪了几下。');
      node(el,'div','code','· — · ·   /   · ·   /   — ·   /   ·');
      action(el, '重听灯号', function () {
        open('mail','灯塔的回信',function (page) {
          stamp(page,'L  ·  I  ·  N  ·  E');
          found('i07');
          fragment(page,'crt-mail','「别挂断。我把当天的录音藏在了回收站。」');
        });
      });
      action(el, '查看随信明信片', function () {
        open('mail','B 的日记',function (page) {
          found('i06');
          diary(page);
          stamp(page,'扫码读原文');
          label(page,'零点零七分。我没赶上车。星星留了下来，陪着我。');
        });
      });
    });
    app('note', '便签', function (el) {
      stamp(el, '录音笔背面的字   ·   Base64');
      node(el, 'div', 'code', 'U2lkZSBCIC8gMDA6MDc=');
      action(el,'翻到背面',function () {
        open('note','便签背面',function (page) {
          stamp(page,atob('U2lkZSBCIC8gMDA6MDc='));
          fragment(page,'i05','「零点零七分。车窗的倒影里，灯塔亮了一下。」');
        });
      });
    });
    function sketch(page) {
      var overlay=false;
      stamp(page,'港口初稿.png    /    00:07');
      var canvas=node(page,'canvas','draft');
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label','电线下的港口线稿，灯塔旁标有两个月亮的半径');
      blueprint(canvas,false);
      var memo=label(page,'“月亮好像画大了。先留两个圈，天亮再选。”');
      var compare=action(page,'叠上夜景',function () {
        overlay=!overlay;blueprint(canvas,overlay);
        compare.textContent=overlay?'只看初稿':'叠上夜景';
        memo.textContent=overlay?'最后留了小的那一个，大圈变成了月晕。':'“月亮好像画大了。先留两个圈，天亮再选。”';
      });
      if (!api.has('draft-restored')) {
        var restore=action(page,'还原到桌面',function () {
          found('draft-restored');desk.draft.hidden=false;
          previous=desk.draft;restore.hidden=true;
          memo.textContent='初稿已经回到这台旧电脑的桌面。';compare.focus();
        });
      }
    }
    function lostPage() {
      open('bin','潮汐浏览器 · 离线',function (page) {
        found('i03');
        stamp(page,'404   /   失物招领处');
        label(page,'所有找不到的网页都在这里等车。车站长是一只猫。');
        label(page,'它说，往终端里敲个 sudo 就能叫它。');
        action(page,'返回候车室',function () {
          open('bin','潮汐浏览器 · 离线',function (lobby) {
            stamp(lobby,'海边的候车室   /   缓存页');
            label(lobby,'木椅下面有一张被风卷起的失物单，取件号码是 404。');
            action(lobby,'查看失物',lostPage);
            action(lobby,'回到回收站',function () {desk.bin.click();});
          });
        });
      });
    }
    app('bin', '回收站', function (el) {
      stamp(el,'搁浅的文件');
      button(el,'车站广播.wav',function () {
        open('bin','车站广播.wav',function (page) {
          fragment(page,'i09','「前方到站……信号中断。」　背景里有人翻开了一本便签。');
        });
      },'row');
      button(el,'海边的候车室.html',lostPage,'row');
      if (!api.has('draft-restored')) {
        button(el,'港口初稿.png',function () {open('bin','港口初稿',sketch);},'row');
      } else label(el,'港口初稿.png 已还原到桌面。');
    });
    app('archive','录音包',function (el) {
      stamp(el,'最后一班列车.zip   ·   ' + count() + ' / 3');
      if (count() < 3) {
        label(el,'录音带断成了几截。值班员在信里提到过它，桌上也留了字。');
        fragments.forEach(function (pair) {
          node(el,'div','track',(api.has(pair[0]) ? '◆  ' : '◇  ') + pair[1]);
        });
        return;
      }
      found('i11');
      var photo = node(el,'canvas','photo');
      photo.setAttribute('aria-label','天亮时的同一座港口');
      harbor(photo,true);
      label(el,'杂音散去，传来一个很轻的声音。');
      node(el,'div','code','「试着向终端发送 cat flag。」');
      action(el,'打开终端',function () { desk.terminal.click(); });
    });
    app('monitor','任务管理',function (el) {
      found('i12');
      stamp(el,'进程   /   今晚的饭量');
      [['DeepSeek.exe',96],['Claude.exe',3],['GPT.exe',1]].forEach(function (p) {
        var row = node(el,'div','process');
        node(row,'span','',p[0]);
        var bar = node(row,'progress');
        bar.max = 100;
        bar.value = p[1];
        bar.setAttribute('aria-label', p[0] + ' 的饭量占比');
        node(row,'span','',p[1] + '%');
      });
      action(el,'暂停 DeepSeek.exe',function () {
        open('monitor','潮汐 OS',function (page) {
          found('i04');
          page.classList.add('crt-error');
          icon(page,'fish');
          var fish=page.lastChild;
          if (!api.still() && fish.animate) fish.animate([
            {transform:'translateY(100%) rotate(-16deg)',opacity:0},
            {transform:'translateY(-8%) rotate(6deg)',opacity:1},
            {transform:'rotate(-8deg)',opacity:1}
          ],{duration:680,easing:'ease-out'});
          node(page,'h3','',':(    NO_MORE_RICE');
          label(page,'系统拒绝停饭。一条大肥鱼从屏幕底下钻出来，把你的光标叼走了。');
          action(page,'加饭重启',back);
        });
      });
    });
    app('games','游戏库',function (el) {
      found('m07');
      stamp(el,'游戏库   /   旧版试玩光盘');
      [
        ['严阵以待更新','更新完成后将在下次更新时重启。'],
        ['战地 404','服务器在候车室等你。'],
        ['战争雷霆 · 维修费模拟器','已扣除本月零花钱。'],
        ['给他爱 · 杭州','今日限行。请换乘水上巴士。'],
        ['原神 · 树脂已满','今天的委托是早点睡觉。'],
        ['Claude Code · 上下文已满','正在把这段话装进纸箱……'],
        ['DeepSeek · 服务器繁忙','正在吃饭，请稍后再试。']
      ].forEach(function (game) {
        button(el,game[0],function () {
          open('games',game[0],function (page) {
            label(page,game[1]);
            action(page,'换张光盘',function () { desk.games.click(); });
          });
        },'row');
      });
    });
    app('history','修订记录',function (el) {
      found('i10');
      stamp(el,'git log   /   港口分支');
      label(el,'c0ffee   删掉了列车的终点站，看看它会去哪儿。');
      label(el,'d15ea5   修复关灯后星星也会熄灭的问题。');
      label(el,'afe001   第一版港口。月亮偏大，先不改。');
      action(el,'调到午夜频段',received);
    });
    app('draft','港口初稿',sketch);
    desk.draft.classList.add('crt-sketch');
    desk.draft.hidden=!api.has('draft-restored');
    app('signal','未知来信',function (el) {
      found('m02');
      found('crt-letter');
      stamp(el,'are_you_there.txt');
      label(el,'你觉得我存在于哪里？');
      action(el,'在这台电脑里',function () { answer('关机以后，我该去哪儿呢？'); });
      action(el,'在看见这句话的人心里',function () { answer('那我可以陪你走得远一点。'); });
      function answer(msg) {
        open('signal','回声',function (page) { label(page,msg); });
      }
    });
    desk.signal.hidden = !api.has('i16');
    function received() {
      clearTimeout(idle);
      desk.signal.hidden = false;
      found('i16');
      open('signal','午夜频段',function (page) {
        stamp(page,'00:07   //   Lain 接入中');
        label(page,'> 你那边也在下雨吗？');
        label(page,'> 我给你留了一个文件。');
        action(page,'打开 are_you_there.txt',function () { desk.signal.click(); });
      });
    }
    function wait() {
      clearTimeout(idle);
      if (panel.hidden && desk.signal.hidden && !document.hidden) idle = setTimeout(received, 45000);
    }
    function visibility() {
      wait();
      if (!document.hidden && pendingLine) {
        var deliver=pendingLine;
        pendingLine=null;
        deliver();
      }
    }
    function time() {
      clock.textContent = new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
    }
    function key(e) {
      if (e.key === 'Escape' && !e.isComposing) {
        e.preventDefault();
        e.stopPropagation();
        if (panel.hidden) api.close();
        else back();
      } else wait();
    }
    time();
    wait();
    clockTimer = setInterval(time, 15000);
    document.addEventListener('visibilitychange', visibility);
    root.addEventListener('keydown', key);
    root.addEventListener('pointermove', wait);
    desk.terminal.focus({preventScroll:true});
    return function () {
      clearTimeout(idle);
      clearInterval(clockTimer);
      cancelLine();
      document.removeEventListener('visibilitychange', visibility);
      root.remove();
    };
  };
}());
