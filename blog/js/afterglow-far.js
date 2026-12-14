/* Distant shores. All positions share the 1200 × 471 panorama projection. */
(function () {
  'use strict';
  var sin=Math.sin, pi=Math.PI;
  function glow(c,x,y,r,col,alpha) {
    var light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,col);
    light.addColorStop(1,col+'00');
    c.save();
    c.globalCompositeOperation='screen'; c.globalAlpha=alpha;
    c.fillStyle=light; c.fillRect(x-r,y-r,r*2,r*2);
    c.restore();
  }
  function stars(c,t) {
    c.save(); c.fillStyle='#bde7fa';
    for (var i=0;i<60;i++) {
      c.globalAlpha=.4+.37*sin(i*5+t*(.44+i%4*.55));
      c.fillRect(219+i*331%811,4+i*61%70,1.2,1.2);
    }
    c.restore();
  }
  function shimmer(c,t,x,y,w,h,color) {
    c.save(); c.fillStyle=color;
    for (var i=0;i<52;i++) {
      var phase=t*(1.2+(i%7)*.19)+3*i;
      c.globalAlpha=.17+.16*sin(phase);
      c.fillRect(x+(i*173%w)+sin(phase)*2,y+(i*19%h),2+(i%7),.85);
    }
    c.restore();
  }
  // Build each fold once. Only the thin slices of the two silk curtains drift.
  function curtain(color) {
    var sheet=document.createElement('canvas');
    sheet.width=920; sheet.height=106;
    var pen=sheet.getContext('2d'), hue=pen.createLinearGradient(0,0,0,106);
    hue.addColorStop(0,'#9161db00'); hue.addColorStop(.29,'#9771dc28');
    hue.addColorStop(.82,color+'71'); hue.addColorStop(.955,color+'bf'); hue.addColorStop(1,color+'00');
    pen.fillStyle=hue;
    for (var i=0;i<920;i++) {
      pen.globalAlpha=(.65+.18*sin(i*.12)+.12*sin(i*.35)+.05*sin(i*2.43))*sin(pi*i/920);
      pen.fillRect(i,0,1,106);
    }
    return sheet;
  }
  function aurora(c,sheets,t,mix) {
    if (!sheets.length) sheets.push(curtain('#51a4d8'),curtain('#53f8b0'));
    c.save(); c.globalCompositeOperation='screen';
    sheets.forEach(function (sheet,i) {
      for (var x=0;x<920;x+=2) {
        var wave=t*.18+i*2+x*.014, ripple=sin(wave*.7)+.39*sin(x*.047+t*.23);
        var y=52+12*i+16*sin(wave*.6)+7*ripple+8*sin(x*.004+wave*.35)+6*sin(x*.028+wave*.5);
        var h=87+20*sin(wave*.72);
        c.globalAlpha=mix*(i?.86:.64)*(.78+.21*sin(wave*.55));
        c.drawImage(sheet,x,0,2,106,147+x+15*ripple,y-h,2.4,h);
      }
    });
    c.restore();
    shimmer(c,t,669,222,96,41,'#72f8c3');
  }
  function snow(c,t) {
    c.save(); c.fillStyle='#d5edfd';
    for (var i=0;i<248;i++) {
      var depth=.25+((i*67)%101)/101, size=depth*depth*1.52;
      var y=(t*(9+depth*16)+i*137.39)%486;
      var x=(i*179.23+t*10*depth+13*sin(t*.7+i*4)+17)%1210;
      c.globalAlpha=.28+.26*depth+.12*sin(i+t);
      c.fillRect(x,y,size+.42,size);
    }
    c.restore();
  }
  function tracks(c,t) {
    c.save();
    for (var i=0;i<11;i++) {
      var amount=Math.min(1,(t-.28*i)*3,(15-t)*.5);
      if (amount<=0) continue;
      var k=i/11;
      c.save(); c.globalAlpha=amount*.62;
      c.translate(755+k*177+sin(k*6)*13,462-k*98+5*(i%2));
      c.rotate(1.05); c.scale(1-k*.51,1.15-k*.46);
      c.fillStyle='#4d4560'; c.beginPath(); c.ellipse(0,0,3,4,0,0,2*pi); c.fill();
      for (var j=-1;j<=1;j++) c.fillRect(j*2.6-1,-7+Math.abs(j)*1.7,2,2.3);
      c.fillStyle='#f5d5ba'; c.fillRect(-2,4,4,1);
      c.restore();
    }
    c.restore();
  }
  function chimney(c,t) {
    for (var i=0;i<14;i++) {
      var a=(i/14+t*.18)%1;
      glow(c,1116-66*a*a+sin(t+i)*1.2,24-a*32,7+a*17,'#b8bcde',.09*(1-a));
    }
  }
  var skyAtDoor=false;
  function northern(c,api) {
    var sheets=[], arrival=api.clock(), returning=api.from==='cabin';
    var start=arrival, lit=returning && skyAtDoor, prints=Math.random()<.45 || !api.has('narvik');
    function door() { skyAtDoor=lit; api.go('cabin'); }
    function guide() {
      prints=true; start=api.clock(); api.focus(.745,.74);
      api.caption('一串梅花印','脚印在门口消失了。木门虚掩着，进屋看看吧。');
      api.draw();
    }
    function switchSky() {
      lit=!lit; arrival=api.clock(); api.focus(.53,.32);
      if (lit) {
        api.event('lights');
        api.caption('极光经过峡湾','列车的灯暗下去了一会儿。按 C，留住山脊上方的绿光。');
      } else {
        api.caption('月光下的港口','码头上的灯又映在了水面上。');
      }
      api.rename(sky,lit?'月夜':'极光'); api.draw();
    }
    api.caption(returning?'回到雪地':'纳尔维克的末班车',returning?'门在身后轻轻合上。月光一路铺到对岸。':'沿着铁轨能望见港口。留意通往木屋的雪地。');
    api.point('north-train','停靠的夜车',.155,.608,function () {
      api.caption('北行终点','检票员在票角打了一个小孔。「回程不用再买票了。」');
    });
    api.point('fjord','月光下的峡湾',.677,.516,switchSky);
    api.point('harbor','港口的起重机',.502,.565,function () {
      api.caption('不冻港','码头歇工了，起重机的吊钩还在风里轻轻打转。');
    });
    api.point('snowprints','雪地里的脚印',.696,.862,guide).className='aw-dial';
    api.point('north-door','灯下的木门',.798,.601,door);
    var sky=api.tool('star',lit?'月夜':'极光',switchSky);
    api.tool('room','木屋',door);
    return function (t) {
      stars(c,t);
      if (lit) aurora(c,sheets,t,api.still()?1:Math.min(1,.35+(t-arrival)*.48));
      shimmer(c,t,646,315,124,31,'#ffcf91'); shimmer(c,t,786,220,57,73,'#d4eaff');
      glow(c,980,227,69,'#ffad45',.28+.05*sin(t*3.2));
      glow(c,114,159,42,'#ffce88',.22+.04*sin(t*4.7));
      chimney(c,t);
      var elapsed=(t-start+(prints?0:18))%33;
      tracks(c,api.still()?6:elapsed);
      snow(c,t);
    };
  }

  function space(c,api,status) {
    var paint=window.afOrbital(c), since=null, phase=-1, lastStill=false, departed=false, initialized=false;
    var flying=api.tool('star','发射',launch), wind=api.tool('cloud','风暴',weather);
    var film=window.afFront && window.afSquadron && window.afFront(api.picture,paint);
    var dial,started,phaseAt=0,offset=0,close=false,closer;
    function enlarge() {
      close=!close;
      api.zoom(close?2.25:1);
      api.focus(close ? (status.loss ? .617 : .554) : .51,close ? .473 : .5);
      api.rename(closer,close?'全景':'近看');
      api.caption(close?'发射台近景':'回到观景台',close?'拖动画面，能看到桥上躲避火光的人。':'风柱正卷着铁皮，掠过海湾。');
    }
    status.photoName=function () { return status.front?'航天发射中心 · 2042':''; };
    function startFilm() {
      started=api.clock();phaseAt=-1;
      offset=api.still()?10.6:0;
      api.focus(close ? .613 : api.still() ? .49 : .282,.5);
      api.caption('航天发射中心 · 2042','点「下一幕」快进，「重播」会收到另一种结局。');
      api.draw();
    }
    function toggle() {
      if (!film) return;
      status.front=!status.front;
      if(close)enlarge();
      closer.hidden=!status.front;
      status.exit.hidden=status.front;
      dial.setAttribute('aria-pressed',String(status.front));
      api.rename(dial,status.front?'关电台':'电台');
      if (status.front) {
        api.found('orbital-2042');
        status.loss=Math.random()<.5;
        status.tuned=api.clock();
        status.sound(true);
        wind.disabled=flying.disabled=false;
        api.rename(flying,'下一幕');api.rename(wind,'重播');
        startFilm();
      } else {
        if (since!==null) since+=api.clock()-status.tuned;
        status.sound(false);
        api.rename(flying,departed?'回放':'发射');api.rename(wind,status.storm?'放晴':'风暴');
        phase=-1;
        api.focus(status.storm ? .135 : .665,.49);
        api.caption('电台已关闭','天线安静了。海面上又能看清落日的倒影。');
        api.draw();
      }
    }
    function field(t) {
      var age=t-started+offset;
      var frame=age<3?0:age<8.3?1:age<14?2:age<22?3:4;
      if(status.loss && age>=10 && age<14)frame='impact';
      if(frame!==phaseAt) {
        phaseAt=frame;
        if(frame===1) {
          if(!close)api.focus(status.loss ? .562 : .349,.48,.9);
          api.caption('海湾上空',status.loss?'战机掠过云底。一道亮光划向发射台。':'低云擦过山脊，直升机从雨幕里飞了出来。');
        } else if(frame===2) {
          if(!close)api.focus(.433,.51,.78);
          api.found('orbital-twister');
          api.caption('风柱登陆','厂房的屋顶被掀开，碎片飞过了桥面。');
        } else if(frame==='impact') {
          if(!close)api.focus(.625,.456,.66);
          api.found('orbital-twister');
          api.caption('发射台告急','坦克从桥上开火。火箭外壳已经有好几处在冒烟。');
        } else if(frame===3) {
          if(!close)api.focus(.626,.48,.62);
          api.found(status.loss?'orbital-loss':'orbital-flight');
          api.caption(status.loss?'发射中断':'穿过云墙',status.loss?'火箭接连中弹，爆炸的火光照亮了海湾。塔架倒了。':'发射台升起一团白雾，火箭穿过了积雨云。');
        } else if(frame===4) api.caption('信号还在','点「重播」收听另一条时间线，或关掉电台回到黄昏。');
      }
      status.age=age;
      film(c,true,age,status.loss,api.still());
    }
    function weather() {
      if(status.front) { status.loss=!status.loss;startFilm();return; }
      if (since!==null) return;
      status.storm=!status.storm;
      api.focus(status.storm ? .135 : .665,.49);
      api.rename(wind,status.storm?'放晴':'风暴');
      if (status.storm) {
        api.event('funnel');
        api.caption('西侧海面有龙卷风','雨幕正绕过海湾。等风小了，再看发射。');
      } else api.caption('云缝里的光','阵雨过去，观景台重新开放。');
      if (initialized) api.draw();
    }
    function launch() {
      if(status.front) {
        var age=status.age;
        if(age>=22) { startFilm();return; }
        offset=age<3?3.6:age<8.3?10.6:age<14?14.58:22.3;
        started=api.clock();api.draw();return;
      }
      if (since!==null && !api.still()) return;
      if (status.storm) weather();
      api.focus(.68,.43);
      if (since===null) { since=api.clock(); departed=false; }
      else since=api.clock()-(status.age<3?3.6:status.age<6?6.7:status.age<8?9:13);
      api.draw();
    }
    function countdown(age) {
      var step=age<3?Math.floor(age):age<6?3:age<8?4:age<13?5:6;
      var still=api.still();
      if (phase===step && lastStill===still) return;
      if (step>=3 && phase<3) {
        api.found('bag-orbit'); api.event('launch');
      }
      lastStill=still; phase=step;
      if (step<3) api.caption('发射倒计时 · '+(3-step),still?'点「下一步」逐段观看发射。':'一起来数。升空时按 C，可以拍下这一刻。');
      else if (step===3) api.caption('点火 · 离地','水面一下子亮了。发射纪念邮票已收入背包。');
      else if (step===4) api.caption('穿过云层','快门在右上角。也可以按 C。');
      else if (step===5) api.caption('回声','白色的尾迹被风慢慢吹散。');
      else {
        api.caption('下一次日落','海湾恢复了平静。可以回看刚才的发射。');
        since=null; departed=true;
      }
      wind.disabled=since!==null;
      flying.disabled=since!==null && !still;
      api.rename(flying,since===null?'回放':still?'下一步':'升空中');
    }
    api.point('orbital-deck','观景台望远镜',.883,.663,function () {
      if(status.front) {
        enlarge();return;
      }
      api.focus(.64,.4);
      api.caption('对岸的塔架','望远镜对准发射台。平台右侧的灯亮了。');
    });
    api.point('orbital-pad','观礼倒数',.597,.417,launch);
    api.point('orbital-sea','天边的阵雨',.135,.481,weather).className='aw-dial';
    if(film) {
      api.point('orbital-radio','栏杆上的通讯终端',.722,.792,toggle).className='aw-dial aw-terminal';
      dial=api.tool('disc','电台',toggle);
      dial.setAttribute('aria-pressed','false');
      closer=api.tool('scope','近看',enlarge);closer.hidden=true;
    }
    api.caption('隔着海湾看发射',film?'栏杆上有台旧电台。刻度停在 20.42，旋钮还拧得动。':'点「发射」开始倒数。西边的海面上，积雨云正往这边来。');
    if (api.has('orbital') && Math.random()<1/6) weather();
    initialized=true;
    return function (t) {
      if(status.front) {field(t);return;}
      var age=since===null?-1:Math.max(0,t-since);
      if (age>=0) {
        countdown(age);
        if (since===null) { age=-1; phase=-1; }
      }
      status.age=age;
      shimmer(c,t,622,306,215,68,'#ffbe73');
      glow(c,717,116,6,'#ff7049',.35+.25*sin(t*3));
      paint(t,age,status.storm,api.still(),departed);
      if(film)film(c,false,t);
    };
  }

  function cabin(c,api,status) {
    var player, context, gain, resume, on=false, serial=0, poured=-Infinity;
    var winter=window.afNarvikWindow && window.afNarvikWindow(api.picture,api.armor), tunedAt;
    status.photoName=function () { return on && winter ? '纳尔维克 · 1940' : ''; };
    function sip() {
      api.focus(.406,.68);
      poured=api.clock();
      api.event('cocoa');
      api.caption('热可可','棉花糖融进杯子里。猫只睁了一下眼，又把鼻子埋回了尾巴。');
      api.draw();
    }
    function tuneOut(release) {
      on=false;
      serial++;
      if (player) player.pause();
      if (resume) resume();
      resume=null;
      api.rename(dial,'电台');
      dial.setAttribute('aria-pressed','false');
      if (!release) return;
      if (player) {
        player.onerror=null;
        player.removeAttribute('src');
        player.load();
        player=null;
      }
      if (context) context.close().catch(function () {});
      context=gain=null;
    }
    status.closeRadio=function () { tuneOut(true); };
    function warmTone() {
      // A little midrange presence and softer highs, without flattening the drums.
      var Engine=window.AudioContext||window.webkitAudioContext;
      if (!Engine) return;
      try {
        context=new Engine();
        var high=context.createBiquadFilter(), mid=context.createBiquadFilter(), low=context.createBiquadFilter();
        high.type='highpass'; high.frequency.value=58; high.Q.value=.65;
        mid.type='peaking'; mid.frequency.value=1200; mid.Q.value=.8; mid.gain.value=1.7;
        low.type='lowpass'; low.frequency.value=6500; low.Q.value=.64;
        gain=context.createGain(); gain.gain.value=0;
        context.createMediaElementSource(player).connect(high).connect(mid).connect(low).connect(gain).connect(context.destination);
      } catch (_) {
        if (context) context.close().catch(function () {});
        context=gain=null;
        player=new Audio();
      }
    }
    function tuneIn() {
      var level=Number(document.getElementById('af-volume').value)/100;
      var silent=!api.cabinRadio || !level;
      if (silent && !winter) {
        api.caption('纳尔维克电台',level?'这台收音机没收到信号。':'回首页打开声音，再来听这首曲子。');
        return;
      }
      on=true; tunedAt=api.clock();
      api.rename(dial,'关电台');
      dial.setAttribute('aria-pressed','true');
      if (silent) {
        api.caption('纳尔维克 · 1940',level?'没有收到声音，窗外却闪起了火光。':'电台音量为零。雪地里，一列人影经过窗前。');
        return;
      }
      if (!player) {
        player=new Audio();
        warmTone();
        player.loop=true;
        player.src=api.cabinRadio;
      }
      resume=window.afHoldStation();
      var attempt=++serial;
      api.caption(winter?'纳尔维克 · 1940':'纳尔维克电台','旋钮咔哒一声，刻度盘亮了起来。');
      if (!gain) player.volume=level;
      else {
        gain.gain.cancelScheduledValues(context.currentTime);
        gain.gain.setValueAtTime(0,context.currentTime);
      }
      function failed() {
        if (attempt!==serial) return;
        tuneOut(true);
        api.caption('收音机没有信号','音频未能播放。再点一次电台试试。');
        api.draw();
      }
      player.onerror=failed;
      Promise.all([context && context.resume(),player.play()]).then(function () {
        if (attempt!==serial) return;
        if (gain) {
          gain.gain.setValueAtTime(0,context.currentTime);
          gain.gain.linearRampToValueAtTime(level,context.currentTime+.38);
        }
        api.caption(winter?'纳尔维克 · 1940':'NARVIK FM','Battlefield V Legacy Theme');
        api.draw();
      },failed);
    }
    function radio() {
      if (on) {
        api.caption('收音机已关闭',resume?'天台的音乐从刚才停下的地方继续。':'旋钮咔哒一声，屋里又安静下来。');
        tuneOut(false);
      } else tuneIn();
      api.draw();
    }
    function cat() {
      api.focus(.191,.78);
      api.caption('脚印的主人','它的脚掌还湿着。红项圈上挂了一枚小小的车票。');
    }
    api.caption('推门进来','猫占了炉边最暖和的位置。桌上那杯热可可是给你的。');
    api.point('north-cat','炉边的黑猫',.196,.804,cat);
    api.point('cocoa','一杯热可可',.404,.717,sip);
    api.point('cabin-radio','木壳收音机',.56,.713,radio);
    api.point('cabin-book','摊开的手记',.619,.854,function () {
      api.caption('雪夜手记','「我把风景印成了明信片。」打开地图，在相册里翻到背面看看。');
    });
    api.point('cabin-fire','壁炉',.119,.582,function () {
      api.caption('松木燃起来了','火星往烟囱里钻，窗外又飘起了雪。');
    });
    api.tool('cup','可可',sip);
    var dial=api.tool('disc','电台',radio);
    dial.setAttribute('aria-pressed','false');
    return function (t) {
      if (on && winter) winter(c,t-tunedAt);
      c.save();
      c.beginPath();
      [[356,427],[438,568],[588,800],[814,936]].forEach(function (pane) {
        [[27,86],[111,178],[195,264]].forEach(function (row) {
          c.rect(pane[0],row[0],pane[1]-pane[0],row[1]-row[0]);
        });
      });
      c.clip(); snow(c,t); shimmer(c,t,594,225,85,21,'#ffca98'); c.restore();
      var warmth=.54+.093*sin(7*t)+.08*sin(14.8*t)+.06*sin(17.5*t);
      glow(c,145,284,120,'#ff771c',warmth);
      glow(c,164,348,212,'#fa692b',warmth*.22);
      glow(c,145,112,49,'#ffb244',warmth*.55);
      if (on) glow(c,693,311,35,'#ffca66',.55+.16*sin(4*t));
      for (var i=0;i<14;i++) {
        var a=(t*(.47+i%3*.06)+i*.31)%1;
        glow(c,117+i*23%52+7*sin(i+5*a),301-88*a,1.8,'#ffe477',1-a);
      }
      for (var j=0;j<3;j++) {
        c.beginPath();
        for (var k=0;k<45;k++) c.lineTo(466+j*12+sin(t*1.4+j*3+k*.12)*k*.14,305-k);
        c.strokeStyle=t-poured<5?'#f6e0c24b':'#f6e0c220'; c.lineWidth=2; c.stroke();
      }
    };
  }

  window.afFar=function (canvas,place,api) {
    var c=canvas.getContext('2d'), audio=null, disposed=false;
    // Preserve fine window edges and distant silhouettes on large displays and in prints.
    var glass=place==='cabin' && window.afNarvikWindow || place==='orbital';
    if (glass) { canvas.width=2001; canvas.height=786; c.scale(2001/1200,786/471); }
    var status={storm:false,age:-1}, volume=document.getElementById('af-volume');
    var paint=place==='orbital'?space(c,api,status):place==='narvik'?northern(c,api):cabin(c,api,status);
    var soundName=place==='cabin'?'炉火声':'听风';
    function createSound() {
      return place==='orbital'?window.afFarSound(api.score,api.orbitalRadio):window.afFarSound();
    }
    // Prepare the score on arrival without opening an AudioContext until a gesture.
    var prepared=place==='orbital'?createSound():null;
    var ambient=false,muted=false,resumeStation=null,quiet=false,request=0;
    function mix(silent) {
      quiet=silent;
      var player=audio||prepared;
      if (player) player.mix(status.front?'front':place,!audio||quiet||!api.audible()?0:Number(volume.value)/100,
        status.front?status.loss:status.storm,api.still()?-1:status.age,status.age);
    }
    function holdStation() {
      if (status.front && !resumeStation && window.afHoldStation) resumeStation=window.afHoldStation();
    }
    function restoreStation() {
      var resume=resumeStation;
      resumeStation=null;
      if (resume) resume();
    }
    function stopSound(failed) {
      // Muting keeps the rendered score available for the rest of this visit.
      if (place==='orbital' && !failed) prepared=audio;
      else audio.dispose();
      audio=null;
      if (prepared) mix(quiet);
      api.rename(sound,soundName);sound.setAttribute('aria-pressed','false');
    }
    status.sound=function (on) {
      if (on) {
        ambient=!!audio;
        if (!audio && !muted && Number(volume.value)) startSound();
        else holdStation();
      } else {
        if (audio && !ambient) stopSound();
        restoreStation();
      }
    };
    function startSound() {
      holdStation();
      var source=audio=prepared||createSound(),id=++request;
      prepared=null;
      function failed() {
        if (disposed || audio!==source || request!==id) return;
        stopSound(true);restoreStation();
        api.caption('环境声不可用','浏览器没有打开声音。');
      }
      source.enable().then(function (ok) {
        if (disposed || audio!==source || request!==id) return;
        if (!ok) { failed();return; }
        api.rename(sound,'静音'); sound.setAttribute('aria-pressed','true');
        if (!api.audible()) api.caption('已打开环境声','动效暂停时，环境声也会暂停。');
        else if (!Number(volume.value)) api.caption('电台音量为零','回到首页调大电台音量，就能听到环境声。');
        mix(quiet);
      },failed);
    }
    var sound=api.tool('bell',soundName,function () {
      // Only a deliberate press changes mute intent, never an automatic tune-out.
      muted=!!audio;
      if (audio) stopSound();
      else startSound();
    });
    sound.setAttribute('aria-pressed','false');
    var exit=place==='orbital'?['drive','公路','road']:place==='narvik'?['train','糸守','summit']:['door','出门','narvik'];
    status.exit=api.tool(exit[0],exit[1],function () { api.go(exit[2]); });
    api.tool('pin','',function () { api.cycle(1); },'下一个物件');
    return {
      draw:function (t) {
        c.clearRect(0,0,1200,471);
        paint(t); mix(false);
      },
      silence:function () { mix(true); },
      fast:function () { return !!status.front; },
      photoName:status.photoName,
      dispose:function () {
        disposed=true;
        if (status.closeRadio) status.closeRadio();
        if (glass) { canvas.width=1200; canvas.height=471; }
        if (audio) audio.dispose();
        if (prepared) prepared.dispose();
        restoreStation();
      }
    };
  };
}());
