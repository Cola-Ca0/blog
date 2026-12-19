/* 秋叶原 · 位置沿用原画的 1000 × 402 构图。 */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,pi=Math.PI;
  var mint='#75f1ef',gold='#ffd38b',rose='#ff749e';
  function rect(c,color,x,y,w,h) {
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function glow(c,x,y,r,color,a) {
    var light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(.32,color+'70');light.addColorStop(1,color+'00');
    c.globalAlpha=a;rect(c,light,x-r,y-r,r*2,r*2);
  }
  function star(c,x,y,r,color) {
    rect(c,color,x-r,y-.5,2*r,1);rect(c,color,x-.5,y-r,1,r*2);
    rect(c,color,x-1,y-1,2,2);
  }

  // The model in the left window and the full-size car share the same livery.
  // Keep a whole train on one strip so the window silhouettes never flicker.
  function train(model) {
    var strip=document.createElement('canvas');
    strip.width=1080;strip.height=84;
    var c=strip.getContext('2d'), body=c.createLinearGradient(0,5,0,38),glass=c.createLinearGradient(0,11,0,23);
    c.scale(2,2);
    var colors=model?['#ffc978','#de9b54','#ffe3a4','#b66a47']:['#a9bdd1','#50708a','#b6bbc7','#465166'];
    colors.forEach(function (color,i) { body.addColorStop(i/3,color); });
    glass.addColorStop(0,'#f4e5b2');glass.addColorStop(.54,'#fbc083');glass.addColorStop(1,'#936958');
    var dark='#182337',line=model?'#ba3832':'#eb7848';
    for (var car=0;car<3;car++) {
      c.save();c.translate(180*car,0);
      rect(c,dark,0,10,180,29);
      rect(c,'#343740',4,5,169,33);
      rect(c,'#617185',8,4,159,2);
      rect(c,'#a9bad2',9,4,156,.7);
      for (var i=0;i<2;i++) {
        var u=27+i*92;
        rect(c,'#1c2e42',u,1,33,4);rect(c,'#869bb6',u,1,33,1);
        for (var j=0;j<6;j++) rect(c,'#506076',u+2+j*5,2,2,2);
        rect(c,dark,u,38,31,3);
      }
      rect(c,body,1,7,175,29);
      rect(c,line,1,25,175,model?11:5);
      rect(c,model?'#ffe093':'#fac96c',1,26,175,1.3);
      rect(c,'#242c3b',1,33,175,.8);
      for (i=0;i<4;i++) {
        var x=5+i*40;
        rect(c,dark,x,10,25,14);
        rect(c,glass,x+1,11,23,12);
        rect(c,'#fff0c7',x+2,11,21,1);
        rect(c,'#8d705a',x+12,11,1,12);
        rect(c,'#ae8769',x+6,12,1,3);rect(c,'#f6ead2',x+5,14,3,1);
        for (j=0;j<2;j++) {
          var n=car*17+i*3+j;
          if (n%5===3 || n%7===2) continue;
          var px=x+6+11*j+sin(n*16)*2,py=18+sin(n*7)*1.6;
          c.fillStyle=n%3?'#443549':'#63443a';
          c.beginPath();c.arc(px,py,1.85,0,pi*2);c.fill();
          c.beginPath();c.ellipse(px+.5,py+3,3.2,1.8,0,0,pi*2);c.fill();
          rect(c,n%3?'#363045':'#523c3b',px-2.5,py+3,6,20-py);
        }
        rect(c,'#ffdeb475',x+2,14,21,1);
        rect(c,'#382e4a88',x,22,25,2.5);
        rect(c,dark,x+27,10,11,25);
        rect(c,body,x+28,11,9,24);
        rect(c,line,x+28,25,9,4);
        rect(c,glass,x+29,12,7,9);
        rect(c,'#273142',x+32,10,1,25);
      }
      rect(c,dark,164,9,12,15);rect(c,'#6a8bad',166,11,8,2);
      if (car===2) {
        rect(c,dark,166,16,6,8);rect(c,gold,168,17,5,5);
        rect(c,'#fff2c6',172,26,4,2);
      }
      if (!car) rect(c,'#ff5866',1,27,4,2);
      if (car!==2) rect(c,'#ffa75a',166,13,7,2);
      rect(c,'#2533594d',1,8,175,26);
      for (i=0;i<36;i++) rect(c,i%3?'#a2dbf323':'#2225513d',3+(i*71)%168,9,1,25);
      rect(c,'#20273f66',1,32,175,4);
      rect(c,'#20233a99',175,9,3,28);
      c.restore();
    }
    return strip;
  }
  var span=new Path2D('M218 136H800V180H218Z');
  function crossing(c,strip,head) {
    if (head<215 || head>1345) return;
    c.save();c.clip(span);
    c.drawImage(strip,head-536,140,540,42);
    c.globalCompositeOperation='screen';
    glow(c,head-1,167,17,'#ffde98',.96);glow(c,head-534,168,10,'#fc4152',.86);
    c.beginPath();c.rect(head-535,136,535,45);c.clip();
    // Reflections stay beneath their signs as each coach passes through.
    c.save();c.beginPath();c.rect(216,148,588,28);c.clip();
    c.translate(0,156);c.scale(1,.5);
    glow(c,306,0,52,rose,.35);glow(c,468,0,68,mint,.33);glow(c,713,0,49,rose,.42);
    c.restore();
    // Wires and the two foreground gantries stay in front of the cars.
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    rect(c,'#1a202b99',216,145,588,.8);rect(c,'#1a202b99',216,157,588,.8);
    rect(c,'#152631',216,171,588,1.2);rect(c,'#11202be0',216,175,588,1.3);
    for (var x=221;x<805;x+=14) rect(c,'#112235db',x,170,1.15,11);
    [385,741].forEach(function (x) {
      rect(c,'#162230',x-3,136,6,45);rect(c,'#515662',x,136,1,45);
      c.strokeStyle='#172635';c.lineWidth=1.5;
      c.beginPath();c.moveTo(x-18,136);c.lineTo(x,156);c.lineTo(x+18,136);c.stroke();
    });
    c.restore();
  }

  // The marquee sits behind the railway. Leave the painted note visible at rest.
  var mascot=[
    '..##.........##..',
    '..###.......###..',
    '..##.#######.##..',
    '..#...........#..',
    '.#.............#.',
    '.#.............#.',
    '.#...##...##...#.',
    '.#...##...##...#.',
    '.#.............#.',
    '..#....#.#....#..',
    '...#....#....#...',
    '....#########....'
  ];
  function marquee(c,t,live,encore) {
    c.save();c.translate(424,83);
    // Follow the corners of the panel. Light from its roof and the overhead
    // wires is in front of the pixels, and the railway is in front of both.
    c.beginPath();c.moveTo(.5,-.3);c.lineTo(106.4,-2);
    c.lineTo(106.5,89.5);c.lineTo(.5,89.8);c.closePath();c.clip();
    if (live) {
      var sky=c.createLinearGradient(14,-3,83,84);
      sky.addColorStop(0,'#101846');sky.addColorStop(.55,'#15316a');sky.addColorStop(1,'#3d1451');
      c.fillStyle=sky;c.fillRect(0,-3,108,94);
      glow(c,39,36,51,encore?'#fb498a':'#0b91bd',.52);c.globalAlpha=1;
      for (var i=0;i<28;i++) {
        c.globalAlpha=.33+.4*(1+sin(t*3+i))*.5;
        star(c,(i*37+9)%104,3+(i*31+72-t*9%72)%72,i%3 ? .64 : 1.41,i%2?mint:rose);
      }
      c.globalAlpha=1;
      var bob=1.5*sin(t*6);
      c.save();c.translate(8,14+bob);
      c.strokeStyle=encore?gold:mint;c.lineWidth=2.5;
      c.beginPath();c.arc(26,15,22,pi,2*pi);c.stroke();
      mascot.forEach(function (row,y) {
        if (y===6 && t%4>3.79) return;
        for (var i=0;i<row.length;i++) if (row[i]==='#') rect(c,'#cef9ed',i*3,y*3,3,3);
      });
      rect(c,rose,-1,15,6,12);rect(c,rose,46,15,6,12);
      rect(c,'#fbcbe5',-.5,16,1,8);rect(c,'#ffc6ce',46,16,1,8);
      if (encore) {
        star(c,62,4,4,gold);star(c,76,1,2,gold);
        rect(c,gold,19,36,13,4);rect(c,'#ff9468',24,39,4,3);
      }
      c.restore();
      c.font='italic 900 30px "Arial Black",Arial,sans-serif';
      c.shadowColor=encore?'#ee9346':'#92ffec';c.shadowBlur=6;
      c.fillStyle=encore?gold:'#e1ffff';c.fillText('39',63,44,39);c.shadowBlur=0;
      for(i=0;i<17;i++) {
        var h=Math.round(6+7*(1+sin(4*t+i*.61))+5*cos(2*t-i*1.15));
        for(var j=0;j<h;j+=3)rect(c,j>12?rose:mint,i*6+2,86-j,4,2);
      }
      for(i=0;i<91;i+=2)rect(c,'#130d3e42',0,i,107,.55);
      for(i=0;i<5;i++)glow(c,10+21.3*i,.9-.31*i,12,'#70caff',.63);
      c.globalAlpha=1;
      c.strokeStyle='#0f112add';c.lineWidth=1;
      [55.7,62.5,73,88.1].forEach(function (y) {
        c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(49,y+.5,107,y+.73);c.stroke();
      });
    } else {
      // At rest leave the painted musical note and its spectrum intact.
      c.globalCompositeOperation='screen';
      for(var k=0;k<15;k++)glow(c,4+k*7,80,7,mint,.06+.22*Math.pow(sin(2*t+k),2));
    }
    c.restore();
  }
  function street(c,t,live) {
    c.save();c.globalCompositeOperation='screen';
    glow(c,478,119,83,mint,live ? .23 : .06+.025*sin(3*t));
    glow(c,710,107,36,rose,.13+.06*sin(2.1*t));
    glow(c,945,252,45,'#3f8bff',.17+.09*sin(4.3*t));
    // Let the pavement, rather than the whole street, catch the neon.
    var columns=[[375,gold],[431,mint],[470,rose],[526,'#7b9ef9'],[609,rose],[705,gold]];
    columns.forEach(function (r,i) {
      var x=r[0],color=r[1];
      for (var j=0;j<13;j++) {
        var phase=t*(1.25+i*.27)+j*3.7+i,w=9+6*sin(j*6.8+i);
        var y=346+(j*41+i*23)%54;
        c.globalAlpha=.14+.12*cos(phase);
        rect(c,color,x-w/2+sin(phase)*4+sin(j*7)*11,y,w,.9);
      }
    });
    c.lineWidth=.7;
    for (var i=0;i<14;i++) {
      var age=(t*.64+i*.47)%1;
      c.globalAlpha=.33*sin(age*pi);c.strokeStyle=i%2?mint:rose;
      c.beginPath();c.ellipse(334+i*53%304,352+i*29%47,age*10,age*2,0,0,2*pi);c.stroke();
    }
    c.restore();
  }

  // Track the slanted shopfront. Its shutter and the reflection in the paving
  // fade on different beats, leaving the last red cabinet on its own circuit.
  var shopfront=new Path2D('M12 135L193 183L193 343L12 395Z');
  var cabinet=new Path2D('M893 304L911 291L942 187L1000 162V402H941L902 385Z');
  var signs=[
    new Path2D('M0 5L207 145V401H0Z'),
    new Path2D('M254 0H379V145H254Z'),
    new Path2D('M610 47H792V145H610Z'),
    new Path2D('M403 75L534 68V145H403Z')
  ];
  function closing(c,time,t,plate) {
    var k=Math.max(0,Math.min(1,time));
    if (!k)return;
    c.save();c.fillStyle='#04132f';
    signs.forEach(function (sign,i) {
      c.globalAlpha=Math.min(1,Math.max(0,k*6-i))*.78;c.fill(sign);
    });
    c.globalAlpha=k*.73;rect(c,'#08132b',0,0,1000,402);
    c.save();c.clip(shopfront);
    var fall=k*k*(3-2*k);
    // Steel slats converge towards the bridge. The last one carries the pull.
    for(var j=0;j<=26;j++) {
      var u=fall-j/25;
      if(u<-.045)break;
      var a=134+u*261,b=181+u*162;
      c.beginPath();c.moveTo(10,a);c.lineTo(196,b);c.lineTo(196,b-7);c.lineTo(10,a-11);c.closePath();
      c.globalAlpha=1;c.fillStyle=j%2?'#162238':'#19283c';c.fill();
      c.lineWidth=1.6;c.strokeStyle='#0e162a';c.stroke();
      c.beginPath();c.moveTo(10,a-2);c.lineTo(196,b-1.5);c.strokeStyle='#39405a';c.lineWidth=1;c.stroke();
      if(j===0) {rect(c,'#0f162e',87,(a+b)/2-9,32,6);rect(c,'#756375',90,(a+b)/2-8,26,1);}
    }
    c.restore();
    c.save();c.clip(cabinet);c.globalAlpha=k;
    c.drawImage(plate,0,0,1000,402);c.restore();
    c.globalCompositeOperation='screen';
    glow(c,952,264,106,mint,k*(.25+.07*sin(t*4)));
    glow(c,962,317,53,rose,k*.26);
    glow(c,869,398,85,'#1664cb',k*.35);
    glow(c,916,283,10,'#fa3554',k*(.56+.32*sin(t*4.4)));
    c.globalAlpha=k;
    for (var n=0;n<18;n++) {
      var x=945+(n%6)*6,y=236+sin(n+t*4)*2+Math.floor(n/6)*6;
      star(c,x,y,1.3+sin(t*4+n),n%2?mint:gold);
    }
    c.restore();
  }
  window.afAkiba=function (canvas,api) {
    var c=canvas.getContext('2d'), normal=train(false), model;
    var entered=api.clock(),called=-Infinity,showcase=false,live=false,encore=false;
    var depart=-Infinity,closed=false,leaving=false,when=new Date().getHours();
    var lastTrain,origin,clearAt;
    function timetable(t) {
      var since=t-called,arrival=isFinite(since)?since-8.1:t-entered+1.8;
      return since<8.1?512+108*since:204+110*(arrival%15);
    }
    function finish(focus) {
      leaving=false;closed=true;depart=api.clock()-10;
      api.rename(last,'开街');api.rename(game,'隐藏曲');
      if (focus)api.focus(.89,.59);
      api.caption('零点的秋叶原','整条街都暗了。最右边那台红色街机还亮着，屏幕里多了一首曲子。');
    }
    function reopen() {
      closed=leaving=false;entered=api.clock();depart=-Infinity;
      api.rename(last,'末班车');api.rename(game,'街机');
      api.caption('营业中','卷帘门升起来了。高架桥下，又听见了报站声。');
    }
    function departure() {
      if (closed) reopen();
      else if (leaving || api.still()) finish(true);
      else {
        // Continue the car already on the bridge, including the red model.
        departing();
        api.rename(last,'跳过');api.focus(.5,.43);
        api.caption('最后一班','列车驶过高架桥，店长开始收摊了。再等一会儿，看看哪盏灯没有熄灭。');
      }
      api.draw();
    }
    function departing() {
      depart=api.clock();origin=timetable(depart);
      lastTrain=depart-called<8.1?model:normal;
      if (origin>1345)origin=205;
      clearAt=(Math.sqrt(96*96+72*(1346-origin))-96)/36;
      leaving=true;called=-Infinity;live=encore=showcase=false;
    }
    function arcade() {
      if (leaving)finish(true);
      api.visit('arcade');
    }
    function shop() {
      if(closed||leaving)reopen();
      showcase=true;api.focus(.13,.59);
      api.caption('手办店 · 夜班店长','白猫的爪子指向小小的红电车。玻璃上写着「轻敲车窗，实物接送」。');
      api.draw();
    }
    function special() {
      if(closed||leaving)reopen();
      if (!model) model=train(true);
      called=api.clock();api.focus(.50,.41);
      api.caption('橱窗加开一班','模型车的前灯亮了。抬头，红色的同款电车正从高架桥上驶过。');
      api.draw();
    }
    function screen() {
      if(closed||leaving)reopen();
      var ticket=api.has('echo-beat');
      live=!live || (ticket && !encore);
      encore=live && ticket;
      api.focus(.48,.32);
      if (!live) api.caption('39 号屏幕','耳机摘下了。屏幕把刚才的旋律还给了夜风。');
      else if (encore) {
        api.found('akiba-encore');
        api.caption('39 号屏幕 · 加演','耳机猫认出了你的星轨车票，给最后一拍补了两颗金星。');
      } else api.caption('39 号屏幕','一只像素猫戴上了耳机。它在等街机的星轨车票，拿到后再来看看。');
      api.draw();
    }
    api.point('akiba-shop','手办店的招财猫',.139,.489,shop);
    api.point('akiba-mini','橱窗里的红电车',.062,.728,special);
    api.point('akiba-screen','39 号屏幕',.477,.302,screen).className='aw-inlay aw-neon';
    api.point('akiba-arcade','门边的街机',.942,.656,arcade);
    var game=api.tool('screen','街机',arcade);
    var last=api.tool('train','末班车',departure);
    api.tool('cat','手办店',shop);
    api.tool('cup','咖啡馆',function () { api.go('lyco'); });
    api.tool('pin','',function () { api.cycle(1); },'下一个物件');
    api.caption('秋叶原 · 末班车','右手边有台亮着的街机，左边的手办店还没打烊。');
    if ((when>=23||when<5) && api.has('echo-beat')) finish(false);
    return {
      draw:function (t) {
        var elapsed=t-entered,away=t-depart;
        if (leaving && away>=clearAt+1.4)finish(true);
        var head=leaving?origin+96*away+18*away*away:timetable(t);
        c.clearRect(0,0,canvas.width,canvas.height);
        c.save();c.scale(canvas.width/1000,canvas.height/402);
        street(c,elapsed,live);
        marquee(c,elapsed,live,encore);
        if (!closed)crossing(c,leaving?lastTrain:t-called<8.1?model:normal,head);
        if (leaving||closed)closing(c,closed?1:(away-clearAt)/1.4,t,api.picture);
        if (showcase) {
          c.globalCompositeOperation='screen';
          glow(c,137,188,32,gold,.39);
          glow(c,73,288,36,gold,.33+.12*sin(elapsed*4));
          c.globalAlpha=1;star(c,47,288,4+sin(elapsed*4),gold);
          star(c,118,182,3+sin(elapsed*4),gold);star(c,153,171,2+cos(elapsed*4),mint);
        }
        c.restore();
      },
      visit:function (panel,back) {
        if (closed) api.found('echo-midnight');
        return window.afArcade(panel,back,api,closed);
      }
    };
  };
}());
