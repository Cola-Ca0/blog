/* 探索模式的透明天气层。坐标沿用首页天空的 1086 × 362 网格。
   由场景时钟提供累计秒数。相同的种子和时刻得到同一帧，暂停时也能重绘。 */
(function () {
  'use strict';
  var width = 1086, height = 362;
  var windows = [[270,289],[300,282],[327,305],[356,277],[381,291],[401,283],
    [451,275],[467,289],[502,284],[530,292],[548,291],[578,284],[629,285]];

  function pixel(c,x,y,w,h,color,a) {
    if (a <= 0) return;
    c.globalAlpha = a;
    c.fillStyle = color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function glow(c,x,y,r,color,a) {
    var halo = c.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,color);
    halo.addColorStop(1,'transparent');
    pixel(c,x-r,y-r,2*r,2*r,halo,a);
  }
  function phase(x) { return x-Math.floor(x); }
  function pulse(x) { return .5+.5*Math.sin(x); }

  function shoreline(c,t,random,morning,night) {
    var cx = morning ? 572 : 606, cy = morning ? 224 : 245;
    var color = morning ? '#fff3bb' : night ? '#a2e5ff' : '#ffca76';
    for (var i=0; i<95; i++) {
      var depth = random(), theta = i*8.21+t*(1.4+random()*2);
      var x = cx+Math.sin(theta*.6)*3+(random()-.5)*(morning ? 170 : 100)-depth*16;
      var y = cy+depth*(morning ? 39 : 28);
      if (!morning && (x > 657-depth*61 || x < 500+depth*62)) continue;
      pixel(c,x,y,2+i%7,1,color,.86*Math.pow(pulse(theta),4));
    }
    if (morning) return;
    windows.forEach(function (p,k) {
      var a = Math.pow(pulse(t*.52+k*4.25),5)*.8;
      glow(c,p[0],p[1],4,'#fe9253',a*.6);
      pixel(c,p[0],p[1],2,2,'#ffda92',a);
    });
    for (i=0; i<44; i++) {
      pixel(c,420+random()*259,231+random()*11,1+i%2,1,'#ffc87a',.76*Math.pow(pulse(t+i*1.24),3));
    }
    var flare = Math.pow(pulse(t*2.7),5);
    glow(c,704,163,9,'#fe6350',flare*.9);
    pixel(c,703,162,2,2,'#ffe0ab',flare);
  }

  function sky(c,t,random,night,morning) {
    if (night) {
      for (var i=0; i<100; i++) {
        var x = random()*721, y = random()*120;
        var a = Math.pow(pulse(t*(.57+random())+i),6);
        if (y > 100 && x > 329 && x < 431) continue;
        pixel(c,x,y,1,1,'#ddebff',a);
        if (a > .6 && i%3 === 0) {
          glow(c,x,y,6,'#b3cdff',a-.6);
          pixel(c,x-2,y,5,1,'#ddebff',a-.6);
          pixel(c,x,y-2,1,5,'#ddebff',a-.6);
        }
      }
      return;
    }
    // 海鸥掠过远云，慢慢滑翔，偶尔扇动翅膀。
    for (var k=0; k<4; k++) {
      var u = phase(t/29+.38-.039*k);
      var left = 716-u*430, top = 103+u*54+Math.sin(t*.74+k)*3+(k%2 ? 7 : -5);
      var flap = Math.sin(t*5+k)*Math.pow(pulse(t*.7+k),3);
      var ink = morning ? '#f8eaca' : '#271834';
      var opacity = Math.min(1,u*9,(1-u)*7)*.9;
      pixel(c,left-1,top,3,1,ink,opacity);
      for (var j=2; j<=4; j++) {
        var wing = top-.5*j+flap*(j-1);
        pixel(c,left-j,wing,1,1,ink,opacity);
        pixel(c,left+j,wing,1,1,ink,opacity);
      }
    }
  }

  // Three distant specks take a high route across the bay at sundown.
  function crossing(c,t) {
    var u=phase((t+6)/78)*3;
    if (u>=1) return;
    var opacity=Math.min(1,u*10,(1-u)*10);
    for(var i=0;i<3;i++) {
      var x=695-u*460+(i?23:0), y=59+u*54+(i===1?-9:i===2?13:0);
      for(var s=3;s<63;s++) {
        pixel(c,x+s,y-s*.12,1,1,'#ffd3ad',opacity*.38*(1-s/63));
      }
      pixel(c,x-5,y,10,1,'#332044',opacity);
      pixel(c,x,y-1,3,3,'#332044',opacity);
      pixel(c,x+2,y-2,1,5,'#332044',opacity);
      pixel(c,x+4,y-2,1,2,'#332044',opacity);
      pixel(c,x-3,y-1,3,1,'#ffd497',opacity*.88);
    }
  }
  function twinTail(c,t) {
    var u=phase((t+14)/92)*2;
    if (u>=1) return;
    var x=649-263*u, y=22+120*u, opacity=Math.min(1,u*10,(1-u)*10);
    for(var i=0;i<192;i++) {
      var spread=8*Math.pow(i/192,1.26), a=(1-i/192)*opacity, dy=y-i*.41;
      pixel(c,x+i,dy-spread-3,1,7,'#b880ff',a*.24);
      pixel(c,x+i,dy-spread,1,1,'#ffbcf3',a);
      pixel(c,x+i,dy+spread-2,1,6,'#73c5fb',a*.35);
      pixel(c,x+i,dy+spread,1,1,'#ddf5fc',a);
    }
    glow(c,x,y,17,'#f9adff',opacity);
    pixel(c,x-2,y-1,5,3,'#ffefcf',opacity);
    pixel(c,x-1,y-2,2,5,'#e5fbfe',opacity);
  }
  var lights;
  function blackout(c,t,photo) {
    // Find the lit windows once. The mountains and the blue reflections stay visible.
    if (!photo || !photo.naturalWidth) return;
    if (!lights) {
      lights=document.createElement('canvas');
      lights.width=740; lights.height=155;
      var ctx=lights.getContext('2d');
      ctx.drawImage(photo,0,414,1480,310,0,0,740,155);
      var im=ctx.getImageData(0,0,740,155), data=im.data;
      for (var y=0;y<155;y++) for (var x=0;x<740;x++) {
        var p=(y*740+x)*4, r=data[p], g=data[p+1], b=data[p+2];
        var edge=Math.min(1,y/13,(260-y-x*.2)/9,(732-y*.77-x)/23);
        var warm=Math.max(0,Math.min(1,(r-b*.72)/27));
        var water=x>536+y*.18 && x<682-y*.72 && y>35 && y<69;
        var nightBlue=Math.max(0,Math.min(1,1-y/108));
        data[p]=9; data[p+1]=15+nightBlue*8; data[p+2]=44+nightBlue*41;
        data[p+3]=Math.max(0,edge)*(water ? 100 : Math.min(253,48+240*warm));
      }
      ctx.putImageData(im,0,0);
    }
    c.save();
    for(var i=0;i<74;i++) {
      c.globalAlpha=Math.min(1,Math.max(0,(t-i*.033)*2));
      c.drawImage(lights,i*10,0,10,155,i*10,207,10,155);
    }
    c.restore();
  }
  function meteorShower(c,t,random) {
    for (var i=0; i<11; i++) {
      var age = phase(t/(4+random()*3)+i*.31+.08)*4;
      var x = 260+random()*425-age*165, y = 10+random()*58+age*72;
      if (age >= 1) continue;
      var a = Math.sin(age*Math.PI);
      for (var k=0; k<83; k++) {
        var strength = Math.pow(1-k/83,2)*a;
        pixel(c,x+k,y-k*.435,2,1,'#cfecff',strength);
        pixel(c,x+k,y-k*.435-2,2,4,'#81baff',strength*.24);
      }
      glow(c,x,y,12,'#93caff',a*.8);
      pixel(c,x-1,y-1,3,3,'#fcf3ff',a);
      pixel(c,x-3,y,7,1,'#e4f1ff',a*.7);
      pixel(c,x,y-3,1,7,'#e4f1ff',a*.7);
    }
  }

  function lanterns(c,t,random) {
    // 灯从对岸升起，少数近景灯可以看见纸面和灯芯。
    for (var i=0; i<110; i++) {
      var z = random(), u = phase(random()+t*(.018+.022*z));
      var x = 375+random()*306-u*124+8*Math.sin(i+t*.46);
      var y = 240-u*(139+z*132);
      var a = Math.min(1,u*12,(1-u)*6)*(.82+.18*pulse(i*2+t*3));
      var r = 1+Math.floor(4*Math.pow(z,4)*Math.sqrt(u));
      glow(c,x,y,r*4+3,'#ff8229',a*.65);
      if (r === 1) {
        pixel(c,x,y,2,2,'#ffcc67',a);
        pixel(c,x,y+1,2,1,'#fff2ae',a);
      } else {
        pixel(c,x-r+1,y-r-1,2*r-1,3*r+1,'#fa6435',a);
        pixel(c,x-r,y-r,2*r+1,2*r,'#ff8035',a);
        pixel(c,x-r+1,y,2*r-1,r+1,'#ffbd59',a);
        pixel(c,x,y,1,r+2,'#ffef97',a);
        pixel(c,x-r+1,y+r+1,2*r-1,1,'#ffe28d',a);
      }
    }
  }

  function aurora(c,t) {
    // 连续的帘幕叠上细密竖纹，底缘最亮，向高空消散。
    for (var i=0; i<2; i++) {
      var light = c.createLinearGradient(0,-110,0,9);
      light.addColorStop(0,'transparent');
      light.addColorStop(.43,i ? '#9893fc' : '#4886e6');
      light.addColorStop(.79,i ? '#73d4ed' : '#5ce8dc');
      light.addColorStop(.92,i ? '#b0f3f0' : '#7bfab7');
      light.addColorStop(1,'transparent');
      var a = t*.17+i*1.8;
      c.save();
      for (var x=30; x<735; x+=2) {
        var u = (x-30)/705;
        var wave = u*8+a+.68*Math.sin(u*14-a);
        var y = 102-27*i+34*Math.sin(wave)+9*Math.sin(2*wave+t*.3)+3*Math.cos(43*u-a);
        c.setTransform(1,0,0,1,x,Math.round(y));
        var ray = .65+.18*Math.cos(x*.31+a)+.17*Math.sin(x*1.33);
        pixel(c,0,-110,2,119,light,Math.sin(u*Math.PI)*ray*(i ? .38 : .54));
      }
      c.restore();
    }
  }

  function rain(c,t,random,room) {
    c.save();
    if (room) {
      // 窗户被显示器、绿植、窗框分割。单独裁切，防止雨丝穿过室内物品。
      c.beginPath();
      c.moveTo(922,0); c.lineTo(1050,0); c.lineTo(1050,217);
      c.lineTo(939,212); c.lineTo(924,190); c.lineTo(893,186);
      c.lineTo(893,112); c.lineTo(921,112); c.closePath();
      c.rect(1069,0,17,217);
      c.clip();
      for (var i=0; i<68; i++) {
        var x = 892+random()*194;
        var y = phase(random()+t*(.018+random()*.08)+.009*Math.sin(i+t))*225;
        var tint = i%3 ? '#e0b4ff' : '#ffd291';
        pixel(c,x,y-9,1,9,tint,.25);
        pixel(c,x,y,2,3,'#42336f',.6);
        pixel(c,x,y+2,1,1,tint,.95);
      }
    } else {
      // 只往远景落雨，避开前景人物与栏杆。
      c.beginPath();
      c.moveTo(0,0); c.lineTo(756,0); c.lineTo(749,177); c.lineTo(667,265);
      c.lineTo(652,295); c.lineTo(0,346); c.closePath(); c.clip();
    }
    for (var k=0; k<(room ? 140 : 680); k++) {
      var depth = random();
      var dy = phase(random()+t*(.64+depth*.77))*(room ? 245 : 380);
      var dx = room ? 885+random()*223-dy*.05 : random()*827-dy*.17;
      var alpha = (.08+depth*.25)*Math.sin(dy/(room ? 245 : 380)*Math.PI);
      pixel(c,dx,dy,1,3,'#bee1fa',alpha);
      if (depth > .5) pixel(c,dx-1,dy+3,1,4,'#becefa',alpha*.7);
    }
    c.restore();
  }

  window.afWeather = function (canvas,scene,weather,t,seed,blackoutAge,photo) {
    var c = canvas.getContext('2d');
    if (!c) return;
    var state = seed >>> 0;
    function random() {
      state = (1664525*state+1013904223) >>> 0;
      return state/4294967296;
    }
    c.save();
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,width,height);
    if (scene === 'sideb') {
      rain(c,t,random,true);
    } else {
      if (weather === 'rain') pixel(c,0,0,width,height,'#191b46',.22);
      shoreline(c,t,random,scene === 'morning',scene === 'night');
      if (weather !== 'rain') sky(c,t,random,scene === 'night',scene === 'morning');
      if (scene==='dusk' && weather!=='rain') crossing(c,t);
      if (scene==='night' && weather==='calm') twinTail(c,t);
      if (scene==='night' && blackoutAge>=0) blackout(c,blackoutAge,photo);
      switch (weather) {
        case 'rain': rain(c,t,random,false); break;
        case 'meteor': meteorShower(c,t,random); break;
        case 'lantern': lanterns(c,t,random); break;
        case 'aurora': aurora(c,t); break;
      }
    }
    c.restore();
  };
}());

