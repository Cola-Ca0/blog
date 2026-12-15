/* Cape walk · scene coordinates refer to the 1200 x 471 transparent effects layer. */
(function () {
  'use strict';
  var sin=Math.sin, cos=Math.cos, pi=Math.PI;
  function unit(x) { return Math.max(0,Math.min(x,1)); }
  function halo(c,x,y,r,rgb,alpha) {
    if (alpha<=0) return;
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+alpha+')');
    g.addColorStop(.28,'rgba('+rgb+','+alpha*.43+')');
    g.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function sparkles(c,t,bands) {
    c.save();
    for(var i=1;i<120;i++) {
      var b=bands[i%bands.length], k=sin(i*4.7+t*(1+i%3*.29));
      if(k<.42) continue;
      c.globalAlpha=(k-.42)*.94; c.fillStyle=i%4?'#afdfff':'#ffdc9a';
      c.fillRect(b[0]+(b[1]-b[0])*(i*137%337)/337+sin(t+i)*2,b[2]+(b[3]-b[2])*(i*71%209)/209,1+i%6,1);
    }
    c.restore();
  }
  function stars(c,t) {
    c.save();
    for (var i=1;i<94;i++) {
      var light=sin(t*(.5+i%5*.29)+i*3.65), x=100+i*397%1020, y=13+i*43%152;
      if(light<=.1) continue;
      c.fillStyle='#e7faff'; c.globalAlpha=light*.82;
      c.fillRect(x,y,1,1);
      if(i%7===2) {
        c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5);
        halo(c,x,y,10,'99,182,255',light*.62);
      }
    }
    c.restore();
  }
  // The coast road keeps local time. Other stops still have their own skies.
  function calendar() {
    var d=new Date(),h=d.getHours(),season=Math.floor((d.getMonth()+1)%12/3);
    var phase=h<5||h>=20?3:h<9?0:h<17?1:2;
    return {season:season,phase:phase,
      label:['冬','春','夏','秋'][season]+['晨','日','暮','夜'][phase]+' · '+
        ('0'+h).slice(-2)+'∶'+('0'+d.getMinutes()).slice(-2),
      note:['雪落到挡风玻璃上，没来得及积起来。','风从弯道里带来了一把花瓣。',
        '护栏外的萤火虫，跟着尾灯亮了起来。','一片枫叶卡在雨刮器下面。'][season]};
  }
  function seasonWind(c,t,season) {
    var snow=season===0;
    c.save();
    for(var i=0;i<(snow?105:31);i++) {
      var z=.35+.65*((i*37)%34)/33+(i%4)*.09;
      var x=1280-((i*373+t*(22+z*41)+12*sin(t+i))%1360);
      var y=(i*141+24*sin(t*.94+i*3.6)+t*(snow?25:19)*(z+.4))%530-24;
      c.save();c.translate(x,y);c.rotate(1.35*sin(i*2+t*1.2));c.scale(z,z);
      c.globalAlpha=.32+.37*z;
      c.fillStyle=snow?'#d5eaf6':season===1?(i%2?'#ffc5d2':'#ffe5df'):(i%2?'#ee7238':'#f9b742');
      c.beginPath();
      if(snow)c.arc(0,0,1.75,0,2*pi);
      else {
        c.scale((season===1?5:8)*(.62+.38*sin(2.4*t+i)),season===1?3:4);
        c.moveTo(-1,0);c.quadraticCurveTo(0,-1.6,1,0);c.quadraticCurveTo(0,1.6,-1,0);
      }
      c.fill();c.restore();
    }
    c.restore();
  }
  function onRoad(c,t,local) {
    if (local.phase===3) {
      var night=c.createLinearGradient(0,0,0,471);
      night.addColorStop(0,'#041439d4');night.addColorStop(.5,'#07173eb3');night.addColorStop(1,'#0a1a397d');
      c.fillStyle=night;c.fillRect(0,0,1200,471);
      c.save();c.beginPath();c.moveTo(0,0);c.lineTo(920,0);c.lineTo(698,112);
      c.lineTo(480,164);c.lineTo(0,177);c.clip();stars(c,t);c.restore();
      halo(c,914,278,101,'255,128,44',.33);
      halo(c,214,92,48,'192,220,245',.24);
    } else if (local.phase===0) halo(c,60,183,505,'255,221,168',.36);
    sparkles(c,t,[[10,170,255,305],[470,570,265,288]]);
    halo(c,331,286,31,'255,156,47',.32+sin(t*2)*.08);
    halo(c,202,349,13,'253,58,24',.4);
    halo(c,285,350,14,'253,58,24',.4);
    if(local.season!==2) {seasonWind(c,t,local.season);return;}
    // Insects in the grasses at the pull-off and on the wooded bank.
    for(var i=0;i<26;i++) {
      var x=(i%2?1028:23)+i*89%132+11*sin(.5*t+i), y=(i%2?260:370)+i*43%60+8*cos(.8*t+i);
      var a=Math.max(0,cos(i*4.7+t*.85));
      if (!a) continue;
      halo(c,x,y,7,'255,231,99',a*.53);
      c.fillStyle='rgba(255,248,165,'+a+')';c.fillRect(x,y,1.6,1.6);
    }
  }

  // The keeper's four groups are also written on the rain-room computer.
  var groups=['.-..','..','-.','.'], line='· — · ·   /   · ·   /   — ·   /   ·';
  var pulses=[], units=0;
  groups.forEach(function (letter) {
    letter.split('').forEach(function (mark) {
      var length=mark==='.'?1:3;
      pulses.push([units,units+length]); units+=length+1;
    });
    units+=2;
  });
  function lantern(c,t,elapsed) {
    sparkles(c,t,[[280,396,211,243],[434,528,190,224],[22,176,209,227],[870,1027,202,233]]);
    var amp=.16+.08*cos(t*.9), at=elapsed/.31;
    if (at>=0 && at<units) {
      amp=.025;
      for(var j=0;j<pulses.length;j++) {
        var d=Math.min(at-pulses[j][0],pulses[j][1]-at);
        if(d>0) amp+=.87*unit(d*3.7);
      }
    }
    c.save();c.globalCompositeOperation='screen';
    halo(c,753,180,157,'255,160,53',amp*.68);
    halo(c,753,180,45,'255,242,180',amp);
    // Reflected arc runs along the brass, not through the walls.
    var sweep=(sin(t*.79)+1)*.5;
    for(var i=0;i<9;i++) {
      var rad=103-4*i;
      halo(c,753+rad*(sweep*2-1),128-i*10,14,'255,224,161',.19+amp*.38);
      halo(c,753+rad*(sweep*2-1),218+i*9,12,'255,236,176',.14+amp*.33);
    }
    c.restore();
  }

  // Both fragments follow the same curve up to the separation point.
  function orbit(p,rose) {
    var split=Math.max(0,p-.40);
    return [305+465*p-(rose?151:0)*split,14+212*p-72*p*p+(rose?96:0)*split];
  }
  function fragment(c,p,rose,t) {
    if(rose && p<=.4) return;
    var head=orbit(p,rose), start=rose?Math.max(.4,p-.32):p-.63;
    var color=rose?'255,103,160':'68,180,255', alpha=c.globalAlpha;
    var tail=orbit(start,rose), g=c.createLinearGradient(tail[0],tail[1],head[0],head[1]);
    g.addColorStop(0,'rgba('+color+',0)');
    g.addColorStop(.82,'rgba('+color+',.82)');
    g.addColorStop(1,rose?'#ffe8bc':'#dcfcff');
    c.lineCap='round';
    for(var k=0;k<5;k++) {
      c.beginPath();
      for(var i=0;i<=45;i++){
        var u=i/45, q=orbit(start+u*(p-start),rose);
        var y=q[1]+(k===4?0:(1-u)*sin(2*k+u*4+t*.23)*(rose?5:9));
        if(!i) c.moveTo(q[0],y); else c.lineTo(q[0],y);
      }
      c.globalAlpha=alpha*[.06,.12,.25,.59,1][k];
      c.lineWidth=[23,12,6,2.3,1.1][k]*(rose?.8:1);
      c.strokeStyle=g; c.stroke();
    }
    for(i=1;i<68;i++) {
      var f=(i*.75488+t*.09)%1, pos=orbit(p-f*(p-start),rose);
      var spread=sin(i*27.7)*(3+f*13);
      c.fillStyle=i%3?'#d6f3ff':'#ffe0b9';c.globalAlpha=alpha*(1-f)*(.72+.25*cos(t*2+i));
      c.fillRect(pos[0],pos[1]+spread,i%4===0?2:1,1);
    }
    c.globalAlpha=alpha;
    var x=head[0], y0=head[1], radius=rose?24:37;
    halo(c,x,y0,radius,color,.98); halo(c,x,y0,radius/2,'194,238,255',.85);
    c.strokeStyle='#fff4d3';c.lineWidth=.85;
    c.beginPath(); c.moveTo(x-10,y0); c.lineTo(x+10,y0);c.moveTo(x,y0-11);c.lineTo(x,y0+11); c.stroke();
    c.fillStyle='#fcfbe7';c.beginPath(); c.arc(x,y0,rose?2.6:3.6,0,2*pi);c.fill();
  }
  // The tracks fan out from a shared radiant above the frame. Keep the
  // same set of tracks on the lake and on the exported photograph.
  var tracks=[];
  for (var m=0;m<23;m++) {
    var x0=212+((m*79.017+sin(m*58)*23+90)%100)*8.4;
    var y0=8+(m*61+17*m*m)%107;
    var angle=Math.atan2(y0+245,x0-1010);
    var len=45+(m*47%104);
    tracks.push({x:x0,y:y0,dx:cos(angle)*len,dy:sin(angle)*len,
      period:2.6+(m*37%19)*.1,power:.38+(m*11%17)/27});
  }
  function showers(c,t) {
    tracks.forEach(function (q,i) {
      var f=((t/q.period+i*.618)%1)*3.8;
      if (f>1) return;
      var x=q.x+q.dx*f,y=q.y+q.dy*f, tail=Math.min(.48,f+.05);
      var tx=x-q.dx*tail,ty=y-q.dy*tail;
      var g=c.createLinearGradient(x,y,tx,ty);
      g.addColorStop(0,'#e8faff');g.addColorStop(.19,i%4?'#7ac9ff':'#ffa1c2');g.addColorStop(1,'#888eff00');
      c.save();c.globalAlpha*=q.power*sin(f*pi)*unit((186-y)/26);
      c.strokeStyle=g;c.lineWidth=.6+q.power;
      c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
      halo(c,x,y,10*q.power,'103,169,255',.75);
      c.fillStyle='#edfaff';c.fillRect(x-1,y-1,2,2);c.restore();
    });
  }
  function nightLake(c,t,p,rain,sky,exposure) {
    stars(c,t);
    sparkles(c,t,[[332,458,269,284],[698,821,271,285],[479,735,319,351]]);
    halo(c,939,403,49,'255,166,55',.29+sin(t*3)*.05);
    if (!rain && (p<0||p>=1)) return;
    sky.clearRect(0,0,1200,220);
    sky.save();
    if (rain) {
      if (exposure) {
        // Accumulate the earlier positions, leaving a longer trail on the photograph.
        sky.globalAlpha=.44;
        for(var i=1;i<=13;i++) showers(sky,t-i*.11);
        sky.globalAlpha=1;
      }
      showers(sky,t);
    } else {
      sky.globalAlpha=unit(p*6)*unit((1-p)*6);
      fragment(sky,p,false,t);fragment(sky,p,true,t);
    }
    sky.restore();
    c.save();c.globalCompositeOperation='screen';
    c.drawImage(sky.canvas,0,0);
    // Perspective-compressed reflection, broken into irregular ripples inside the lake.
    c.beginPath();c.moveTo(336,267);c.lineTo(820,267);c.lineTo(880,320);c.lineTo(727,362);
    c.lineTo(460,362); c.lineTo(381,332);c.closePath();c.clip();
    for(var j=0;j<92;j++) {
      var drift=sin(2.2*t+j*3.7)*(j*.048+1)+cos(t+j*.81)*2;
      c.globalAlpha=.29+.24*sin(j*1.26+t);
      c.drawImage(sky.canvas,0,207-2*j,1200,2.6,drift,267+j,1200,1.24);
    }
    c.restore();
  }

  function watchTide(panel,back,api) {
    panel.setAttribute('aria-label','灯塔下的潮池');
    panel.innerHTML='<header><div><small>WEST PIER   /   TIDE</small><strong></strong></div><button type="button" aria-label="回到灯室">×</button></header>'+
      '<section><canvas width="640" height="300" aria-hidden="true"></canvas><button type="button" aria-label="拾起漂流瓶" hidden></button></section>'+
      '<footer><p role="status"></p><button type="button">等到退潮</button></footer>';
    var close=panel.querySelector('header button'), title=panel.querySelector('strong');
    var note=panel.querySelector('p'), wait=panel.querySelector('footer button'), pick=panel.querySelector('[aria-label="拾起漂流瓶"]');
    var paint=window.afRocks(panel.querySelector('canvas'));
    var phase=0, time=0, last=performance.now(), fast=false, timer, state='';
    function show() {
      var level=(1+cos(phase*pi))*.5, falling=phase<1;
      var taken=api.has('bag-bottle'), available=level<.2&&!taken;
      var next=level<.2?'低潮':level>.93?'满潮':falling?'退潮中':'涨潮中';
      if (state!==next) {
        state=next; title.textContent='塔下潮池 · '+next;
        if (next==='满潮') {
          api.event('seaRail');
          note.textContent=taken?'浅海线亮着灯，像是从月亮里开出来的。':'满潮了，浅海线贴着水面开过去。等退潮再找漂流瓶。';
        } else if (!taken) note.textContent=available?'那抹绿色在闪光。点一下石径旁的玻璃瓶。':'礁石上的水痕还在。等潮水落下去，看看石头之间藏着什么。';
        else note.textContent=api.has('star-post')?'瓶里的信已经读完了。石缝里只剩下海水。':'漂流瓶已收好。去糸守观景台给彗星拍张照吧。';
      }
      if (document.activeElement===pick && !available) wait.focus({preventScroll:true});
      pick.hidden=!available;
      var label=fast?(falling?'退潮中…':'涨潮中…'):(falling?'等到退潮':'等到涨潮');
      if (wait.textContent!==label) wait.textContent=label;
      wait.setAttribute('aria-disabled',String(fast));
      paint(level,time,taken,phase);
    }
    function step() {
      var now=performance.now(), dt=Math.min(.12,(now-last)/1000); last=now;
      if (!document.hidden && !api.still()) {
        time+=dt;
        var end=phase<1?1:2;
        phase+=dt/(fast?2.4:30);
        if (phase>=end) { phase=end%2; fast=false; }
        show();
      } else if (fast && api.still()) {
        phase=phase<1?1:0;fast=false;show();
      }
      timer=setTimeout(step,document.hidden||api.still()?350:54);
    }
    wait.onclick=function () {
      if (fast) return;
      if (api.still()) phase=phase<1?1:0;
      else fast=true;
      show();
    };
    pick.onclick=function () {
      if (pick.hidden) return;
      api.found('bag-bottle');state='';show();
      api.caption('漂流瓶 · 已收入背包','湿透的纸条上写着「到糸守观景台去，等彗星分开时，拍一张照片」。');
    };
    close.onclick=back;close.focus({preventScroll:true});
    show();step();
    return function () {
      clearTimeout(timer);
      panel.replaceChildren();panel.setAttribute('aria-label','合租日常');
    };
  }

  window.afHeadland=function (canvas,place,api) {
    var c=canvas.getContext('2d'),say=api.caption,found=api.found,has=api.has;
    var start=api.clock(), signalAt=null, sky, rain=false, snapshot=false, photo;
    var stillFrame=api.still(),local;
    function point(id,label,x,y,fn) { return api.point(place+'-'+id,label,x,y,fn); }
    function pier() { api.go('pier'); }
    function signal() {
      signalAt=api.still()?null:api.clock(); api.focus(.628,.4);
      found('bag-signal'); found('i07');
      say('零点零七分 · LINE',line+'　和雨夜房间里那封信的灯号一样。');
      api.draw();
    }
    function lookout(shower) {
      snapshot=false;rain=shower;start=api.clock();stillFrame=api.still();
      api.focus(.5,.45);api.rename(photo,'拍照');
      if (rain) {
        found('l08'); say('流星雨','坐一会儿吧。下一颗划过山脊的时候，许个愿。');
      } else {
        found('l01'); say('双尾彗星',has('bag-bottle')&&!has('star-post')?'把漂流瓶里的纸对着星光，按下快门。':'看那条蓝色的尾巴。等它分开，湖里也会多出一颗星。');
      }
      api.draw();
    }
    function takePhoto() {
      if (snapshot) {
        var card=document.createElement('canvas');
        card.width=api.picture.naturalWidth;card.height=api.picture.naturalHeight;
        var pen=card.getContext('2d');
        pen.drawImage(api.picture,0,0);
        pen.drawImage(canvas,0,0,card.width,card.height);
        var link=document.createElement('a');
        link.download=rain?'Afterglow-Meteor-Shower.png':'Afterglow-Star-Lake.png';
        link.href=card.toDataURL('image/png');link.click();
        return;
      }
      // Hold the split even if the visitor cannot time a touch or uses reduced motion.
      snapshot=true;api.focus(.5,.45);
      api.rename(photo,'保存');
      if (rain) {
        say('流星雨 · 长曝光','按「保存」留住这场流星雨。想拍双尾彗星，可以再点一次「彗星」。');
        api.draw(); return;
      }
      found('bag-star');found('l01');
      if (has('bag-bottle')) {
        found('star-post');
        say('零点零七分 · 显影','「我没有赶上末班车。谢谢你，替我把这一晚带了回来。」');
      } else say('彗星相片 · 已收入背包','背面留着一圈水渍，像一个瓶底的印子。灯塔脚下会有线索吗？');
      api.draw();
    }
    var starMap=false,cake=false;
    if (place==='road') {
      local=calendar();
      say('最后一个弯道 · '+local.label,'穿过隧道去糸守观景台。沿海的岔路通往发射场。');
      point('boats','海上渔火',.141,.55,function () {say('海上渔火','船灯一盏盏亮了。往回走，码头的螃蟹食堂还开着。');});
      point('van','旧旅行车',.274,.604,api.board);
      point('forest','山坡上的林间小路',.733,.273,function () {api.go('grove');});
      point('pack','帆布背包',.309,.81,function () {
        found('road-journal');starMap=!starMap;snapshotButton.hidden=false;
        say('公路旅行相册',starMap?'菲莉娅的「车顶照」夹在这里。「去航天发射中心，隧道前走岔路。」':'最后一页夹着一片叶子。抬头，隧道上方的山坡藏着一条小路。');
        api.draw();
      });
      function fork() { api.travel('orbital'); }
      point('fork','沿海岔路',.558,.713,fork);
      point('tunnel','隧道入口',.775,.56,api.board);
      point('mirror','弯道反光镜',.882,.42,function () {
        local=calendar();say('沿海公路 · '+local.label,local.note+'镜子里，旅行车还停在原来的地方。');api.draw();
      });
      api.tool('drive','进隧道',api.board);
      api.tool('right','岔路',fork);
      var snapshotButton=api.tool('photo','车顶照',api.concert);
      snapshotButton.hidden=!has('road-journal');
    } else if (place==='beacon') {
      say('海岬值班室','灯室的透镜每晚会重放一封信。窗边的潮位表，记着另一件事。');
      point('log','守塔日志',.151,.717,function () {
        say('守塔日志','「零点零七分，见一只绿瓶顺着回流进了潮池。等石阶露出来再去捡。」');
      });
      point('radio','值班室电台',.198,.609,function () {
        say('雨夜的来信',has('crt-mail')?'有人在电台那头说，别挂断。':'很轻的雨声。邮箱里多了一封来自灯塔的信，回房间用电脑看看吧。');
      });
      point('lens','菲涅尔透镜',.628,.389,signal).className='aw-dial';
      point('stairs','旋梯',.88,.713,api.rocks);
      point('dial','潮位表',.921,.275,api.rocks);
      api.tool('beacon','灯号',signal);
      api.tool('pier','潮汐',api.rocks);
    } else {
      sky=document.createElement('canvas');sky.width=1200;sky.height=220;sky=sky.getContext('2d');
      say('糸守之夜',has('bag-bottle')&&!has('star-post')?'纸条只剩一行字了。「等到两颗星在水里相遇，替我拍张照。」':'抬头看彗星分开。按下快门，可以把这一晚带回家。');
      function ticket() {
        api.focus(.137,.787);
        found('bag-north');
        api.rename(north,'北上');
        say('围巾里夹着北行旧车票','背面写着「纳尔维克 · NARVIK」。点「北上」去坐夜车。');
      }
      point('scarf','长椅上的红围巾',.137,.787,ticket);
      point('cake','露营灯边的蛋糕盒',.699,.827,function () {
        cake=!cake;found('c21');
        say('秘密基地 · 流萤',cake?'「我把看得见两颗星星的位置留给你啦。」盒子里还有一块橡木蛋糕卷，两把叉子。':'折好盒盖，萤火虫又一只只亮了起来。');
        api.draw();
      });
      point('lake','糸守湖倒影',.50,.730,function () {lookout(false);});
      point('telescope','天文望远镜',.83,.562,function () {lookout(true);});
      point('camera','露营灯旁的快门线',.78,.841,takePhoto);
      api.tool('star','彗星',function () {lookout(false);});
      api.tool('scope','流星雨',function () {lookout(true);});
      photo=api.tool('photo','拍照',takePhoto);
      var north=api.tool('train',has('bag-north')?'北上':'车票',function () {
        if (has('bag-north')) api.travel('narvik');
        else ticket();
      });
    }
    if (place!=='summit') api.tool('bag','背包',api.bag);
    if (place==='summit') api.tool('drive','下山',function () {api.go('road');});
    else api.tool('pier','码头',pier);
    api.tool('pin','',function () {api.cycle(1);},'下一个物件');

    function draw(t) {
      if (!c) return;
      c.clearRect(0,0,1200,471);
      if (place==='road') {
        onRoad(c,t,local);
        if(starMap) {
          c.save();c.strokeStyle='#fddea7a6';c.lineWidth=1.2;c.beginPath();
          [[189,134],[231,97],[277,114],[331,63],[390,89],[458,57],[525,73]].forEach(function (p,i) {
            c.lineTo(p[0],p[1]);c.fillStyle='#fce1ac';c.fillRect(p[0]-3,p[1]-3,6,6);
            c.fillRect(p[0]-1,p[1]-5,2,10);c.fillRect(p[0]-5,p[1]-1,10,2);
          });
          c.stroke();c.restore();
        }
      }
      else if (place==='beacon') lantern(c,t,signalAt===null?-1:t-signalAt);
      else {
        // Starting with motion off selects a still. Pausing mid-flight keeps the current frame.
        if (!api.still() && stillFrame) { start=t-.74*9; stillFrame=false; }
        var fixed=stillFrame||snapshot;
        var progress=fixed ? .74 : (t-start)/9;
        nightLake(c,fixed?3.7:t,progress,rain,sky,snapshot);
        c.save();c.translate(837,392);
        c.fillStyle='#12132caa';c.fillRect(-41,8,71,6);
        c.fillStyle='#ac8063';c.fillRect(-27,-6,54,17);
        c.fillStyle='#ffe5bc';c.fillRect(-27,-8,54,5);c.fillRect(-20,-3,6,13);
        c.fillStyle='#964b57';c.fillRect(-6,-9,5,20);
        if(cake) {
          c.fillStyle='#d7a46c';c.fillRect(-23,-21,38,17);
          c.fillStyle='#f4c882';c.fillRect(-8,-24,30,19);
          c.strokeStyle='#ffefc3';c.lineWidth=2;c.beginPath();
          for(var k=0;k<36;k++)c.lineTo(11+.23*k*Math.cos(k*.33),-14+.23*k*Math.sin(k*.33));
          c.stroke();
        }
        for(var j=0;j<14;j++) {
          c.globalAlpha=.59+.4*Math.sin(j+t*2);c.fillStyle='#fff09f';c.shadowBlur=8;c.shadowColor='#fad364';
          c.fillRect(75*Math.sin(j*2.85+t*.28),-36+32*Math.sin(j+t*.42),2.6,2.6);
        }
        c.restore();
      }
    }
    return {draw:draw,watch:function (panel,back) {return watchTide(panel,back,api);}};
  };
}());
