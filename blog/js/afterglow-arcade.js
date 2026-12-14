/* Starline · the last train from Akiba. Draw the district once per visit. */
(function () {
  'use strict';
  var ink='#10152f', mint='#8af5e4', gold='#ffcc72', ice='#d8eaf8', rose='#ff8b98';
  var target=140, rail=242, windowSize=.19;
  // The midnight service is a second composition, with syncopated pairs.
  var daytime={
    beats:[2,3,4,5,6.5,7.5,8.5,9.5,11,12,13,14],
    tune:[330,392,494,440,392,330,294,262,330,392,440,523],
    rests:[2,4,5,8,10],goal:8,pace:.60
  };
  var midnight={
    beats:[2,2.75,4,5.5,6.25,7.5,9,10,11.5,12.25,13.5,15,16,17,17.75,19],
    tune:[294,440,587,554,440,370,330,440,294,440,659,587,494,554,440,587],
    rests:[1,3,6,8,9,12,15],goal:10,pace:.56
  };
  function box(c,color,x,y,w,h) {
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function label(c,text,x,y,size,color,align) {
    c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign=align||'center';
    c.fillText(text,x,y);
  }
  function glow(c,x,y,r,color) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    box(c,g,x-r,y-r,r*2,r*2);
  }
  function star(c,x,y,s,color) {
    [1,1,3,9,7,5,7,7].forEach(function (w,i) {
      box(c,color,x-w*s/2,y+(i-4)*s,w*s,s);
    });
    box(c,color===ink?'#ffdfab':ink,x-s,y+2*s,2*s,2*s);
  }
  function skyline() {
    var layer=document.createElement('canvas');
    layer.width=320;layer.height=150;
    var c=layer.getContext('2d'), sky=c.createLinearGradient(0,0,0,94);
    ['#141639','#443a83','#b35997','#fe9771'].forEach(function (color,i) {
      sky.addColorStop(i/3,color);
    });
    box(c,sky,0,0,320,150);
    var i,x,y;
    for (i=0;i<102;i++) {
      x=i*131%320;y=(i*i*17+i*3)%49;
      box(c,'#ffe3de99',x,y,1,1);
      if (i%10===0) {
        box(c,ice,x-1,y,3,1);box(c,ice,x,y-1,1,3);
      }
    }
    glow(c,218,45,42,'#ffaf9980');
    for (y=-18;y<=18;y++) {
      var r=Math.round(Math.sqrt(324-y*y));
      box(c,y>5?'#ffc098':'#ffe2b4',218-r,45+y,2*r+1,1);
    }
    for (i=0;i<14;i++) box(c,'#f390a2a1',153+i*41%90,44+i*7%17,9+i%5*4,1);
    // Rooftops and signs on either side frame the open track.
    for (i=0;i<2;i++) {
      for (x=-3;x<320;x+=i?20:13) {
        var h=(x+4)*53%23+19+(x<69||x>254?18:0)-i*7;
        y=92-h;
        box(c,i?ink:'#473569',x,y,i?19:12,h);
        box(c,i?'#2e254b':'#544171',x+3,y-4,7,5);
        box(c,ink,x+5,y-10,1,8);
        box(c,rose,x+5,y-10,1,1);
        for (var row=y+4;row<89;row+=5) {
          for (var j=2;j<(i?17:11);j+=4) {
            var n=(row*35+j*12+x)%11;
            box(c,n<5?'#645785':n<9?'#ffbb8e':mint,x+j,row,2,2);
          }
        }
        if (i && x%60===17) {
          var neon=x%80===17?mint:rose;
          box(c,neon,x-2,y-3,10,26);box(c,ink,x-1,y-2,8,24);
          [1,0,1].forEach(function (offset,k) {
            box(c,neon,x+offset,y+k*7,5,5);box(c,ink,x+1+offset,y+1+k*7,3,3);
          });
          glow(c,x+2,y+8,17,neon+'53');
        }
      }
    }
    for (x=34;x<320;x+=112) {
      box(c,ink,x,33,3,63);box(c,ink,x-5,37,14,2);box(c,ink,x-3,44,10,2);
      for (j=x===34?-34:0;j<112;j++) {
        var sag=Math.round(6*Math.abs(Math.sin(j*Math.PI/112)));
        box(c,ink,x+j,38+sag,1,1);box(c,ink,x+j,45+sag,1,1);
      }
    }
    box(c,ink,0,91,320,59);
    box(c,'#9b6b92',0,91,320,2);box(c,'#4a4169',0,95,320,1);
    for (x=0;x<320;x+=10) box(c,'#503d60',x,93,4,2);
    return layer;
  }
  function train(c,x,hits) {
    c.save();c.translate(Math.round(x),0);
    for (var i=0;i<3;i++) {
      box(c,ink,0,141,156,39);
      box(c,'#8893bc',5,137,146,6);box(c,'#575579',24,132,38,5);
      for (var k=27;k<59;k+=5) box(c,'#353348',k,133,2,4);
      box(c,'#c0c6d5',3,143,150,31);box(c,'#ea6b48',3,163,150,7);
      for (var j=0;j<4;j++) {
        var u=8+j*37,lit=i*4+j<hits;
        box(c,ink,u,147,28,14);
        box(c,lit?gold:'#32416a',u+2,149,24,10);
        if (lit) glow(c,u+14,154,22,'#ffc46768');
        box(c,lit?'#ffefd1':'#56648a',u+2,149,24,2);
        box(c,'#687088',u+13,149,2,10);
        if (j<3) box(c,'#737c99',u+31,145,2,28);
      }
      for (j=0;j<2;j++) box(c,'#353348',14+j*97,176,31,6);
      if (i===0) {
        box(c,ice,3,164,6,4);glow(c,4,166,22,'#ffe6bba8');
      } else if (i===2) {
        box(c,rose,147,164,6,4);glow(c,152,166,16,'#ff526798');
      }
      c.translate(157,0);
    }
    c.restore();
  }
  function ticket(c,score,song) {
    var won=score>=song.goal,beats=song.beats,late=song===midnight;
    box(c,'#13122b99',0,0,640,300);
    box(c,ink,117,76,406,156);box(c,won?'#ffdfab':'#b3cce6',121,79,398,146);
    for (var i=0;i<12;i++) {
      box(c,ink,120,84+i*12,5,5);box(c,ink,515,84+i*12,5,5);
      box(c,'#614764',394,83+i*12,2,6);
    }
    label(c,late?'AKIBA  /  00:39':'AKIBA  /  LAST TRAIN',259,110,19,ink);
    label(c,won?(late?'零点加演':'星轨车票'):'再试一趟',259,159,34,ink);
    label(c,score===beats.length?'PERFECT RUN':won?'BOARDING PASS':'TRY AGAIN',259,199,20,ink);
    star(c,455,125,5,ink);label(c,score+' / '+beats.length,455,193,22,ink);
  }
  window.afArcade=function (panel,back,api,late) {
    var song=late?midnight:daytime,beats=song.beats,rests=song.rests,tune=song.tune;
    var goal=song.goal,pace=song.pace,spacing=336/beats.length;
    var canvas=panel.querySelector('canvas'),buttons=panel.querySelectorAll('nav button');
    var close=panel.querySelector('header button'),hit=buttons[0],option=buttons[1],note=panel.querySelector('p');
    var motion=matchMedia('(prefers-reduced-motion: reduce)'),manual=api.still(),scene=skyline();
    if(late) {
      var bg=scene.getContext('2d');
      box(bg,'#06103aaa',0,0,scene.width,scene.height);
      for(var j=0;j<85;j++)box(bg,j%4?ice:mint,13+j*67%scene.width,j*43%(scene.height*.53),1,1);
      glow(bg,scene.width*.77,scene.height*.25,26,'#87d4ed77');
      star(bg,scene.width*.77,scene.height*.25,1.6,ice);
    }
    var state='ready',score=0,index=0,elapsed=0,origin=0,frame=0,feedback='',last=-1;
    var audio,level=document.getElementById('af-volume'),earned=api.has && api.has('echo-beat');
    canvas.width=640;canvas.height=300;
    var c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false;
    function sound(pitch) {
      var volume=level && Number(level.value)/100;
      if (!volume || !window.AudioContext) return;
      try {
        if (!audio) audio=new AudioContext();
        var now=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
        osc.frequency.value=pitch;
        gain.gain.setValueAtTime(.001,now);
        gain.gain.exponentialRampToValueAtTime(volume*.12,now+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,now+.26);
        osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.27);
      } catch (_) { /* The visual score also works without audio. */ }
    }
    function paint() {
      c.drawImage(scene,0,0,640,300);
      train(c,manual?84:94-elapsed*8,score);
      box(c,'#10152fbb',0,0,640,46);
      label(c,late?'00:39':'AKIBA',22,31,24,ice,'left');
      for (var i=0;i<beats.length;i++) {
        box(c,i<score?gold:'#4e517b',135+i*spacing,15,spacing-6,15);
        if (i===goal-1) box(c,mint,135+i*spacing,34,spacing-6,3);
      }
      label(c,score+' / '+beats.length,618,32,26,gold,'right');
      if (state==='done') { ticket(c,score,song);return; }
      box(c,'#28385d',0,rail-1,640,3);
      for (i=0;i<640;i+=24) box(c,'#485172',i,rail,4,3);
      var fresh=elapsed-last<.32,lit=fresh && (feedback==='PERFECT'||feedback==='GOOD');
      var color=lit?gold:mint;
      glow(c,target,rail,54,color+'54');
      c.lineWidth=4;c.strokeStyle=color;c.beginPath();c.arc(target,rail,30,0,Math.PI*2);c.stroke();
      box(c,color,target-3,rail-43,6,8);box(c,color,target-3,rail+35,6,8);
      for (i=index;i<beats.length;i++) {
        var x=target+(manual||state==='ready' ? (i-index)*91 : (beats[i]*pace-elapsed)*160);
        if (x>660) break;
        if (manual && rests.indexOf(i)>=0) box(c,ice,x-14,rail-3,28,6);
        else {
          glow(c,x,rail,31,'#ffb36277');star(c,x,rail,4,gold);
          box(c,'#ffefd1',x-4,rail-7,6,6);
        }
      }
      if (state==='paused') label(c,'PAUSE',320,104,32,ice);
      else if (manual) label(c,(index+1)+'/'+beats.length,53,rail+7,21,ice);
      else if (fresh) label(c,feedback,67,rail+7,18,lit?gold:rose);
    }
    function describe() {
      var prize=late?'解锁零点加演':'拿到车票';
      hit.textContent=state==='ready'?'开始游戏':state==='done'?'再来一局':state==='paused'?'继续':'接星星';
      if (state==='playing' || state==='paused') {
        option.textContent=manual?'空一拍':state==='paused'?'重新开始':'暂停';
        note.textContent=manual?'第 '+(index+1)+' 拍是'+(rests.indexOf(index)>=0?'横线，选「空一拍」。':'星星，点按或按空格。'):
          state==='paused'?'末班车在等你。按空格继续。':'星星进光圈时点按或按空格，接住 '+goal+' 颗就能'+prize+'。';
      } else {
        option.textContent=api.still()?'离开':manual?'节奏模式':'逐拍模式';
        if (state==='done') note.textContent='命中 '+score+' / '+beats.length+'。'+(score>=goal?(late?'零点加演已完成，车票上多了一颗星。':'星轨车票已收藏。'):'还差 '+(goal-score)+' 拍就能'+prize+'。');
        else note.textContent=(late?'隐藏曲。':earned?'已收藏星轨车票。':'')+(manual?'逐拍模式。星星点按，横线空一拍，答对 '+goal+' 拍'+(late?'过关。':'领票。'):'星星进光圈时点按或按空格，接住 '+goal+' 颗'+(late?'过关。':'领车票。'));
      }
    }
    function record(ok,result) {
      if (ok) {
        if (!manual || rests.indexOf(index)<0) sound(tune[index]);
        score++;
      }
      feedback=result;last=elapsed;
      if (++index===beats.length) {
        state='done';cancelAnimationFrame(frame);
        if (late && score>=goal) api.found('akiba-midnight-star');
        if (score>=goal && !earned) { earned=true;api.found('echo-beat'); }
      }
      if (manual || state==='done') describe();
    }
    function update() {
      elapsed=(performance.now()-origin)/1000;
      while (index<beats.length && elapsed>beats[index]*pace+windowSize) record(false,'MISS');
    }
    function tick() {
      update();paint();
      if (state==='playing') frame=requestAnimationFrame(tick);
    }
    function run(reset) {
      if (reset) { index=score=elapsed=0;last=-1;sound(262); }
      state='playing';origin=performance.now()-elapsed*1000;
      describe();hit.focus({preventScroll:true});
      if (manual) paint();else tick();
    }
    function pause() {
      if (manual || state!=='playing') return;
      cancelAnimationFrame(frame);state='paused';describe();paint();
      hit.focus({preventScroll:true});
    }
    function tap() {
      if (state!=='playing') { run(state!=='paused');return; }
      if (manual) record(rests.indexOf(index)<0,'');
      else {
        update();
        if (state==='playing') {
          var delta=Math.abs(elapsed-beats[index]*pace);
          if (delta<=windowSize) record(true,delta<.078?'PERFECT':'GOOD');
          else if (delta<.37 && elapsed-last>.31) record(false,'EARLY');
        }
      }
      paint();
    }
    function key(e) {
      if (e.key!==' ' || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
      if (e.target===close || e.target===option || panel.hidden) return;
      e.preventDefault();
      if (!e.repeat) tap();
    }
    function visibility() { if (document.hidden) pause(); }
    function reduced() {
      if (api.still()) { cancelAnimationFrame(frame);manual=true; }
      if (manual && state==='paused') state='playing';
      describe();paint();
    }
    panel.querySelector('h2').textContent=late?'零点加演 · 00:39':'星轨末班车';
    close.setAttribute('aria-label','离开街机');close.onclick=back;
    buttons.forEach(function (b) { b.removeAttribute('aria-pressed'); });
    hit.onclick=tap;
    canvas.onclick=function () { hit.focus({preventScroll:true});tap(); };
    option.onclick=function () {
      if (state==='paused') run(true);
      else if (state==='playing') {
        if (manual) {
          record(rests.indexOf(index)>=0,'');paint();hit.focus({preventScroll:true});
        }
        else pause();
      } else if (api.still()) back();
      else {
        manual=!manual;state='ready';index=score=elapsed=0;last=-1;
        describe();paint();hit.focus({preventScroll:true});
      }
    };
    document.addEventListener('keydown',key);
    document.addEventListener('visibilitychange',visibility);
    motion.addEventListener('change',reduced);
    describe();paint();hit.focus({preventScroll:true});
    return function () {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown',key);
      document.removeEventListener('visibilitychange',visibility);
      motion.removeEventListener('change',reduced);
      if (audio) audio.close().catch(function () {});
      close.onclick=hit.onclick=option.onclick=canvas.onclick=null;
    };
  };
}());
