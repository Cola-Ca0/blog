/* 旅途纪念品。全图使用 64 × 48 的整数像素，透明背景，缩放由背包负责。 */
(function () {
  'use strict';

  var ink = '#283253', light = '#fff9df', glint = '#effcff';

  function brushes(c) {
    function box(color,x,y,w,h) {
      if (color) {
        c.fillStyle = color;
        c.fillRect(x,y,w,h);
      } else c.clearRect(x,y,w,h);
    }
    function oval(color,x,y,rx,ry) {
      for (var j=-ry;j<=ry;j++) {
        var r = Math.round(rx*Math.sqrt(1-j*j/((ry+.35)*(ry+.35))));
        box(color,x-r,y+j,2*r+1,1);
      }
    }
    function line(color,points) {
      for (var i=2;i<points.length;i+=2) {
        var x=points[i-2], y=points[i-1], dx=points[i]-x, dy=points[i+1]-y;
        var n=Math.max(Math.abs(dx),Math.abs(dy),1);
        for (var j=0;j<=n;j++) box(color,x+Math.round(dx*j/n),y+Math.round(dy*j/n),1,1);
      }
    }
    // 用扫描线填充轮廓，避免矢量边缘在小图中变糊。
    function poly(color,points) {
      var top=48, bottom=0, i,j;
      for (i=1;i<points.length;i+=2) {
        top=Math.min(top,points[i]);
        bottom=Math.max(bottom,points[i]);
      }
      for (var y=top;y<=bottom;y++) {
        var xs=[];
        for (i=0,j=points.length-2;i<points.length;j=i,i+=2) {
          var y1=points[i+1], y2=points[j+1];
          if ((y1>y)!==(y2>y)) xs.push(Math.round(points[i]+(points[j]-points[i])*(y-y1)/(y2-y1)));
        }
        xs.sort(function (a,b) { return a-b; });
        for (i=0;i<xs.length;i+=2) box(color,xs[i],y,xs[i+1]-xs[i]+1,1);
      }
      line(color,points.concat(points[0],points[1]));
    }
    function star(x,y,color) {
      box(color,x,y-2,1,5);
      box(color,x-2,y,5,1);
      box(glint,x,y,1,1);
    }
    return { box:box, oval:oval, line:line, poly:poly, star:star };
  }

  function ticket(d) {
    var b=d.box, l=d.line, p=d.poly, o=d.oval;
    var paper='#ffe8ad', ochre='#ba7446', red='#c65346', sea='#41779a';
    b(ink,8,8,48,32);
    b(ink,6,10,52,28);
    b(ochre,9,9,46,30);
    b(ochre,7,11,50,26);
    b(paper,9,9,46,28);
    b(paper,7,11,50,24);
    l(light,[7,20,7,11,9,9,40,9]);
    b('#eab978',44,10,10,27);
    l(red,[11,16,11,12,39,12,39,16]);
    l(red,[11,29,11,34,39,34,39,29]);
    b(red,14,14,9,2);
    b(ochre,24,14,4,1);
    b(ochre,24,16,6,1);
    // 落日、海面与跨海高架上的列车。
    o('#fc9259',33,20,4,4);
    b(sea,10,24,30,7);
    p('#70c6ce',[10,23,14,22,20,25,25,25,32,22,39,24,39,27,32,25,23,28,18,28,10,25]);
    l(light,[10,24,14,23,21,26,24,26,31,23,35,23,39,25]);
    b('#b7eff0',12,28,4,1);
    b('#b7eff0',26,29,6,1);
    b(light,31,26,3,1);
    b('#46516b',11,21,27,1);
    b('#46516b',14,22,1,2);
    b('#46516b',23,22,1,4);
    p(sea,[13,20,13,18,26,18,29,20]);
    for (var x=14;x<26;x+=3) b(light,x,19,2,1);
    b(ochre,13,32,7,1);
    b(ochre,29,32,8,1);
    for (var y=13;y<=33;y+=4) b(ochre,42,y,1,2);
    o(null,42,9,2,2);
    o(null,42,38,2,2);
    o(ochre,49,17,4,4);
    o(light,49,17,3,3);
    o(null,49,17,2,2);
    b(red,46,24,7,2);
    [46,48,49,51,53].forEach(function (i) { b('#886048',i,28,1,6); });
    o(null,6,23,2,3);
    o(null,57,23,2,3);
    d.star(53,9,light);
  }

  function shell(d) {
    var p=d.poly, l=d.line, o=d.oval;
    var rose='#bd6283', pink='#f79a9e', pearl='#ffded0', lilac='#b99aba';
    p(ink,[8,38,15,31,16,22,19,18,24,16,26,11,33,10,36,8,42,8,51,5,53,6,49,15,49,20,
      46,22,45,27,41,30,40,34,35,37,29,39,21,38,12,42,8,42]);
    p(lilac,[34,13,39,9,51,6,48,14,48,20,44,23,41,26]);
    p(pearl,[36,11,41,9,50,7,46,11,46,14,43,12]);
    l(rose,[42,9,46,12,48,16]);
    l(light,[44,9,49,7]);
    p(pink,[27,13,33,10,38,10,44,14,46,19,43,25,38,23]);
    p(pearl,[27,13,34,10,38,10,43,14,45,18,41,17,36,14,29,15]);
    l(light,[31,12,36,11,39,12]);
    l(rose,[33,11,37,12,41,16,42,20]);
    p(rose,[17,31,18,21,23,17,27,13,33,13,40,17,44,22,44,27,39,30,38,34,31,38,22,37,12,41,9,41]);
    p(pink,[19,24,24,17,28,14,33,14,39,17,43,22,43,26,40,28,34,23,27,21]);
    p(pearl,[20,23,25,17,29,14,33,14,38,17,41,21,42,25,38,22,33,21,28,23]);
    l(rose,[28,15,34,17,38,21,40,26]);
    l(light,[23,20,27,16,30,16,34,18]);
    p(pearl,[9,39,16,32,17,24,20,20,24,19,30,20,37,24,40,29,38,33,34,36,26,37,22,36,12,41,9,41]);
    p(pink,[12,39,18,32,19,25,22,22,27,21,33,23,37,27,38,31,34,35,26,36,23,35]);
    p(rose,[15,37,20,31,21,26,24,24,29,24,34,27,36,31,33,34,29,35,24,34]);
    p('#793f68',[20,34,23,27,27,25,31,26,34,30,32,32,28,33,24,32]);
    l(light,[10,39,17,32,18,24,21,21,25,20,28,21]);
    l(light,[21,36,25,35,29,36,33,35]);
    l(glint,[20,26,21,23,24,22]);
    o(lilac,31,31,3,3);
    o(pearl,30,30,2,2);
    o(glint,29,29,1,1);
    d.star(17,13,pearl);
    d.star(47,34,'#ffd5b7');
  }

  function fish(d) {
    var p=d.poly, l=d.line, b=d.box, o=d.oval;
    var blue='#497cbd', cyan='#66cfdf', silver='#c0edf1';
    p(ink,[23,16,30,9,37,8,39,10,37,17,44,21,53,13,58,12,55,23,58,34,51,31,45,27,
      37,31,42,35,33,35,29,33,24,34,14,32,8,28,5,25,6,22,12,17,19,15]);
    p(blue,[24,17,31,10,37,9,35,16]);
    l(cyan,[26,15,31,11,36,10]);
    p(blue,[30,32,36,30,40,34,34,34]);
    p(blue,[43,22,53,14,56,14,53,23,56,32,45,26]);
    p(cyan,[48,20,55,14,52,22,47,24,53,26,55,31,46,25]);
    l(silver,[48,19,54,15]);
    l(silver,[47,26,54,30]);
    p(blue,[6,24,10,20,16,17,22,16,30,16,38,19,46,23,46,25,37,29,28,32,22,33,13,31,8,27]);
    p(cyan,[7,24,13,20,21,18,31,18,38,20,46,24,37,27,28,30,20,31,11,28]);
    p(silver,[7,24,13,21,17,21,18,24,23,25,31,24,38,23,45,24,38,28,29,31,21,32,14,31,9,28]);
    p(glint,[10,27,15,27,21,29,31,27,38,26,31,30,22,31,16,30]);
    l(glint,[13,19,19,17,28,17,31,18]);
    l(blue,[18,20,20,23,20,26,18,29]);
    l(glint,[17,20,19,23,19,26,17,28]);
    o(ink,13,24,3,3);
    b(glint,12,22,2,2);
    b('#7aa0da',14,25,1,1);
    l(ink,[7,26,9,26]);
    p(blue,[22,26,28,25,33,28,30,29,25,29]);
    l(cyan,[23,26,27,26,30,28]);
    [23,28,33].forEach(function (x) { l('#3996bf',[x,20,x+1,21,x+2,20]); });
    [25,30,35].forEach(function (x) { l(glint,[x,22,x+1,23,x+2,22]); });
    d.star(41,13,silver);
    d.star(15,37,'#85c7e4');
  }

  function crab(d) {
    var p=d.poly, l=d.line, b=d.box, o=d.oval;
    var amber='#d26737', gold='#ffb733', butter='#ffe17a';
    // 两侧的钳子、步足与眼柄。
    function mirror(a) { return a.map(function (v,i) { return !side||i%2 ? v : 63-v; }); }
    for (var side=0;side<2;side++) {
      p(ink,mirror([20,24,15,22,9,22,5,18,5,12,8,8,14,7,13,12,16,14,19,10,21,14,20,19,17,21,21,22]));
      p(amber,mirror([20,23,16,20,19,17,20,14,19,12,16,16,12,13,12,9,8,10,6,14,7,18,10,21,14,21,19,26]));
      p(gold,mirror([7,16,7,12,9,9,13,8,11,12,14,16,17,16,19,13,18,18,14,20,10,19]));
      l(butter,mirror([7,16,7,12,10,9,12,9]));
      l(light,mirror([9,15,9,13,10,12]));
      l(gold,mirror([15,21,19,24]));
      for (var j=0;j<3;j++) {
        var x=9+3*j, y=24+5*j;
        p(ink,mirror([23,y-1,22,y+2,x+3,y+2,x,y+6,x-1,y+2,x+2,y-1]));
        p(amber,mirror([24,y-2,23,y+1,x+2,y+1,x,y+4,x,y+2,x+2,y]));
        l(gold,mirror([x,y+2,x+2,y,19,y,23,y-2]));
      }
      var eye=side ? 38 : 25;
      o(ink,eye,17,5,6);
      o(butter,eye,17,4,5);
      o(gold,eye,17,3,4);
      o(ink,eye,16,2,3);
      b(glint,eye-1,14,2,2);
    }
    o(ink,31,27,15,9);
    o(ink,32,27,15,9);
    o(amber,31,27,14,8);
    o(amber,32,27,14,8);
    o(gold,31,26,13,7);
    o(gold,32,26,13,7);
    p(butter,[20,24,24,21,29,20,36,20,41,22,43,24,37,23,29,22]);
    l(light,[20,24,25,21,30,20]);
    o(butter,31,30,8,3);
    o(butter,32,30,8,3);
    b('#ee7850',22,26,4,2);
    b('#ee7850',38,26,4,2);
    l(ink,[28,26,30,28,33,28,35,26]);
    d.star(50,10,light);
  }

  function key(d) {
    var p=d.poly, l=d.line, o=d.oval;
    var shade='#8d5038', brass='#cb823d', gold='#f3bc60', shine='#ffe49b';
    // 双环的镂空保留透明，钥匙轴在末端开槽。
    p(ink,[22,21,28,15,51,38,51,41,48,44,45,44]);
    p(shade,[23,21,28,16,50,38,50,40,47,43,45,43]);
    p(gold,[24,21,28,17,49,38,45,42]);
    l(shine,[26,19,47,40]);
    l(light,[33,26,42,35]);
    p(ink,[45,32,50,27,53,27,56,30,56,33,51,38,48,35,48,33,46,34]);
    p(brass,[44,33,50,28,52,28,55,31,55,33,50,38,48,36,51,33,49,31,46,35]);
    l(shine,[45,32,50,28,52,28,54,30]);
    l(gold,[50,36,54,32,52,30]);
    p(shade,[24,25,32,17,36,21,28,29]);
    [[28,21],[32,25]].forEach(function (a) {
      var x=a[0],y=a[1];
      p(ink,[x-5,y+2,x+2,y-5,x+5,y-2,x-2,y+5]);
      p(brass,[x-4,y+2,x+2,y-4,x+4,y-2,x-2,y+4]);
      l(shine,[x-3,y+2,x+2,y-3]);
    });
    [[23,11],[15,19]].forEach(function (a) {
      var x=a[0],y=a[1];
      o(ink,x,y,8,8);
      o(shade,x,y,7,7);
      o(brass,x,y-1,7,6);
      o(gold,x,y-1,6,6);
      l(shine,[x-6,y-1,x-5,y-4,x-2,y-6,x+2,y-6,x+4,y-5]);
      o(shade,x,y,4,4);
      o(null,x,y,3,3);
      l(shine,[x-2,y+4,x+1,y+4,x+4,y+1]);
    });
    p(shade,[17,13,20,10,24,14,27,15,28,18,23,23,20,22,19,19,15,16]);
    p(gold,[17,13,20,11,23,15,26,16,23,21,20,18]);
    o(ink,22,17,3,3);
    o('#44959a',22,17,2,2);
    l(glint,[21,17,22,16]);
    d.star(33,10,shine);
    d.star(19,33,gold);
  }

  function letter(d) {
    var b=d.box, l=d.line, p=d.poly, o=d.oval;
    var paper='#fff1cd', shade='#c3b8af', edge='#4272ab', blue='#6daed0', stamp='#d0514d';
    b(ink,7,8,50,32);
    b(ink,6,9,52,30);
    b(edge,7,9,50,30);
    b(blue,7,9,50,27);
    b(paper,9,11,46,25);
    for (var x=10;x<=50;x+=8) {
      p(light,[x,10,x+2,9,x+5,9,x+3,10]);
      p('#c3dbee',[x,37,x+2,36,x+5,36,x+3,37]);
    }
    for (var y=14;y<35;y+=7) {
      l(light,[7,y,8,y-1,8,y+1,7,y+2]);
      l(glint,[55,y,56,y-1,56,y+1,55,y+2]);
    }
    p(shade,[9,12,54,12,54,15,40,25,54,35,9,35,23,25,9,15]);
    p('#efd8b6',[10,35,26,23,37,23,53,35]);
    l(light,[10,35,26,24,37,24,53,35]);
    p(edge,[9,11,54,11,54,13,34,28,29,28,9,13]);
    p(paper,[9,11,54,11,33,27,30,27]);
    l(light,[9,11,54,11]);
    l(blue,[11,12,30,25,33,25,51,12]);
    o(stamp,44,18,7,7);
    o(paper,44,18,6,6);
    o(stamp,44,18,5,5);
    o(paper,44,18,4,4);
    p(stamp,[41,17,43,16,44,17,46,16,47,17,44,21]);
    for (var j=0;j<3;j++) {
      var t=15+j*2;
      l(stamp,[27,t,30,t-1,34,t,38,t-1]);
    }
    d.star(12,9,glint);
  }

  var icons={ ticket:ticket, shell:shell, fish:fish, crab:crab, key:key, letter:letter };
  window.afSouvenir=function (canvas,id) {
    canvas.width=64;
    canvas.height=48;
    var c=canvas.getContext('2d');
    if (!c || !Object.prototype.hasOwnProperty.call(icons,id)) return;
    icons[id](brushes(c));
  };
}());
