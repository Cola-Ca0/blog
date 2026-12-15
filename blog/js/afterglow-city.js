/* The city after rain. All positions here are on the same 1200 × 471 film as the painting. */
(function () {
  'use strict';
  var sin=Math.sin, pi=Math.PI;
  function ease(x) {
    x=Math.max(0,Math.min(1,x));
    return x*x*(3-2*x);
  }
  function glow(c,x,y,r,color) {
    var light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);
    light.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=light; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function rain(c,t,amount,roof) {
    if (amount<=0) return;
    c.save(); c.strokeStyle='#d8effa';
    for (var layer=0;layer<3;layer++) {
      c.globalAlpha=amount*(.18+layer*.066);
      c.lineWidth=.6+layer*.26;
      c.beginPath();
      for (var i=0;i<140;i++) {
        var y=(i*137+17*layer+t*(176+layer*76+i%6*13))%500-24;
        var x=(i*89+layer*331-y*.16+1280)%1280;
        var len=5+layer*4;
        c.moveTo(x,y); c.lineTo(x-len*.16,y+len);
      }
      c.stroke();
    }
    for (i=0;i<45;i++) {
      var p=(t*(1.25+i%5*.07)+i*.654)%1, radius=1+p*(6+i%5);
      c.globalAlpha=amount*(1-p)*.55;
      c.beginPath();
      c.ellipse(roof?100+i*97%806:i*97%1200,(roof?362:375)+i*37%78,radius,radius*.22,0,0,pi*2);
      c.stroke();
    }
    c.restore();
  }

  // The bell stays level with the collar. Feet alternate only on the trip up the alley.
  function cat(c,t,p,petted) {
    var walking=p>0, x=697+30*ease(p*3), y=363-118*ease(p);
    var scale=2.1-p*1.38, phase=p*29, step=sin(phase), coat='#14162b', rim='#454264';
    c.save();
    c.translate(Math.round(x),Math.round(y)); c.scale(scale,scale);
    function block(color,x,y,w,h) {
      c.fillStyle=color;
      c.fillRect(Math.round(x),Math.round(y),w||1,h||1);
    }
    c.fillStyle='#10132baa';
    c.beginPath();c.ellipse(0,0,11,2,0,0,2*pi);c.fill();
    for (var i=0;i<14;i++) {
      var f=i/13;
      var tx=walking ? -3-5*sin(f*3.8+phase*.3)*f : -4-11*f;
      var ty=walking ? -5-14*f : -2-9*f*f+sin(t*2.6)*3*f;
      block(coat,tx,ty,2,2);
      if (i===13) block('#d5a379',tx,ty,2);
    }
    block(coat,-4,-6,3,walking?5+Math.round(step):6);
    block(coat,1,-6,3,walking?5-Math.round(step):6);
    var bounce=walking?Math.round(Math.abs(step)*2):Math.round(.54*sin(t*2));
    c.translate(0,-bounce);
    block(coat,-4,-11,8,9);
    block(coat,-5,-8,10,6);
    block(rim,-5,-7,1,3);
    block('#b74048',-4,-11,8,1);
    if (!walking) {
      block('#f0b951',0,-10,2,2); block('#fee1a1',0,-10);
      block('#363652',-2,-5,1,4);block('#363652',2,-5,1,4);
      block('#c7b2ab',-4,-1,2); block('#c7b2ab',1,-1,2);
    }
    c.translate(0,walking?2:0);
    block(coat,-6,-17,12,5); block(coat,-5,-13,10,2);
    for (var d=-1;d<=1;d+=2) {
      for (i=0;i<5;i++) block(coat,d===1?5-i:-6,-21+i,1+i,2);
      block(rim,d===1?5:-6,-21,1,3);
      if (!walking) {
        block('#c87c88',d===1?4:-5,-19,1,2);
        var shut=petted || t%4.2>4;
        block('#ffbf5f',d===1?2:-4,-15,2,shut?1:2);
        if (!shut) block('#ffeebf',d===1?2:-4,-15);
      }
    }
    if (!walking) {
      block('#ce9487',-1,-13,2);
      var h=-33+Math.round(1.2*sin(t*3));
      if (petted) {
        glow(c,0,h+4,10,'#ef996d77');
        [54,127,127,62,28,8].forEach(function (bits,y) {
          for (var j=0;j<7;j++) if (bits&(1<<j)) block('#ff9f86',j-3,h+2+y);
        });
        c.restore(); return;
      }
      glow(c,0,h+4,11,'#ffcc518c');
      block('#543646',-2,h-1,5,8);block('#543646',-2,h+7,5,4);
      block('#ffdb60',-1,h,3,6);block('#ffdb60',-1,h+8,3,2);
      block('#fff4c6',-1,h,1,4);
    }
    c.restore();
  }
  function newsstand(c) {
    c.save();
    c.translate(265,364);
    c.fillStyle='#170f1db8';
    c.beginPath(); c.ellipse(0,0,33,5,0,0,Math.PI*2); c.fill();
    c.fillStyle='#332434';
    c.beginPath(); c.moveTo(-29,-5); c.lineTo(-14,-65); c.lineTo(-10,-5); c.fill();
    c.transform(1,-.023,.07,1,1,1);
    c.fillStyle='#371c20'; c.fillRect(-22,-65,44,59);
    c.fillRect(-21,-8,4,9); c.fillRect(17,-8,4,9);
    c.fillStyle='#a45c37'; c.fillRect(-20,-63,40,54);
    c.fillStyle='#653331'; c.fillRect(-18,-61,36,49);
    c.fillStyle='#ebaa65'; c.fillRect(-22,-65,44,2); c.fillRect(-20,-62,1,52);
    c.fillStyle='#e7bf86'; c.fillRect(-15,-58,30,43);
    c.fillStyle='#663933'; c.font='bold 10px serif'; c.textAlign='center';
    c.fillText('NEWS',0,-48);
    c.fillRect(-13,-46,26,1); c.fillRect(-13,-43,15,11);
    for (var i=0;i<9;i++) {
      if (i>=4) c.fillRect(-13,-43+3*i,14-i%4,1);
      c.fillRect(4,-43+3*i,9-i%3,1);
    }
    c.fillStyle='#311d2b'; c.fillRect(-22,-17,44,4);
    c.fillStyle='#e29c61'; c.fillRect(-21,-17,42,1);
    c.restore();
  }
  function street(c,t,p,onAir,live) {
    newsstand(c);
    if (onAir) {
      // Perspective follows the upper and lower edges of the screen.
      c.save(); c.transform(1,-.132,0,1,964,80);
      c.fillStyle=live?'#0e234bef':'#142253eb'; c.fillRect(0,0,199,53);
      c.fillStyle=live?'#a2ffed':'#ffe1b6'; c.font='bold 21px monospace';
      c.fillText(live?'39  /  LIVE':'AFTERGLOW FM',21,26);
      c.fillStyle=live?'#50efce':'#8be6f9';
      for (var i=0;i<46;i++) c.fillRect(9+i*4,46,3,-3-11*Math.abs(sin(t*3+i*.4)));
      c.restore();
      if (live) {
        // Repeat the pulse on the vertical signs receding down the avenue.
        for (i=0;i<4;i++) {
          var x=[834,956,1022,1083][i], y=[130,187,222,219][i], s=[1,.73,.59,.43][i];
          c.save(); c.translate(x,y); c.scale(s,s);
          glow(c,0,0,49,'#1ffccb6b');
          c.fillStyle='#123253'; c.fillRect(-10,-16,20,32);
          c.fillStyle='#89ffdf';
          for (var j=0;j<5;j++) {
            var h=3+9*Math.abs(sin(t*3+j*.4));
            c.fillRect(-8+j*3.5,-h,2,h*2);
          }
          c.restore();
        }
        // Reflections break up at the edges of the wet crossing stripes.
        c.save();
        c.globalCompositeOperation='lighter';
        for (i=0;i<54;i++) {
          var phase=t*3+i*.4, px=986+i*79%146, py=352+i*29%98;
          c.globalAlpha=.13+.09*sin(phase);
          c.fillStyle='#40e5ca';
          c.fillRect(px+3*sin(t+i),py,4+i%15,1+i%2);
        }
        c.restore();
      }
    }
    glow(c,837,208,13+2*sin(t*2),'#2fefd789');
    cat(c,t,p);
  }
  function lane(c,t) {
    // A tiny whale sketch on the sheet taped to the pole.
    c.save(); c.translate(537,281); c.rotate(-.04);
    c.fillStyle='#ffe6c5'; c.fillRect(-8,-14,16,28);
    c.fillStyle='#44649a';c.fillRect(-5,-4,8,5);c.fillRect(-6,-3,11,3);c.fillRect(4,-6,2,4);
    c.fillStyle='#9e5039'; c.fillRect(-6,-11,12,3); c.fillRect(-5,5,10,1);c.fillRect(-5,8,7,1);
    c.restore();
    for (var i=0;i<20;i++) {
      var x=30+(i*83+t*8)%1060,y=44+(i*113+t*17)%347;
      c.fillStyle='#ffdfa59f'; c.fillRect(x+sin(t+i)*7,y,1.5,1.5);
    }
  }
  function cloudBank() {
    // Render the mist once, in the gap between the water tank and the torii.
    // Warped noise keeps the edge irregular even on a paused frame.
    var sheet=document.createElement('canvas');
    sheet.width=650;sheet.height=246;
    var c=sheet.getContext('2d'), pixels=c.createImageData(650,246);
    var grid=new Float32Array(256*256),seed=398;
    for (var i=0;i<grid.length;i++) {
      seed=seed*16807%2147483647;
      grid[i]=seed/2147483647-.5;
    }
    function noise(x,y) {
      var a=Math.floor(x),b=Math.floor(y),u=ease(x-a),v=ease(y-b);
      var j=(a&255)+(b&255)*256;
      return (grid[j]*(1-u)+grid[(j+1)&65535]*u)*(1-v)
        +(grid[(j+256)&65535]*(1-u)+grid[(j+257)&65535]*u)*v;
    }
    for (var y=0;y<246;y++) for (var x=0;x<650;x++) {
      var n=noise(x/74,y/45)*.58+noise(x/38,y/21)*.33+noise(x/19,y/11)*.2
        +noise(x/8,y/6)*.13+noise(x/3,y/3)*.08+noise(x,y)*.04;
      var edge=213-((x-325)/45)**2+n*54;
      var alpha=ease((edge-y)/55)*ease(x/164)*ease((650-x)/162);
      var l=35+45*y/246+n*75+19*ease((y-edge+92)/62);
      i=(y*650+x)*4;
      pixels.data[i]=l; pixels.data[i+1]=l+19; pixels.data[i+2]=l+45;
      pixels.data[i+3]=alpha*240;
    }
    c.putImageData(pixels,0,0);
    return sheet;
  }
  function rooftop(c,t,light,cloud) {
    if (light<1) {
      c.save(); c.globalAlpha=1-light;
      var sky=c.createLinearGradient(0,0,0,471);
      sky.addColorStop(0,'#15294eb8');sky.addColorStop(.56,'#1c325985');sky.addColorStop(1,'#1d355a9c');
      c.fillStyle=sky;c.fillRect(0,0,1200,471);
      c.drawImage(cloud,117-358*light+sin(t*.22)*8,-2);
      c.drawImage(cloud,153+436*light+sin(t*.24)*10,-38);
      c.restore();
      rain(c,t,1-light,true);
    }
    if (light>0) {
      c.save(); c.globalAlpha=light; c.globalCompositeOperation='lighter';
      glow(c,419,146,90+32*sin(t*.8),'#ffbd4942');
      for (var i=0;i<42;i++) {
        var a=sin(i*8.2+t*2.7);
        if (a<=0) continue;
        c.globalAlpha=a*light*.72;
        c.fillStyle='#ffeac0';
        c.fillRect(307+i*71%182,353+i*17%91,2+i%7,1);
      }
      c.restore();
      glow(c,1156,246,19+6*sin(t*4),'#ffaa36b5');
    }
  }

  // Tail lights and headlights take opposing lanes along the two painted flyovers.
  var routes=[
    [[707,344],[620,331],[514,316],[457,302],[444,294],[454,282],[495,271],[601,260],[625,254],[609,245],[541,233]],
    [[1060,224],[1015,213],[999,204],[1014,198],[1045,191],[1034,185]]
  ];
  var letters='VINEWOOD';
  function cityLights(c,t,litCount) {
    for (var i=0;i<62;i++) {
      var x=222+(i*89)%845,y=175+(i*73)%98;
      c.globalAlpha=.48+.46*sin(t*(i%4+1)+i);
      c.fillStyle=i%2?'#feda99':'#d6f5f9'; c.fillRect(x,y,2,1.5);
    }
    c.globalAlpha=1;
    routes.forEach(function (line,k) {
      for (var j=0;j<(k?6:15);j++) {
        var red=j%2, u=(j*.69+t*(red?1:-1)*(.40+j%4*.04)+line.length)% (line.length-1);
        if (u<0) u+=line.length-1;
        var idx=Math.floor(u), a=line[idx], b=line[idx+1], r=u-idx;
        var x=a[0]+(b[0]-a[0])*r, y=a[1]+(b[1]-a[1])*r+(red?-1.7:1.7);
        glow(c,x,y,k?3:5,red?'#ff5046e0':'#ffefcbd6');
        c.fillStyle=red?'#ff9981':'#fff4d5'; c.fillRect(x-1,y,2,1.4);
      }
    });
    c.save();
    c.globalAlpha=.5+.48*sin(t*3);
    glow(c,739,119,5,'#ff505a');
    c.globalAlpha=1;
    // Individual boards climb with the contours of the hillside.
    c.font='900 15px Arial, sans-serif'; c.textAlign='center';
    for (i=0;i<letters.length;i++) {
      var sx=923+i*13,sy=321-i*5.4+Math.round(2*sin(i));
      c.fillStyle='#15223a'; c.fillRect(sx-3,sy,1,6); c.fillRect(sx+3,sy,1,4);
      var letter=letters[i], lit=i<litCount;
      c.fillText(letter,sx+1,sy+1);
      if (lit) glow(c,sx,sy-5,14,'#ffbe6b6b');
      c.fillStyle=lit?'#ffe9aa':'#adc3d7';
      c.fillText(letter,sx,sy);
    }
    c.restore();
  }

  // Only this inset runs while it is open. The world clock underneath is stopped.
  function inset(panel,back,api,valley,clear,indoors) {
    var close=panel.querySelector('header button'), choices=panel.querySelectorAll('nav button');
    var msg=panel.querySelector('p'), canvas=panel.querySelector('canvas');
    var paint=valley?window.afValley(canvas):window.afCafe(canvas);
    var t=0, last=performance.now(), timer, drink=0, progress=api.still()?1:0, phase=-1;
    function render() {
      if (!valley) { paint(t,clear,drink); return; }
      paint(progress,t,api.still());
      var next=progress===1?2:progress>=.32?1:0;
      if (phase!==next) {
        phase=next;
        msg.textContent=[
          '蓝色路牌指着山谷。「第三新东京市，前方右转。」',
          '公路尽头传来一声闷响。地面缓缓打开，第一排楼顶探出雾层。',
          '最后一盏红灯亮了。山脚那辆车还没转过弯，城已经醒了。'
        ][phase];
        if (next===2) api.found('l04');
      }
    }
    function animate() {
      clearTimeout(timer);
      if (document.hidden) return;
      var now=performance.now(), dt=api.still()?0:Math.min(.1,(now-last)/1000);
      t+=dt; last=now;
      if (valley) progress=Math.min(1,progress+dt/8);
      render();
      if (!api.still()) timer=setTimeout(animate,56);
    }
    panel.querySelector('h2').textContent=valley?'山谷观测镜':'喫茶リコリコ';
    close.setAttribute('aria-label',valley?'放下望远镜':'离开咖啡馆');
    close.onclick=back;
    if (valley) api.found('h06');
    else {
      api.found('k08');
      msg.textContent=clear?'千束「雨停了！」 泷奈递来菜单。「靠窗那桌能看到山顶的灯。」'
        :'千束「伞放门口吧！」 泷奈擦干桌子。「喝点什么暖暖手？」';
    }
    var depart;
    if (!indoors) {
      depart=document.createElement('button');
      depart.type='button';
      depart.textContent=valley?'前往山谷':'进店看看';
      depart.onclick=function () {
        if (valley) { progress=1; render(); }
        back();
        api.go(valley?'tokyo':'lyco');
      };
      panel.querySelector('nav').appendChild(depart);
    }
    choices.forEach(function (btn,i) {
      btn.textContent=(valley?[api.still()?'上一幕':'重看',api.still()?'下一幕':'看全景']:['热拿铁','橙汽水'])[i];
      if (valley) btn.removeAttribute('aria-pressed');
      else btn.setAttribute('aria-pressed','false');
      btn.onclick=function () {
        if (valley) {
          if (api.still()) progress=Math.min(1,Math.max(0,progress+(i?.25:-.25)));
          else progress=i;
        } else {
          drink=i+1;
          api.found('echo-order');
          api.found(i?'echo-soda':'echo-latte');
          choices.forEach(function (b) { b.setAttribute('aria-pressed',String(b===btn)); });
          if (i) {
            api.found('bag-soda');
            msg.textContent='「这个要慢慢开。」橙汽水冒了一桌泡泡。多送的一瓶收进了背包。';
          } else msg.textContent=clear?'奶泡上多了一朵云。「今晚上山吗？回来给我们讲讲吧。」'
            :'「刚才那只黑猫？它每次下雨都会去坡顶，像在等谁。」';
        }
        render();
      };
    });
    close.focus({preventScroll:true});
    document.addEventListener('visibilitychange',animate);
    animate();
    return function () {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',animate);
      if (depart) depart.remove();
      close.onclick=choices[0].onclick=choices[1].onclick=null;
    };
  }

  window.afCafeOrder=function (panel,back,api) {
    return inset(panel,back,api,false,api.has('city-clear'),true);
  };
  window.afCity=function (canvas,place,api) {
    var c=canvas.getContext('2d'), say=api.caption, found=api.found, has=api.has;
    var clear=has('city-clear'), onAir=false, followAt=null, clouds, changeAt=null, moonAt=-30;
    var litAt=has('h15')?-2:null;
    var depart, weather, hum;
    function silence() {if(hum)hum.silence();}
    function point(id,name,x,y,fn) { return api.point('city-'+id,name,x,y,fn); }
    function cafe() { api.visit('cafe'); }
    function records() { api.go('records'); }
    function climb() { api.go('shrine'); }
    function valley() { api.visit('valley'); }
    function follow() {
      found('h18');
      if (api.still() || followAt!==null) { followAt=null; api.go('lane'); return; }
      followAt=api.clock(); api.focus(.60,.57);
      say('小巷里的铃声','黑猫抖了抖耳朵，往台阶上跑了。');
    }
    function soda() {
      found('h01'); found('bag-soda');
      say('应急食品','售货机里只剩最后一瓶橙汽水。找零口里掉出一枚湿漉漉的拉环。');
    }
    function ring() {
      clear=!clear;api.setRain(!clear);
      if (clear) { found('city-clear'); found('l03'); }
      changeAt=api.still()?null:api.clock();
      api.rename(weather,clear?'听雨':'祈晴');
      depart.hidden=!clear;
      api.focus(clear?.408:.655,.49);
      if (clear) say('云开了','阳光落到水洼里。右边平台的检票灯亮了，缆车又能开了。');
      else say('铃声又响了一次','雨点落回天台。红绳还在手边，想出发时再摇一次。');
      api.draw();
    }
    if (place==='street') {
      say(clear?'雨后的街角':'屋檐下的黑猫',clear?'橱窗起了一层薄雾。喫茶リコリコ的店员正把伞一把把撑开晾干。':'黑猫甩了甩尾巴，像是要带路。左边的喫茶リコリコ还没打烊。');
      if (has('bag-vinyl') && (!has('l14') || api.from==='records')) {
        say('街角的试音','唱针落下了。点亮右上方的跨街大屏，把演出接到这里。');
        api.focus(.84,.43);
      }
      point('notice','街边公告栏',.027,.49,function () {
        found('h09'); say('往生堂业务推广','“第二位半价。”下面用铅笔补了一句，能不能先把上个月的广告费结了？');
      });
      point('cafe','喫茶リコリコ的门',.284,.53,function () { api.go('lyco'); });
      point('news','街角报摊',.22,.703,api.newspaper).className='aw-treasure';
      point('shop','便利店冷柜',.427,.596,function () {
        found('h02');found('h07');found('bag-soda');
        say('深夜限定款','汐见汽水和天台电台的联名款。瓶身上只有三个字母，LCL。');
      });
      point('soda','自动售货机',.511,.607,soda);
      point('cat','巷口的黑猫',.581,.716,follow).className='aw-dial';
      point('cover','井盖',.649,.88,function () {
        found('h19');say('127.0.0.1','井盖边缘刻着这一串数字。绕了这么远，还是在家门口。');
      }).className='aw-treasure';
      point('records','霓虹唱片招牌',.738,.326,records);
      point('garage','斑马线尽头的停车场',.881,.642,function () { api.go('garage'); });
      point('screen','跨街大屏',.878,.196,function () {
        api.clearSignal();
        found('f04');onAir=!onAir;api.draw();
        if (onAir && has('bag-vinyl')) {
          found('l14');
          say('39 LIVE · 初音未来','第一拍落下，整条街的屏幕一块接一块亮了。积水里也有一场演出。');
          return;
        }
        say(onAir?'正在直播':'节目间歇',onAir?'大屏闪了两下，忽然接上了天台的电台信号。':'最后一个音节变成了霓虹的波纹。');
      });
      api.tool('cup','咖啡馆',cafe);
      api.tool('cat','跟猫走',follow);
      api.tool('disc','夜班',records);
      api.tool('room','回家',function () { api.go('room'); });
    } else if (place==='lane') {
      var first=!has('bag-bell');
      found('k07');found('bag-bell');
      say(first?'红绳金铃 · 已收入背包':'须贺神社石阶',first?'黑猫停在须贺神社石阶旁。第一级台阶上，留着一枚系了红绳的小金铃。':'头顶的电线嗡嗡响。沿着红扶手往上走，就能回到天台。');
      point('book','长椅上的蓝皮书',.105,.78,function () {
        found('h20');say('《如何让 AI 少说废话》','翻开书，正文只有一句话。“先说结论。”');
      });
      point('wires','头顶的电线',.422,.178,function () {
        found('d04');
        say('电线的低鸣',has('l13')?'嗡鸣中夹着两个短音。街口的大屏还在等你回答。':'风停了，低低的嗡鸣还在。电线的影子一直落到山脚下。');
        if (!window.afScenery || !api.audible()) return;
        if (!hum) hum=window.afScenery.sound();
        else silence();
        hum.tone(100,3.7,.11);hum.tone(101.4,3,.053);hum.tone(200,2.4,.037,0,'triangle');
        if (has('l13')) {hum.tone(620,.4,.053,.74);hum.tone(494,.56,.045,1.22);}
      });
      point('whale','电线杆上的启事',.447,.597,function () {
        found('h04');say('寻找走失的大肥鱼','蓝头发，白围裙，出门时说只去买瓶汽水。右下角有一行新字，已在饭桌旁找到。');
      }).className='aw-treasure';
      point('mirror','转角的凸面镜',.611,.414,function () {
        say('镜子里的路','刚才那只猫趴在便利店的屋檐下。你一回头，它就不见了。');
      });
      point('rail','须贺神社石阶',.778,.556,function () {
        say('须贺神社石阶','雨刚停，夕阳把红扶手的影子拉得很长。顺着右侧石阶往上走，就到废楼天台了。');
      });
      point('climb','沿石阶上天台',.874,.471,climb).className='aw-ascent';
      function pet() {
        found('pet-alley');
        api.focus(.455,.63);
        say('黑猫蹭了蹭手心',has('cat-home')?'铃铛响了两下。今晚要不要跟我回家？':'铃铛响了两下。你往家走了几步，它也跟上了。');
        api.draw();
      }
      point('purr','台阶下的黑猫',.52,.758,pet).className='aw-dial';
      api.tool('cat','摸摸猫',pet);
      api.tool('roof','上天台',climb);
      api.tool('city','回街口',function () {api.go('street');});
    } else if (place==='shrine') {
      clouds=cloudBank();
      say(clear?'雨过天晴':'屋顶的铃绳',clear?'云缝里透出了阳光。沿右边的铁栈道走，可以搭缆车上山。':'屋檐下垂着一截红绳。试着把黑猫的金铃系上去，摇一摇。');
      point('tower','旧水塔',.146,.312,function () {
        say('水塔上的字','“如果雨能停一会儿，就带你去看整座城。”落款是一枚猫爪印。');
      });
      point('rope','檐下的红绳',.678,.563,ring);
      point('path','鸟居外的山道',.581,.481,function () {api.go('temple');});
      point('wish','绘马架',.793,.548,function () {
        say('木牌背面','“希望楼下的店晚一点打烊。”落款旁边画着一条穿过鸟居的山道。');
      });
      point('lamp','栈道尽头的灯',.962,.54,function () {
        if (clear) api.board();
        else say('一块旧告示','“雨天停运。”铁门后有两根钢缆，一直没入云层。');
      });
      weather=api.tool('bell',clear?'听雨':'祈晴',ring);
      depart=api.tool('lift','搭缆车',api.board); depart.hidden=!clear;
      api.tool('left','下楼',function () {api.go('lane');});
    } else {
      say('好麦坞的夜风','洛圣都的车灯沿山路拐了个弯。右边的望远镜还留着一段黄昏的影像。');
      point('lift','缆车站',.186,.5,api.board);
      point('road','环城高架',.414,.588,function () {
        found('e01');say('红灯向城里，白灯向山外','高架上有两道慢悠悠的车灯。银行街角寄来的明信片夹在栏杆旁。');
      });
      point('card','银行街角的明信片',.579,.775,function () {api.inspect('crossroads');});
      point('moon','霓虹背面的月亮',.372,.166,function () {
        moonAt=api.clock();found('c09');say('留声机 · 露西','「把背后的霓虹都关掉，再抬头。现在月亮就只照着这里了。」');api.draw();
      });
      point('skyline','远方的高楼',.613,.363,valley);
      point('sign','山坡上的字母',.807,.626,function () {
        found('h15');litAt=api.still()?-2:api.clock();api.draw();
        say('VINEWOOD · 好麦坞','山坡上的字母依次亮起。最后一个 D 下面，有一小块地方正好能坐两个人。');
      }).className='aw-dial';
      point('glass','投币望远镜',.867,.65,valley);
      api.tool('scope','望远镜',valley);
      api.tool('lift','坐回去',api.board);
    }
    api.tool('bag','背包',api.bag);
    api.tool('pin','',function () {api.cycle(1);},'下一个物件');
    function draw(t) {
      if (!c) return;
      c.clearRect(0,0,1200,471);
      if (place==='street') {
        var p=followAt===null?0:Math.min(1,(t-followAt)/1.6);
        street(c,t,p,onAir,has('bag-vinyl'));
        if (!clear) rain(c,t,.84,false);
        if (p===1) { followAt=null; api.go('lane'); }
      } else if (place==='lane') {
        lane(c,t);
        c.save(); c.translate(624,389); c.scale(.83,.83); c.translate(-697,-363);
        cat(c,t,0,has('pet-alley')); c.restore();
      }
      else if (place==='shrine') {
        var blend=changeAt===null?1:ease((t-changeAt)/2.6);
        rooftop(c,t,clear?blend:1-blend,clouds);
      } else {
        cityLights(c,t,litAt===null?0:1+(t-litAt)*7);
        var age=t-moonAt,quiet=api.still()&&age<12?1:Math.max(0,Math.min(1,age/2,(12-age)/3));
        c.save();c.fillStyle='rgba(11,22,53,'+quiet*.67+')';c.fillRect(0,114,1200,357);
        var moon=c.createRadialGradient(447,76,4,447,76,54);
        moon.addColorStop(0,'#bedbff66');moon.addColorStop(1,'#6696f200');c.fillStyle=moon;c.fillRect(389,18,115,115);
        c.beginPath();c.arc(447,76,11+quiet*2,0,Math.PI*2);c.fillStyle='#ebecda';c.fill();c.restore();
      }
    }
    return {draw:draw,silence:silence,dispose:silence,
      visit:function (panel,back) {return inset(panel,back,api,place==='vista',clear);}
    };
  };
}());
