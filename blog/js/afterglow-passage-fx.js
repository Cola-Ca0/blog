/* Two long-distance trips. Isolated from the radio and silent until a user gesture. */
(function () {
  'use strict';
  var tau=Math.PI*2,sin=Math.sin,cos=Math.cos;
  function random(seed) {
    return function () {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function ease(x) {
    x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);
  }

  // Independent stereo textures, with a shared slow swell and a short
  // crossfade over the seam. No timers, downloads or processing on each frame.
  function texture(ctx,kind) {
    var rate=16000,launch=kind==='launch',fire=kind==='cabin',bay=kind==='narvik';
    var front=kind==='front', incident=kind==='incident'||kind==='liftoff';
    var count=rate*(incident?26:launch?13:15),overlap=launch||incident?0:rate/4;
    var buffer=ctx.createBuffer(2,count,rate);
    for(var ch=0;ch<2;ch++) {
      var data=buffer.getChannelData(ch),r=random(735+ch*71);
      var low=0,mid=0,high=0,deep=0,pop=0,phase=0,gust=0;
      for(var i=0;i<count+overlap;i++) {
        var t=i/rate,n=r()*2-1,out;
        low+=.029*(n-low);mid+=.13*(n-mid);high+=.41*(n-high);deep+=.006*(low-deep);
        if(i%32===0)gust=.59+.22*sin(1.36*t)+.13*sin(2.75*t+ch*.41)+.06*sin(8.5*t);
        if(front) {
          var engine=sin(t*11.2+ch*.24),whirl=.58+.28*sin(t*1.6);
          phase+=tau*(68+9*gust+ch*1.1)/rate;
          out=(.95*deep+.47*low+.1*mid+.052*high)*(.35+whirl)+.035*sin(phase)*engine*engine;
        } else if(incident) {
          var rush=t-2.5-ch*.16,shot=t-3.42,roof=t-8.47,blast=t-14.22;
          var fly=1/(1+2*rush*rush);
          phase+=tau*(110+103/(1+Math.exp(3*rush))+7*gust)/rate;
          out=fly*(.081*sin(phase)+1.18*low+.21*mid);
          if(t<.52)out+=(.23*high+.11*mid+.074*sin(4400*t))*ease(1-t/.52);
          if(shot>0)out+=Math.exp(-shot*2.4)*(.33*mid+2*low+2.1*deep);
          if(roof>0)out+=Math.exp(-roof*.82)*gust*(.39*mid+2.6*low+4*deep);
          if(blast>0) {
            var crash=kind==='incident';
            var wave=crash?Math.exp(-blast*.72):ease(blast/2)*ease((10-blast)/7);
            out+=wave*(2.27*deep+1.13*low+.24*mid+.085*sin(tau*blast*(72-3*blast)));
            var ground=blast-2.68;
            if(crash&&ground>0)out+=Math.exp(-ground*1.82)*(.39*mid+1.9*low+2.63*deep);
          }
          out=Math.tanh(out);
        } else if(launch) {
          var beat=Math.floor(t),a=t-beat;
          var freq=beat===3?880:587;
          out=beat<=3 && a<.4 ? .095*sin(tau*freq*a)*ease(a/.011)*Math.exp(-a*15) : 0;
          // Low sound reaches the observation deck a little after lift-off.
          var pass=ease((t-3.35)/2.4)*ease((12.9-t)/6.3);
          phase+=tau*(82-3*t+1.9*sin(t*5.7))/rate;
          out+=pass*(1.5*deep+.72*low+.12*mid+.052*sin(phase))*(.62+.38*gust);
        } else if(fire) {
          if(r()<.00052)pop=.055+.48*r()*r();
          pop*=.994;
          out=.28*low+.028*mid+.018*high+pop*(high+.33*n);
        } else if(bay) {
          // A whistle above the water, dry snow hissing in the foreground.
          phase+=tau*(312+28*gust+ch*.69)/rate;
          out=(.47*low+.046*high+.015*gust*sin(phase))*gust+.038*mid;
        } else {
          var foam=.5+.5*sin(t*1.06+ch*.24);
          out=(.43*low+.14*mid)*gust+.083*(high-mid)*foam*foam;
        }
        if(i<count)data[i]=out;
        else data[i-count]+=(out-data[i-count])*(1-(i-count)/overlap);
      }
    }
    return buffer;
  }
  window.afFarSound=function (scoreUrl,recordingUrl) {
    var ctx,ready=false,closed=false,buffers={},master,ambient,flight,scene,age=-1,storm=false,volume=0;
    var worker,stereo,score,position=0,frameAge,request;
    function releaseWorker() {
      if(!worker)return;
      worker.onmessage=worker.onerror=worker.onmessageerror=null;
      worker.terminate();worker=null;
    }
    function renderScore() {
      if(closed || !scoreUrl || !window.Worker)return;
      try {
        worker=new window.Worker(scoreUrl);
        worker.onerror=worker.onmessageerror=releaseWorker;
        worker.onmessage=function (ev) {
          if(!worker || closed)return;
          releaseWorker();
          var data=ev.data;
          if(!data || !data.left || !data.right || data.left.length!==data.right.length)return;
          stereo=data;update();
        };
      } catch(e) {releaseWorker();}
    }
    // The local recording and the generated fallback share the film clock.
    // Decode off the live audio graph, which stays closed until a gesture.
    async function prepareRecording() {
      try {
        request=new AbortController();
        var res=await fetch(recordingUrl,{signal:request.signal,mode:'same-origin'});
        if(!res.ok)throw new Error('Recording unavailable');
        var bytes=await res.arrayBuffer();
        if(closed)return;
        var decoder=new OfflineAudioContext(2,1,44100);
        var track=await decoder.decodeAudioData(bytes);
      } catch(e) {
        renderScore();
        return;
      } finally {
        request=null;
      }
      if(closed)return;
      buffers.score=track;
      update();
    }
    if(recordingUrl)prepareRecording();
    else renderScore();
    function prepareScore() {
      if(!stereo)return;
      try {
        var buffer=ctx.createBuffer(2,stereo.left.length,stereo.rate);
        buffer.getChannelData(0).set(stereo.left);
        buffer.getChannelData(1).set(stereo.right);
        buffers.score=buffer;
      } catch(e) { /* Keep the existing soundscape on unsupported devices. */ }
      stereo=null;
    }
    function impacts(buffer) {
      // Short metallic transients in the failure take, printed into its cached track.
      var rate=buffer.sampleRate,cuts=window.afFront.cuts;
      for(var ch=0;ch<2;ch++) {
        var data=buffer.getChannelData(ch),noise=random(2042+ch);
        for(var j=0;j<cuts.length;j++) {
          var at=Math.round(cuts[j].at*rate),hz=97+7*j+ch;
          for(var i=0;i<.48*rate;i++) {
            var t=i/rate,p=t*tau*hz;
            var hit=(.19*sin(p)+.075*sin(p*3.87))*Math.exp(-t*14)+(noise()-.5)*.32*Math.exp(-t*51);
            data[at+i]+=hit*ease(t/.003)*(1-Math.abs(data[at+i]));
          }
        }
      }
    }
    function level(track,value,seconds) {
      if(track.value===value)return;
      var p=track.gain.gain,now=ctx.currentTime;
      p.cancelScheduledValues(now);p.setValueAtTime(p.value,now);
      p.linearRampToValueAtTime(value,now+seconds);track.value=value;
    }
    function start(kind,offset) {
      var source=ctx.createBufferSource(),gain=ctx.createGain();
      if(!buffers[kind]) {
        buffers[kind]=texture(ctx,kind);
        if(kind==='incident')impacts(buffers[kind]);
      }
      source.buffer=buffers[kind];source.loop=kind!=='launch'&&kind!=='incident'&&kind!=='liftoff'&&kind!=='score';
      gain.gain.value=0;source.connect(gain);gain.connect(master.gain);
      source.onended=function () {source.disconnect();gain.disconnect();};
      var now=ctx.currentTime;
      source.start(now,offset);
      return {kind:kind,gain:gain,source:source,since:now-offset,value:0};
    }
    function stop(track,fade) {
      if(!track)return;
      level(track,0,fade);track.source.stop(ctx.currentTime+fade);
    }
    function stopScore() {
      if(!score)return;
      position=ctx.currentTime-score.since;
      stop(score,.025);score=null;
    }
    function syncScore() {
      prepareScore();
      if(!buffers.score)return;
      // Follow the film clock across cuts. With motion reduced the clock is
      // frozen, so only the audio clock advances the cue between pauses.
      var elapsed=age>=0?age:score?ctx.currentTime-score.since:position;
      if(elapsed>=buffers.score.duration) {
        stopScore();position=buffers.score.duration;return;
      }
      if(score && age>=0 && (age<score.age || Math.abs(ctx.currentTime-score.since-age)>.35))stopScore();
      if(!score)score=start('score',elapsed);
      score.age=age;level(score,.74,.05);
    }
    function silence() {
      if(master)level(master,0,.016);
      stopScore();
      stop(ambient,.018);stop(flight,.018);ambient=flight=null;
    }
    function update() {
      if(!ready || closed)return;
      if(!volume || !scene || document.hidden) {silence();return;}
      level(master,volume,.018);
      if(!ambient || ambient.kind!==scene) {
        stop(ambient,.24);ambient=start(scene,0);
      }
      var front=scene==='front',sound=front?(storm?'incident':'liftoff'):'launch';
      if(front)syncScore();
      level(ambient,score ? .65 : !front&&storm && scene!=='cabin'?1.48:1,.18);
      if((scene!=='orbital' && !front) || age<0 || age>=(front?26:13)) {
        stop(flight,.075);flight=null;return;
      }
      // Keep one countdown, even when mix is called on every animation frame.
      if(!flight || flight.kind!==sound || age<flight.age || (age!==flight.age && Math.abs(ctx.currentTime-flight.since-age)>.45)) {
        stop(flight,.02);flight=start(sound,age);
      }
      flight.age=age;
      level(flight,score ? .84 : 1,.012);
    }
    function dispose() {
      if(closed)return;
      closed=true;
      document.removeEventListener('visibilitychange',update);
      window.removeEventListener('pagehide',silence);
      if(request)request.abort();
      releaseWorker();stereo=null;silence();buffers={};
      if(ctx)setTimeout(function () {ctx.close().catch(function () {});},30);
    }
    function enable() {
      var Engine=window.AudioContext||window.webkitAudioContext;
      if(!Engine || closed)return Promise.resolve(false);
      try {
        if(!ctx) {
          ctx=new Engine();
          master={gain:ctx.createGain(),value:0};
          master.gain.gain.value=0;master.gain.connect(ctx.destination);
        }
        return ctx.resume().then(function () {
          if(closed || ctx.state!=='running')return false;
          if(!ready) {
            ready=true;
            document.addEventListener('visibilitychange',update);
            window.addEventListener('pagehide',silence);
          }
          update();return true;
        }).catch(function () {dispose();return false;});
      } catch(e) {dispose();return Promise.resolve(false);}
    }
    function mix(next,value,rough,elapsed,frame) {
      if(scene!==next || (next==='front' && (storm!==!!rough || frame<frameAge))) {
        stopScore();position=0;
      }
      frameAge=frame;
      scene=next==='orbital'||next==='narvik'||next==='cabin'||next==='front'?next:null;
      volume=Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
      storm=!!rough;
      age=Number.isFinite(elapsed)?elapsed:-1;
      update();
    }
    return {enable:enable,mix:mix,dispose:dispose};
  };

  var W=1200,H=471,cache={};
  var ink='#183652',sun='#ffc771',paper='#ffebbc',red='#b03234';
  function layer(w,h) {
    var canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;return canvas.getContext('2d');
  }
  function box(c,col,x,y,w,h) {
    c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w||1),Math.round(h||1));
  }
  function line(c,col,x,y,a,b,n) {
    c.strokeStyle=col;c.lineWidth=n||1;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function ring(c,col,x,y,r,n) {
    c.beginPath();c.arc(x,y,r,0,tau);
    if(n) {c.strokeStyle=col;c.lineWidth=n;c.stroke();}
    else {c.fillStyle=col;c.fill();}
  }
  function gradient(c,x,y,a,b,colors) {
    var g=c.createLinearGradient(x,y,a,b);
    colors.forEach(function (f,i) {g.addColorStop(i/(colors.length-1),f);});return g;
  }
  function label(c,col,s,x,y,size,font) {
    c.font='bold '+size+'px '+(font||'monospace');c.fillStyle=col;c.fillText(s,x,y);
  }
  function rose(c,x,y,r) {
    c.save();c.translate(x,y);c.rotate(.31);
    for(var i=0;i<64;i++) {
      c.rotate(tau/64);
      box(c,'#9aabe198',-1,r-3,1,i%4?5:12);
      if(i%8===0) {
        var h=i%16?r*.95:r*.62;
        c.beginPath();c.moveTo(-8,0);c.lineTo(0,h);c.lineTo(8,0);c.stroke();
        c.lineTo(0,0);c.fillStyle='#a3cad442';c.fill();
      }
    }
    c.restore();
  }
  function chart(cold,w,h) {
    var c=layer(W,H),r=random(92);
    box(c,gradient(c,0,0,W,H,cold?['#162442','#234560','#171a34']:['#182440','#214752','#171b35']),0,0,W,H);
    c.strokeStyle='#8fbfe725';c.lineWidth=1;
    for(var i=-3;i<=10;i++) {
      c.beginPath();
      c.moveTo(i*153,-5);c.quadraticCurveTo(i*120,210,i*136,502);c.stroke();
      c.beginPath();c.moveTo(-5,i*81);c.quadraticCurveTo(603,i*81+80,W,i*81);c.stroke();
    }
    for(i=0;i<58;i++) {
      c.beginPath();
      for(var j=0;j<132;j++) {
        var x=i%2?W-j*4:j*4;
        var y=i*4+18*sin(i*.12+j*.1)+9*cos(j*.145)+3*sin(j*.44)+j*2.15-12;
        c.lineTo(x,y);
      }
      c.strokeStyle=i%8?'#8ad9d312':'#8ad9d333';c.stroke();
    }
    var scale=Math.min(w*.21,h*.2,103)/90;
    [136,1050].forEach(function (x,i) {
      c.save();c.translate(x,w<h?(i?110:354):(i?138:300));
      c.scale(scale*W/w,scale*H/h);
      for(var j=0;j<3;j++)ring(c,'#a5ceef4a',0,0,61+j*25,1);
      rose(c,0,0,87);ring(c,sun,0,0,4);c.restore();
    });
    for(i=0;i<8200;i++)box(c,i%3?'#090f242f':'#f8e6c01c',W*r(),H*r(),1+2*r());
    var g=c.createRadialGradient(600,245,76,600,245,635);
    g.addColorStop(0,'#09132d00');g.addColorStop(1,'#090f2682');box(c,g,0,0,W,H);
    return c.canvas;
  }
  function mountains(c,r) {
    for(var i=0;i<3;i++) {
      for(var x=0;x<180;x++) {
        var y=82+i*13-23*cos(x*.059+1.5*i)-11*cos(x*.123+i*4)-r()*2;
        var height=9+5*sin(x*.087)+4*cos(x*.44)+r()*3;
        box(c,['#bba9c2','#49669e','#254573'][i],x,y,1,137-y);
        box(c,i===2?'#98cddc':paper,x,y,1,height);
        if(x%4)line(c,'#d0dfec7a',x,y+height,x-3,y+height+r()*8);
      }
    }
    box(c,gradient(c,0,132,0,180,['#6998ba','#294470']),0,132,180,48);
    for(i=0;i<82;i++)box(c,'#8af2dc8c',r()*180,135+r()*38,r()*17);
    for(i=0;i<6;i++) {
      x=i*21-4;
      var b=137+i*3;
      box(c,ink,x,b,21,9);box(c,i%2?'#e47350':'#983e47',x,b-13,19,14);
      for(var j=0;j<11;j++) {
        box(c,'#ac4846',x+j,b-12-j,20-2*j);
        box(c,'#f4eee2',x+j-2,b-15-j,4,4);box(c,'#c5d9dc',x+18-j,b-15-j,4,4);
      }
      box(c,sun,x+2,b-10,4,6);box(c,sun,x+11,b-10,5,6);
      for(j=0;j<6;j++)box(c,j%2?'#fb9164ad':'#ffbd698a',x+4+r()*4,b+8+r()*19,4+r()*6);
    }
    for(i=0;i<275;i++)box(c,'#fff0cebd',r()*180,r()*177);
  }
  function shore(c,r) {
    ring(c,paper,66,75,32);
    for(var i=0;i<44;i++)box(c,'#ed805485',r()*156,54+r()*43,r()*31);
    for(i=0;i<180;i++) {
      var y=105+5*sin(i*.094)+5*cos(i*.044)+r()*4;
      box(c,'#584963',i,y,1,120-y);
    }
    box(c,gradient(c,0,113,0,180,['#efa476','#347b85','#1d3e5a']),0,113,180,67);
    for(i=0;i<286;i++) {
      var x=r()*177;
      box(c,Math.abs(x-66)<21?'#ffd682be':'#94dfcc7d',x,114+r()*62,2+r()*10);
    }
    // A tracking dish turned to the rising point of light above the lagoon.
    box(c,ink,127,98,9,27);box(c,ink,118,123,29,6);
    c.save();c.translate(115,79);c.rotate(-.65);
    c.beginPath();c.ellipse(0,0,37,27,0,0,Math.PI);
    c.fillStyle=ink;c.fill();line(c,paper,-37,0,37,0,2);
    line(c,ink,-29,-1,0,-19,2);line(c,ink,29,-1,0,-19,2);
    box(c,ink,-4,-23,8,7);c.restore();
    for(i=0;i<2;i++) {
      x=i?9:148;y=i?89:127;
      c.beginPath();c.moveTo(x+(i?-4:39),180);c.quadraticCurveTo(x+(i?-12:18),y+37,x,y);
      c.lineWidth=5;c.strokeStyle=ink;c.stroke();
      for(var j=0;j<8;j++) {
        var a=j*tau/8;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+cos(a)*24,y+sin(a)*14-20,x+cos(a)*42,y+sin(a)*26+8);
        c.quadraticCurveTo(x+cos(a)*19,y+sin(a)*15-8,x,y);c.fillStyle=ink;c.fill();
      }
    }
    c.beginPath();c.moveTo(150,88);c.quadraticCurveTo(151,43,78,21);
    c.strokeStyle=paper;c.lineWidth=1.5;c.stroke();
    box(c,paper,77,14,2,15);box(c,paper,70,20,16,2);
  }
  function stamp(c,cold,r) {
    c.save();c.translate(34,40);
    box(c,ink,-10,-10,200,200);
    c.globalCompositeOperation='destination-out';
    for(var i=0;i<20;i++) {
      var x=i*10-5;
      ring(c,ink,x,-10,3);ring(c,ink,x,190,3);
      ring(c,ink,-10,x,3);ring(c,ink,190,x,3);
    }
    c.globalCompositeOperation='source-over';
    box(c,paper,-5,-5,190,190);
    c.beginPath();c.rect(0,0,180,180);c.clip();
    box(c,gradient(c,0,0,0,132,cold?['#172d61','#395995','#cf86ad']:['#29768a','#ff9860','#fee3a0']),0,0,180,180);
    if(cold) {
      for(i=0;i<180;i++) {
        var y=46+sin(i*.06)*13+cos(i*.031)*9;
        box(c,gradient(c,0,y-55,0,y,['#70ffce00','#9bffd796']),i,y-55,1,56);
      }
      mountains(c,r);
    } else shore(c,r);
    box(c,ink,0,153,180,27);
    label(c,paper,cold?'NORDLAND':'ORBITAL',9,172,17);
    label(c,sun,cold?'07':'06',144,172,17);
    c.restore();
  }
  var sans='"Segoe UI","Microsoft YaHei",sans-serif';
  function ticket(cold) {
    var c=layer(780,260),r=random(387);
    box(c,gradient(c,0,20,725,202,['#ecc793','#ffedc5','#f6d5a0','#ffeabe','#e6bc8b']),0,0,780,260);
    for(var i=0;i<34;i++) {
      var x=i*24;
      var f=i%2?ink:red;
      line(c,f,x-1,9,x+7,-3,9);line(c,f,x,262,x+8,251,9);
    }
    box(c,ink,0,14,780,2);box(c,ink,0,244,780,2);
    c.lineWidth=.8;
    for(i=0;i<29;i++) {
      c.strokeStyle='#b56b3331';c.beginPath();c.moveTo(230,56+i*4);
      c.bezierCurveTo(384,46+i*5,487,183-i*2,640,99+i*4);c.stroke();
    }
    stamp(c,cold,r);
    label(c,red,'AFTERGLOW   /   AIR MAIL',251,56,17);
    box(c,ink,250,67,342,2);
    label(c,ink,cold?'NARVIK':'ORBITAL',245,130,64,'Georgia,serif');
    label(c,ink,cold?'纳尔维克':'航天发射中心',248,178,36,sans);
    label(c,ink,'SHIOMI',250,227,15);
    var code=cold?'07':'06';
    label(c,ink,'AF',691,69,21);
    label(c,ink,code,665,120,54);
    label(c,red,'ONE WAY',669,147,16);
    for(i=663;i<749;i+=3)box(c,ink,i,164,r()>.55?2:1,35);
    label(c,ink,'A-'+code+'-39',669,221,16);
    box(c,gradient(c,614,0,658,0,['#803d2200','#84442b2b','#fffad656','#fff3bf00']),614,16,44,228);
    for(i=0;i<4900;i++)box(c,i%3?'#89371c24':'#fbefbd66',780*r(),260*r(),r()*3);
    for(i=0;i<470;i++) {
      x=780*r();var y=260*r();
      line(c,'#763a2d2b',x,y,x+6*r()-3,y+6*r()-3,.7);
    }
    c.globalCompositeOperation='destination-out';
    ring(c,ink,637,0,16);ring(c,ink,637,260,16);
    for(i=21;i<243;i+=9)ring(c,ink,637,i,2);
    for(i=0;i<260;i+=5) {
      box(c,ink,0,i,1+r()*3,1+r());box(c,ink,777,i,3+r(),1+r());
    }
    return c.canvas;
  }
  function cancel(cold) {
    var c=layer(222,128),r=random(17);
    c.translate(95,64);
    ring(c,red,0,0,53,4);ring(c,red,0,0,46,1.7);
    for(var i=0;i<31;i++) {
      var a=tau*i/31;
      ring(c,red,42*cos(a),42*sin(a),1.2);
    }
    label(c,red,'P O S T',-24,-23,11);
    label(c,red,'验 讫',-27,8,23,sans);
    label(c,red,cold?'AF 07':'AF 06',-17,30,11);
    box(c,red,-37,-15,74,2);box(c,red,-37,15,74,2);
    for(i=0;i<5;i++) {
      var y=i*9-19;
      c.beginPath();c.moveTo(54,y);
      c.bezierCurveTo(65,y-13,83,y+13,97,y-3);
      c.strokeStyle=red;c.lineWidth=2;c.stroke();
    }
    c.globalCompositeOperation='destination-out';
    for(i=0;i<2600;i++)box(c,'#241e26bd',r()*183-59,r()*113-57,r()*2);
    return c.canvas;
  }
  function plane(c,x) {
    for(var i=325;i<505;i+=10)box(c,i<=x?red:'#9a7554',i,222,6,2);
    ring(c,ink,317,223,5,2);ring(c,red,511,223,6,2);
    c.save();c.translate(x,222);
    c.fillStyle=ink;c.beginPath();
    [[17,0],[12,3],[4,3],[-4,16],[-8,16],[-4,3],[-12,2],[-16,7],[-18,7],[-16,0],
     [-18,-7],[-16,-7],[-12,-2],[-4,-3],[-8,-16],[-4,-16],[4,-3],[12,-3]].forEach(function (p) {
      c.lineTo(p[0],p[1]);
    });
    c.fill();c.restore();
  }
  window.afFarTravel=function (canvas,route,t,still) {
    if(canvas.width!==W)canvas.width=W;
    if(canvas.height!==H)canvas.height=H;
    var cold=route==='narvik',key=cold?'snow':'palm';
    var art=cache[key]||(cache[key]={pass:ticket(cold),seal:cancel(cold)});
    // The travel canvas stretches to the viewport. Compensate both axes so a
    // full ticket, including its stub, fits on a narrow portrait screen.
    var w=canvas.clientWidth||W,h=canvas.clientHeight||H;
    if(art.w!==w || art.h!==h) {
      art.map=chart(cold,w,h);art.w=w;art.h=h;
    }
    var scale=Math.min(w*(w<700 ? .92 : .72)/780,h*.51/260);
    t=still?1:Math.max(0,Math.min(1,t));
    var slide=1-ease(t/.23),strike=ease((t-.56)/.058);
    var impact=sin(Math.PI*ease((t-.591)/.082));
    var c=canvas.getContext('2d');
    c.drawImage(art.map,0,0);
    c.save();c.translate(W/2,H*.49);
    c.scale(scale*W/w,scale*H/h);
    c.translate((w<700?-17:-63)*slide,39*slide+impact*6);
    c.rotate(-.029-.036*slide+.004*impact);
    c.globalAlpha=1-.74*slide;
    c.shadowColor='#0c0d1b9c';c.shadowOffsetY=9;c.shadowBlur=15;
    c.drawImage(art.pass,-390,-130);
    c.shadowColor='transparent';
    c.translate(-390,-130);
    plane(c,345+143*ease((t-.1)/.78));
    if(strike) {
      c.translate(565,186);c.rotate(-.27);
      c.globalAlpha=.89*strike;
      c.drawImage(art.seal,-95,-64);
    }
    c.restore();
  };
}());
