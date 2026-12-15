/* Back roads. Progress is local to the journey, including the unaddressed parcel. */
(function () {
  'use strict';
  function mailroom(f,fx) {
    var api=f.api,c=f.c,at=-10;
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
        c.save();c.translate(779,427);c.rotate(-.11);
        c.strokeStyle='#a74d4cb0';c.lineWidth=2;c.beginPath();c.arc(0,0,21,0,fx.tau);c.stroke();
        c.fillStyle='#9e4543';c.font='bold 13px monospace';c.fillText('POST',-16,4);c.restore();
        var age=api.clock()-at;
        if(age<2)fx.glow(c,773,427,73*(1-age/2),'#ffbd536e');
      }
    };
  }
  function grove(f,fx) {
    var api=f.api,c=f.c,stage=0,when=0;
    function open() {
      when=api.clock();stage=(stage+1)%3;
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
    api.point('old-chest','黄铜锁扣',.177,.628,open);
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
      if(!stage)return;
      var u=api.still()?1:fx.ease((api.clock()-when)*3.3),h=(stage===1?29:42)*u;
      // The mouth follows the actual two slopes of the chest's seam.
      c.save();c.translate(164,503);
      c.beginPath();c.moveTo(0,0);c.lineTo(80,7);c.lineTo(268,-4);
      c.lineTo(268,h-7);c.lineTo(80,h+9);c.lineTo(0,h-2);c.closePath();
      c.fillStyle='#241432';c.fill();c.clip();
      c.fillStyle='#fff2b8';
      for(var i=0;i<17;i++) {
        var x=i*16,y=x<80?x*.09:7-(x-80)*.058;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+7,10+y+(i%3)*3);c.lineTo(x+14,y);c.fill();
        c.beginPath();c.moveTo(x+6,h+y);c.lineTo(x+13,h+y-9);c.lineTo(x+19,h+y);c.fill();
      }
      if(stage===1) {
        c.fillStyle='#fdb194';
        for(var j=0;j<2;j++)c.fillRect(132+j*37,h*.52+2,10,5);
      }
      c.restore();
      if(stage===2) {
        c.save();c.translate(343,526+66*u);c.rotate(-.1);
        c.fillStyle='#fff2ca';c.fillRect(-21,-47,42,71);
        c.fillStyle='#b55045';c.font='bold 22px serif';c.fillText('吉',-11,-9);c.fillRect(-12,3,24,2);c.restore();
        fx.glow(c,343,565,54,'#fbb04869');fx.star(c,372,562,11,'#fffad8');
      }
    };
  }
  function temple(f,fx) {
    var api=f.api,c=f.c,paid=-60,rung=-60;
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
        rung=now;api.found('k20');f.music.bell(392);f.music.tone(196,4,.14,.18);
        api.caption('铃声的另一面','鸟居后多出了一条路，通往幻想乡。铃声一停，山里的灯又回到了原处。');
        api.focus(.22,.5,.95);
      }
      api.draw();
    }
    function offer() {change('coin');}
    function ring() {change('bell');}
    api.caption('半山的风','赛钱箱上装了一块电子屏，余额还是零。山下最后一盏路灯亮了。');
    api.point('offering','电子赛钱箱',.685,.731,offer);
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
      c.save();
      // Between the two pillars, behind the crosspiece and the lanterns.
      c.beginPath();c.moveTo(251,446);c.lineTo(435,446);c.lineTo(435,548);
      c.lineTo(397,649);c.lineTo(305,649);c.lineTo(255,536);c.closePath();c.clip();
      c.globalAlpha=light;
      var g=c.createLinearGradient(0,443,0,650);
      g.addColorStop(0,'#392778');g.addColorStop(.6,'#e589a5');g.addColorStop(1,'#391e4e');
      c.fillStyle=g;c.fillRect(245,438,204,220);
      fx.glow(c,360,507,90,'#fffab7aa');c.fillStyle='#fff2b9';c.beginPath();c.arc(360,506,27,0,fx.tau);c.fill();
      for(var i=0;i<4;i++) {
        c.beginPath();c.moveTo(250,682);
        for(var x=250;x<444;x+=6)c.lineTo(x,524+27*i+Math.sin(.039*x+4*i)*13+Math.sin(x*.12)*5);
        c.lineTo(442,682);c.fillStyle=['#ac578a','#784b89','#412f66','#2c244c'][i];c.fill();
      }
      for(var i=0;i<7;i++) {
        var h=12+i*i*1.15,y=561+i*10;
        c.fillStyle='#a83945';
        c.fillRect(348-h*.6,y,h*.09,h);c.fillRect(348+h*.5,y,h*.09,h);
        c.fillRect(348-h*.9,y,1.8*h,h*.107);c.fillRect(348-h*.7,y+h*.29,1.4*h,h*.065);
        c.fillStyle='#442053';c.fillRect(348-h*.93,y-h*.074,1.86*h,h*.083);
      }
      c.restore();c.save();c.globalAlpha=light;
      fx.glow(c,346,551,193,'#ff99bd77');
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
      c.fillStyle='#2f2833';c.fillRect(1197,558,103,48);c.fillStyle='#142333';c.fillRect(1200,561,97,42);
      c.fillStyle='#a6e1e8';c.font='bold 27px monospace';c.fillText(water>.15?'¥ 01':'¥ 00',1216,592);
      if(light>0)crossing(t,light);
      if(water>0) {
        c.save();c.fillStyle='rgba(47,60,121,'+water*.23+')';c.fillRect(0,0,1960,800);
        c.beginPath();c.moveTo(0,0);c.lineTo(685,0);c.lineTo(1007,707);c.lineTo(1959,711);c.lineTo(1959,800);c.lineTo(0,800);c.clip();
        // Fade the shower as a group, preserving the individual drop intensities.
        fx.rain(c,t,Math.floor(820*water),26);fx.rings(c,t,650,699,1060,110,Math.floor(32*water));
        c.restore();
      }
      if(a<.44 && !still) {
        c.fillStyle='#f8ca61';c.beginPath();c.ellipse(1258,354+810*a*a,21,4+Math.abs(Math.sin(17*a))*16,0,0,fx.tau);c.fill();
      }
      if(b<3.6)fx.glow(c,1341,148,117+24*Math.sin(8*b),'#ffe5a780');
    };
  }
  function hall(f,fx) {
    var api=f.api,c=f.c,turns=0;
    function open() {api.inspect('curtain');}
    function back() {api.go('garage');}
    function loop() {
      turns++;f.music.tone(112,.5,.13,0,'triangle',87);api.draw();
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
      if(turns>0) {
        c.fillStyle='#c2944c';c.font='bold 29px monospace';
        c.fillText(String(turns).padStart(2,'0'),1059,379);
      }
    };
  }
  window.afTrails=function (canvas,id,api) {
    var fx=window.afScenery,f=fx.frame(canvas,api);
    ({mailroom:mailroom,grove:grove,temple:temple,hall:hall})[id](f,fx);
    api.tool('pin','',function () {api.cycle(1);},'下一个物件');
    return f;
  };
})();