/* Long lens inserts. One native canvas pixel equals a quarter of a weather pixel. */
window.afDistance = function (canvas, target, sky, occupied) {
  'use strict';
  var c=canvas.getContext('2d'), state=619;
  if (!c) return;
  function rng() { state=state*16807%2147483647; return state/2147483647; }
  function box(color,x,y,w,h) {
    c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function shine(x,y,r) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#ffb44e75'); g.addColorStop(1,'#f7683400');
    box(g,x-r,y-r,r*2,r*2);
  }
  var morning=sky==='morning', night=sky==='night';
  var ink=night?'#111536':morning?'#144253':'#231634';
  var wall=night?'#27366b':morning?'#448384':'#5d355b';
  var rim=night?'#7594d5':morning?'#ffe4a2':'#e7847e';
  var light=morning?'#ffe09a':night?'#ffcb7e':'#ffba6b';
  var shade=night?'#1e2652':morning?'#2d6671':'#3a214c';
  var i,j,x,y;
  c.clearRect(0,0,320,256);
  if (target===1) {
    // Penthouse, antenna, ducts, railings and the silhouette behind the glass.
    box(ink,82,86,159,170); box(shade,84,89,145,167);
    box(wall,84,89,145,9); box(ink,80,83,164,6); box(rim,81,83,163,1);
    box(ink,176,60,45,23);box(wall,176,62,38,21);box(rim,174,59,48,2);
    box(shade,182,67,18,16);box(ink,184,68,14,15);box(rim,187,70,8,3);
    box(ink,118,32,2,52);
    [43,49,53].forEach(function (y,i) { box(ink,108+i*3,y,28-i*5,1); });
    box(ink,115,77,8,6); box(light,118,31,2,2); shine(119,32,6);
    for(i=0;i<13;i++) box(ink,82+7*i,72,1,11);
    box(ink,82,72,86,1);
    for(j=0;j<3;j++) {
      y=105+67*j;
      for(i=0;i<3;i++) {
        x=92+i*48;
        var lit=i===1&&!j ? occupied : rng()>.55;
        box(ink,x-2,y-2,43,46);box(lit?light:wall,x,y,39,42);
        box(lit?'#ffdd9e':shade,x+4,y+6,33,36);
        if (lit) shine(x+19,y+18,42);
        box(ink,x+1,y+8,37,2);
        box(ink,x+7,y,1,42);box(ink,x+32,y,1,42);
        for(var a=0;a<5;a++) {
          box(lit?'#d47d5b':wall,x+2*a,y,2,40-a*7);
          box(lit?'#df895c':wall,x+37-2*a,y,2,41-a*7);
        }
      }
      box(ink,79,y+44,159,11);box(wall,79,y+44,148,5);box(rim,79,y+44,148,1);
      for(i=0;i<23;i++) box(ink,81+7*i,y+30,1,14);
      box(ink,79,y+30,157,2);
    }
    if (occupied) {
      box(ink,155,116,11,14);box(ink,153,119,15,12);
      box(ink,151,131,19,17);box(ink,149,135,23,8);
      box(ink,151,122,19,6);box(rim,152,122,17,1);
      [153,163].forEach(function (x) {
        box('#596282',x,123,5,4);box('#bbcef6',x,123,2,2);
      });
      box('#865975',153,140,15,1);
    }
    for(i=0;i<28;i++) box(ink,108+rng()*15,130+rng()*12,3,5);
    box(wall,108,141,14,8);box(rim,107,140,16,1);
    for(i=0;i<7;i++) {
      x=35+i*39; y=176+rng()*45;
      box(ink,x,y,42,90);box(wall,x,y,38,3);
      for(j=0;j<8;j++) box(rng()>.55?light:shade,x+5+8*(j%4),y+9+14*(j>>2),5,7);
    }
    for(i=0;i<320;i++) {
      box(ink,i,158+29*Math.sin(i/117),1,2);
      box(ink,i,165+27*Math.sin(i/114),1,1);
    }
  } else {
    // A distant lantern festival seen only through the finder.
    for (i=0;i<34;i++) {
      x=i*10; y=148-rng()*20;
      box(shade,x,y,12,158-Math.floor(y));box(ink,x-1,y-1,14,3);
      box(light,x+2,y+5,2,3);box(light,x+8,y+5,2,3);
    }
    [65,114,163,202,257].forEach(function (p,k) {
      var levels=[2,3,5,2,3][k];
      for (j=0;j<levels;j++) {
        var half=21-3*j;
        y=142-j*15;
        box(ink,p-half+4,y,2*half-7,16);
        box('#a54748',p-half+5,y+2,half*2-10,10);
        for(x=p-half+7;x<p+half-6;x+=4) box(light,x,y+4,2,6);
        for(x=-half;x<=half;x++) {
          var bend=Math.abs(x/half);
          var rise=5*(1-bend)*(1-bend)+Math.pow(bend,7)*4;
          box(ink,p+x,y-rise,1,4);box(rim,p+x,y-rise,1,1);
        }
        box(light,p-half,y+1,2,4);box(light,p+half-1,y+1,2,4);
      }
      box(ink,p,y-15,1,12);box(light,p-1,y-14,3,1);
      shine(p,y+8,27); shine(p,148,35);
      for(i=0;i<17;i++) box('#ffb4619a',p-8+rng()*16,161+rng()*23,4,1);
    });
    for(i=0;i<52;i++) {
      x=22+rng()*276;y=12+rng()*113;
      box('#da5536',x,y,3,4);box('#ffce75',x+1,y+1,1,3);shine(x+1,y+2,7);
    }
  }
  c.save();c.globalCompositeOperation='destination-in';
  var fade=c.createLinearGradient(0,0,320,0);
  fade.addColorStop(0,'transparent');fade.addColorStop(.25,ink);fade.addColorStop(.75,ink);fade.addColorStop(1,'transparent');
  box(fade,0,0,320,256);
  var bottom=c.createLinearGradient(0,190,0,256);
  bottom.addColorStop(0,ink);bottom.addColorStop(1,'transparent');
  box(bottom,0,0,320,256);
  c.restore();
};
