/* Harbor wheel. The two rims rotate together but each gondola hangs vertically. */
(function () {
  'use strict';
  var cabins=60,r=181,oval=.933,step=2*Math.PI/cabins;
  // The rotating light strips and the stationary supports are separate layers.
  var lights=['#76cdff','#76eeef','#84e5be','#dde6a7','#ffc282','#ff9284','#ff809c',
    '#fb86bb','#f599dd','#c282fc','#927bfe','#878aff','#799dff','#75b5ff','#6bc9ff'];
  function buffer(w,h) {return window.afScenery.buffer(w,h);}
  function line(c,x,y,a,b,color,width) {
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function circle(c,x,y,r,color,width) {
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(width) {c.strokeStyle=color;c.lineWidth=width;c.stroke();}
    else {c.fillStyle=color;c.fill();}
  }
  function truss() {
    var c=buffer(860,860);
    c.translate(430,430);c.scale(2,2);
    circle(c,0,0,170,'#38365d',4);circle(c,0,0,170,'#dbc9ef',1.15);
    circle(c,0,0,155,'#ad93cf',1);circle(c,0,0,129,'#8276ae',.9);
    circle(c,0,0,104,'#686592',1.1);
    for(var i=0;i<cabins;i++) {
      var tint=lights[i%lights.length];
      line(c,0,-170,-8,-155,'#d0bce3a8',1);line(c,0,-170,8,-155,'#b2a6d2aa',1);
      line(c,-10,0,0,-169,'#343b6f',.82);line(c,10,0,0,-169,'#b09bc97f',.9);
      line(c,-8,-161,0,-181,'#563e61',1.65);line(c,8,-161,0,-181,'#563e61',1.65);
      line(c,0,-10,0,-181,'#342b57',3.45);
      line(c,0,-10,0,-181,tint,2);
      for(var k=0;k<17;k++)circle(c,0,-21-k*9.3,k%4 ? .7 : 1.25,k%3?tint:'#f6f0e6');
      circle(c,0,-170,1.8,'#ffe6bf');c.rotate(step);
    }
    return c.canvas;
  }
  function carriage(color) {
    var c=buffer(64,88);
    c.scale(2,2);c.translate(16,12);
    line(c,-4,7,0,-1,'#343552',2);line(c,4,7,0,-1,'#343552',2);
    circle(c,0,0,2,'#f8e9c4');
    c.beginPath();c.roundRect(-8,5,16,16,[5,5,6,6]);
    c.fillStyle=color;c.fill();c.lineWidth=1.65;c.strokeStyle='#37365e';c.stroke();
    line(c,-5,6,4,6,'#ffdda9',1.2);
    c.fillStyle='#3b496e';c.fillRect(-7,9,14,7);
    c.fillStyle='#ffebb7';c.fillRect(-6,9,4.6,5);c.fillRect(0,9,4.6,5);
    c.fillStyle='#edd4cb';c.fillRect(-6,18,10,1);
    return c.canvas;
  }
  function shore(f,fx) {
    var c=f.c,layer=buffer(520,500),spokes=truss();
    var pods=['#ee677d','#7acaed','#f5ad42','#c89bf1','#5cd4ba','#ff779e'].map(carriage);
    var windowPod=carriage('#bfecff8c'),hubX=1361,hubY=257;
    function legs(layer,offset,back) {
      layer.save();layer.translate(offset,0);
      for(var i=-1;i<=1;i+=2) {
        var foot=102*i;
        line(layer,0,0,foot,220,back?'#243259':'#24203f',13);
        line(layer,0,-1,foot,220,back?'#68679b':'#dbaea9',7);
        line(layer,-3,-1,foot-3,220,back?'#9a9acca3':'#fff2bf',1.8);
        for(var j=1;j<=14;j++)circle(layer,foot*j/15,220*j/15,1.7,'#ffeecc');
        layer.fillStyle='#49385a';layer.fillRect(foot-13,207,26,15);
        layer.fillStyle='#ffcb91';layer.fillRect(foot-12,208,24,2);
      }
      layer.restore();
    }
    function ring(offset,angle,alpha) {
      layer.save();layer.translate(offset,0);layer.globalAlpha=alpha;
      layer.scale(oval,1);layer.rotate(angle);
      layer.drawImage(spokes,-215,-215,430,430);
      layer.restore();
    }
    function station(layer) {
      layer.fillStyle='#242346';layer.fillRect(-65,205,130,18);
      layer.fillStyle='#764261';layer.beginPath();layer.moveTo(-74,206);layer.lineTo(-57,193);
      layer.lineTo(54,193);layer.lineTo(70,206);layer.fill();
      line(layer,-68,206,67,206,'#ffe699',2.5);
      for(var i=0;i<14;i++) {
        layer.fillStyle=i%4?'#ffd280':'#ad7585';layer.fillRect(i*9-62,210,7,9);
      }
      fx.glow(layer,1,209,38,'#ffbc6666');
    }
    var back=buffer(520,500),front=buffer(520,500),minute=-1;
    back.translate(260,251);front.translate(260,251);
    fx.glow(back,0,0,224,'#ff58bf4a');fx.glow(back,0,0,111,'#ff84b848');
    legs(back,-9,true);
    function clock(layer) {
      var now=Math.floor(Date.now()/60000);
      if(now===minute)return;
      minute=now;
      layer.clearRect(-260,-251,520,500);layer.save();
      station(layer);legs(layer,9,false);
      var d=new Date(now*60000);
      var stamp=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
      circle(layer,5,0,13,'#30214d');circle(layer,5,0,10,'#9b8ec7');
      circle(layer,5,0,7,'#4b4370');circle(layer,5,0,3,'#ffe5b8');
      line(layer,-17,39,28,39,'#312746',5);
      layer.fillStyle='#302544';layer.beginPath();layer.roundRect(-25,29,60,20,7);layer.fill();
      layer.strokeStyle='#e6a76f';layer.lineWidth=1;layer.stroke();
      layer.fillStyle='#ffdc89';layer.font='bold 16px monospace';layer.textAlign='center';
      layer.shadowColor='#ff9a37';layer.shadowBlur=6;layer.fillText(stamp,5,45);layer.restore();
    }
    return function (t) {
      var a=t*fx.tau/92;
      layer.clearRect(0,0,520,500);layer.save();layer.translate(260,251);
      layer.drawImage(back.canvas,-260,-251);ring(-5,a,.5);ring(5,a,1);
      for(var i=0;i<cabins;i++) {
        var u=a+i*step,x=Math.sin(u)*r*oval,y=-Math.cos(u)*r;
        var intensity=Math.pow(.5+.5*Math.cos(4*u-t*1.08),4);
        if(intensity>.1) {
          layer.globalAlpha=intensity*.52;
          line(layer,5+x*.12,y*.12,5+x,y,lights[i%lights.length],3.6);
          layer.globalAlpha=intensity;
          fx.glow(layer,x,y+8,26,i%3?'#ff9ad982':'#71d9ffaf');
          layer.globalAlpha=1;
        }
        line(layer,x-5,y,x+5,y,'#554063',1.7);
        // The full diagonal of a pod fits even the shortest projected chord.
        layer.drawImage(i%15===0?windowPod:pods[i%pods.length],x-11.2,y-8.4,22.4,30.8);
      }
      clock(front);layer.drawImage(front.canvas,-260,-251);layer.restore();
      c.drawImage(layer.canvas,hubX-260,hubY-251);
      // Restrict reflection to strips of open water between the pier and the rail.
      c.save();c.globalCompositeOperation='screen';
      for(var k=0;k<59;k++) {
        var d=k/59;
        c.globalAlpha=(.21+.38*fx.rand(k+1))*(1-d*d);
        var dx=Math.sin(k*1.62+3.5*t)*(3+15*d);
        c.drawImage(layer.canvas,0,472-d*398,520,5,hubX-260+dx,515+k,520,1.2);
      }
      c.restore();
      fx.dust(c,t,26,553,484,166,'#ffe38e',12);
    };
  }
  // A baked frame for the brass finish, bevels and handrail. The pendant
  // hangs from the frame but swings independently of the glass and horizon.
  function cabinWindow(fx) {
    var c=buffer(2016,872),aperture=new Path2D(),gold=fx.halo('#ffbf75'),blue=fx.halo('#91edff');
    c.translate(25,30);
    var glass=c.createLinearGradient(0,0,1910,690);
    glass.addColorStop(0,'#638bdd23');glass.addColorStop(.16,'#bddfff19');glass.addColorStop(.19,'#d1e7fa06');
    glass.addColorStop(.7,'#fcf8ff02');glass.addColorStop(.77,'#e5ecfb11');glass.addColorStop(.8,'#e2e1ff04');
    glass.addColorStop(1,'#6282df19');c.fillStyle=glass;c.fillRect(-25,-30,2016,872);
    function metal(a,b) {
      var g=c.createLinearGradient(0,a,0,b);
      ['#382440','#91605a','#ffda9c','#b5745c','#462644','#5e3d57','#191930'].forEach(function (s,i) {
        g.addColorStop(i/6,s);
      });
      return g;
    }
    function screw(x,y,r) {
      circle(c,x,y,r+1,'#120e28');circle(c,x,y,r,metal(y-r,y+r));
      line(c,x-r*.48,y+r*.45,x+r*.48,y-r*.45,'#452947',1.4);
    }
    var frameGradient=c.createLinearGradient(47,0,1947,140);
    ['#191934','#56374d','#2e203d','#181b38','#432b43','#171b32'].forEach(function (s,i) {
      frameGradient.addColorStop(i/5,s);
    });
    aperture.roundRect(94,21,1776,720,124);
    var outside=new Path2D(aperture);outside.rect(-25,-30,2016,872);
    c.fillStyle=frameGradient;c.fill(outside,'evenodd');
    [[44,'#0e183163'],[30,'#1c1d3d'],[24,metal(-119,857)],[18,'#392239'],
      [15,'#64405a'],[12,'#a06162'],[7,'#f6c48c'],[4,'#ae6965'],[2,'#673849']].forEach(function (s) {
      c.lineWidth=s[0];c.strokeStyle=s[1];c.stroke(aperture);
    });
    c.lineWidth=1.4;c.strokeStyle='#c99571ae';c.beginPath();c.roundRect(63,-9,1838,780,141);c.stroke();
    for(var k=0;k<11;k++)screw(161+k*164,784,4);
    for(var i=0;i<2;i++) {
      var x=i?1612:341,y=661,z=i?1919:45;
      for(var j=0;j<6;j++)screw(z,140+j*102,6);
      c.fillStyle='#131933';c.fillRect(x-14,y,28,103);
      c.fillStyle='#794459';c.fillRect(x-10,y,17,97);
      c.fillStyle='#e9ab79';c.fillRect(x-8,y,4,87);
      c.fillStyle=metal(725,761);c.fillRect(x-24,725,48,36);
      screw(x,746,5.5);
    }
    c.shadowColor='#171436a6';c.shadowBlur=6;c.shadowOffsetY=4;
    c.fillStyle=metal(653,686);c.fillRect(60,653,1842,33);c.shadowColor='transparent';
    line(c,62,663,1900,663,'#fff1ccad',1.6);
    for(i=0;i<4;i++) {
      var at=[65,341,1612,1898][i];
      c.beginPath();c.roundRect(at-17,646,34,45,6);c.fillStyle=metal(646,691);c.fill();
      c.strokeStyle='#1b172d';c.lineWidth=2.5;c.stroke();screw(at,671,6.5);
    }
    c.beginPath();c.roundRect(901,747,158,40,19);c.fillStyle='#141c39';c.fill();c.strokeStyle='#bb805b';c.stroke();
    c.font='bold 17px Georgia, serif';c.textAlign='center';c.fillStyle='#efc995';c.fillText('NO.   21',980,773);
    fx.star(c,925,767,6,'#efc995');fx.star(c,1035,767,6,'#efc995');
    var pendant=buffer(110,193);
    pendant.translate(55,0);line(pendant,0,0,0,104,'#bb7f52',2.4);
    for(i=0;i<12;i++)circle(pendant,0,10+i*8,1.65,'#ffe2a5');
    circle(pendant,0,106,6,'#ffd693',1.7);
    pendant.translate(0,139);
    for(i=0;i<10;i++) {
      var a=fx.tau*i/10-Math.PI/2,b=a+fx.tau/10,r=i%2?14:30,q=i%2?30:14;
      pendant.beginPath();pendant.moveTo(0,0);pendant.lineTo(r*Math.cos(a),r*Math.sin(a));
      pendant.lineTo(q*Math.cos(b),q*Math.sin(b));pendant.closePath();
      pendant.fillStyle=['#77d6e3cd','#2d7798bd','#c5f6f3dc','#5492cece'][i%4];
      pendant.strokeStyle='#ffdb92';pendant.lineWidth=1.25;pendant.fill();pendant.stroke();
    }
    return function paint(ctx,t,alpha) {
      ctx.save();ctx.globalAlpha=alpha;ctx.translate(980,398);ctx.rotate(.008*Math.sin(t*1.36));ctx.translate(-980,-398);
      ctx.drawImage(c.canvas,-25,-30);
      gold(ctx,333,662,73,.52);gold(ctx,1610,662,66,.43);
      gold(ctx,976+Math.sin(.41*t)*630,662,57,.29);
      ctx.translate(773,25);ctx.rotate(.075*Math.sin(t*2.35)-.03*Math.sin(t*1.36));
      ctx.drawImage(pendant.canvas,-55,0);
      blue(ctx,0,139,49,.66);fx.star(ctx,1,138,5+4*Math.cos(t*2.6),'#e8f8ff');
      ctx.restore();
    };
  }
  function cabin(f,fx) {
    var c=f.c,stars=buffer(1960,420),frame=cabinWindow(fx);
    var festival=window.afFestivalSky && window.afFestivalSky(f,fx);
    // The star field is generated once per ride, then revealed by the peak light.
    for(var i=1;i<=6400;i++) {
      var x=fx.rand(i)*1960,branch=fx.rand(i+79),z=fx.rand(i+957);
      var y=338-x*.198+(branch+z+fx.rand(i+77)-1.5)*182;
      stars.globalAlpha=.18+fx.rand(i+89)*.74;
      stars.fillStyle=i%4?'#c7e5ff':'#ffcea9';stars.fillRect(x,y,1+z,1+z);
      if(i%117===0) {fx.glow(stars,x,y,23,'#7be5ff9e');fx.star(stars,x,y,4+z*4,'#ecf9fc');}
      if(i%70===0)fx.glow(stars,x,y,130,i%3?'#ad8dff1c':'#27ddff21');
    }
    return function (picture,t,height,magic,alpha) {
      c.save();
      var x=-171+Math.sin(t*fx.tau/20)*92,y=-188+178*height;
      c.globalAlpha=alpha;
      c.drawImage(picture,x,y,2449,1000);
      if(festival) {
        c.save();c.translate(x,y);festival(t,magic);c.restore();
      }
      if(magic>0) {
        var blue=c.createLinearGradient(0,0,0,424);
        blue.addColorStop(0,'#120b43e6');blue.addColorStop(.45,'#242a7dc4');blue.addColorStop(1,'#254d9600');
        c.globalAlpha=magic*(festival?.12:1);c.fillStyle=blue;c.fillRect(0,0,1960,424);
        c.globalCompositeOperation='screen';
        c.globalAlpha=magic*(festival?.57:1);c.drawImage(stars.canvas,x*.24,y*.55,2010,404);
        for(var j=0;j<3;j++) {
          var d=fx.unit((t-7.2-j*1.15)/1.9);
          c.globalAlpha=Math.sin(Math.PI*d)*magic;
          var a=1470-510*d-j*296,b=-34+273*d+j*50;
          var light=c.createLinearGradient(a,b,a+152,b-81);
          light.addColorStop(0,'#eafafa');light.addColorStop(1,'#7fe2ff00');
          line(c,a,b,a+152,b-81,light,3.2);
          fx.glow(c,a,b,25,'#9fdcffe8');fx.star(c,a,b,9,'#fff6d9');
        }
        c.globalCompositeOperation='source-over';
      }
      c.restore();frame(c,t,alpha);
    };
  }
  window.afWheel=function (f,fx) {
    var api=f.api,ground=shore(f,fx),ride=null,view=null,loading=false,gone=false,onTop=false,first=0;
    var dispose=f.dispose,page=0;
    var text=['第一章　先写结论。','第二章　省掉第二章。','末页夹着半张票，背面只有两个字。抬头。'];
    function read() {
      api.caption('《如何让 AI 少说废话》',text[page++%text.length]);
    }
    function exit() {
      ride=null;f.hold=false;onTop=false;
      api.focus(.695,.5,0);
      api.rename(board,'乘坐');api.rename(next,'天文馆');
      post.hidden=false;
      api.caption('一圈以后','长椅上的书被风翻了一页。轮子还在慢慢地转。');api.draw();
    }
    function peak() {
      if(ride===null){api.go('dome');return;}
      if(onTop) {api.shoot();return;}
      first=api.clock()-9.52;api.draw();
    }
    function start() {
      if(ride!==null){exit();return;}
      if(loading)return;
      if(window.afFestivalSky)f.picture('nightbay');
      loading=true;api.caption('检票口','这间座舱留给你。');
      f.music.key(7,0,true);f.music.key(14,.18,true);
      fx.artwork(api,'highbay',function () {return !gone;}).then(function (img) {
        if(gone)return;
        first=api.clock();ride=img;if(!view)view=cabin(f,fx);
        f.hold=true;post.hidden=true;api.rename(board,'下车');api.rename(next,'到最高处');
        api.focus(.5,.5,0);api.caption('缓缓上升','脚下的灯越来越小。海面上有艘船，正追着自己的倒影。');
        api.draw();
      }).catch(function () {
        if(!gone)api.caption('门还没打开','高处的景色没有加载出来。点「乘坐」重试。');
      }).finally(function () {loading=false;});
    }
    api.caption('灯亮了','售票亭还剩最后一张票。长椅上有人留了一本书，翻到一半。');
    api.point('half-book','翻到一半的书',.157,.842,read);
    api.point('ticket-booth','乐园售票亭',.947,.603,start);
    api.point('wheel','海上摩天轮',.691,.445,start);
    api.point('evening-ferry','邮船',.411,.613,function () {api.go('mailroom');});
    var board=api.tool('disc','乘坐',start);
    var next=api.tool('star','天文馆',peak);
    var post=api.tool('pier','去邮局',function () {api.go('mailroom');});
    f.paint=function (t) {
      if(ride===null) {ground(t);return;}
      var u=api.still()?9.52:api.clock()-first;
      var h=(1-Math.cos(u*fx.tau/20))/2,light=fx.ease((u-6.8)/2)*fx.ease((13.2-u)/2);
      if(!onTop && u>=8.8) {
        onTop=true;api.found('k18');api.event('wheel');api.rename(next,'拍照');
        api.caption('离天空最近的一刻',window.afFestivalSky && window.afOrrery?'烟花还没落进海里，一头蓝鲸从玻璃另一边游过来。':'整条银河都映在玻璃上。');
      }
      if(u>=20) {exit();return;}
      var alpha=fx.ease(Math.min(u,20-u)/1.45);
      if(alpha<1)ground(t);
      view(ride,u,h,light,alpha);
    };
    f.dispose=function () {gone=true;dispose();};
    f.fast=function () {return ride!==null;};
  };
})();
