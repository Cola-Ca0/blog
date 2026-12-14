/* Tokyo-3. The valley and the underground berth share a pin and the world
   clock. Coordinates follow the full painted panorama, even on narrow phones. */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos;
  function unit(x) { return Math.min(1,Math.max(0,x)); }
  function ease(x) { x=unit(x);return x*x*(3-2*x); }
  function rect(c,x,y,w,h,color) { c.fillStyle=color;c.fillRect(x,y,w,h); }
  function ramp(c,x,y,w,h,colors) {
    var g=c.createLinearGradient(x,y,x+w,y+h);
    colors.forEach(function (col,i) { g.addColorStop(i/(colors.length-1),col); });
    return g;
  }
  function glow(c,x,y,r,color,opacity) {
    c.save();
    var light=c.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color+'00');
    c.globalCompositeOperation='screen';c.globalAlpha=unit(opacity);
    rect(c,x-r,y-r,r*2,r*2,light);c.restore();
  }
  function lamp(c,x,y,t,i) {
    var n=.55+.4*cos(t*2.4+i);
    glow(c,x,y,4.8,'#ff432c',n);
    rect(c,x-.65,y-.65,1.3,1.3,'#ffb19c');
  }
  function mist(c,x,y,w,h,t,opacity,color) {
    c.save();c.translate(x,y);c.scale(w,h);
    for (var i=0;i<10;i++) {
      var a=(t*.057+i*.37)%1;
      glow(c,a*2-1,.18*sin(i*5+a*4),.49+.16*sin(i*3),color,opacity*sin(a*Math.PI));
    }
    c.restore();
  }
  // Lift shafts occupy their own lots. The fixed parapet clips each tower
  // as it descends, so windows keep their height all the way down.
  function tower(x,y,w,h,offset,style) {
    var part=document.createElement('canvas');
    part.width=(w+8)*3;part.height=(h+14)*3;
    var c=part.getContext('2d');
    c.scale(3,3);c.translate(4,13);
    var bevel=Math.round(w*.28), face=w-bevel, windows=[];
    var office=style==='glass', utility=style==='utility';
    rect(c,0,0,w,h,ramp(c,0,0,0,h,office?['#80707c','#494660','#8e8999']:['#9d8790','#5e5a74','#9595a5']));
    rect(c,0,0,bevel,h,ramp(c,0,0,bevel,0,['#ffda9b','#e5a278','#ae7167']));
    rect(c,bevel,0,1,h,'#f5bc8d');
    rect(c,w-2,0,2,h,'#433e5c');
    for (var j=4;j<h;j+=office?3:5) {
      rect(c,0,j,w,.45,'#2627455e');
      if (office || (j+1)%20===0) {
        rect(c,bevel+1,j,face-3,1.8,'#342f49');
        for (var k=bevel+1;k<w-3;k+=2.5) {
          var a=sin(j*48+k*35+x);
          rect(c,k,j,1.9,1.45,a>.78?'#ffcc86':a<0?'#3d415e':'#8c879b');
          if (a>.18) windows.push([k,j]);
        }
      }
    }
    for (var l=0;l<w;l+=w/5) rect(c,l,1,.55,h,'#e2dfed70');
    if (!office) {
      rect(c,w-5,1,1.7,h,'#37344f80');
      rect(c,2,0,.65,h,'#b36b59');
      for (j=4;j<12;j+=1.1) rect(c,bevel+2,j,face-6,.56,'#3d3652');
      if (utility) {
        rect(c,-1,16,2.4,h-16,'#ba8167');
        rect(c,w-2,16,3,h-16,'#4c506b');
        rect(c,-1,16,w+2,2,'#4c4259');
        rect(c,-1,16,w+2,.65,'#e8b489');
        rect(c,0,h-13,w,6,'#383049');
        for (j=0;j<w-4;j+=4) {
          for (k=0;k<6;k++) rect(c,j+k*.5,h-13+k,2,1,'#ed8745');
        }
      }
    }
    rect(c,0,0,w,1.5,'#3c3d58');rect(c,0,-.7,w,.7,'#ffda9d');
    rect(c,2,-3,w*.49,2,'#747287');rect(c,2,-3,2,2,'#eaaa8c');
    var aerial=office?11:utility?4:7;
    rect(c,w*.66,-aerial,.8,aerial,'#443e59');rect(c,w*.66,-aerial,.3,aerial,'#f7b97a');
    if (office) rect(c,w*.5,-6,.65,4,'#524b63');
    return function (ctx,progress,t,dusk) {
      var high=ease((progress-offset)/.66),top=y-(h+12)*high+12;
      if (high<=0) return;
      ctx.save();ctx.beginPath();ctx.rect(x-6,y-h-14,w+12,h+14);ctx.clip();
      ctx.drawImage(part,x-4,top-13,w+8,h+14);
      if (dusk>0) {
        ctx.globalAlpha=dusk;
        rect(ctx,x,top,w,h,'#0d1739ba');
        windows.forEach(function (p,i) {
          rect(ctx,x+p[0],top+p[1],1.8,1.22,i%4?'#ffbc76':'#98c9dd');
        });
      }
      lamp(ctx,x+w*.66,top-aerial,t,x);
      ctx.restore();
    };
  }
  // The two contact patches meet the deck only at the top of the lift.
  function platform(c) {
    var deck=new Path2D('M480 276L561 278L554 307L459 304Z');
    var lip=new Path2D('M459 303L554 306L554 309L458 306Z');
    function shadow(x,y,w,h,angle,alpha) {
      c.save();c.translate(x,y);c.rotate(angle);c.scale(w,h);
      var g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'#101027');g.addColorStop(1,'#10102700');
      c.globalAlpha=alpha;rect(c,-1,-1,2,2,g);
      c.restore();
    }
    return function (load,steam,dusk,t) {
      var panel=ramp(c,472,279,71,29,['#b48576','#766576','#4e5067','#68667c']);
      c.save();c.clip(deck);
      rect(c,458,275,105,35,panel);
      for(var i=0;i<8;i++) {
        rect(c,459,276+i*4.1,105,.6,'#26213b80');
        rect(c,459,277+i*4.1,105,.45,'#ffdeac60');
      }
      c.globalAlpha=unit(steam*5);rect(c,458,275,105,35,'#13142b');c.globalAlpha=1;
      c.lineWidth=2;c.strokeStyle='#38364b';c.stroke(deck);
      c.lineWidth=1;c.strokeStyle='#f9af58';c.setLineDash([3,4]);c.stroke(deck);
      if (load>0) {
        shadow(527,294,58,8,.16,load*.84);
        shadow(490,287,26,5,-.26,load);
        shadow(543,295,23,6,-.36,load);
      }
      if (dusk) {c.globalAlpha=dusk;rect(c,458,275,105,35,'#11254494');}
      c.restore();
      c.fillStyle='#343449';c.fill(lip);
      for(i=0;i<12;i++) {
        var x=461+i*8,y=304+i*.25;
        rect(c,x,y,3,1.3,i%2?'#ebb166':'#151a30');
        if (i%2) glow(c,x+1,y,3.5,'#ff851c',dusk*.7+steam*(.58+.39*sin(t*7)));
      }
    };
  }
  // The alarm is a short original two-voice sweep, fired by the control only.
  function siren() {
    var audio,bus,volume=document.getElementById('af-volume');
    function hush() {
      if(!audio)return;
      var ac=audio;audio=null;bus=null;
      if(ac.state!=='closed')ac.close().catch(function () {});
    }
    function mix() {
      if(bus)bus.gain.setTargetAtTime(Number(volume.value)/100,audio.currentTime,.025);
    }
    function play() {
      var Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio || !volume || !Number(volume.value))return;
      hush();
      try {
        var ac=audio=new Audio();
        bus=ac.createGain();bus.gain.value=Number(volume.value)/100;bus.connect(ac.destination);
        [1,1.49].forEach(function (pitch,i) {
          var voice=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;
          voice.type=i?'sine':'triangle';
          voice.connect(gain);gain.connect(bus);
          gain.gain.value=0;
          for (var j=0;j<3;j++) {
            var at=t+j*1.28;
            voice.frequency.setValueAtTime(245*pitch,at);
            voice.frequency.exponentialRampToValueAtTime(488*pitch,at+.63);
            voice.frequency.exponentialRampToValueAtTime(268*pitch,at+1.22);
            gain.gain.setValueAtTime(0,at);
            gain.gain.linearRampToValueAtTime(i?.038:.096,at+.18);
            gain.gain.linearRampToValueAtTime(0,at+1.22);
          }
          if(i)voice.onended=function () {if(ac===audio)hush();};
          voice.start(t);voice.stop(t+3.91);
        });
      } catch (_) {hush();}
    }
    return {play:play,hush:hush,mix:mix};
  }
  function evacuation(c,t,age,level,dusk) {
    var pulse=(.48+.42*sin(4.88*age))*(1-.78*ease((age-4.2)/3));
    var fog=(1-level)*(.54+.2*sin(.65*t));
    // Rows of lamps lead to the lift. Mist hides the seams as the towers sink.
    for(var k=0;k<3;k++) {
      mist(c,345+139*k,226+17*k,143,47,t+k*3,.72*fog,dusk>.5?'#928bc2':'#f6bb9e');
    }
    for(var i=0;i<17;i++) {
      var x=500+(i%2?1:-1)*(59+8*i),y=282-i*4;
      var a=.22+.75*Math.max(0,sin(7*age+i*.8));
      glow(c,x,y,14,'#fd351e',a);
      rect(c,x-1.8,y-1,3.6,1.5,'#ffad72');
    }
    [[313,205],[369,188],[605,202],[668,192],[824,139],[889,214],[189,239]].forEach(function (p) {
      glow(c,p[0],p[1],31,'#fc361d',pulse*.93);
      glow(c,p[0],p[1],4,'#ff6949',.8);
    });
    glow(c,501,286,151,'#f65a31',pulse*.75);
  }
  function city(c,api,audio) {
    var towers=[tower(377,226,23,72,.28,'utility'),tower(409,227,14,84,.19,'glass'),
      tower(625,242,23,95,.26,'utility'),tower(650,235,11,66,.1,'glass'),
      tower(443,231,13,55,.06,'glass'),tower(590,262,24,87,.12,'concrete'),
      tower(359,233,12,57,.01,'concrete')];
    var start=api.clock(),position=api.from==='hangar'&&!api.still()?0:1,goal=1;
    var hour=new Date().getHours(),dark=hour>=20||hour<5?1:0;
    var night=dark,changed=start,device=api.unit,deck=platform(c);
    var alarm=null,restoring=null,synced=api.has('echo-sync') && device;
    var sky=ramp(c,0,0,0,389,['#020e28ed','#181843d7','#071e43a8','#0b1737c9']);
    var nocturne;
    if (device) {
      nocturne=document.createElement('canvas');
      nocturne.width=device.naturalWidth;nocturne.height=device.naturalHeight;
      var tint=nocturne.getContext('2d');
      tint.drawImage(device,0,0);
      tint.globalCompositeOperation='source-atop';
      rect(tint,0,0,nocturne.width,nocturne.height,'#10143978');
    }
    var carriage=new Path2D('M0 0H1000V306H554L459 303H0Z');
    var marker=api.point('city-unit','中央升降台',.539,.275,function () {
      api.focus(.52,.46);
      if (alarm) return api.caption('中央升降台','红灯亮起，楼群让出山谷。初号机的轮廓慢慢穿过雾层。');
      if (!device) return api.caption('中央升降台','平台上空空的。可以搭右边的电梯下机库看看。');
      api.caption(goal?'初号机':'中央升降台',goal?'风从湖那边吹来。肩甲上的最后一缕夕光，比山坡上晚了几秒才消失。':'刚才还高过屋顶的身影，已经回到脚下的机库了。');
    });
    function level(t) {
      var step=(t-start)/4.6;
      return goal?Math.min(1,position+step):Math.max(0,position-step);
    }
    function pose(t) {
      if (alarm) {
        var age=t-alarm.at;
        return {p:alarm.p*(1-ease((age-.64)/3.43)),
          raised:alarm.raised*(1-ease((age-.18)/1.81))+ease((age-4.19)/3.65),age:age};
      }
      if (restoring) {
        var r=ease((t-restoring.at)/3.1);
        return {p:restoring.p+(goal-restoring.p)*r,raised:restoring.raised+(goal-restoring.raised)*r};
      }
      var p=level(t);
      return {p:p,raised:ease((p-.15)/.85)};
    }
    function reset(to) {
      audio.hush();restoring=pose(api.clock());
      restoring.at=api.clock()-(api.still()?3.2:0);
      alarm=null;goal=to;
      api.rename(alertButton,'警报');alertButton.setAttribute('aria-pressed','false');
      lift.hidden=false;api.rename(lift,goal?'收起楼群':'升起楼群');
    }
    function scramble() {
      if (alarm) {
        reset(1);api.caption('警报解除','红灯熄灭，楼顶又一座座露出雾层。');
      } else {
        alarm=pose(api.clock());alarm.at=api.clock()-(api.still()?8:0);
        restoring=null;
        if (!api.still() && api.audible()) audio.play();
        api.found('echo-scramble');api.focus(.515,.45);
        api.rename(alertButton,'解除');alertButton.setAttribute('aria-pressed','true');
        lift.hidden=true;
        api.caption('山谷警报','升降井的红灯一路亮到湖边。楼群沉入地下，初号机从雾里升了起来。');
      }
      api.draw();
    }
    function move() {
      if (alarm) {scramble();return;}
      if (restoring) reset(1-goal);
      else {
        position=level(api.clock());start=api.clock();goal=1-goal;
      }
      if (api.still()) position=goal;
      api.rename(lift,goal?'收起楼群':'升起楼群');
      api.focus(.507,.5);
      api.caption(goal?'山谷苏醒':'山谷下沉',goal?'楼顶探出雾层，最后升起的是中央平台。':'警示灯依次亮起。楼群和初号机一起沉入地下。');
      api.draw();
    }
    function duskAt(t) {
      return night+(dark-night)*(api.still()?1:ease((t-changed)/1.4));
    }
    function twilight() {
      night=duskAt(api.clock());dark=1-dark;changed=api.clock();
      api.rename(time,dark?'看夕阳':'入夜');
      api.caption(dark?'灯火管制解除':'夕阳回到湖上',dark?'湖对岸先亮了灯，接着是整条高架。':'天还亮着，地下却没有昼夜。');
      api.draw();
    }
    function descend() { api.travel('hangar'); }
    function roll() { api.go('lyco'); }
    api.point('city-shaft','山坡电梯',.948,.491,descend);
    api.point('city-block','可升降的楼群',.395,.555,move);
    api.point('city-lake','湖面落日',.125,.578,twilight);
    api.point('city-ferry','码头 · 去璃月港',.183,.653,function () { api.go('liyue'); });
    api.point('city-view','山顶望远镜',.803,.501,function () { api.go('vista'); });
    api.caption('第三新东京市',synced?'通行卡上的灯还亮着。按下「警报」，看看山谷会发生什么。':api.from==='hangar'&&device?'从山底一路追上来的，是初号机。':'湖边的警示灯亮了。右边的电梯能下到初号机所在的机库。');
    var lift=api.tool('city','收起楼群',move);
    var alertButton=synced?api.tool('bell','警报',scramble):null;
    if (alertButton) alertButton.setAttribute('aria-pressed','false');
    var time=api.tool('sun',dark?'看夕阳':'入夜',twilight);
    api.tool('lift','下机库',descend);
    api.tool('cup','咖啡馆',roll);
    api.tool('pin','',function () { api.cycle(1); },'下一个物件');
    return function (t) {
      var state=pose(t),p=state.p,raised=state.raised,top=41+(1-raised)*272;
      audio.mix();
      var dusk=duskAt(t),steam=sin(raised*Math.PI);
      if (dusk>.001) {
        c.save();c.globalAlpha=dusk;rect(c,0,0,1000,389,sky);
        for(var n=1;n<=112;n++) {
          var x=n*211%865,y=n*53%112;
          if (x>735) continue;
          c.globalAlpha=dusk*(.61+.3*cos(n+t));
          rect(c,x,y,.92,.92,'#e5eeff');
        }
        for (var j=0;j<170;j++) {
          var u=151+585*(j/170),v=211+sin(j*15)*9;
          if(u>535&&u<586) continue;
          c.globalAlpha=dusk*(.61+.28*sin(j*9+t*.6));
          rect(c,u,v,1.8,.9,j%5?'#ffbc7a':'#acf2f5');
        }
        c.globalAlpha=dusk;
        for (j=0;j<10;j++) {
          rect(c,360+j*5.9,247,4,1.4,j%3?'#ffe2a5':'#f39748');
          rect(c,599+j*1.6,271,1,6,'#eab879');
        }
        c.restore();
        glow(c,127,109,20,'#a7bdea',.43*dusk);
        glow(c,957,192,45,'#ffae5b',.63*dusk);
        for(var m=0;m<18;m++) {
          x=652+m*12;y=171-1.48*m+Math.max(0,3-m)*1.5;
          glow(c,x,y,4,'#ff9040',.62*dusk);
          c.globalAlpha=dusk;rect(c,x-.72,y-1,1.5,1.5,'#ffd28f');
        }
      }
      for (var i=0;i<64;i++) {
        c.globalAlpha=.34+.3*sin(t*2.3+i);
        rect(c,121+sin(i*8)*16+2*sin(i+t),204+i%52,2+i%8,.55,dusk>.65?'#97bbdc':'#ffe6a3');
      }
      c.globalAlpha=1;
      towers.forEach(function (draw) { draw(c,p,t,dusk); });
      if (alarm) evacuation(c,t,state.age,p,dusk);
      deck(device?ease((raised-.94)/.06):0,steam,dusk,t);
      if (device&&raised>0) {
        c.save();c.clip(carriage);
        c.globalAlpha=.96;
        c.drawImage(device,456,top,118,259);
        if (dusk) {
          c.globalAlpha=dusk;
          c.drawImage(nocturne,456,top,118,259);
        }
        c.restore();
        if (top<249) {
          glow(c,497,top+42,4.8,'#ffae44',.67+.2*sin(t*2));
          glow(c,497,top+42,1.6,'#ffeb9b',.88);
        }
      }
      mist(c,522,285,82,15+48*steam,t,.11+steam*.47,'#edc8bb');
      mist(c,401,221,80,20,t,.15+steam*.23,'#f6d0b6');
      marker.style.top=(device?Math.min(.742,(top+66)/389):.742)*100+'%';
      lamp(c,272,129,t,0);lamp(c,336,152,t,1);lamp(c,824,135,t,1);
      glow(c,982,175,10,'#ffaf49',.46+.22*sin(t*3));
    };
  }
  function berth(c,api) {
    var awake=api.has('echo-sync'),switched=api.clock()-4;
    api.found('echo-lift');
    function returnUp() { api.travel('tokyo'); }
    function power() {
      awake=!awake;switched=api.clock();
      if (awake) api.found('echo-sync');
      api.rename(handle,awake?'待机':'接通电源');
      api.focus(.48,.45);
      api.caption(awake?'初号机 · 同步':'初号机 · 待机',awake?'控制台的光扫过脸颊。回到地面，山谷的警报就能接通了。':'一排绿灯熄灭了。脚下还传来冷却管道低低的嗡鸣。');
      api.draw();
    }
    function check() {
      api.focus(.19,.59);
      api.caption('升降机通行卡','卡背印着山谷的轮廓。已经收进背包，可以拿给小克看看。');
    }
    api.caption('地下机库','升降机吐出了一张通行卡。左边的控制台还亮着。');
    api.point('bay-terminal','操作台的通行卡',.063,.641,check);
    api.point('bay-power','橙色手柄',.194,.762,power);
    api.point('bay-eye','初号机的侧脸',.527,.27,function () {
      api.focus(.47,.42);api.caption('隔着检修桥',awake?'红灯映着紫色装甲，脚下的小人向你挥了挥手。':'这里安静得能听到检修桥上工程师的脚步。');
    });
    api.point('bay-up','返回地面的升降梯',.948,.644,returnUp);
    var handle=api.tool('bell',awake?'待机':'接通电源',power);
    api.tool('bag','通行卡',check);
    api.tool('lift','回地面',returnUp);
    api.tool('pin','',function () { api.cycle(1); },'下一个物件');
    var lights=[[134,114],[176,170],[201,175],[289,130],[267,28],[815,66],[871,94],[900,170]];
    return function (t) {
      var dt=api.still()?3:t-switched;
      var level=awake?ease(dt/.8):1-ease(dt/.55);
      lights.forEach(function (xy,i) { lamp(c,xy[0],xy[1],t,i); });
      for (var j=0;j<37;j++) {
        var x=150+j*13%305, a=(t*.064+j*.73)%1;
        c.globalAlpha=sin(Math.PI*a)*.6;
        rect(c,x+7*cos(j+t),a*189,.85,1.4,'#fee5b6');
      }
      c.globalAlpha=1;
      mist(c,294,304,135,42,t,.26,'#f2b38d');
      mist(c,687,318,183,72,t+5,.18,'#ffb473');
      glow(c,465,149,22,'#ff9926',level*(.65+sin(t*3)*.13));
      glow(c,465,149,7,'#ffe7b1',level);
      glow(c,53,250,43,'#27ecfa',.17+level*.3);
      glow(c,947,213,17,'#ffa642',.4+.28*sin(3*t));
      c.save();c.translate(47,251);c.transform(1,.13,.23,1,0,0);
      var sweep=(t*22)%46-23;
      rect(c,-21,sweep,41,.75,'#88fbff99');
      for (var i=0;i<7;i++) rect(c,-16+i*4,12,2,-3-level*(5+4*sin(t*6+i)),'#afffe994');
      c.restore();
    };
  }
  window.afGeofront=function (canvas,place,api) {
    var c=canvas.getContext('2d');
    canvas.width=2000;canvas.height=778;
    c.scale(2,2);
    var audio=siren(),paint=place==='tokyo'?city(c,api,audio):berth(c,api);
    return {
      draw:function (t) { c.clearRect(0,0,1000,389);paint(t); },
      silence:audio.hush,
      dispose:function () { audio.hush();canvas.width=1200;canvas.height=471; }
    };
  };

  // View through a glass lift. The far service floors pass more slowly
  // than the steel guides just beyond the window.
  window.afGeoLift=function (canvas,route,t,still) {
    var w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w||!h) return;
    var scale=Math.min(1.5,1580/w,1120/h);
    if (canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)) {
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    }
    var c=canvas.getContext('2d'),down=route==='hangar',u=still && t<1 ? .52 : ease(t);
    var depth=down?u:1-u;
    c.setTransform(scale,0,0,scale,0,0);
    rect(c,0,0,w,h,ramp(c,0,0,0,h,['#16334c','#0b1427','#482a2e']));
    var gap=h*.37,i,j,y;
    for (i=0;i<17;i++) {
      var x=w*i/16;
      rect(c,x,0,w*.012,h,'#0a1828');
      rect(c,x+3,0,1,h,'#346182');
    }
    for(i=0;i<12;i++) {
      y=h*.54+(i-1-8*depth)*gap;
      if (y<-gap||y>h+gap) continue;
      rect(c,0,y,w,gap*.46,'#26364a');
      rect(c,0,y+3,w,gap*.37,'#122334');
      for (j=0;j<20;j++) {
        rect(c,j*w/20,y+gap*.13,w*.034,gap*.15,(j+i)%3?'#315c77':'#ce8044');
        rect(c,j*w/20,y+gap*.13,w*.034,2,'#feb569');
      }
      // Set the gallery behind a thin safety rail and suspended cable bundles.
      rect(c,0,y+gap*.29,w,gap*.16,ramp(c,0,y+gap*.29,0,gap*.16,['#254258','#122232']));
      for (j=0;j<36;j++) {
        var post=j*w/36;
        rect(c,post,y+gap*.32,2,gap*.14,'#6d6562');
        rect(c,post+3,y+gap*.28,w/62,2,'#ffb97254');
      }
      rect(c,0,y+gap*.32,w,1.4,'#dd9564');
      rect(c,0,y+gap*.39,w,1,'#7e736a');
      c.strokeStyle='#090f1d';c.lineWidth=2;
      for(j=0;j<5;j++) {
        c.beginPath();c.moveTo(j*w/5,y+gap*.49);
        c.quadraticCurveTo((j+.56)*w/5,y+gap*(j%2 ? .92 : .76),(j+1)*w/5,y+gap*.49);
        c.stroke();
      }
      rect(c,0,y+gap*.48,w,gap*.03,'#090f1c');
      rect(c,0,y+gap*.46,w,1,'#bb8260');
      rect(c,0,y+gap*.66,w,2,'#5884a0');
      rect(c,0,y+gap*.99,w,3,'#e29148');
      for(j=0;j<6;j++) glow(c,(j+.5)*w/6,y+gap*.46,29,'#ff853b',.77);
    }
    for (i=0;i<6;i++) {
      x=w*(.065+i*.174);
      for (j=1;j<=3;j++) rect(c,x-j*4,0,2,h,'#091321');
      rect(c,x,0,w*.017,h,ramp(c,x,0,w*.017,0,['#415767','#182737','#0a1424','#172d40']));
      rect(c,x,0,2,h,'#456a80');
      for (j=-1;j<6;j++) {
        y=(j-(depth*14)%1)*h*.25;
        rect(c,x-4,y-3,w*.017+8,8,'#0b1220');
        rect(c,x-4,y-3,w*.017+8,1,'#78929a');
        rect(c,x+1,y+6,3,h*.11,'#72b8ce');
        rect(c,x+w*.011,y+12,2,h*.06,'#ea914c');
        glow(c,x+1,y+h*.06,16,'#8edbff',.41);
      }
    }
    rect(c,0,0,w,h,ramp(c,0,0,w,0,['#040d1fec','#10314c38','#070e1ec9']));
    var m=Math.min(w/440,h/390,1.32);
    for (i=0;i<2;i++) {
      x=i?w*.97:0;
      rect(c,x,0,w*.03,h,ramp(c,x,0,w*.03,0,['#081221','#39485b','#0a1726','#111b2e']));
      rect(c,x+(i ? .12 : .88)*w*.03,0,1.8,h,'#8da9c0');
    }
    glow(c,w*.5,h*1.08,w*.54,'#f87830',.32*depth);
    c.save();c.translate(w/2,h*.43);c.scale(m,m);
    rect(c,-138,-66,276,134,'#0714259e');
    rect(c,-132,-60,264,121,ramp(c,-132,-60,0,121,['#60748a','#0b1626','#2b3e50']));
    rect(c,-129,-57,258,114,'#56738b');
    rect(c,-128,-56,256,111,'#091422');
    for(i=0;i<4;i++) {
      x=i%2?-121:121;y=i>1?-49:49;
      rect(c,x-1,y-1,3,3,'#5f819d');rect(c,x-1,y,3,1,'#273d4f');
    }
    for(i=-54;i<=54;i+=3) rect(c,-127,i,253,.5,'#99d8ff0f');
    glow(c,0,5,57,'#ed7924',.13);
    c.textAlign='center';c.font='bold 13px monospace';c.fillStyle='#96b6cd';
    c.fillText('G E O F R O N T    /    0 1',0,-29);
    c.font='bold 46px monospace';c.fillStyle='#ffb45c';
    var floor=Math.round(depth*8);
    c.fillText((down?'↓  ':'↑  ')+(floor?'B0'+floor:' G '),0,21);
    for (i=0;i<=8;i++) rect(c,-91+i*21,36,15,3,i<=floor?'#ffbb71':'#304b68');
    c.restore();
    rect(c,0,h*.72,w,16,ramp(c,0,h*.72,0,16,['#243548','#62788d','#152139','#070f1e']));
  };
}());
