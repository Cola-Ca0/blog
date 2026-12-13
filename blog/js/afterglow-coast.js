/* Shiomi · hand-built layers in a 480-row pixel field. */
(function () {
  'use strict';
  var floor=Math.floor, sin=Math.sin, cos=Math.cos, round=Math.round;
  function sheet(w,h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c.getContext('2d');
  }
  function fill(c,color,x,y,w,h) {
    c.fillStyle=color; c.fillRect(round(x),round(y),round(w),round(h));
  }
  function oval(c,color,x,y,rx,ry) {
    for (var i=-ry; i<=ry; i++) {
      var half=round(rx*Math.sqrt(1-i*i/(ry*ry)));
      fill(c,color,x-half,y+i,2*half+1,1);
    }
  }
  function line(c,color,x,y,x1,y1,d) {
    var steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-x1),Math.abs(y-y1))));
    for (var i=0; i<=steps; i++) fill(c,color,x+(x1-x)*i/steps,y+(y1-y)*i/steps,d||1,d||1);
  }
  function gradient(c,y,h,colors) {
    var g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach(function (s,i) { g.addColorStop(i/(colors.length-1),s); });
    fill(c,g,0,y,c.canvas.width,h);
  }
  function random(seed) {
    return function () { seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; };
  }
  // Four octaves of relief give the sunlit edges of the cumulus banks their chipped texture.
  function skyLayer() {
    var c=sheet(1520,480), r=random(1304), noise=[], i,x,y;
    for(i=0;i<65536;i++) noise.push(r()-.5);
    function n(a,b) {
      var row=floor(a)+256*floor(b), u=a-floor(a), v=b-floor(b);
      return (noise[row&65535]*(1-u)+noise[row+1&65535]*u)*(1-v)+
        (noise[row+256&65535]*(1-u)+noise[row+257&65535]*u)*v;
    }
    function cloud(a,b) {
      return n(a/70,b/48)*.58+n(a/26,b/21)*.29+n(a/9,b/7)*.15+n(a/3,b/3)*.065;
    }
    gradient(c,0,244,['#202a66','#555f9c','#d58caf','#ffa784','#ffce90']);
    gradient(c,241,148,['#f5b49c','#a881a7','#68729c','#355386','#263b65']);
    var g=c.createRadialGradient(741,218,19,741,218,210);
    g.addColorStop(0,'#ffe995'); g.addColorStop(.25,'#ffaf6f98'); g.addColorStop(1,'#f8946700');
    fill(c,g,0,0,1520,241);
    for(i=0;i<290;i++) fill(c,'#ffe6df99',r()*1520,r()*139,r()>.96?2:1,1);
    oval(c,'#fff2c1',741,214,26,26);
    var palette=['#ffdfa3','#ffb077','#ff8e76','#e17782','#af6087','#825787','#65558b','#504e83'];
    for(x=0;x<1520;x++) {
      var bank=.63+.25*cos(x*.016)+.14*sin(x*.045)-.76*Math.exp(-Math.pow((x-741)/145,2));
      for(y=6;y<229;y++) {
        var cover=cloud(x,y)+bank*.6-Math.pow((y-139)/128,2)-.23;
        if(cover<0) continue;
        var light=cloud(x+(x<741?5:-5),y-6);
        var shade=.55*cover+light*.32+(y-110)*.002+.13;
        fill(c,palette[clampIndex(floor(shade*10),7)],x,y,1,1);
      }
    }
    for(i=0;i<120;i++) {
      x=r()*1530; y=150+r()*88;
      fill(c,i%4?'#ffc39790':'#a9628699',x,y,5+r()*79,1+r()*1.4);
    }
    for(i=0;i<6100;i++) {
      x=r()*1520; y=242+r()*132;
      var bright=Math.abs(x-741)<r()*((y-242)*.83+13);
      fill(c,bright?(r()<.36?'#ffe296':'#ffba7e98'):(r()<.4?'#60447737':'#ffc6ac46'),x,y,r()*(3+(y-240)/11)+1,1);
    }
    return c.canvas;
  }
  function clampIndex(v,m) { return Math.max(0,Math.min(v,m)); }
  function islands() {
    var c=sheet(1830,480), r=random(935),x,y,i;
    for(i=0;i<3;i++) {
      for(x=0;x<1830;x++) {
        var a=sin(x*.006+i*4)*.55+cos(x*.019+i)*.17+sin(x*.045)*.06+sin(x*.18)*.02;
        var h=Math.max(0,(a+.34)*(76-i*18)-i*9+r()*2);
        fill(c,['#a36087','#74527b','#4e4875'][i],x,244-h,1,h);
        fill(c,'#9b729348',x,244,1,r()*h*.35);
      }
    }
    for(x=0;x<1820;x+=4+floor(r()*6)) {
      if (x>720 && x<1050 || x%467>411) continue;
      var height=4+r()*16+9*sin(x/28), w=floor(5+r()*8);
      fill(c,'#574774',x,246-height,w,height);
      fill(c,'#755079',x,246-height,w,1);
      fill(c,'#cb7d88',x,246-height,1,height);
      for(y=249-height;y<245;y+=3) {
        for(i=1;i<w-1;i+=3) if (r()>.63) fill(c,'#ffc389',x+i,y,2,1);
      }
      for (i=0;i<4;i++) fill(c,'#fca58970',x-i,246+r()*19,r()*6,1);
    }
    // A squat lighthouse at the end of the breakwater.
    x=1069;
    fill(c,'#4b4573',x-41,244,178,4);
    for(i=0;i<37;i++) {
      var d=floor(i/10);
      fill(c,i<9||i>16?'#efbda7':'#b75261',x-d,206+i,9+d*2,1);
      fill(c,'#734e73',x+6,206+i,d+4,1);
    }
    fill(c,'#5a3f63',x-3,204,16,3); fill(c,'#503e64',x-1,197,12,7);
    fill(c,'#ffe497',x+1,197,7,6);
    for(i=0;i<6;i++) fill(c,'#634267',x-2+i,196-i,14-i*2,1);
    fill(c,'#543964',x+4,187,1,6);
    for(i=0;i<75;i++) fill(c,'#ffca9166',x-5+r()*15,249+r()*25,r()*5,1);
    return c.canvas;
  }
  var metal='#252643', edge='#faab76', shadow='#131f3a', dark='#15223b';
  function lamp(c,x) {
    fill(c,metal,x,171,5,178); fill(c,'#b37577',x,171,1,178);
    fill(c,metal,x-26,170,30,4); fill(c,metal,x-28,174,12,6);
    fill(c,'#ffda93',x-27,179,10,3);
    var g=c.createRadialGradient(x-22,182,1,x-22,182,41);
    g.addColorStop(0,'#ffce7da6');g.addColorStop(1,'#ff986900');fill(c,g,x-65,141,86,86);
    line(c,metal,x-16,174,x,190,2);
    fill(c,metal,x-2,323,9,26);
  }
  function sign(c,x) {
    [x-44,x+41].forEach(function (p) {
      fill(c,metal,p,210,4,139); fill(c,'#a57372',p,212,1,136);
      fill(c,shadow,p-2,341,8,8);
    });
    fill(c,shadow,x-51,206,104,54); fill(c,'#fcd1a2',x-49,208,100,48);
    fill(c,'#a45361',x-49,242,100,8);
    c.textAlign='center'; c.fillStyle='#382f4b'; c.font='bold 16px Microsoft YaHei'; c.fillText('汐  见',x,227);
    c.font='bold 8px Consolas'; c.fillText('S H I O M I',x,238);
    c.fillStyle='#ffdeb0'; c.fillText('←  06        08  →',x,249);
    fill(c,metal,x-56,204,113,3);fill(c,edge,x-56,203,113,1);
  }
  function station() {
    var c=sheet(2400,480),r=random(162),i,x,y;
    // Seawall and steel rails.
    fill(c,'#6c5575',0,296,2400,2);
    for(x=0;x<2400;x+=28) fill(c,'#574966',x,298,4,8);
    for(x=0;x<2400;x+=24) {
      fill(c,metal,x,308,2,41);
      fill(c,'#c98783',x,309,1,35);
    }
    fill(c,'#41375c',0,307,2400,3); fill(c,edge,0,307,2400,1);
    fill(c,'#47395a',0,325,2400,2);
    gradient(c,347,133,['#a47982','#876275','#604a68','#302c50']);
    for(x=-40;x<2400;x+=62) {
      line(c,'#4e3c5888',x,347,x-56,480);
      line(c,'#ffcb912f',x+1,347,x-55,480);
    }
    [349,354,368,390,419,459].forEach(function (v) { fill(c,'#382f514d',0,v,2400,2); });
    for(i=0;i<11500;i++) fill(c,i%2?'#221c352e':'#f6ae9029',r()*2400,347+r()*133,1+r()*4,1);
    for(x=0;x<2400;x+=16) {
      fill(c,'#e2996d',x,364,15,5);
      for(i=0;i<4;i++) fill(c,'#ffd198',x+i*4,365,2,2);
    }
    for (x=80;x<2400;x+=477) {
      lamp(c,x);
      for (i=0;i<3;i++) for (var a=0;a<477;a++) {
        fill(c,'#292745',x+a,174+i*7+(27+i*5)*sin(a/477*Math.PI),1,1);
      }
    }
    [402,1070,1870,2270].forEach(function (sx) { sign(c,sx); });
    // Timber canopy, ticket notice and bench.
    [155,1340,2010].forEach(function (p) {
      fill(c,'#39304b',p,182,211,12);
      for(i=0;i<12;i++) fill(c,i%2===0?'#6e4964':'#704458',p-i,175+i,213+i*2,1);
      fill(c,edge,p,175,213,2);fill(c,dark,p-14,187,241,6);
      [p+5,p+202].forEach(function (b) {
        fill(c,dark,b,190,9,162);fill(c,'#915865',b,194,2,154);
        line(c,metal,b,223,b+(b>p+100?-29:29),193,4);
        fill(c,metal,b-3,342,15,11);
      });
      fill(c,'#ffc282',p+60,193,90,3); fill(c,'#bd7461',p+66,196,78,1);
      fill(c,'#4c3753',p+23,193,2,20);fill(c,'#4c3753',p+74,193,2,20);
      fill(c,metal,p+19,211,61,68); fill(c,'#e6b98d',p+21,213,57,63);
      fill(c,'#a4485b',p+24,216,50,7);
      for(i=0;i<12;i++) {
        fill(c,'#825670',p+25,225+i*4,12,1);
        fill(c,'#825670',p+40,225+i*4,12+r()*19,1);
      }
      for(i=0;i<9;i++) fill(c,'#4536518c',p+26-i*2,348+i,162,1);
      for (i=0;i<3;i++) fill(c,dark,p+42+57*i,302,5,50);
      for (i=0;i<5;i++) {
        y=300+i*6;
        fill(c,'#562f48',p+26,y,153,5); fill(c,'#b05d55',p+26,y,153,2);
      }
      fill(c,dark,p+22,330,162,5); fill(c,edge,p+22,328,161,2);
    });
    [484,1615].forEach(function (p) {
      fill(c,'#893d55',p-29,245,62,106);fill(c,'#da6157',p-28,246,54,104);
      fill(c,'#fa9881',p-28,245,54,2);
      fill(c,'#423453',p-25,251,48,49);
      for(y=0;y<3;y++) {
        fill(c,'#fcbb7f',p-23,253+y*15,44,12);
        for(i=0;i<7;i++) {
          fill(c,['#47848a','#b34b57','#fbde94','#556586'][floor(r()*4)],p-22+6*i,256+15*y,4,8);
          fill(c,'#f9dda1',p-22+6*i,255+15*y,3,1);
          fill(c,'#ffd889',p-22+6*i,266+15*y,2,1);
        }
      }
      fill(c,metal,p+6,303,16,18); fill(c,'#94c5a2',p+8,305,12,3);
      fill(c,'#ffac75',p+13,311,4,8); fill(c,shadow,p-18,331,34,12);
      fill(c,'#973c4f',p-15,337,28,4);
      c.fillStyle='#ffdbab';c.font='italic bold 11px Georgia'; c.textAlign='left';c.fillText('Cola',p-24,318);
    });
    return c.canvas;
  }
  function foreground() {
    var c=sheet(2900,480),r=random(320);
    for (var x=0;x<2900;x+=2) {
      var h=floor(42+16*sin(x*.014)+12*cos(x*.041)+r()*15);
      line(c,'#172744',x,480,x+8,481-h,2);
      for(var i=0;i<6;i++) {
        var y=480-r()*h, dx=(r()-.5)*24;
        line(c,i%2?'#162441':'#222b4c',x,y,x+dx,y-9,2);
        if(i===2 && r()>.84) {
          oval(c,'#865573',x+dx,y-10,3,2);fill(c,'#d88c92',x+dx-1,y-12,3,1);
        }
      }
    }
    // Near telephone poles slide through the frame faster than the platform.
    for(x=130;x<2900;x+=784) {
      fill(c,dark,x,-4,15,480); fill(c,'#402e50',x+12,0,3,450);
      fill(c,'#a65862',x+15,0,1,420);
      fill(c,shadow,x-22,80,64,7);fill(c,metal,x-19,84,18,41);
      for(var j=0;j<3;j++) {
        fill(c,dark,x-20+27*j,67,7,20);
        for(i=0;i<784;i++) fill(c,dark,x+i,74-j*12+sin(i/784*Math.PI)*(64+j*18),1,j===1?2:1);
      }
      for(i=0;i<4;i++) fill(c,metal,x-2,145+i*44,18,4);
    }
    return c.canvas;
  }
  function carriage(c,x) {
    for(var i=0;i<4;i++,x+=123) {
      fill(c,shadow,x-4,285,126,4);fill(c,metal,x+9,259,103,9);
      fill(c,'#67485d',x+7,258,105,3);
      fill(c,metal,x,264,121,29);fill(c,'#be6259',x+1,265,119,25);
      fill(c,'#eea874',x+1,266,119,15);fill(c,'#fcd596',x+1,282,119,2);
      for(var j=0;j<11;j++) {
        var d=x+4+j*10;
        fill(c,'#68465a',d,268,9,12);
        fill(c,(j+i)%4?'#ffcd79':'#f29a61',d+1,269,7,9);
        if(j%3===1) fill(c,'#654460',d+3,275,3,4);
        if(j===1||j===9) fill(c,metal,d-1,267,1,22);
        fill(c,'#ffab6444',d,299,8,7);
      }
      fill(c,edge,x+1,285,3,3); fill(c,shadow,x+10,292,9,4);fill(c,shadow,x+97,292,9,4);
      if(!i) fill(c,'#ffebac',x+117,284,4,4);
    }
  }
  // A small travelling broadcaster, drawn at the scene's native resolution.
  function traveller(c,x,y,t,walking,facing) {
    var swing=walking?round(5*sin(t*14)):0;
    oval(c,'#33274d80',x-7,y,23,3);
    c.save(); c.translate(round(x),round(y)); c.scale(facing,1);
    [-1,1].forEach(function (d) {
      var fx=d*(swing+3), lift=d===1&&walking?round(3*Math.max(0,cos(t*14))):0;
      line(c,dark,3*d,-17,fx,-6-lift,4);
      fill(c,'#dbac9d',fx,-7-lift,4,4);
      fill(c,dark,fx-1,-4-lift,7,4);fill(c,'#e7c6aa',fx-1,-2-lift,7,1);
    });
    if(walking) c.translate(0,-round(Math.abs(swing)*.42));
    fill(c,dark,-8,-23,17,8);
    fill(c,'#3a3862',-7,-24,15,7);
    fill(c,'#9e5666',-8,-36,17,16);
    fill(c,'#f39469',-7,-36,15,14);
    fill(c,'#ffcb90',6,-35,2,14);
    oval(c,'#e87561',-3,-36,11,4);
    fill(c,shadow,-12,-34,6,13);fill(c,'#53537b',-11,-33,5,10);fill(c,'#e9aa75',-11,-31,3,2);
    line(c,'#b95958',-4,-33,-3-swing,-24,5);fill(c,'#ffbe8a',-3-swing,-22,3,3);
    oval(c,dark,-1,-47,12,12);oval(c,'#ffbe8d',4,-45,9,9);
    fill(c,dark,9,-46,2,4);fill(c,'#f58d79',7,-41,4,1);
    oval(c,'#432e54',-2,-51,12,8);
    oval(c,'#332648',-7,-46,6,10);
    line(c,'#412c51',-7,-48,-14,-37+sin(t*2),3);
    line(c,'#412c51',2,-57,12,-49,3);line(c,metal,-2,-55,5,-46,2);
    line(c,edge,0,-59,9,-56);line(c,edge,10,-55,13,-51);
    line(c,'#cf9b85',-5,-57,-1,-47,2);
    oval(c,'#e6b190',-1,-45,5,5);oval(c,'#803f4b',-1,-45,4,4);oval(c,'#ff905d',-1,-45,3,3);
    fill(c,'#ffdc7d',3,-52,3,1);fill(c,'#ffdc7d',4,-53,1,3);
    c.restore();
  }
  function kitten(c,x,t) {
    oval(c,'#2b224358',x,358,15,2);
    oval(c,dark,x,352,6,6);oval(c,dark,x-3,344,7,5);
    for(var i=0;i<4;i++) {
      fill(c,dark,x-9,336+i,i+1,1);fill(c,dark,x+3-i,336+i,i+1,1);
    }
    fill(c,edge,x-8,344,2,1);fill(c,edge,x-3,344,2,1);fill(c,'#dc7054',x-5,348,8,2);
    line(c,dark,x+3,355,x+13,352,2);line(c,dark,x+13,352,x+15+2*sin(t*3),347,2);
  }
  window.afCoast=function (canvas,api) {
    var sky=skyLayer(), hills=islands(), deck=station(), grass=foreground(), c=canvas.getContext('2d');
    var x=1180,target=x, heading=1, cam=0, w=0, h=480, last=-1, trainStart=-90, trainT=-1, cat=1260;
    var ready=false, walking=false;
    function resize() {
      var ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
      w=canvas.width=Math.min(1270,Math.max(240,round(ratio*h)));
      canvas.height=h; c.imageSmoothingEnabled=false;
    }
    function inspect() {
      var near=function(pos){ return Math.abs(pos-x)<75; };
      if (near(cat) && !api.has('k10')) {
        api.found('k10'); api.caption('站长','摸了摸它的头。脖子上的红牌写着「不许喂饭」。它决定陪你走一段。');
      } else if (near(484)||near(1615)) {
        api.found('h01');api.caption('最后一罐','售货机里剩下一瓶「应急食品」。投币口卡着一粒白米。');
      } else if (near(265)||near(1440)||near(2105)) {
        api.found('m04-ticket');api.caption('末班车时刻表','23:59 的那一栏被涂掉了，下面画着一颗星星。');
      } else if ([402,1070,1870,2270].some(near)) {
        api.caption('汐见站','站牌背后藏着一张旧车票。目的地那一栏写着「雨停以后」。');
      } else if (near(cat)) {
        api.caption('站长','它蹭了蹭你的鞋带，又抬头看看远处的灯塔。');
      } else api.caption('风从海上来','往右走有值班的小猫和候车亭。靠近以后再看看。');
    }
    function draw(t,still) {
      var dt=last<0 ? 0 : Math.max(0,Math.min(.1,t-last)); last=t;
      var dist=target-x;
      if(dist) heading=Math.sign(dist);
      if (still || Math.abs(dist)<dt*108) x=target;
      else x+=heading*dt*108;
      walking=x!==target;
      cam=clampIndex(x-w/2,2400-w);
      // Portrait screens have less room above the controls.
      var sy=w<440?.885:1;
      c.setTransform(1,0,0,1,0,0);
      fill(c,'#222944',0,0,w,480);
      c.setTransform(1,0,0,sy,0,0);
      var sx=round((1520-w)*.5+(cam-(2400-w)/2)*.17);
      c.drawImage(sky,-sx,0);
      for(var i=0;i<150;i++) {
        var a=(i*47.34)%160-80;
        fill(c,'#ffe9a0b0',741-sx+a+sin(t+i)*7,246+i*2%53+sin(t*2+i),2+3*sin(i+t),1);
      }
      var hx=round((1830-w)*.5+(cam-(2400-w)/2)*.41);
      c.drawImage(hills,-hx,0);
      for(i=0;i<5;i++) {
        var bx=811+i*21-hx+12*sin(t*.25),by=126+sin(i*2)*10+i*3;
        line(c,'#463656',bx-4,by+sin(t*4+i)*2,bx,by+2);
        line(c,'#463656',bx,by+2,bx+4,by+sin(t*4+i)*2);
      }
      if(!still) trainT=t-trainStart;
      if (trainT>=0 && trainT<14) {
        var tx=still?w*.4:round((trainT/14)*(w+540)-520);
        carriage(c,tx);
      }
      c.drawImage(deck,-round(cam),0);
      if(api.has('k10') && Math.abs(cat-x)>44) {
        cat+=Math.sign(x-cat)*(still ? Math.abs(x-cat)-38 : dt*120);
      }
      kitten(c,round(cat-cam),t);
      traveller(c,x-cam,383,t,walking,heading);
      c.drawImage(grass,-round(cam*1.19),0);
      if(!ready) {
        ready=true;
        api.caption('开往海上的列车','点地面或用 A / D 走动。靠近小猫、站牌和售货机，按 E 看看。');
      }
    }
    function move(pos) { target=Math.max(110,Math.min(2300,pos)); api.draw(); }
    resize();
    return {
      resize:resize, draw:draw, inspect:inspect,
      step:function (dir,repeat) { move((repeat ? x:target)+dir*(repeat?50:76)); },
      walk:function (at) { move(cam+at*w); },
      train:function () {
        trainStart=last-520/(w+540)*14-.65;trainT=1;
        api.found('l06');api.caption('海上列车','车窗里有人朝这边招手。海风把汽笛声吹得很远。');api.draw();
      },
      dispose:function () { canvas.width=1; canvas.height=1; }
    };
  };
}());
