/* Night shift. Only the current panorama or its close-up owns an animation loop. */
(function () {
  'use strict';
  var sin=Math.sin;
  function glow(c,x,y,r,color) {
    var light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);
    light.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=light;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function drizzle(c,t,x,y,w,h) {
    c.save();
    c.beginPath(); c.rect(x,y,w,h); c.clip();
    c.strokeStyle='#bacfe5'; c.lineWidth=.74;
    for (var j=0;j<2;j++) {
      c.globalAlpha=.20-j*.07;
      c.beginPath();
      for (var i=0;i<w/7;i++) {
        var u=x+(i*137+j*61)%w;
        var v=y+(i*47+t*(163+i%7*5+j*67))%(h+20)-20;
        c.moveTo(u,v); c.lineTo(u-1,v+7+j*5);
      }
      c.stroke();
    }
    c.restore();
  }
  function puddles(c,t,x,y,w,h) {
    c.save();
    c.lineWidth=.72;
    for (var i=0;i<42;i++) {
      var phase=(t*(.86+i%6*.1)+.37*i)%1;
      var r=1+phase*(5+i%7);
      c.globalAlpha=(1-phase)*.48;
      c.strokeStyle=i%3?'#cae1f5':'#ffd9af';
      c.beginPath();
      c.ellipse(x+(i*127)%w,y+(i*43)%h,r,.17*r,0,0,Math.PI*2);
      c.stroke();
    }
    c.restore();
  }
  function steam(c,t) {
    c.save();
    c.lineWidth=1.5;
    for (var i=0;i<3;i++) {
      var p=(t*.38+i/3)%1;
      var x=481+4*sin(t+i),y=254-27*p;
      c.strokeStyle='#f6dfc7'; c.globalAlpha=.45*sin(Math.PI*p);
      c.beginPath(); c.moveTo(x,y); c.bezierCurveTo(x+6,y-5,x-6,y-7,x,y-14); c.stroke();
    }
    c.restore();
  }
  function inset(panel,back,api,place) {
    var canvas=panel.querySelector('canvas'), close=panel.querySelector('header button');
    var title=panel.querySelector('h2'), note=panel.querySelector('p'), buttons=panel.querySelectorAll('nav button');
    var first=buttons[0], second=buttons[1], has=api.has, found=api.found;
    var t=0, timer, last, motion=matchMedia('(prefers-reduced-motion: reduce)');
    var playing=false, printed=false, paint, render;
    function message(text) { note.textContent=text; }
    function actions(name,a,b) {
      title.textContent=name;
      first.textContent=a; second.textContent=b;
      close.setAttribute('aria-label','收起'+name);
      close.onclick=back;
      buttons.forEach(function (button) { button.removeAttribute('aria-pressed'); });
    }
    if (place==='records') {
      paint=window.afDeck(canvas);
      actions('橱窗唱机','落针','看封套');
      message('封套里夹着一张薄荷绿唱片。唱针控制街口的波形，耳机里还是原来的电台。');
      render=function () { paint.draw(t,playing,api.still()); };
      first.onclick=function () {
        playing=!playing;
        if (playing) {
          found('bag-vinyl');
          api.caption('39 LIVE · 已接线','回到街口，点一下跨街大屏。');
          message('薄荷绿唱片已收藏。表针动了，街口的大屏正在等你接通。');
        } else message('唱臂回到支架上。刚才的波形还留在街口的屏幕里。');
        first.textContent=playing?'抬针':'落针';
        second.textContent='去大屏';
        render();
      };
      second.onclick=function () {
        if (!has('bag-vinyl')) {
          found('h03');
          message('39 LIVE · 初音未来。封套上的线条和门外那张海报连在一起。');
          return;
        }
        back(); api.go('street');
      };
      if (has('bag-vinyl')) second.textContent='去大屏';
    } else if (place==='garage') {
      paint=window.afMeter(canvas);
      actions('出口缴费机','取票',has('bag-slip')?'看背面':'读提示');
      found('h17');
      message('屏幕上只有 404。找零口旁边贴了张手写的纸条。');
      render=function () { paint.draw(t,printed,api.still()); };
      first.onclick=function () {
        printed=!printed;
        if (printed) {
          found('bag-slip');
          api.caption('停车小票 · 已收入背包','穿过加油站，把小票带到 LSPD 休息室。');
          message('小票上印着 04:04。机器吐完纸，又若无其事地显示着 404。');
        } else message('小票收进了背包。去加油站，沿着亮灯的路往前走。');
        first.textContent=printed?'收好':'再取一张';
        second.textContent='看背面';
        render();
      };
      second.onclick=function () {
        message(has('bag-slip')?'「替我把票带到 LSPD 休息室。穿过加油站，门还开着。」'
          :'「显示屏一直这样，别管它。按取票键就好。」落款是个星形印章。');
      };
    } else {
      paint=window.afHandover(canvas);
      actions('交班簿','倒咖啡','盖章');
      function briefing() {
        if (has('bag-patch')) return '交班簿上留着一枚红印。天亮后，接班的人会看到你留的咖啡。';
        if (!has('bag-slip')) return '还缺一张小票。停车场出口有台总是显示 404 的机器。';
        return has('shift-coffee')?'小票和咖啡都在了。在交班簿上盖个章吧。':'小票的时间正好。给下一班的人留杯咖啡吧。';
      }
      message(briefing());
      render=function () {
        first.textContent=has('shift-coffee')?'看便签':'倒咖啡';
        second.textContent=has('bag-patch')?'合上':'盖章';
        paint.draw(t,has('bag-slip'),has('shift-coffee'),has('bag-patch'),api.still());
      };
      first.onclick=function () {
        if (has('shift-coffee')) message('「不加糖，谢谢。」纸条背后画着一只打瞌睡的黑猫。');
        else {
          found('shift-coffee');
          message('咖啡刚好够一杯。'+briefing());
          render();
        }
      };
      second.onclick=function () {
        if (has('bag-patch')) { back(); return; }
        if (!has('bag-slip') || !has('shift-coffee')) { message(briefing()); return; }
        found('bag-patch');
        message('夜班徽章已收入背包。走廊里响起脚步声。「辛苦啦，回去睡吧。」');
        api.caption('04:04 · 已交班','窗外还有一点小雨。回家前，可以去唱片店看看。');
        render();
      };
    }
    function animate() {
      clearTimeout(timer);
      if (document.hidden) { last=null; return; }
      var now=performance.now();
      if (last && !api.still()) t+=Math.min(.12,(now-last)/1000);
      last=now;
      render();
      if (!api.still()) timer=setTimeout(animate,42);
    }
    close.focus({preventScroll:true});
    document.addEventListener('visibilitychange',animate);
    motion.addEventListener('change',animate);
    animate();
    return function () {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',animate);
      motion.removeEventListener('change',animate);
      close.onclick=first.onclick=second.onclick=null;
    };
  }
  // The original rainy glass, rust streaks and frame show through the
  // two-colour print on the 4U light box. No replacement sign background.
  var sign;
  function petrol() {
    var panel=document.createElement('canvas');panel.width=224;panel.height=200;
    var p=panel.getContext('2d');
    p.scale(4,4);p.translate(28,21);p.lineCap='round';p.lineJoin='round';
    var logo=new Path2D('M-6 7V-8L-17 2H-2M2 -8V1Q2 7 9 7Q16 7 16 1V-8');
    p.strokeStyle='#ffdaa3';p.lineWidth=5.5;p.stroke(logo);
    p.shadowColor='#92331077';p.shadowBlur=4;p.shadowOffsetY=2;
    p.strokeStyle='#a02f19';p.lineWidth=4.3;p.stroke(logo);
    p.shadowBlur=p.shadowOffsetY=0;p.strokeStyle='#c94520';p.lineWidth=2.9;p.stroke(logo);
    p.beginPath();
    p.moveTo(-21,-3);p.lineTo(-15,-3);p.moveTo(-23,0);p.lineTo(-19,0);
    p.moveTo(19,-3);p.lineTo(22,-3);p.moveTo(19,0);p.lineTo(21,0);
    p.lineWidth=1.3;p.stroke();
    p.beginPath();p.moveTo(-8,19.4);p.bezierCurveTo(-15,16,-16,28,-8,24.9);
    p.lineTo(-8,22);p.lineTo(-10.4,22);
    p.moveTo(-3.1,25.2);p.lineTo(-.3,18.5);p.lineTo(.4,18.5);p.lineTo(3.2,25.2);
    p.moveTo(-1.9,23.2);p.lineTo(1.8,23.2);
    p.moveTo(13,19.4);p.bezierCurveTo(7,16.6,6,21.6,10,21.8);
    p.bezierCurveTo(16,22.7,13.6,27.4,7.5,24.6);
    p.strokeStyle='#ffe3a1';p.lineWidth=1.64;p.stroke();
    p.beginPath();p.moveTo(-22,22);p.lineTo(-17,22);p.moveTo(17,22);p.lineTo(22,22);
    p.lineWidth=.64;p.stroke();
    p.globalCompositeOperation='destination-out';p.fillStyle='#312b2736';
    for(var i=0;i<160;i++)p.fillRect(20*sin(149*i),8+16*sin(79*i),.18+Math.abs(sin(i))*.46,.68);
    return panel;
  }
  window.afNightshift=function (canvas,place,api) {
    var c=canvas.getContext('2d'), say=api.caption, has=api.has, found=api.found;
    function point(id,name,x,y,action) { return api.point('shift-'+id,name,x,y,action); }
    function street() { api.go('street'); }
    function garage() { api.go('garage'); }
    function fuel() { api.go('fuel'); }
    function duty() { api.go('duty'); }
    function deck() { api.visit('deck'); }
    function meter() { api.visit('meter'); }
    function handover() { api.visit('handover'); }
    if (place==='records') {
      say('雨棚下的海报','门口的海报写着 39。沿着橱窗往右看，有台老唱机。');
      point('bike','门边的自行车',.204,.604,function () {
        say('车筐里的纸条','「去停车场取张小票，很快回来。要听的唱片就放在窗边。」');
      });
      point('poster','39 演出海报',.354,.394,function () {
        found('h03');
        say('初音未来 · 39 LIVE','海报下沿印着一串波形。把橱窗里的唱针放下，再回街口看看大屏。');
        api.focus(.72,.5);
      });
      point('bins','旧唱片架',.486,.537,function () {
        say('试听区','木箱上写着「晴天用 A 面，下雨翻过来」。B 面有一小块猫爪印。');
      });
      point('player','薄荷绿唱片',.785,.618,deck).className='aw-dial';
      point('sleeve','黑猫封套',.82,.45,function () {
        say('《电线坂》','封面上有一只黑猫。和街角那只一样，脖子上系着细细的红绳。');
      });
      api.tool('disc','唱机',deck);
      api.tool('drive','停车场',garage);
      api.tool('city','回街口',street);
    } else if (place==='garage') {
      say('没有车牌的夜班','出口的黄机器亮着 404。先取张票，前面就是加油站。');
      point('office','写字楼的侧门',.518,.395,function () {api.go('hall');});
      point('parking','蓝色停车标志',.19,.268,function () {
        say('夜间车位','靠墙的车都睡着了。只有最里面那辆，后座亮着一盏小灯。');
      });
      point('meter','404 缴费机',.376,.514,meter).className='aw-dial';
      point('barrier','红白栏杆',.59,.574,function () {
        say('行人通道','沿右手边的海堤走，过了弯就能看到加油站的灯。');
      });
      point('road','通向加油站的路',.745,.547,fuel);
      api.tool('screen','取票',meter);
      api.tool('right','加油站',fuel);
      api.tool('disc','唱片店',function () { api.go('records'); });
      api.tool('city','街口',street);
    } else if (place==='fuel') {
      found('e11');
      say('4U 加油站','风把雨吹到棚里。沿右边亮着灯的小路走，就到 LSPD 休息室了。');
      point('machine','蓝色售货机',.157,.56,function () {
        say('售罄','热咖啡下面亮着红灯。机身上贴了便签，「想喝的话，来休息室吧。」');
      });
      point('store','便利店灯牌',.288,.438,function () {
        say('灯牌下的留言',has('bag-slip')?'「接班的咖啡别加糖。」字迹和小票背面的一模一样。'
          :'「谁路过停车场，帮我带一张出口小票。」小纸条被玻璃上的水汽打湿了。');
      });
      point('pump','旧加油机',.539,.554,function () {
        say('空档','上一位客人把雨伞留在了这里。伞柄上贴着一颗印有 LSPD 的星星。');
      });
      point('lamps','通往 LSPD 休息室的灯',.911,.552,duty);
      api.tool('cup','休息室',duty);
      api.tool('drive','停车场',garage);
    } else {
      found('e12');
      say(has('bag-patch')?'换班以后':'LSPD 的夜班',has('bag-patch')?'百叶窗后，海上的灯又亮了。':'咖啡机旁钉着交班公告。桌上的报纸下压着一枚星形徽章。');
      point('door','走廊尽头',.103,.537,fuel);
      point('coffee','滴滤咖啡机',.345,.512,handover);
      point('board','交班公告',.519,.327,handover);
      point('clock','停摆的挂钟',.617,.237,function () {
        say('四点整','分针已经四分钟没动了。停车场的小票倒是比这只钟准。');
      });
      point('star','报纸旁的星形布章',.523,.805,handover).className='aw-treasure';
      point('paper','桌上的晚报',.619,.761,api.newspaper);
      point('window','窗外的海堤',.844,.468,function () {
        say('海上来信',has('bag-signal')?'远处的灯闪了四次。你认得它，是去过的那座灯塔。':'有人在海的另一头，用灯光打招呼。');
      });
      api.tool('cup','交班簿',handover);
      api.tool('left','加油站',fuel);
      api.tool('room','回家',function () { api.go('room'); });
    }
    api.tool('bag','背包',api.bag);
    api.tool('pin','',function () { api.cycle(1); },'下一个物件');
    function draw(t) {
      if (!c) return;
      c.clearRect(0,0,1200,471);
      if (place==='records') {
        drizzle(c,t,0,0,182,367);
        puddles(c,t,22,392,1117,49);
        glow(c,424,197,41+7*sin(t*2),'#76fff731');
        glow(c,1116,244,44+4*sin(t),'#ffb44839');
      } else if (place==='garage') {
        drizzle(c,t,699,96,356,167);
        puddles(c,t,575,302,425,86);
        glow(c,449,204,30+3*sin(t*1.6),'#3effdc36');
        glow(c,853,246,17+5*sin(t*2),'#ff372c66');
      } else if (place==='fuel') {
        if(!sign)sign=petrol();
        c.save();c.transform(1,-.116,0,1,1008.6,117.3);
        c.globalAlpha=.91;c.drawImage(sign,-28,-21,56,50);c.restore();
        glow(c,1013,116,41,'#ffad3b17');
        drizzle(c,t,0,0,1200,467);
        puddles(c,t,80,385,1033,59);
        for (var i=0;i<14;i++) {
          var y=386+i*19%60;
          c.fillStyle='rgba(255,190,116,'+(.22+.2*sin(t*3+i))+')';
          c.fillRect(312+i*37%59,y,8+i%7,1);
        }
      } else {
        drizzle(c,t,854,150,344,108);
        glow(c,1175,196,9+4*sin(t*2),'#fe453a6c');
        if (has('shift-coffee')) steam(c,t);
      }
    }
    return {draw:draw,visit:function (panel,back) { return inset(panel,back,api,place); }};
  };
}());
