/* 海灯节 · 坐标跟随原画。升灯、倒影和摊位的蒸汽共用旅行时钟。 */
(function () {
  'use strict';
  var width=1981, height=794, sin=Math.sin, pi=Math.PI;
  function unit(n) { return Math.max(0,Math.min(1,n)); }
  function glow(c,x,y,r,color,alpha) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(.38,color+'65'); g.addColorStop(1,color+'00');
    c.globalAlpha=unit(alpha); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r);
  }

  // The warm feathered edge and translucent paper are drawn once, not once per lamp per frame.
  function lantern(red) {
    var tile=document.createElement('canvas');
    tile.width=tile.height=192;
    var c=tile.getContext('2d');
    c.translate(96,96);
    glow(c,0,3,92,red?'#ff6424':'#ff9228',.32);
    glow(c,0,4,53,'#ff9d32',.48);
    c.globalAlpha=1;
    c.fillStyle=red?'#c63b22':'#da6222';
    c.fill(new Path2D('M-19 -15L-12 -22H12L19 -15L13 16L8 19H-8L-13 16Z'));
    var paper=c.createLinearGradient(0,-20,0,17);
    paper.addColorStop(0,red?'#e34229':'#f88b29');
    paper.addColorStop(.44,red?'#ff8334':'#ffba47');
    paper.addColorStop(1,'#fff3a1');
    c.fillStyle=paper;
    c.fill(new Path2D('M-17 -14L-11 -19H11L17 -14L11 15H-11Z'));
    c.strokeStyle='#bc4e1e96'; c.lineWidth=1.5;
    c.stroke(new Path2D('M-16 -13H16M-11 -18L-10 -13L-7 14M11 -18L10 -13L7 14'));
    c.fillStyle='#ffcf65';c.fillRect(-10,-21,20,2);c.fillRect(-12,14,24,2);
    glow(c,0,7,14,'#fff691',.95);
    c.globalAlpha=1;
    c.fillStyle='#fff7c0';c.fill(new Path2D('M0 -6L3 2L8 5L3 7L0 13L-3 7L-8 5L-3 2Z'));
    c.fillStyle='#ffae48';c.fillRect(-8,18,16,2);
    if (red) {
      c.fillStyle='#f95424';c.fill(new Path2D('M-2 20H2L-1 32L-4 30Z'));
      c.fillStyle='#ffdc81';c.fillRect(-3,26,3,2);
    }
    return tile;
  }
  var gold=lantern(false), cinnabar=lantern(true);
  function floatLight(c,img,x,y,size,alpha,tilt) {
    if (alpha<=0) return;
    c.save();c.translate(x,y);c.rotate(tilt);
    c.globalAlpha=unit(alpha);
    c.drawImage(img,-size*2,-size*2,size*4,size*4);
    c.restore();
  }

  // Keep the two roofs and the low arc of the silk banners in front of the procession.
  var behind=new Path2D('M300 0H1540V364H1230L1170 346L1186 334L1160 337L1138 326L1126 298L1116 323L1097 335L1070 330L1086 346L1082 380Q962 460 818 373L816 354L847 342L813 345L785 326L775 307L764 324L735 343L708 336L731 357L717 368H300Z');
  function procession(c,t,age) {
    c.save(); c.clip(behind);
    for (var i=0;i<38;i++) {
      var z=(i*43%83)/83, phase=(i*.61803+t/(26+20*z))%1;
      var lift=phase*(422-80*z);
      var x=(i%2?774:1125)+sin(i*82)*89+phase*phase*(276*sin(i*11)-104);
      var y=390-lift;
      var a=unit(phase*9)*unit((1-phase)*7)*(.84+.12*sin(2.1*t+i));
      var size=(5+z*z*15)*(1-.77*phase);
      floatLight(c,i%4?gold:cinnabar,x+11*sin(t*.47+i)*phase,y,size,a,.13*sin(i+t*.9));
    }
    // A personal lamp lingers between the towers before joining the higher lights.
    if (age>=0 && age<17) {
      var u=age/17;
      floatLight(c,cinnabar,946+93*u*u+13*sin(8*u),427-391*u,49-40*u,
        unit(age*3)*unit((17-age)*.31),.11*sin(age*1.4));
    }
    c.restore();
  }

  var water=new Path2D('M130 540H1440V574L1293 637V663L1125 716L1117 731L805 788H508V682H417L404 634H305L289 608H130Z');
  var lanes=[216,288,367,578,705,774,774,803,941,964,1051,1128,1128,1181,1217,1288];
  function reflections(c,t,age) {
    c.save(); c.clip(water);
    c.globalCompositeOperation='screen';
    for (var i=0;i<256;i++) {
      var depth=(i*61%211)/211, p=t*(1.5+.2*(i%5))+i*13.7;
      var x=lanes[i%lanes.length]+(11+41*depth)*sin(i*37)+sin(p)*6;
      var y=541+depth*227+2*sin(p*.74);
      c.globalAlpha=(.22+.19*sin(p))*(1-depth*.72);
      c.fillStyle=i%3?'#ffbc58':'#ffeaa5';
      c.fillRect(x,y,3+(i%15)*(1+depth*.9),1.25+depth);
    }
    if (age>=0 && age<13) {
      var fade=unit(age*2)*unit(1-age/13);
      for (i=0;i<31;i++) {
        c.globalAlpha=fade*(.33+.2*sin(i+3.7*t));
        c.fillStyle='#ff9947';
        c.fillRect(939+sin(i*11)*19+6*sin(t*2+i),543+i*4+age*9,4+i%10,2);
      }
    }
    c.restore();
  }

  function stalls(c,t,writing,served) {
    c.save(); c.globalCompositeOperation='screen';
    glow(c,1712,253,100,'#ff7833',.12+.035*sin(t*1.2));
    glow(c,214,657,69,'#ff9c3a',.18+.083*sin(t*1.86));
    glow(c,312,692,40,'#ffac36',.15+.09*sin(t*2.17));
    glow(c,770,416,58,'#ff7e24',.13+.09*sin(t*1.6));
    glow(c,1125,413,59,'#ff7e24',.15+.07*sin(t*1.78));
    if (writing) glow(c,1628,658,108,'#ffb741',.34+.1*sin(t*3));
    // A fresh basket lets out a little extra steam.
    var heat=unit(1-served/4);
    for (var i=0;i<3;i++) {
      for (var j=0;j<14;j++) {
        var a=(t*(.31+.04*i)+j/14+.23*i)%1;
        var r=6+22*a;
        var x=1784+14*i+39*a*a+(5+10*a)*sin(i*.8+t*1.9+8*a);
        var y=544-(108+26*heat)*a;
        glow(c,x,y,r,'#ffecd8',(.11+.095*heat)*unit(a*8)*(1-a));
      }
    }
    c.restore();
  }

  // A shallow draft ferry. The lower edge shares its waterline with the
  // inverted hull and the strips of glitter drifting away from the stern.
  function ferry() {
    var sprite=document.createElement('canvas');sprite.width=540;sprite.height=360;
    var c=sprite.getContext('2d');c.scale(2,2);c.translate(136,171);
    function shape(d,color,line,w) {
      var p=new Path2D(d);
      if(color){c.fillStyle=color;c.fill(p);}
      if(line){c.lineWidth=w||1;c.strokeStyle=line;c.stroke(p);}
    }
    function plank(x,y,w,h,col) {c.fillStyle=col;c.fillRect(x,y,w,h);}
    var ink='#2a192a',amber='#ffb24c',edge='#ffc56e',jade='#132f43';
    shape('M-108 -32Q-55 -18 88 -24L121 -44Q117 -19 84 -5L68 -1H-75Q-98 -4 -108 -32Z','#462333',ink,3);
    shape('M-108 -29Q24 -9 97 -26L119 -39Q109 -16 79 -13Q-62 -5 -102 -20Z','#974634');
    shape('M-111 -32Q21 -16 92 -26L122 -44M-102 -21Q3 -7 94 -20L116 -33',null,edge,1.8);
    shape('M-89 -10Q2 1 91 -12',null,'#a76844',1.5);
    for (var i=-83;i<93;i+=12) plank(i,-18,2,3,edge);
    // Battens catch warm light on one side of a scalloped sail.
    plank(23,-146,4,123,ink);
    shape('M25 -143Q43 -153 67 -145L53 -141L66 -138Q49 -133 25 -136Z','#d8472b',amber);
    shape('M25 -136Q53 -129 75 -115Q84 -90 76 -55L27 -35Z','#edbd71','#6f3f34',2);
    shape('M25 -136L32 -41L27 -35ZM73 -116Q75 -103 70 -92L76 -55Q84 -91 75 -115Z','#c17b47');
    for(i=0;i<7;i++){
      var y=-134+i*15;
      shape('M26 '+y+' Q51 '+(y+7-i*2)+' '+(74+5*sin(i*.5))+' '+(-115+i*10),null,'#905134',1.9);
      shape('M27 '+(y-1)+'L75 '+(-116+i*10),null,'#fae1a0',.85);
    }
    shape('M24 -136L-38 -58M27 -134L107 -37',null,'#bd8563',1.1);
    plank(-70,-59,81,37,ink);
    for(i=0;i<6;i++){
      var x=-68+i*13;
      plank(x,-51,10.5,21,i%2?'#ffbf62':'#ff8a45');
      plank(x+4,-51,1,21,'#955237');plank(x,-45,11,1,'#955237');
      plank(x,-36,11,1,'#955237');
    }
    shape('M-88 -60Q-68 -57 -56 -75H-4Q1 -63 27 -62L16 -54H-79Z',jade,ink,2);
    shape('M-87 -59Q-29 -54 27 -62M-58 -75H-2',null,edge,1.5);
    for(i=0;i<8;i++) {
      x=-55+i*7;
      shape('M'+x+' -72l'+(i-4)*4+' 12',null,'#416374',1.8);
    }
    for(i=-1;i<=1;i+=2) floatLight(c,cinnabar,-30+i*47,-44,16,1,.02);
    c.save();glow(c,-34,-38,59,'#ff932e',.27);c.restore();
    // One traveller and the ferryman, silhouetted against the late light.
    [[-87,-30],[89,-28]].forEach(function (p,j) {
      c.save();c.translate(p[0],p[1]);c.fillStyle=ink;
      c.beginPath();c.arc(0,-16,4,0,2*pi);c.fill();
      shape('M-6 0L-4 -11Q0 -17 4 -11L6 1Z',j?jade:ink);
      if(j)shape('M-7 -17L0 -22L7 -17Z','#d68a45',ink);
      else shape('M-3 -11L-15 -9L-7 -7L3 -10Z','#f87e49');
      c.restore();
    });
    return sprite;
  }
  var ferryArt=ferry();
  function crossing(c,t,age) {
    if(age<0||age>15)return;
    var u=age/15,s=u*u*(3-2*u);
    var x=451+819*s,y=575+61*sin(pi*u)+6*s;
    var z=.57+.36*sin(pi*u),a=unit(age*1.2)*unit(15-age);
    c.save();c.clip(water);
    for(var i=1;i<=63;i++) {
      var p=(i/63+t*.26)%1;
      c.fillStyle=i%3?'#efba7a':'#7ec4eb';c.globalAlpha=a*(1-p)*.52;
      c.fillRect(x-z*(95+168*p),y+2+(8+26*p)*sin(i*5),z*(6+i%23),1.6);
    }
    for(i=0;i<40;i++) {
      var dy=i*2.2;
      c.globalAlpha=a*(.39-i*.008);var drift=4*sin(3*t+i*2)+.12*dy*sin(4*t+i);
      c.drawImage(ferryArt,0,338-i*7,540,7,x-136*z+drift,y+(dy-3)*z,270*z,2.29*z);
    }
    c.restore();
    c.save();c.globalAlpha=a;c.translate(x,y+2*sin(2*t));c.scale(z,z);c.rotate(.015*sin(t*1.7));
    c.drawImage(ferryArt,-136,-171,270,180);
    c.globalCompositeOperation='screen';glow(c,-31,6,58,'#ffaf47',a*.19);
    c.restore();
  }

  var answers=[
    '一张小纸条顺着水漂来。“数过了，家里多摆了一副碗筷，等你。”',
    '掌舵人捎来一封回信。“今晚的船都已靠岸，最后一盏灯留给你。”',
    '隔岸亮起一排小灯。“翻过山来吧，我们把沿路的灯都点上了。”'
  ];
  var sampleWishes=[
    ['愿常聚','明年灯会，桌上也要摆满碗筷。'],
    ['愿平安','愿海上每一条船都能平安到家。'],
    ['愿远行','想去看看，山那边还有多少盏灯。']
  ];
  var snacks=[
    '笼屉刚掀开，白雾一下子漫到眼前。摊主挑了个最圆的包子，垫了两张油纸才递给你。',
    '糖葫芦敲在瓷盘上，叮的一声。薄薄的糖壳里，倒映着两座亮堂堂的灯楼。',
    '卖点心的阿婆多包了一块桂花糕。“这块带回去，给等你看灯的人。”'
  ];
  window.afHarbor=function (canvas,api) {
    var c=canvas.getContext('2d'), writing=false, released=-Infinity, served=-Infinity, snack=0;
    var labels=['放霄灯','逛夜市','去山谷','回天台'];
    var buttons=[],sailed=-Infinity;
    // Accept earlier saves which only remember the lantern ticket.
    var wishes=sampleWishes.slice();
    var wishIds=wishes.map(function (_,i) {return 'harbor-wish-'+i;});
    var custom=api.wish();
    if (custom) {
      wishes.push(['你的霄灯签',custom]);
      wishIds.push('harbor-personal');
    }
    var wishNo=api.lastChoice(wishIds);
    function menu(open) {
      if (writing===open) return;
      writing=open;
      write.hidden=!open;pin.hidden=open;
      ferryButton.hidden=open||!api.has('echo-lantern');
      buttons.forEach(function (button,i) {
        api.rename(button,open ? (i ? wishes[i-1][0] : '先不写') : labels[i]);
      });
    }
    function desk() {
      api.focus(.822,.68); menu(true);
      api.caption('霄灯签','蘸一点墨，给今晚的灯写句话吧。选好心愿，就去双塔间放灯。');
      api.draw();
    }
    function writeTag() {
      api.inspect('lantern',{text:api.wish(),release:function (text) {
        wishes[3]=['你的霄灯签',text];wishIds[3]='harbor-personal';
        release(wishes[3]);
      }});
    }
    function release(wish) {
      var first=!api.has('echo-lantern');
      if (first) api.found('echo-lantern');
      wishNo=wishes.indexOf(wish);api.found(wishIds[wishNo],true);
      api.found('k19');
      var saved=api.wish(wishNo===3?wish[1]:'');
      menu(false);
      // In reduced motion show the lamp clear of the rooftops at once.
      sailed=-Infinity;released=api.clock()-(api.still()?2.93:0);
      api.focus(.484,.42);
      api.caption(first?'手写霄灯签 · 已收入背包':wish[0],'「'+wish[1]+'」'+(saved?'红签升起来了。坐上游船，听听回音。':'这句话只能留到关掉页面前。'));
      api.draw();
    }
    function market() {
      menu(false);api.focus(.873,.64);
      served=api.clock();
      api.caption(['刚出笼','冰糖葫芦','桂花糕'][snack],snacks[snack]);
      snack=(snack+1)%snacks.length;
      api.draw();
    }
    function sail() {
      menu(false);
      if (!api.has('echo-lantern')) {
        api.focus(.149,.5);api.caption('夜航归来','坐船看烟花吗？先去摊子上写一张霄灯签吧。');api.draw();return;
      }
      sailed=api.clock()-(api.still()?8.65:0);
      api.found('echo-voyage');api.focus(.445,.49);
      api.caption(wishNo<0?'灯市回信':wishes[wishNo][0]+' · 灯市回信',wishNo<0?
        '船头捎来一张旧签。“去年那盏灯，我们替你收到了。今年也来写一张吧。”':wishNo===3?'船头捎回了红签。「'+wishes[3][1]+'」纸角盖着一枚小小的靠岸章。':answers[wishNo]);
      api.draw();
    }
    api.point('harbor-sail','归港的帆船',.141,.527,sail);
    api.point('harbor-towers','双塔灯会',.478,.551,function () {
      menu(false);api.focus(.484,.42);
      api.caption('双塔灯会','抬头看，远处的灯已经小得像星星了。选「放霄灯」，也为自己留一盏吧。');
      api.draw();
    });
    api.point('harbor-ink','桌上的笔墨',.82,.785,desk);
    api.point('harbor-tea','临海茶楼',.713,.47,function () {menu(false);api.inspect('teahouse');});
    api.point('harbor-steamer','热气腾腾的蒸笼',.916,.69,market);
    ['star','cup','city','roof'].forEach(function (icon,i) {
      buttons.push(api.tool(icon,labels[i],function () {
        if (writing) {
          if (i) release(wishes[i-1]);
          else {
            menu(false);api.caption('搁下笔','摊主替你收好了这张空白签。想好写什么再来吧。');api.draw();
          }
        } else if (i===0) desk();
        else if (i===1) market();
        else if (i===2) api.go('tokyo');
        else api.go('roof','night');
      }));
    });
    var ferryButton=api.tool('pier','游船',sail);
    ferryButton.hidden=!api.has('echo-lantern');
    var write=api.tool('chat','自己写',writeTag);
    write.hidden=true;
    var pin=api.tool('pin','',function () { menu(false);api.cycle(1);api.draw(); },'下一个物件');
    api.caption('璃月港 · 海灯节','沿着栈桥逛夜市，或去右手边的摊上写一张霄灯签。');
    return {
      draw:function (t) {
        c.clearRect(0,0,1200,471);
        c.save();c.scale(1200/width,471/height);
        var since=t-sailed;
        var fire=since<15?since%7:t-released;
        if (fire<6.9 && window.afFireworks) {
          window.afFireworks(c,fire,width,height);
          c.save();c.clip(water);c.globalCompositeOperation='screen';
          for(var k=0;k<3;k++) {
            var x=[515,1327,901][k],strength=unit((fire-[.7,1.64,2.35][k])*7)*unit(1-(fire-[.7,1.64,2.35][k])*.51);
            if (strength>0)glow(c,x,569,124,['#f69f35','#ff7e4c','#79c7ee'][k],strength*.25);
          }
          c.restore();
        }
        procession(c,t,t-released);
        reflections(c,t,t-released);
        crossing(c,t,since);
        stalls(c,t,writing,t-served);
        c.restore();
      }
    };
  };
}());
