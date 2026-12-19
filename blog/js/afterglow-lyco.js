/* 喫茶リコリコ · 绘制坐标跟随完整的 1979 × 795 原画。 */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,pi=Math.PI;
  var glass=new Path2D();
  [[0,69],[84,183],[198,294],[323,369],[381,418],[428,466]].forEach(function (pair) {
    var a=pair[0],b=pair[1];
    var rails=[
      [Math.max(0,(a-263)*.56),Math.max(0,(b-263)*.56)],
      [17+a*.34,17+b*.34],[39+a*.34,39+b*.34],
      [211+a*.14,211+b*.14],[232+a*.14,232+b*.14],
      [402-a*.048,402-b*.048],[417-a*.048,417-b*.048],
      [a>300 ? 435 : 503,b>300 ? 435 : 503]
    ];
    for (var j=0;j<rails.length;j+=2) {
      glass.moveTo(a,rails[j][0]);glass.lineTo(b,rails[j][1]);
      glass.lineTo(b,rails[j+1][1]);glass.lineTo(a,rails[j+1][0]);glass.closePath();
    }
  });
  var outside=new Path2D('M0 0H470V510H0Z M219 163Q224 135 253 136Q290 138 289 184L260 198V216L266 216L252 299L226 295L238 213L247 211V198L216 185Z');
  function light(c,x,y,r,color,opacity) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function rain(c,t,clear) {
    c.save();c.clip(glass);c.clip(outside,'evenodd');
    c.lineWidth=1.55;c.strokeStyle='#cbe7f8';
    for (var i=0;!clear && i<160;i++) {
      var y=(i*135.8+t*(176+i%7*33))%552-30,x=(i*83.41-y*.06+473)%470;
      c.globalAlpha=.18+.08*sin(i*13);
      c.beginPath();c.moveTo(x,y);c.lineTo(x-1,y+8+i%13);c.stroke();
    }
    c.fillStyle='#e4f5f8';
    for (i=0;i<35;i++) {
      var phase=(t*(.09+i%3*.06)+i*.618)%1;
      x=i*37%460+sin(i+phase*5);y=i*61%420+phase*phase*88;
      c.globalAlpha=.54*sin(phase*pi);
      c.beginPath();c.ellipse(x,y,1.45,2.6,.13,0,pi*2);c.fill();
    }
    c.restore();
  }
  function windowLight(c,t) {
    c.save();c.globalCompositeOperation='screen';
    var sun=.7+.16*sin(t*.82)+.12*sin(t*1.47+.6);
    light(c,924,296,66,'#ffb33a',sun*.54);
    light(c,920,172,145,'#ffb853',sun*.25);
    light(c,1688,35,124,'#ffd280',sun*.38);
    light(c,344,661,154,'#ffeab5',sun*.16);
    light(c,810,620,144,'#ffc063',sun*.15);
    light(c,1247,547,88,'#ffc167',sun*.25);
    c.fillStyle='#ffefcf';
    for (var i=0;i<44;i++) {
      var a=(i*.673+t*.063)%1;
      c.globalAlpha=.56*sin(a*pi);
      c.beginPath();c.arc(106+i*73%730+24*sin(a*4+i),196+i*71%431+115*a,.8+i%4*.41,0,pi*2);c.fill();
    }
    c.restore();
  }
  // Each ribbon curls in the updraft before dissipating above the cup.
  function steam(c,t) {
    c.save();c.globalCompositeOperation='screen';c.lineCap='round';
    for (var i=0;i<3;i++) {
      var x=1418+i*27,phase=t*1.47+i*2.3;
      var vapor=c.createLinearGradient(x,521,x,378);
      vapor.addColorStop(0,'#fbe7d400');vapor.addColorStop(.13,'#fbe7d4e2');
      vapor.addColorStop(1,'#fbe7d400');c.strokeStyle=vapor;
      c.beginPath();
      for (var k=0;k<=56;k++) {
        var p=k/56;
        c.lineTo(x+sin(phase-p*8)*(3+p*17)+p*p*20*sin(phase*.36),519-p*144);
      }
      for (var layer=0;layer<4;layer++) {
        c.globalAlpha=(.145+.035*sin(phase))/(1+layer*.45);c.lineWidth=5+layer*7;c.stroke();
      }
    }
    c.restore();
  }
  var behindTag=new Path2D('M174 182H348V312H174Z M241 217L264 218L252 295L229 294Z');
  function chime(c,t,elapsed) {
    var swing=.055*sin(t*2)+.34*sin(elapsed*8)*Math.exp(-elapsed*1.5);
    c.save();c.clip(behindTag,'evenodd');
    c.translate(254,193);c.rotate(-.16+swing);
    c.strokeStyle='#946632';c.lineWidth=1.5;
    c.beginPath();c.moveTo(0,0);c.lineTo(4,24);c.stroke();
    c.fillStyle='#488ea9';c.fillRect(0,24,9,62);
    c.fillStyle='#b8e8dd';c.fillRect(0,24,1.5,61);
    for (var i=0;i<4;i++) {
      c.fillStyle=i%2?'#86c3d0':'#d7f7e6';
      c.beginPath();c.arc(3+i%2*3,49+i*8,2.1,0,pi*2);c.fill();
    }
    c.restore();
    c.save();c.globalCompositeOperation='screen';
    light(c,235+swing*46,152,17,'#c4eff7',.64);
    light(c,264,178,32,'#b8ddea',.12+.68*Math.exp(-elapsed*1.7));
    c.restore();
  }
  function seal(c,strength) {
    c.save();c.translate(1591,689);c.rotate(.18);
    c.scale(1,.66);c.globalAlpha=strength;
    c.strokeStyle='#8a2e21';c.lineWidth=1.8;
    c.beginPath();c.arc(0,0,16,0,pi*2);c.stroke();
    c.fillStyle='#ae3d30';
    for (var i=0;i<5;i++) {
      c.rotate(pi*.4);c.beginPath();c.ellipse(0,-7,3.2,6,0,0,pi*2);c.fill();
    }
    c.fillStyle='#ebc583';c.beginPath();c.arc(0,0,2.5,0,pi*2);c.fill();
    c.restore();
  }
  window.afLyco=function (canvas,api) {
    var c=canvas.getContext('2d'),audio,volume=document.getElementById('af-volume');
    var rang=-30,stamped=-30,clear=api.has('city-clear'),lost=-20;
    function clock(t) {
      var delay=t-lost;
      var beat=Math.floor(t+12-(delay>=0 && delay<1.3?delay:delay>=1.3?1.3:0));
      c.save();c.translate(1230,196);
      function face(radius,color) {
        c.fillStyle=color;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill();
      }
      face(66,'#492e27');face(60,'#c59254');face(56,'#543422');face(51,'#ffe3a3');
      c.fillStyle='#583e2d';
      for(var i=0;i<12;i++) {c.rotate(Math.PI/6);c.fillRect(-2,-47,4,9);}
      function hand(angle,w,h,color) {
        c.save();c.rotate(angle);c.fillStyle=color;c.fillRect(-w/2,-h,w,h+6);c.restore();
      }
      hand(1.85,6,29,'#56352d');hand(-1.3,4,37,'#472f2b');hand(beat*Math.PI/30,2,44,'#ba403a');
      face(5,'#985036');c.restore();
    }
    function hush() {
      if (audio) audio.close().catch(function () {});
      audio=null;
    }
    function ring() {
      rang=api.clock();
      api.caption('绣球花风铃','风铃响了两声。纸签上写着「窗边的位置，留给躲雨的人」。');
      api.draw();
      var Audio=window.AudioContext||window.webkitAudioContext;
      var level=volume && Number(volume.value)/100;
      if (!level || !api.audible() || !Audio) return;
      hush();
      try {
        var source=audio=new Audio();
        [1318.5,1975.5,2643].forEach(function (hz,i) {
          var wave=source.createOscillator(),gain=source.createGain(),now=source.currentTime+(i===1 ? .31 : 0);
          wave.frequency.value=hz;
          gain.gain.setValueAtTime(0,now);
          gain.gain.linearRampToValueAtTime(level*[.11,.057,.024][i],now+.009);
          gain.gain.exponentialRampToValueAtTime(.0001,now+1.7);
          wave.connect(gain);gain.connect(source.destination);
          if (i===1) wave.onended=function () { if (audio===source) hush(); };
          wave.start(now);wave.stop(now+1.75);
        });
      } catch (_) { hush(); }
    }
    function order() { api.visit('cafe'); }
    function leave() { api.go('street'); }
    function coaster() {
      api.focus(.788,.73);
      if (!api.has('echo-order')) {
        api.caption('杯垫下的一角','「点完单才可以翻过来！」旁边画了一只小小的铜铃。');
        return;
      }
      var latte=api.has('echo-latte'),soda=api.has('echo-soda');
      var note=latte && soda ? '两种都尝过啦？' : soda ? '汽水里的冰还没化。' : '拿铁还热着。';
      api.found('echo-coffee');
      stamped=api.clock();
      api.caption('杯垫背面的留言',note+'「我先去山谷等你了。把右边那台收音机调到第三新东京市。」');
      api.draw();
    }
    api.caption(clear?'雨后的午后':'雨中的午后',api.has('echo-order')?'柜台上的杯垫露出了一行小字。':'风铃轻轻响了一声。按一下柜台上的铜铃，看看今天的菜单。');
    api.point('lyco-chime','窗边的风铃',.128,.21,ring);
    api.point('lyco-door','花窗木门',.466,.377,leave);
    api.point('lyco-silver','银餐具和墙上的钟',.623,.247,function () {
      lost=api.clock();api.found('a12');api.draw();
      api.caption('十六夜咲夜 · 值班簿','秒针停了一拍。你眨了下眼，桌上所有的小银匙都已朝着同一个方向。');
    });
    api.point('lyco-latte','柜台上的拿铁',.731,.68,order);
    api.point('lyco-note','留言杯垫',.786,.848,coaster);
    api.point('lyco-radio','收音机 · 第三新东京市',.957,.637,function () { api.go('tokyo'); });
    api.point('lyco-bell','柜台点单铃',.963,.823,order);
    api.tool('cup','点单',order);
    api.tool('chat','杯垫',coaster);
    api.tool('train','秋叶原',function () { api.go('akiba'); });
    api.tool('door','出门',leave);
    api.tool('pin','',function () { api.cycle(1); },'下一个物件');
    return {
      draw:function (t) {
        c.clearRect(0,0,1200,471);
        c.save();c.scale(1200/1979,471/795);
        rain(c,t,clear);windowLight(c,t);chime(c,t,t-rang);steam(c,t);clock(t);
        if (api.has('echo-coffee')) seal(c,api.still()?1:Math.min(1,(t-stamped)*4));
        c.restore();
      },
      visit:function (panel,back) {
        var close=window.afCafeOrder(panel,back,api);
        return function () {
          var served=panel.querySelector('nav [aria-pressed="true"]');
          close();
          if (served) api.caption('柜台上的留言','杯子旁边的花边纸露出了一角。翻过杯垫，看看背面写了什么。');
        };
      },
      silence:hush,dispose:hush
    };
  };
}());
