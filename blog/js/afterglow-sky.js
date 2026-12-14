/* 与 3:1 原画共用裁切坐标。远景只画光点，不缩放或挪动人物。 */
(function () {
  'use strict';
  var sky = document.getElementById('af-sky'), pen = sky.getContext('2d');
  if (!pen) return;
  var body = document.body, toggle = document.getElementById('af-motion'), deck = document.querySelector('.af-deck');
  // 独立静态图层，暂停动效时仍保留接线。插头的金属尖端藏在插孔内。
  var cable = document.getElementById('af-cord'), plug = new Image();
  function connect() {
    if (!body.dataset.station || body.dataset.station === 'sideb') return;
    if (!plug.hasAttribute('src')) plug.src = cable.dataset.src;
    if (!plug.naturalWidth) return;
    var morning = body.dataset.station === 'morning';
    var x = morning ? 1705 : 1702, socket = morning ? 1855 : 1852;
    var width = (socket-x)*1536/1460, height = (624-516)*1024/(623-120);
    var c = cable.getContext('2d');
    c.save();
    c.scale(2,2);
    c.translate(-1696,-480);
    c.clearRect(1696,480,170,230);
    c.beginPath(); c.rect(1696,480,socket-1696,230); c.clip();
    [-1.3,0,1.3].forEach(function (dx) {
      c.drawImage(plug,x+dx,624-height*623/1024,width,height);
    });
    c.restore();
  }
  plug.onload = connect;
  connect();
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var key = window.BLOG_BASE + ':afterglow:still', paused = false;
  var visible = true, timer = 0, time = 0, oldStation = '';
  var stars = [[66,42],[144,71],[182,28],[253,64],[320,42],[399,73],[442,23],[463,50],[507,29],
    [533,70],[570,24],[592,61],[615,82],[633,65],[645,54],[659,45],[688,37],[705,70],[735,17],
    [757,35],[808,24],[849,45],[906,26],[922,18]];
  try { paused = localStorage.getItem(key) === '1'; } catch (e) {}

  function glow(x,y,r,color,alpha) {
    var light = pen.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color); light.addColorStop(1,'transparent');
    pen.fillStyle = light;
    pen.globalAlpha = alpha;
    pen.fillRect(x-r,y-r,2*r,2*r);
  }
  function pixel(x,y,w,color,alpha) {
    pen.fillStyle = color;
    pen.globalAlpha = alpha;
    pen.fillRect(Math.round(x),Math.round(y),w,1);
  }
  function meteor(age,x,y,distance) {
    if (age > 1 || age < 0) return;
    var strength = Math.sin(age * Math.PI);
    x -= distance * age; y += distance * .434 * age;
    for (var n=0; n<52; n++) {
      pixel(x+n,y-.434*n,2,'#c9c2ff',strength * .86 * Math.pow(1-n/52,1.6));
    }
    glow(x,y,8,'#b988ff',strength);
    pixel(x-1,y-1,3,'#fff6fd',strength);
    pixel(x-1,y,3,'#fff6fd',strength);
  }
  function water(t,x,y,color) {
    for (var i=0; i<43; i++) {
      var depth = (i * 17) % 31;
      var wave = Math.sin(t * (1.6 + (i % 5)*.33) + i * 4.71);
      var drift = Math.sin(t*.67 + i)*3;
      var dx = ((i * 31) % 67 - 34) * (1-depth/56);
      pixel(x+dx+drift-depth*.35, y+depth, 2+(i%8), color, .61 * Math.max(0,wave));
    }
  }
  function paint() {
    var station = body.dataset.station, night = station === 'night';
    if (station !== oldStation) { time = 0; oldStation = station; }
    var t = time;
    pen.clearRect(0,0,1086,362);
    if (night) {
      glow(619,164,61,'#89bdff',.115+.055*Math.sin(t*1.3));
      stars.forEach(function (star, i) {
        var a = Math.pow(.5 + .5*Math.cos(i*2.41 + t*(1.32 + i%5*.31)),5);
        if (a < .06) return;
        var x = star[0], y = star[1];
        glow(x,y,7,'#b494ff',a*.72);
        pixel(x-2,y,5,'#c7dcff',a*.84);
        pixel(x,y-2,1,'#e3eeff',a);
        pixel(x,y-1,1,'#e3eeff',a);
        pixel(x,y+1,1,'#e3eeff',a);
        pixel(x,y+2,1,'#e3eeff',a);
      });
      meteor(((t+17.2)%20-19)/.93,746,9,158);
      meteor(((t+16.1)%20-19)/.72,683,8,103);
      meteor(((t+8.2)%20-19)/.89,516,6,122);
      water(t,610,245,'#cdf4ff');
      var pulse = Math.pow(.5+.5*Math.cos(t*2.17),6);
      glow(704,162,9,'#ff3959',pulse);
      pixel(703,162,3,'#ffdfbc',pulse);
      for (var k=0; k<17; k++) {
        pixel(471+(k*37)%201,237-((k*23)%5),2,'#ffd084',.76*Math.pow(.5+.5*Math.cos(k*1.97+t*.79),4));
      }
      // 屋顶收音机的两盏小表灯。
      if (deck.dataset.state === 'playing') {
        glow(970,252,11,'#ffc354',.33+.14*Math.cos(t*4));
        glow(988,252,11,'#ffc354',.33+.18*Math.sin(t*3.2));
      }
    } else if (station === 'morning') {
      water(t,571,226,'#fff2b9');
    } else if (station === 'dusk') {
      water(t,611,245,'#ffca87');
      glow(704,162,6,'#ff754a',.4+.35*Math.cos(t*2.2));
    }
    time += .06;
    timer = setTimeout(paint,60);
  }
  function sync() {
    clearTimeout(timer);
    toggle.hidden = reduced.matches || body.dataset.station === 'sideb';
    toggle.title = paused ? 'Resume scenery motion' : 'Pause scenery motion';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.setAttribute('aria-pressed', String(paused));
    body.classList.toggle('af-still',paused || reduced.matches);
    pen.clearRect(0,0,1086,362);
    if (!paused && !reduced.matches && visible && !document.hidden && !document.querySelector('#af-world[open]') && body.dataset.station !== 'sideb') paint();
  }
  toggle.onclick = function () {
    paused = !paused;
    try { localStorage.setItem(key, paused ? '1' : '0'); } catch (e) {}
    sync();
  };
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  var world = document.getElementById('af-world');
  if (world) new MutationObserver(sync).observe(world,{attributes:true,attributeFilter:['open']});
  new MutationObserver(function () { connect(); sync(); }).observe(body,{attributes:true,attributeFilter:['data-station']});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; sync(); }).observe(sky);
  }
  sync();
}());
