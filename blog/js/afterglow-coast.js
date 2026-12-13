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
  function trackside() {
    var c=sheet(2400,197),x;
    c.translate(0,-150);
    // The contact wire stays put when the pantographs slide under it.
    fill(c,metal,0,181,2400,1);
    for(x=0;x<2400;x+=477) {
      for(var j=0;j<477;j++) {
        var y=156+20*sin(j*Math.PI/477);
        fill(c,'#39335a',x+80+j,y,1,1);
        if(j%79===0)fill(c,'#39335a',x+80+j,y,1,182-y);
      }
      fill(c,metal,x+80,154,4,19);fill(c,edge,x+80,154,1,19);
    }
    fill(c,'#6c5575',0,296,2400,2);
    for(x=0;x<2400;x+=28) fill(c,'#574966',x,298,4,8);
    for(x=0;x<2400;x+=24) {
      fill(c,metal,x,308,2,41);
      fill(c,'#c98783',x,309,1,35);
    }
    fill(c,'#41375c',0,307,2400,3); fill(c,edge,0,307,2400,1);
    fill(c,'#47395a',0,325,2400,2);
    return c.canvas;
  }
  function pierSign(c) {
    // Sunlit enamel blade on the last lamp post, with the same arrows on the paving.
    fill(c,shadow,24,224,117,40);fill(c,'#f8cd9b',25,225,115,36);
    fill(c,'#24606a',27,227,111,32);
    c.fillStyle='#ffedbc';c.textAlign='center';c.font='bold 14px Microsoft YaHei';
    c.fillText('海滨码头',98,243);c.font='bold 9px Consolas';c.fillText('P I E R',98,254);
    line(c,'#ffe1a3',37,242,56,242,3);
    for (var d=-1;d<=1;d+=2) {
      line(c,'#ffe1a3',36,242,44,242+d*7,3);
      for(var j=0;j<3;j++)line(c,'#ffcf80',17+j*16,374,26+j*16,374+d*6,3);
    }
    fill(c,edge,23,223,119,2);
  }
  function station() {
    var c=sheet(2400,480),r=random(162),i,x,y;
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
    pierSign(c);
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
      var h=floor(36+13*sin(x*.014)+10*cos(x*.041)+r()*12);
      line(c,'#172744',x,480,x+8,481-h,2);
      for(var i=0;i<6;i++) {
        var y=480-r()*h, dx=(r()-.5)*24;
        line(c,i%2?'#162441':'#222b4c',x,y,x+dx,y-9,2);
        if(i===2 && r()>.84) {
          oval(c,'#865573',x+dx,y-10,3,2);fill(c,'#d88c92',x+dx-1,y-12,3,1);
        }
      }
    }
    // Keep the wires opaque while fading any pole in front of a traveller.
    for(x=130;x<2900;x+=784) {
      for(var j=0;j<3;j++) {
        for(i=0;i<784;i++) fill(c,dark,x+i,74-j*12+sin(i/784*Math.PI)*(64+j*18),1,j===1?2:1);
      }
    }
    var p=sheet(64,480);
    fill(p,dark,22,-4,15,480); fill(p,'#402e50',34,0,3,450);
    fill(p,'#a65862',37,0,1,420);
    fill(p,shadow,0,80,64,7); fill(p,metal,3,84,18,41);
    for(j=0;j<3;j++) fill(p,dark,2+27*j,67,7,20);
    for(i=0;i<4;i++) fill(p,metal,20,145+i*44,18,4);
    return {pole:p.canvas, grass:c.canvas};
  }
  var enamel='#17535a', green='#206e69', ivory='#f7d69c', steel='#53455b';
  function trainWindow(c,x,seat) {
    // Interior lights, the sunset reflected in the upper pane and hanging straps.
    fill(c,steel,x,247,29,45);fill(c,'#926c6a',x+1,248,27,43);
    fill(c,dark,x+2,249,25,41);fill(c,'#d68265',x+3,250,23,38);
    fill(c,'#ffc281',x+3,252,23,29);fill(c,'#ffd996',x+4,252,21,3);
    fill(c,'#e89b70',x+3,274,23,5);fill(c,'#955c61',x+3,282,23,6);
    fill(c,'#ac6760',x+10,253,1,9);
    oval(c,'#8c5e60',x+10,263,3,3);oval(c,'#ffbd7d',x+10,263,2,2);
    if(seat%5===1 || seat%5===2) {
      var u=x+(seat%2?10:17);
      oval(c,'#524060',u,277,5,6);oval(c,'#51425f',u,287,8,5);
      fill(c,'#ffc292',u-3,271,5,1);
    }
    line(c,'#fff2ba7d',x+20,251,x+3,276,2);
    line(c,'#ffdfad54',x+24,252,x+8,275,1);
    fill(c,steel,x+2,259,25,2);fill(c,'#ffe4ab',x,292,29,1);
  }
  function slidingDoors() {
    var c=sheet(48,89);
    for(var i=0;i<2;i++) {
      var x=i*24;
      fill(c,shadow,x,0,24,89);fill(c,ivory,x+1,1,22,86);
      fill(c,green,x+1,52,22,35);fill(c,enamel,x+1,55,22,32);
      fill(c,'#478373',x+1,58,2,28);fill(c,steel,x+3,7,18,40);
      fill(c,metal,x+4,8,16,38);fill(c,'#e8976e',x+5,9,14,36);
      fill(c,'#ffcd88',x+5,11,14,23);
      line(c,'#fff0b691',x+17,12,x+5,32,1);
      fill(c,'#a45958',x+6,28,12,4);fill(c,ivory,x+8,29,8,1);
      fill(c,'#9fa9a1',x+(i?3:19),48,2,9);
      fill(c,'#ffd993',x+1,86,22,1);
    }
    return c.canvas;
  }
  function doorway(c,x) {
    fill(c,shadow,x-27,241,54,95);
    fill(c,'#9c5f59',x-24,244,48,89);
    fill(c,'#ffc584',x-22,250,44,66);
    fill(c,'#fbdf97',x-16,247,32,3);
    fill(c,steel,x-16,255,32,50);
    fill(c,'#7f6580',x-15,256,30,44);
    fill(c,'#e5987b',x-15,272,30,28);
    if(x===1200)oval(c,'#ffdc8a',x+4,283,6,6);
    else fill(c,'#ffa368',x-15,279,30,5);
    fill(c,'#97587a',x-15,284,30,15);
    fill(c,'#ffc390',x-15,285,30,1);fill(c,'#ffc390',x-5,289,13,1);
    fill(c,'#9a555a',x-23,304,46,13);fill(c,'#eb906d',x-23,305,46,2);
    fill(c,'#c87c66',x-22,317,44,15);
    for(var d=-1;d<=1;d+=2) {
      fill(c,'#814854',x+d*18,250,3,76);fill(c,'#ffe495',x+d*18,250,1,76);
      line(c,'#ffca82',x+7*d,317,x+17*d,331,2);
    }
    fill(c,metal,x-1,255,2,48);fill(c,'#ffdd9a',x-24,332,48,2);
    fill(c,'#a47867',x-25,335,50,3);fill(c,shadow,x-25,338,50,2);
    fill(c,shadow,x-5,235,10,5);fill(c,'#e46c43',x-4,236,8,3);
  }
  function collector(c,x) {
    // Twin pantographs against the contact wire.
    for(var d=-1;d<=1;d+=2) {
      line(c,metal,x+d*6,183,x+d*25,197,2);
      line(c,metal,x+d*25,197,x+d*10,214,2);
      line(c,'#bf7e79',x+d*7,183,x+d*25,196);
      fill(c,steel,x+d*10-4,214,8,6);
    }
    fill(c,metal,x-23,182,46,2);fill(c,'#fcbb85',x-19,181,38,1);
    fill(c,metal,x-32,219,64,4);
  }
  function trainLayer() {
    var c=sheet(2400,170),doors=[];
    c.translate(0,-180);
    for(var i=0;i<5;i++) {
      var x=20+i*472;
      if(i<4) {
        fill(c,shadow,x+458,243,22,90);
        for(var r=0;r<4;r++)fill(c,steel,x+464+r*3,248,1,79);
      }
      fill(c,shadow,x+22,330,419,17);
      for(var b=0;b<2;b++) {
        var wheel=x+55+b*350;
        oval(c,metal,wheel,341,17,14);oval(c,steel,wheel,342,9,8);
      }
      if(!(i%2))collector(c,x+113);
      // Rounded roof edge, air intakes, gutters and continuous body panels.
      for(var k=0;k<3;k++) {
        var vent=x+168+k*87;
        fill(c,metal,vent,211,65,12);fill(c,'#84677a',vent+1,212,63,9);
        fill(c,'#eeac86',vent+2,212,61,1);
        for(var q=0;q<10;q++)fill(c,steel,vent+6+q*5,215,3,5);
      }
      for(var row=0;row<18;row++) {
        var cut=round(18*Math.pow(1-row/17,2));
        fill(c,row<2?'#f6a77e':row<5?'#ac716c':row<12?'#755770':steel,x+cut,220+row,464-2*cut,1);
      }
      fill(c,metal,x,237,464,103);
      fill(c,green,x+2,237,460,100);fill(c,ivory,x+2,240,460,56);
      fill(c,'#fce9ba',x+2,240,460,2);fill(c,'#dea077',x+2,294,460,2);
      fill(c,enamel,x+2,300,460,36);
      fill(c,'#d9bc83',x+2,328,460,2);fill(c,'#3e8274',x+2,334,460,2);
      for(var panel=0;panel<2;panel++) {
        var start=x+113+panel*156;
        for(var j=0;j<3;j++)trainWindow(c,start+32*j,i*3+j+panel);
        fill(c,'#337264',start,305,93,1);fill(c,'#31695e',start,322,93,1);
      }
      trainWindow(c,x+12,i);trainWindow(c,x+426,i+2);
      for(var p=0;p<3;p++) {
        var center=x+80+p*156;
        doorway(c,center);doors.push(center);
        fill(c,shadow,center-23,235,10,10);
        c.textAlign='center';c.fillStyle=ivory;c.font='bold 8px Consolas';c.fillText(i+1,center-18,243);
      }
      var emblem=x+157;
      oval(c,'#e8c589',emblem,314,12,7);oval(c,enamel,emblem,314,10,6);
      for(j=-8;j<9;j++)fill(c,'#edce8f',emblem+j,313+2*sin(j*.55),1,2);
      c.font='bold 10px Consolas';c.fillStyle=ivory;
      c.fillText('SHIOMI  '+(301+i),x+317,317);
      if(i===0||i===4) {
        var front=i===0?x+4:x+455;
        fill(c,shadow,front-2,239,4,98);
        fill(c,steel,front-3,292,10,12);fill(c,i?'#e56357':'#ffe6a3',front-2,294,8,7);
        fill(c,shadow,front-5,326,13,7);
        if(!i) {
          var beam=c.createRadialGradient(front,298,2,front,298,49);
          beam.addColorStop(0,'#ffcb7bb5');beam.addColorStop(1,'#ffae5b00');
          fill(c,beam,front-48,250,96,96);
        }
      }
    }
    var light=sheet(88,24);
    for(var n=0;n<24;n++) {
      light.globalAlpha=.48*(1-n/24);
      fill(light,'#ffbd6a',20-n*.8,n,48+n*1.6,1);
    }
    return {body:c.canvas,leaf:slidingDoors(),doors:doors,light:light.canvas};
  }
  function drawTrain(c,run,t,still,cam,w) {
    var age=still||run.open?run.duration+2:Math.max(0,t-run.start);
    // Constant braking to zero, a short pause, then the paired leaves retract.
    var left=clampIndex(1-age/run.duration,1);
    var tx=round(run.distance*left*left)-round(cam);
    var phase=clampIndex((age-run.duration-.28)/.82,1);
    var slide=round(12-12*cos(phase*Math.PI)), width=24-slide;
    var cars=run.cars;
    c.drawImage(cars.body,tx,180);
    for(var j=0;j<cars.doors.length;j++) {
      var x=tx+cars.doors[j];
      if(x<-27||x>w+27)continue;
      if(width) {
        c.drawImage(cars.leaf,slide,0,width,89,x-24,244,width,89);
        c.drawImage(cars.leaf,24,0,width,89,x+slide,244,width,89);
      }
      if(age>=run.duration) {
        fill(c,width?'#ffb652':'#99f6d3',x-4,236,8,3);
        if(slide)fill(c,'#ffdd8f',x-slide,336,slide*2,2);
      }
    }
    return phase;
  }
  // All poses share the platform's pixel grid. These little cels are rasterised
  // only when the station opens. Transparent dots keep the moving layers separate.
  var paint = {
    k:'#161732', a:'#2c2449', b:'#48315c', c:'#754266', d:'#b66469', t:'#ffad72',
    e:'#e18b77', f:'#ffd492', g:'#fff0c4', h:'#ffc397', i:'#f29b92', j:'#9f485a',
    r:'#d46151', o:'#f88856', y:'#ffcb69', m:'#d9c4b8', s:'#958ca9', n:'#5b527b',
    w:'#373553', l:'#22213b', p:'#755075', u:'#a9bfce', q:'#587397'
  };
  function cel(rows,cx,cy) {
    var width=rows.reduce(function (max,row) { return Math.max(max,row.length); },0);
    var c=sheet(width,rows.length);
    rows.forEach(function (row,y) {
      for (var i=0,j=0; i<row.length; i=j) {
        for (j=i+1;j<row.length && row[i]===row[j];j++) {}
        if (row[i]!=='.') fill(c,paint[row[i]],i,y,j-i,1);
      }
    });
    return function (ctx,x,y) { ctx.drawImage(c.canvas,x-cx,y-cy); };
  }
  function cast() {
    // The heroine looks right by default. Headset, backpack and cat all pick up
    // the sunset rim light, but the hair, hem and loose ends move independently.
    var head=cel([
      '.................ttt......',
      '...............ttbbbt...',
      '..............tbc..t...',
      '..........ttttttttttttt.....',
      '........ttcbbbaabbccccctt...',
      '......tdccbaabbbbbbccbccct..',
      '.....tccbbbabbbbbbbbbbcccbt.',
      '....tcbbbaabbbccbbccbbbcccbt',
      '...tcbbaaabbcbbcccbccbbcbcct',
      '..tcbbaaabbbbbbbbccbcccbbcbt',
      '..dbbaaaabaabbabbbbaccbabbct',
      '.dcbaaaaaaaabaaaabbaaabbabbt',
      '.cbbbaakaaaajbaaaaabaabbabct',
      '.bbaaaakaaaajhbaaahabbahbabt',
      'kbbaaaakaaaajhhabahhbbhhbbbt',
      'kbaaaaakkaaajhhhabhhhahhhbbt',
      'kaaaaaakkaaajhhhhahhjjjhhhhj',
      'kaaaakakkakajhhhhhhhhhhhhhhj',
      'kaaaakakkakajhhhhhhhhhhhhhhh',
      'kaaaakakaaajhhhhhhhhhhhhhhhhj',
      'kaaakkakaaaajhhhihhhhhhhhhhhf',
      'kaakkkakakaaajhiiihhhhhhhhhj',
      'kaakakkakkakajhhhhhhhhhhhjjh',
      'kaakkkkakkakajhhhhhhhhhhhhhj',
      'kakakkakkkkaajjehhhhhhhhhhj.',
      '.kakkakkkakaajjjeehhhhhhjj..',
      '..kkakkakkkajjjeejjjjjjj....',
      '...kkkkakkkaajjjjhj.........',
      '......kkkkaaakjjjjj.........'
    ],15,28);
    var band=cel([
      '............ggggg....',
      '..........fggffft...',
      '..........fgfejkkj..',
      '..........fgfckkkk..',
      '...........fgecakk..',
      '............fgfcak..',
      '.............ggfck..',
      '..............ggfk..',
      '..............tgfk..',
      '...............gmk..',
      '...............fgk..',
      '...............fgk..',
      '..............ksssk.',
      '..............kmgsk.',
      '..............ksssk.',
      '.............kkfffkk.',
      '...........kfgggggffk',
      '..........kmgfteeetfgk',
      '.........kmgtrrrrrretfk',
      '.........ksfrjoooootrfk',
      '........kmgdrrooooootrfk',
      '........ksgdrrooooootrfk',
      '........ksgdrrooooootrfk',
      '........knfdjrooooootrfk',
      '.........kmedjrooooork.',
      '.........knmejjrrrrjfk.',
      '..........knmeedjjdfk..',
      '...........kknnmmffk...',
      '.............kkkkkk....'
    ],18,27);
    var hoodie=cel([
      '......aaaaaaaakkkkkk......',
      '....ajjjjjddddjjjrrrooott.',
      '...ajrrroooooooodjjrroootk',
      '..ajrooootttrrrrrrrrjrooof',
      '.akjrrrroooooooorrrjjjooot',
      '.kjjjjjrrroooooooooooooott',
      '..akjjjjjjjjrrrrrrrttottoa',
      '...kkjrrrjjjjjjdoojoyoottk',
      '....karrrroooooooojgoooofk',
      '.....kjorroooooorrjgoootfk',
      '.....kjroooooooooojgoooofk',
      '.....kjrroooooooooyfoooofk',
      '.....kjrrroooooooojfoooofk',
      '.....kjrrroooooorrrrrrroft',
      '.....kjrrrroooojroooorryot',
      '....kjrrrroooojroooorrroot',
      '....kjrrrroooooooorrroootk',
      '....kjjjrrrooooorrroooootk',
      '...kjjjjrrrrooooooorrrrjjt',
      '....kjjjjjjjrrrrrrrrroook.',
      '....kkkkkkjjjjjjrrrrroook.',
      '.....kwwwwnkkkkkkkkkkkkkk.',
      '.....kwlnwnllwnllwnllwnsk.',
      '....kwllwnnllwnllwnllwnnk.',
      '....kkkkskkkkwkkknkkkkkkk.',
      '........kkkkkkkkkkkkkkkk..'
    ],15,20);
    var bag=cel([
      '....kkkkk.....',
      '...kmssssk....',
      '..knkkkkkk....',
      '.kqnwwwwnnk...',
      'kqqquuuussnk..',
      'kqnnnnnnnnnk..',
      'kqwwwwwwwssk..',
      'kwlllmlmlwwk..',
      'kqlwkwkwkwwk..',
      'kqlwwwwwwnnk..',
      'kqlwnnnnnnkk..',
      'knwkkkkkkknk..',
      'kwllwqwwwqnk..',
      'kwllwqqqqquk..',
      'kwllwqwwwwnk..',
      'kwllwqwwwwnk..',
      'kkllwwwwwwlk..',
      '.kkkkkkkkkk...'
    ],17,16);
    function shoe(c,x,y,near) {
      fill(c,paint.k,x-3,y-6,7,6);
      fill(c,paint.k,x-1,y-4,9,4);
      fill(c,near?paint.q:paint.w,x-2,y-5,5,3);
      fill(c,near?paint.m:paint.n,x+2,y-4,2,2);
      fill(c,near?paint.g:paint.s,x-2,y-2,9,1);
      fill(c,paint.d,x-2,y-4,2,1);
    }
    function leg(c,pose,near,rise) {
      var hip=near?-3:3;
      var ankle=pose.x, y=-5-pose.lift;
      var knee=round((hip+ankle)/2+pose.lift*.85);
      line(c,paint.k,hip-3,-25-rise,knee-3,-16,7);
      line(c,paint.k,knee-3,-16,ankle-3,y-3,6);
      line(c,near?paint.b:paint.a,hip-2,-24-rise,knee-2,-15,5);
      line(c,near?paint.w:paint.l,knee-2,-14,ankle-2,y-3,4);
      fill(c,near?paint.m:paint.s,ankle-2,y-3,4,3);
      fill(c,near?paint.g:paint.n,ankle-1,y-4,3,1);
      shoe(c,ankle,y+5,near);
    }
    // A planted shoe travels back by exactly the distance that the world moves.
    // The other leg swings through, lifting the heel before the toe comes down.
    function foot(u,rest,blend) {
      var forward=u>.5;
      var dx=forward?-10*cos((u-.5)*2*Math.PI):10-u*40;
      return {x:round(dx*blend+rest*(1-blend)),lift:forward?round(6*sin((u-.5)*2*Math.PI)*blend):0};
    }
    function sleeve(c,dx,near) {
      var x=round(dx*.48)-2, y=-31-round(Math.abs(dx)*.15);
      line(c,paint.k,-7,-42,x-4,y-3,9);
      line(c,paint.k,x-4,y-3,dx-5,y+2,10);
      line(c,near?paint.r:paint.j,-6,-41,x-3,y-2,7);
      line(c,near?paint.r:paint.j,x-3,y-2,dx-4,y+3,8);
      if (near) {
        line(c,paint.o,-5,-40,x-2,y-1,5);
        line(c,paint.o,x-2,y-1,dx-2,y+3,5);
        fill(c,paint.t,dx,y+3,2,3);
        fill(c,paint.j,dx-3,y+3,3,1);
      }
      fill(c,paint.j,dx-3,y+8,7,3);
      fill(c,near?paint.h:paint.e,dx-1,y+11,4,3);
      fill(c,paint.j,dx,y+14,3,1);
    }
    function traveller(c,x,y,t,track,blend,facing) {
      var phase=track%40/40;
      var near=foot(phase,-4,blend), far=foot((phase+.5)%1,4,blend);
      var rise=round(blend*(1-cos(phase*4*Math.PI)));
      oval(c,'#35234573',x-6,y,22,3);
      c.save(); c.translate(round(x),round(y)); c.scale(facing,1);
      leg(c,far,false,rise); leg(c,near,true,rise);
      c.translate(0,-rise);
      sleeve(c,near.x+3,false);
      hoodie(c,0,-22);
      bag(c,0,-23);
      line(c,paint.k,-7,-41,2,-38,3);
      line(c,paint.s,-7,-41,2,-38);
      sleeve(c,round(-near.x*.83)-5,true);
      c.translate(blend>.55?1:0,sin(t*2.4)>.5&&!blend?-1:0);
      // Wind moves separate wisps of hair even when she has just stopped.
      for(var i=0;i<3;i++) {
        var tip=-16-i-round(3*blend);
        line(c,paint.a,-14,-53-i*4,tip,-45-i*4+2*sin(t*2.8+i),2);
      }
      head(c,0,-39);
      fill(c,paint.h,8,-43,4,1);
      if ((t+1)%4.6<.12) {
        fill(c,paint.a,6,-48,5,1);
      } else {
        fill(c,paint.k,6,-50,5,2);fill(c,paint.k,8,-49,3,4);
        fill(c,paint.d,8,-46,2,1);fill(c,paint.g,8,-49,1,1);
      }
      band(c,-1,-41);
      fill(c,paint.y,4,-59,1,6);fill(c,paint.y,2,-57,5,2);
      fill(c,paint.g,4,-57,1,1);
      c.restore();
    }
    var catHead=cel([
      '.k............t.',
      '.kk..........tk.',
      '.kak........tak.',
      '.kpkk.kkkkktpak.',
      '.kppkwsswwkkpak.',
      '.kwwllwwllllwwt.',
      'kwlllllllllllwkt',
      'klllllllllllllkt',
      'klllllllllllllkt',
      '.kllllllllllllk.',
      '.klllllllpwllkt.',
      '..kklllnmmnwkt..',
      '....kkkkkkkk....',
      '.....rrooyr.....',
      '......rjyyj.....'
    ],8,14);
    function kitten(c,x,y,t,track,moving,facing) {
      var stride=track%22/22, bob=moving ? round(.8*sin(stride*4*Math.PI)) : 0;
      oval(c,'#26193777',x-2,y,15,2);
      c.save();c.translate(x,y);c.scale(facing,1);
      var hx=moving?9:3,hy=moving?-10+bob:-12;
      // A curling tail held high during the trot, with a gentle flick while seated.
      for(var i=0;i<16;i++) {
        var u=i/15, tx,ty;
        if (moving) {
          tx=-7-11*u-3*sin(u*Math.PI);
          ty=-10-u*14+2*sin(t*4+u*4)+u*u*4;
        } else {
          tx=-6-u*14;
          ty=-4-4*sin(u*2.7)+sin(t*2.6+u)*u*u*5;
        }
        fill(c,paint.k,tx,ty,3,3);
        fill(c,paint.w,tx,ty,2,1);
      }
      if (moving) {
        // A diagonal trot. The far pair are a half cycle ahead of the near pair.
        for(i=0;i<4;i++) {
          var side=i%2===0?-1:1;
          var offset=(side===1)!==(i<2) ? .5 : 0;
          var paw=foot((stride+offset)%1,0,1);
          var px=round(side*6+paw.x*.55),py=round(paw.lift*.62);
          line(c,i<2?paint.k:paint.l,side*6-2,-10+bob,px-2,-4-py,4);
          fill(c,paint.k,px-2,-3-py,5,3);
          fill(c,paint.u,px+1,-2-py,2,1);
        }
        oval(c,paint.k,0,-12+bob,11,6); oval(c,paint.l,0,-13+bob,10,5);
        fill(c,paint.n,-5,-18+bob,10,1);
      } else {
        oval(c,paint.k,-3,-7,7,6); oval(c,paint.l,1,-10,6,7);
        fill(c,paint.n,-8,-11,2,1);
        fill(c,paint.m,2,-12,2,5);
        for(i=0;i<2;i++) {
          fill(c,paint.k,i*5-2,-8,4,8);
          fill(c,paint.l,i*5-1,-7,2,6);
          fill(c,paint.u,i*5,-2,3,1);
        }
      }
      catHead(c,hx,hy);
      var blink=(t+.8)%3.8<.135;
      for(i=0;i<2;i++) {
        var ix=hx-4+7*i;
        fill(c,paint.y,ix,hy-6,3,blink?1:2);
        if (!blink) { fill(c,paint.k,ix+1,hy-6,1,2);fill(c,paint.g,ix+2,hy-6,1,1); }
      }
      c.restore();
    }
    return {traveller:traveller,kitten:kitten};
  }
  window.afCoast=function (canvas,api) {
    var sky=skyLayer(), hills=islands(), rail=trackside(), deck=station(), front=foreground(), c=canvas.getContext('2d');
    var x=api.fromPier?216:api.fromTide?1224:1180,target=x, heading=1, cam=0, w=0, h=480, last=-1, cat=x+80;
    var service=null, leaving=false;
    var actors=cast(), ready=false, keyDir=0, track=0, blend=0;
    var paws=0, catFacing=-1, moving=false, speed=142, greeted=-10;
    function limit(v) { return Math.max(110,Math.min(2300,v)); }
    function stride(dx) {
      var next=limit(x+dx);
      if (dx) heading=Math.sign(dx);
      track+=Math.abs(next-x);
      x=next;
    }
    // Steer to a spot just behind the traveller. A small dead band lets the cat
    // settle without shuffling. Passing either way uses the front of the platform.
    function follow(dt,still) {
      var dx=x-cat, gap=Math.abs(dx), side=Math.sign(dx)||catFacing;
      if (!api.has('k10')) {
        moving=false;
        if (gap>20) catFacing=side;
        return;
      }
      var distance=gap-54;
      if (still) {
        if (distance>8 || distance<-18) cat=x-side*54;
        catFacing=side;moving=false;
        return;
      }
      if (distance>8 || (distance<-16 && x===target && !keyDir)) moving=true;
      if (Math.abs(distance)<.75 || (keyDir && distance<0)) moving=false;
      if (!moving) {
        if (gap>26) catFacing=side;
        return;
      }
      var step=Math.sign(distance)*Math.min(Math.abs(distance),dt*Math.min(214,44+8*Math.abs(distance)));
      cat+=step*side;
      paws+=Math.abs(step);
      catFacing=side*Math.sign(distance);
    }
    function resize() {
      var ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
      w=canvas.width=Math.min(1270,Math.max(240,round(ratio*h)));
      canvas.height=h; c.imageSmoothingEnabled=false;
    }
    function inspect(shortcut) {
      if (shortcut && service && service.open) { train(); return; }
      var near=function(pos){ return Math.abs(pos-x)<75; };
      if (Math.abs(cat-x)<88 && !api.has('k10')) {
        api.found('k10'); api.caption('站长','摸了摸它的头。脖子上的红牌写着「不许喂饭」。它决定陪你走一段。');
        greeted=last;
      } else if (near(484)||near(1615)) {
        api.found('h01');api.caption('最后一罐','售货机里剩下一瓶「应急食品」。投币口卡着一粒白米。');
      } else if (near(265)||near(1440)||near(2105)) {
        api.found('m04-ticket');api.caption('末班车时刻表','23:59 的那一栏被涂掉了，下面画着一颗星星。');
      } else if ([402,1070,1870,2270].some(near)) {
        api.caption('汐见站','站牌背后藏着一张旧车票。目的地那一栏写着「雨停以后」。');
      } else if (near(cat)) {
        api.caption('站长','它蹭了蹭你的鞋带，又抬头看看远处的灯塔。');
        greeted=last;
      } else if (x<190) api.caption('海滨码头','沿着地上的箭头再往左走几步，就到栈桥了。');
      else api.caption('风从海上来','往右走有值班的小猫和候车亭，往左走到尽头是海滨码头。');
    }
    function train() {
      if (service) {
        if (service.open) api.board();
        return;
      }
      // The camera can move independently of the train. Fix both ends of its
      // journey in station coordinates and keep the doors open until boarding.
      var distance=cam+w+24;
      service={cars:trainLayer(),start:Math.max(0,last),distance:distance,
        duration:Math.max(2.4,Math.sqrt(distance/100)),open:false};
      api.found('l06');
      api.caption('海上列车','汽笛从右边传来。等车门打开，就可以上车了。');
      api.draw();
    }
    function draw(t,still) {
      var dt=last<0 ? 0 : Math.max(0,Math.min(.1,t-last)); last=t;
      if (keyDir && !still) {
        stride(keyDir*dt*speed);
        target=x;
      } else {
        var delta=target-x;
        stride(still ? delta : Math.sign(delta)*Math.min(Math.abs(delta),dt*speed));
      }
      var walking=!still && (x!==target || (keyDir && limit(x+keyDir)!==x));
      blend=still ? 0 : walking ? Math.min(1,blend+dt*18) : Math.max(0,blend-dt*15);
      follow(dt,still);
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
      c.drawImage(rail,-round(cam),150);
      var doorsOpen=service&&drawTrain(c,service,t,still,cam,w);
      c.drawImage(deck,-round(cam),0);
      if(doorsOpen) {
        c.globalAlpha=doorsOpen;
        var cars=service.cars;
        for(i=0;i<cars.doors.length;i++) {
          var dx=cars.doors[i]-round(cam);
          if(dx>-44&&dx<w+44)c.drawImage(cars.light,dx-44,347);
        }
        c.globalAlpha=1;
      }
      // Separate ground lines let her pass the cat without moving a sitting cat.
      actors.traveller(c,x-cam,371,t,track,blend,heading);
      actors.kitten(c,round(cat-cam),401,t,paws,moving,catFacing);
      if (!still && t-greeted<1.15) {
        var cx=round(cat-cam)+catFacing*4, cy=round(366-13*(t-greeted));
        c.globalAlpha=Math.min(1,(1.15-t+greeted)*4,clampIndex((Math.abs(cx-x+cam)-16)/10,1));
        fill(c,paint.r,cx-4,cy,3,2); fill(c,paint.r,cx+1,cy,3,2);
        for(var k=0;k<5;k++) fill(c,paint.o,cx-4+k,cy+2+k,9-k*2,1);
        fill(c,paint.g,cx-3,cy+1,2,1);
        c.globalAlpha=1;
      }
      var offset=round(cam*1.19);
      for (var post=138-offset; post<w+50; post+=784) {
        if (post < -36) continue;
        var proximity=Math.min(Math.abs(x-cam-post),Math.abs(cat-cam-post));
        c.globalAlpha=.18+.82*clampIndex((proximity-12)/36,1);
        c.drawImage(front.pole,post-30,0);
      }
      c.globalAlpha=1;
      c.drawImage(front.grass,-offset,0);
      if(!ready) {
        ready=true;
        if (api.fromPier) api.caption('回到汐见站','往右是站台和候车亭，海风还跟在你身后。');
        else if (api.fromTide) api.caption('回到汐见站','站台上的钟还停在黄昏。往左走到尽头，就能到海滨码头。');
        else api.caption('开往海上的列车','点地面或用 A / D 走动，按 E 查看。向左走到尽头是海滨码头。');
      }
      if (x===110 && !leaving) {
        leaving=true;keyDir=0;target=x;
        api.pier();return;
      }
      if (x>110) leaving=false;
      if (doorsOpen===1 && !service.open) {
        service.open=true;api.ready();
      }
    }
    function move(pos) { keyDir=0; target=limit(pos); api.draw(); }
    function direction(dir) {
      if (dir===keyDir) return;
      keyDir=dir;
      if (dir && api.still()) { move(x+dir*76); return; }
      // Discard any pending click destination. A tap before the next frame
      // still shows a response, and key-up never queues extra travel.
      if (dir) {
        stride(dir*2);
        blend=.35;
      }
      target=x;
      api.draw();
    }
    resize();
    return {
      resize:resize, draw:draw, inspect:inspect,
      direction:direction,
      position:function () { return {x:x,cat:cat}; },
      step:function (dir) { move(x+dir*76); },
      walk:function (at) { move(cam+at*w); },
      train:train,
      dispose:function () { canvas.width=1; canvas.height=1; }
    };
  };
}());
