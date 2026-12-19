/* Back roads. Progress is local to the journey, including the unaddressed parcel. */
(function () {
  'use strict';
  function mailroom(f,fx) {
    var api=f.api,c=f.c,at=-10,postmark;
    function post() {
      api.inspect('mail',{sent:function () {
        at=api.clock();
        api.caption('盖好邮戳了','这封信会在你的房门外等你。摸一摸门边的包裹就能拆开。');
      }});
    }
    function pack() {
      if(api.has('parcel-sent')) {api.go('room');return;}
      api.caption('没有回邮地址','包裹底下压着一张代笔委托。坐到打字机前，给房间里的自己写一句话吧。');
    }
    api.caption('西堤邮局',api.has('parcel-sent')?'包裹刚送走。柜台上还留着打完信的那张复写纸。':'有个包裹只写了「给收信的人」。窗边的打字机已经夹好了纸。');
    api.point('red-post','红色邮筒',.103,.464,function () {api.go('pier');});
    api.point('typewriter','窗边的打字机',.393,.692,post);
    api.point('parcel','无名包裹',.732,.719,pack);
    api.point('scale','黄铜邮秤',.88,.66,function () {
      f.music.bell(980);api.caption('多出的一克','把信读完再放上去，指针又回到了零。柜员在价目表背面写着「想念免邮」。');
    });
    api.point('sorting','分信格',.918,.323,function () {
      api.caption('第七格 · 薇尔莉特','「写不出开头的时候，就从今天看见的东西说起吧。」旁边放着一枚磨花的打字机字锤。');
    });
    api.point('post-boat','去海滨乐园的船',.469,.455,function () {api.go('park');});
    api.tool('chat','写信',post);
    api.tool('pier','码头',function () {api.go('pier');});
    api.tool('disc','乐园',function () {api.go('park');});
    api.tool('room','回家',function () {api.go('room');});
    f.paint=function (t) {
      fx.dust(c,t,112,83,1069,569,'#ffefad',65);
      for(var i=1;i<=33;i++) {
        var d=Math.sin(t*2.1+i*19);
        if(d>.44)fx.star(c,911+fx.rand(i)*291,388+fx.rand(i+49)*59,4*d,'#e2fcff');
      }
      if(api.has('parcel-sent')) {
        if(!postmark)postmark=fx.stamp(true);
        var age=api.clock()-at;
        c.save();c.translate(779,427);c.rotate(-.11);c.globalAlpha=.79;
        c.drawImage(postmark,-82,-25.2,108.8,50.4);c.restore();
        if(age<2 && !api.still())fx.glow(c,773,427,73*(1-age/2),'#ffbd536e');
      }
    };
  }
  function luckySlip(fx) {
    var p=fx.buffer(192,303);
    p.scale(3,3);p.translate(32,10);p.rotate(-.034);
    var sheet=p.createLinearGradient(0,0,4,83);
    ['#794328','#e2b67d','#fff2c8','#f6dcac','#fff5d3','#c7905c'].forEach(function (color,i){sheet.addColorStop(i/5,color);});
    p.beginPath();p.moveTo(-21,0);p.lineTo(20,1);p.bezierCurveTo(26,27,14,62,23,79);
    p.quadraticCurveTo(5,85,-18,81);p.bezierCurveTo(-26,59,-15,23,-21,0);
    p.fillStyle=sheet;p.shadowColor='#1a0a0cc4';p.shadowBlur=11;p.shadowOffsetX=8;p.shadowOffsetY=10;p.fill();
    p.shadowBlur=p.shadowOffsetX=p.shadowOffsetY=0;p.clip();
    p.strokeStyle='#a83b27';p.lineWidth=.86;p.strokeRect(-16,6,32,68);
    p.lineWidth=.4;p.strokeRect(-14,8,28,64);
    p.fillStyle='#9a2d1d';p.textAlign='center';p.font='700 23px "KaiTi","SimSun",serif';
    p.fillText('吉',0,47);
    for(var i=0;i<2;i++) {
      var y=16+i*47;
      p.save();p.translate(0,y);
      for(var k=0;k<5;k++) {
        p.rotate(fx.tau/5);p.beginPath();p.ellipse(0,3,1.7,2.5,0,0,fx.tau);p.fill();
      }
      p.fillRect(-.6,-.6,1.2,1.2);p.restore();
      p.fillRect(-11,y,4,.6);p.fillRect(7,y,4,.6);
    }
    p.fillStyle='#a75b2034';
    for(i=0;i<235;i++)p.fillRect(fx.rand(i+3)*44-22,fx.rand(i*9+1)*83,.34+fx.rand(i),.5);
    p.fillStyle='#faf6d7ab';p.fillRect(-21,52,42,.64);
    p.fillStyle='#9b685238';p.fillRect(-21,53,42,.82);
    return p.canvas;
  }

  function treasure(fx) {
    var p=fx.buffer(200,49);
    // Flat coins, ridged edges and the occasional one lying at an angle.
    var gold=p.createLinearGradient(0,-6,0,6);
    gold.addColorStop(0,'#fff0a3');gold.addColorStop(.26,'#e5983a');
    gold.addColorStop(.58,'#a55d27');gold.addColorStop(1,'#6a2821');
    for(var i=1;i<65;i++) {
      var x=8+179*fx.rand(i*7),s=.55+.58*fx.rand(i);
      var y=24+22*fx.rand(i+31)+4*Math.cos(x*.07)-x*.02;
      p.save();p.translate(x,y);p.rotate(1.25*fx.rand(i+12)-.63);p.scale(s,s);
      p.beginPath();p.ellipse(0,1,8,4,0,0,fx.tau);p.fillStyle='#522117';p.fill();
      p.beginPath();p.ellipse(0,0,8,4,0,0,fx.tau);p.fillStyle=gold;p.fill();
      p.strokeStyle='#ffcb719c';p.lineWidth=.8;p.stroke();
      p.beginPath();p.ellipse(0,-.3,5.8,2.6,0,0,fx.tau);p.strokeStyle='#652416b3';p.stroke();
      p.beginPath();p.ellipse(0,0,7.5,3.9,0,3.5,4.7);p.strokeStyle='#ffed9b';p.stroke();p.restore();
    }
    return p.canvas;
  }
  function fang(fx,side) {
    var p=fx.buffer(36,49);
    p.scale(3,3);p.translate(1,1);
    var ivory=p.createLinearGradient(1,0,9,10);
    ivory.addColorStop(0,side?'#704830':'#99552e');ivory.addColorStop(.44,side?'#c18959':'#ecc293');
    ivory.addColorStop(.72,'#fff7c3');ivory.addColorStop(1,'#b1744d');
    p.fillStyle=ivory;
    p.fill(new Path2D('M0 0Q4.6 -2 10 .3Q9 7 3 12Q4.3 7 0 0Z'));
    return p.canvas;
  }
  function chest(f,fx) {
    var c=f.c,art=f.api.picture,fortune,hoard,teeth,head=fx.buffer(284,126);
    // Trace the painted domed lid, including the negative space in the handle.
    // The brass hinge stays at x=163. Each face has a different projected slope.
    head.translate(-157,-392);
    var shape=new Path2D('M162 505L163 486Q172 437 214 436L235 436L242 432L256 434Q267 406 291 406Q315 406 323 434L344 433L355 435L368 433L379 436Q415 429 433 484L433 503L260 512ZM264 434Q272 409 292 410Q311 412 318 434Z');
    head.clip(shape,'evenodd');
    if(art)head.drawImage(art,0,0,1960,800);
    function tooth(x,y,w,h,side) {
      // Mirror the bottom row about the seam, including each point's tilt.
      c.save();c.translate(x,y);c.scale(w/10,h/12);
      c.drawImage(teeth[side?1:0],-1,-1,12,49/3);c.restore();
    }
    return function (lift,stage,u,t) {
      if(lift<.25)return;
      if(!teeth)teeth=[fang(fx,false),fang(fx,true)];
      var y=511-lift;
      c.save();
      c.beginPath();c.moveTo(162,504);c.lineTo(261,y-2);c.lineTo(433,y-10);
      c.lineTo(433,504);c.lineTo(261,513);c.closePath();
      var shade=c.createLinearGradient(0,y-2,0,514);
      shade.addColorStop(0,'#5b3521');shade.addColorStop(.12,'#281112');
      shade.addColorStop(.48,'#120b19');shade.addColorStop(.81,'#421a20');shade.addColorStop(1,'#9a4b24');
      c.fillStyle=shade;c.fill();c.clip();
      c.fillStyle='#130d1891';c.beginPath();c.moveTo(163,504);c.lineTo(261,y);c.lineTo(261,514);c.fill();
      if(stage===1) {
        [323,356].forEach(function (x) {
          fx.glow(c,x,y+lift*.48,13,'#ff652f83');
          c.fillStyle='#ffbf64';c.beginPath();c.ellipse(x,y+lift*.48,1.9,3.6,.1,0,fx.tau);c.fill();
        });
      } else if(stage===2) {
        if(!hoard)hoard=treasure(fx);
        c.globalAlpha=fx.ease(u*2.2);
        fx.glow(c,333,505,77,'#ff7a216e');
        c.drawImage(hoard,231,465);
        fx.star(c,315,489,3+Math.sin(t*3)*2,'#ffe7a3');
        fx.star(c,390,492,3+Math.cos(t*3)*1.6,'#fff5bd');
        c.globalAlpha=1;
      }
      for(var i=0;i<18;i++) {
        var x=190+i*13.5,side=x<259,k=side?(x-163)/98:1;
        var seam=side?504+7*k:511-.047*(x-261),r=fx.rand(i+10);
        var canine=i===7 || i===15,base=8+3*r;
        tooth(x,seam-lift*k-1.6,base+1.5,(base+4*r+(canine?7:0))*k,side);
        tooth(x+5,seam+1.1,base,-(7+6*fx.rand(i+21))*k,side);
      }
      c.restore();
      c.save();c.beginPath();c.rect(154,335,107.4,200);c.clip();
      c.transform(1,-lift/98,0,1,0,163*lift/98);c.drawImage(head.canvas,157,392);c.restore();
      c.save();c.beginPath();c.rect(261,330,183,202);c.clip();
      c.drawImage(head.canvas,157,392-lift);c.restore();
      if(stage===2) {
        if(!fortune)fortune=luckySlip(fx);
        var v=fx.ease((u-.11)*1.4);
        c.save();c.translate(365+13*v,489+22*v);c.rotate(-.25+.42*v+.034*Math.sin(t*3));
        c.scale(.8+.2*v,.08+.92*v);c.drawImage(fortune,-32,-9,64,101);c.restore();
        fx.glow(c,386,576,46,'#fbb04842');fx.star(c,397,573,6+2*Math.cos(2*t),'#fff5ac');
      }
    };
  }
  function grove(f,fx) {
    var api=f.api,c=f.c,stage=0,when=-4,from=0,lift=0,mimic=chest(f,fx);
    f.fast=function () {return api.clock()-when<1;};
    function open() {
      from=lift;when=api.clock();stage=(stage+1)%3;
      api.found('k05');api.focus(.189,.58,.62);
      f.music.tone(104,.36,.31,0,'triangle',63);
      if(stage===1) {
        api.caption('宝箱先开了口','「好黑！」里面的人在敲盖子。靴筒上绣着「芙莉莲」。再拉一下锁扣。');
        api.rename(latch,'拉一把');
      } else if(stage===2) {
        f.music.key(7,.22,true);f.music.key(12,.35,true);
        api.caption('一只靴子滚了出来','「我就说里面有宝物。」箱底是一张神社的签。长椅那边传来一声很长的叹息。');
        api.rename(latch,'合上箱子');
      } else {
        api.caption('喀哒','刚把箱盖扣好，里面又轻轻地敲了两下。');api.rename(latch,'开宝箱');
      }
      api.draw();
    }
    function through() {api.go('hall');}
    function path() {api.go('temple');}
    api.caption('温室旧址','鸟叫、风声，还有一阵从草丛里传来的敲门声。离那扇独门很远。');
    api.point('old-chest','黄铜锁扣',.179,.635,open).className='aw-inlay';
    api.point('lone-boot','落单的靴子',.241,.715,function () {
      api.caption('脚边的草被压弯了','一串脚印走到箱子前就不见了。最后一步只剩一只靴子。');
    });
    api.point('blue-door','水中独门',.663,.433,through);
    api.point('maple-road','红叶下的山道',.858,.521,path);
    api.point('fern','还热的茶',.941,.659,function () {
      api.found('c15');api.caption('菲伦的留条',stage===2?'「点心在我这里。麻烦告诉她，别再试第三次了。」':'「等她出来的时候，麻烦请她先把靴子穿上。我去再烧一壶茶。」');
    });
    var latch=api.tool('bag','开宝箱',open);
    api.tool('door','推门',through);api.tool('bell','上山',path);
    api.tool('drive','公路',function () {api.go('road');});
    f.paint=function (t) {
      fx.rings(c,t,1100,556,403,196,6);
      fx.dust(c,t,0,26,1870,586,'#fffead',127);
      fx.glow(c,1225,551,81+Math.sin(t*2)*18,'#fff7af83');
      var u=api.still()?1:fx.unit((api.clock()-when)/.78);
      lift=from+([0,31,44][stage]-from)*fx.ease(u*1.82);
      if(stage>0 && u>.5)lift+=Math.sin((u-.5)*fx.tau*2)*(1-u)*8;
      mimic(lift,stage,u,t);
    };
  }
  // The counter has a smoked window, with a real amber cathode for each figure.
  // Bake the filaments and the patinated bezel once, then crossfade the two states.
  function shrineCounter(f,fx) {
    var glass,states,token;
    function plate(paid) {
      var pen=fx.buffer(384,180);
      pen.scale(3,3);pen.translate(64,30);
      pen.shadowOffsetY=5;pen.shadowBlur=6;pen.shadowColor='#230e16ec';
      if(glass) {
        pen.imageSmoothingQuality='high';
        pen.drawImage(glass,-55,-26,110,52);
      } else {
        pen.fillStyle='#885030';pen.strokeStyle='#cf9053';pen.lineWidth=1;
        pen.beginPath();pen.roundRect(-48,-17,96,34,5);pen.fill();pen.stroke();
        pen.fillStyle='#2b1215';pen.beginPath();pen.roundRect(-41,-13,82,26,3);pen.fill();
      }
      pen.shadowOffsetY=pen.shadowBlur=0;
      pen.save();
      pen.beginPath();pen.roundRect(-39,-11,78,22,2);pen.clip();
      var lit=paid?'#ff9d3275':'#ff6c3829';
      fx.glow(pen,21,0,21,lit);fx.glow(pen,2,0,16,'#e555312b');
      pen.strokeStyle='#e39f6c1f';pen.lineWidth=.28;pen.beginPath();
      for(var i=-40;i<44;i+=2) {pen.moveTo(i-3,11);pen.lineTo(i+3,-11);}
      pen.stroke();
      pen.lineJoin=pen.lineCap='round';pen.beginPath();
      pen.moveTo(-30,-7);pen.lineTo(-24,.4);pen.lineTo(-18,-7);
      pen.moveTo(-24,.4);pen.lineTo(-24,7);
      pen.moveTo(-29,.4);pen.lineTo(-19,.4);pen.moveTo(-29,3.6);pen.lineTo(-19,3.6);
      pen.moveTo(7,0);pen.ellipse(2,0,5,7.9,0,0,fx.tau);
      if(paid) {
        pen.moveTo(17,-4.5);pen.lineTo(22,-7.8);pen.lineTo(22,7.4);
        pen.moveTo(17.4,7.4);pen.lineTo(26.5,7.4);
      } else {
        pen.moveTo(27,0);pen.ellipse(22,0,5,7.9,0,0,fx.tau);
      }
      pen.shadowBlur=8;pen.shadowColor=paid?'#ff7d12':'#f95516';
      pen.lineWidth=3;pen.strokeStyle=paid?'#fc712b8a':'#f7652357';pen.stroke();
      pen.lineWidth=1.9;pen.strokeStyle=paid?'#ffd881':'#ff9c56';pen.stroke();
      pen.shadowBlur=0;pen.lineWidth=.7;pen.strokeStyle=paid?'#fff9d6':'#ffdda1';pen.stroke();
      pen.fillStyle='#ffca7a45';pen.fillRect(-11,-7,.45,14);
      var shine=pen.createLinearGradient(-39,0,22,18);
      shine.addColorStop(0,'#ffa55c14');shine.addColorStop(.31,'#ffdfbe17');
      shine.addColorStop(.32,'#f1ba8b04');shine.addColorStop(.9,'#b375a003');
      pen.fillStyle=shine;pen.fillRect(-40,-12,80,23);
      pen.restore();
      return pen.canvas;
    }
    function mint() {
      var p=fx.buffer(112,112),g=p.createLinearGradient(20,12,88,100);
      g.addColorStop(0,'#fff1ae');g.addColorStop(.32,'#b26123');g.addColorStop(.56,'#ffe699');g.addColorStop(1,'#ab6028');
      p.translate(56,56);p.fillStyle=g;p.strokeStyle='#904221';p.lineWidth=3;
      p.beginPath();p.arc(0,0,50,0,fx.tau);p.moveTo(13,0);p.arc(0,0,13,0,fx.tau);
      p.fill('evenodd');p.stroke();
      p.strokeStyle='#ffe497';p.beginPath();p.arc(0,0,45,0,fx.tau);p.stroke();
      for(var i=0;i<24;i++){
        p.rotate(fx.tau/24);p.fillStyle=i%2?'#803b24a3':'#ffeda0';
        p.beginPath();p.ellipse(0,32,3,8,.71,0,fx.tau);p.fill();
      }
      return p.canvas;
    }
    return function (age,still) {
      var image=f.picture('offering'),c=f.c;
      if(!states || glass!==image) {glass=image;states=[plate(false),plate(true)];}
      var paid=still?Number(age<14):fx.ease((age-.39)*7)*fx.ease((14-age)*1.8);
      c.save();
      c.translate(1251,585);c.rotate(.008);
      if(paid<1)c.drawImage(states[0],-64,-30,128,60);
      if(paid>0) {
        c.globalAlpha=paid;c.drawImage(states[1],-64,-30,128,60);
        var pulse=still?0:Math.max(0,1-Math.abs(age-.62)*1.7);
        c.globalAlpha=paid*(.36+pulse*.61);
        c.globalCompositeOperation='screen';
        fx.glow(c,20,0,40,'#ff91337d');fx.glow(c,93,0,27,'#ffb63c8c');
        if(pulse>.1)fx.star(c,46,-11,8*pulse,'#ffe898');
      }
      c.restore();
      if(still || age>=.5)return;
      if(!token)token=mint();
      var u=age*2,flip=18*age,stretch=Math.abs(Math.cos(flip)),y=346-38*u+221*u*u;
      c.save();c.beginPath();c.rect(1180,283,123,229);c.clip();
      c.translate(1218+35*u,y);c.rotate(-.46+.75*u);
      fx.glow(c,0,0,34,'#ffb3317b');
      c.scale(1,.095+.905*stretch);c.drawImage(token,-17,-17,34,34);
      c.restore();
    };
  }
  // The old steps and railings stay in the foreground. Feather the join at
  // ground level on an isolated layer so the sky behind it stays untouched.
  function hillside(img,fx) {
    var p=fx.buffer(212,242);
    p.imageSmoothingQuality='high';p.drawImage(img,0,0,212,242);
    p.globalCompositeOperation='destination-in';
    var mist=p.createLinearGradient(0,163,0,236);
    mist.addColorStop(0,'#fefaf6');mist.addColorStop(.65,'#fefaf6e6');mist.addColorStop(1,'#fefaf600');
    p.fillStyle=mist;p.fillRect(0,0,212,242);
    return p.canvas;
  }
  function temple(f,fx) {
    var api=f.api,c=f.c,paid=-60,rung=-60,shower,gate,counter=shrineCounter(f,fx);
    f.picture('offering');
    f.fast=function () {
      var now=api.clock();
      return now-paid<1.35 || now-rung<1.2;
    };
    function change(kind) {
      var now=api.clock();
      if(kind==='coin') {
        if(api.still() && now-paid<14) {
          paid=-60;api.caption('雨停了','屋檐又开了一小片晴。');api.draw();return;
        }
        paid=now;api.found('k01');api.event('rainbell');
        f.music.bell(1174);f.music.tone(524,.24,.14,.3,'triangle',210);
        api.caption('收款一枚','灵梦在杯底压了张纸条。「热茶请自取，下雨的话，往屋里坐一点。」');
      } else {
        if(api.still() && now-rung<14) {
          rung=-60;api.caption('余音散去','再往山下看，又是来时的路。');api.draw();return;
        }
        rung=now;f.picture('sanctuary');api.found('k20');f.music.bell(392);f.music.tone(196,4,.14,.18);
        api.caption('铃声的另一面','鸟居后多出了一条路，通往幻想乡。铃声一停，山里的灯又回到了原处。');
        api.focus(.22,.5,.95);
      }
      api.draw();
    }
    function offer() {change('coin');}
    function ring() {change('bell');}
    api.caption('半山的风','赛钱箱上装了一块电子屏，余额还是零。山下最后一盏路灯亮了。');
    api.point('offering','电子赛钱箱',.655,.731,offer).className='aw-inlay aw-offering';
    api.point('braid','檐下的铃绪',.685,.382,ring);
    api.point('temple-tea','檐下的两杯茶',.931,.654,function () {
      api.caption('博丽灵梦 · 今日茶单','麦茶免费，续杯免费。背面另写着一行小字。「赛钱箱就在左手边。」');
    });
    api.point('valley','鸟居下的台阶',.162,.688,function () {api.go('grove');});
    api.point('fortune','架子上的签',.066,.599,function () {
      api.caption('求得一签',api.has('k05')?'吉。失物已经自己从箱子里爬出来了。':'小吉。宜走林间小路，忌随便开箱。');
    });
    api.tool('disc','投币',offer);api.tool('bell','摇铃',ring);
    api.tool('left','林间',function () {api.go('grove');});
    api.tool('roof','回城',function () {api.go('shrine');});
    function crossing(t,light) {
      var mountain=f.picture('sanctuary');
      if(!gate && mountain)gate=hillside(mountain,fx);
      c.save();
      c.beginPath();c.moveTo(252,448);c.lineTo(437,445);c.lineTo(442,562);
      c.bezierCurveTo(387,574,387,634,379,679);
      c.lineTo(327,679);c.bezierCurveTo(320,624,302,583,246,559);
      c.closePath();c.clip();
      c.globalAlpha=light;
      if(gate)c.drawImage(gate,238,439);
      fx.glow(c,349,483,65,'#ffe59753');
      if(gate) {
        c.globalCompositeOperation='screen';
        for(var n=0;n<27;n++) {
          var xx=298+fx.rand(n)*94,yy=527+fx.rand(n+45)*34;
          c.globalAlpha=light*(.41+.38*Math.sin(t*2+n*31));
          fx.star(c,xx,yy,1.8+fx.rand(n+2)*2,'#ffd677');
        }
      }
      c.restore();c.save();c.globalAlpha=light;
      fx.glow(c,346,564,172,'#ff99bd39');
      for(var k=0;k<67;k++) {
        var x=345+Math.sin(k+t*.42)*fx.rand(k+51)*485,y=681-((k*113+t*(13+k%22))%461);
        c.fillStyle=k%3?'#ffd7df':'#ff9ca6';c.beginPath();c.ellipse(x,y,6,2.9,t+k,0,fx.tau);c.fill();
      }
      c.restore();
    }
    f.paint=function (t) {
      var a=api.clock()-paid,b=api.clock()-rung,still=api.still();
      var water=still&&a<14?1:fx.ease(a/1.2)*fx.ease((14-a)/2);
      var light=still&&b<14?1:fx.ease(b/.9)*fx.ease((14-b)/2);
      fx.dust(c,t,98,346,1669,356,'#ffdc94',46);
      counter(a,still);
      if(light>0)crossing(t,light);
      if(water>0) {
        c.save();c.fillStyle='rgba(47,60,121,'+water*.23+')';c.fillRect(0,0,1960,800);
        c.beginPath();c.moveTo(0,0);c.lineTo(685,0);c.lineTo(1007,707);c.lineTo(1959,711);c.lineTo(1959,800);c.lineTo(0,800);c.clip();
        // Fade the shower as a group, preserving the individual drop intensities.
        if(!shower)shower=fx.shower(0,0,1960,800,820,26,.17);
        shower(c,t,water);fx.rings(c,t,650,699,1060,110,Math.floor(32*water));
        c.restore();
      }
      if(!still && a>.47 && a<.96)fx.glow(c,1253,504,20,'#ffcf8071');
      if(b<3.6)fx.glow(c,1341,148,117+24*Math.sin(8*b),'#ffe5a780');
    };
  }
  // Apartment plate fitted on the front face of the wallpaper, clear of
  // the corner and the door jamb. Match the yellow fluorescent spill.
  function doorNumber(n,fx) {
    var p=fx.buffer(258,174),s=String(n).padStart(2,'0');
    p.scale(3,3);p.translate(43,29);
    var trim=p.createLinearGradient(-15,-20,6,22);
    ['#f7d572','#8f5527','#cea34d','#64391c'].forEach(function (col,k){trim.addColorStop(k/3,col);});
    p.shadowBlur=9;p.shadowColor='#4b2402ac';p.shadowOffsetX=6;p.shadowOffsetY=9;
    p.beginPath();p.roundRect(-35,-19,70,38,5);p.fillStyle=trim;p.fill();p.shadowOffsetX=p.shadowOffsetY=p.shadowBlur=0;
    p.strokeStyle='#5a3519';p.lineWidth=.8;p.stroke();
    var enamel=p.createLinearGradient(0,-15,8,18);
    enamel.addColorStop(0,'#574528');enamel.addColorStop(.54,'#35301f');enamel.addColorStop(1,'#4a3a22');
    p.fillStyle=enamel;p.beginPath();p.roundRect(-32,-16,64,32,3);p.fill();
    p.strokeStyle=trim;p.stroke();p.beginPath();p.roundRect(-30,-14,60,28,2);p.lineWidth=.46;p.stroke();
    [-26,26].forEach(function (x) {
      p.fillStyle='#1b2018';p.beginPath();p.arc(x,.7,1.9,0,fx.tau);p.fill();
      p.fillStyle=trim;p.beginPath();p.arc(x,0,1.6,0,fx.tau);p.fill();
      p.beginPath();p.moveTo(x-1,.84);p.lineTo(x+1,-.84);p.strokeStyle='#372415';p.lineWidth=.54;p.stroke();
    });
    p.font='bold 24px Georgia,serif';p.textAlign='center';p.fillStyle='#231b12';p.fillText(s,0,9,41);
    p.fillStyle='#ffe7a3';p.fillText(s,0,8,41);
    p.fillStyle='#efb4512a';
    for(var i=0;i<142;i++)p.fillRect(fx.rand(i)*68-34,fx.rand(i+13)*34-17,fx.rand(i+9)*1.5,.43);
    return p.canvas;
  }
  function hall(f,fx) {
    var api=f.api,c=f.c,turns=0,plate;
    function open() {api.inspect('curtain');}
    function back() {api.go('garage');}
    function loop() {
      turns++;plate=doorNumber(turns,fx);f.music.tone(112,.5,.13,0,'triangle',87);api.draw();
      api.focus(turns%2 ? .298 : .486,.49,.48);
      api.caption('第 '+turns+' 个转角',['这团废纸刚才见过。','拖把换了个方向。','再转一次，绿门后传来了敲键盘的声音。'][(turns-1)%3]);
    }
    api.caption('零层','日光灯在嗡嗡响。左边那扇蓝色的门始终通往停车场。');
    api.point('hall-exit','蓝色出口',.101,.571,back);
    api.point('hall-corner','又一个转角',.308,.535,loop);
    api.point('hall-paper','纸团',.273,.729,function () {
      api.caption('维护室排班表','修代码一位，对账一位，吃工作餐一位。最后一个名字旁边打了三个勾。');
    });
    api.point('workroom','维护室的百叶窗',.69,.356,open);
    api.point('hall-cart','推车上的卷宗',.879,.587,function () {
      api.caption('未归还物品','一扇蓝色木门。最后一次有人见到它，是在山脚下的温室。');
    });
    api.tool('right','转弯',loop);api.tool('lens','维护室',open);
    api.tool('door','回温室',function () {api.go('grove');});
    api.tool('left','出口',back);
    f.paint=function (t) {
      fx.glow(c,1350,669,100+11*Math.cos(t),'#ffd6936a');
      fx.dust(c,t,380,148,860,381,'#fff4be',28);
      c.fillStyle='rgba(32,36,45,'+(.06+.023*Math.sin(2.47*t))+')';c.fillRect(0,0,1960,800);
      if(plate)c.drawImage(plate,1087,334,86,58);
    };
  }
  window.afTrails=function (canvas,id,api) {
    var fx=window.afScenery,f=fx.frame(canvas,api);
    ({mailroom:mailroom,grove:grove,temple:temple,hall:hall})[id](f,fx);
    api.tool('pin','',function () {api.cycle(1);},'下一个物件');
    return f;
  };
})();
