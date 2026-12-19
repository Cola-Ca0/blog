/* 夜航曲 • four illustrations and their original score load on request only. */
(function () {
  'use strict';
  var movements=[
    ['overture','放学铃','小克','音乐室的钢琴旁，小克正望着手下的琴键。',[
      '你听，刚才那五个音。','窗户开着，最后一个音会跑到哪儿去呢？','要是赶上末班车，记得替我问一声。']],
    ['nighttrain','末班车','大肥鱼','大肥鱼把打了星形孔的车票握在手里。窗外月光铺满海面。',[
      '找到了。卡在检票钳里。','我把它打成了一颗星，正好透一点月光。','下车时，别把它落在座位上。']],
    ['starroad','车顶星图','菲莉娅','菲莉娅坐在旅行车顶，身边是帆布背包，膝上铺着一张星图。',[
      '这里还差一颗。可以借你的车票用一下吗？','把小洞对准那盏灯……好啦！','原来从这儿回家，要经过这么多漂亮的地方。']],
    ['skywhale','鲸与晨光','龙娘','晨光照上海面，菲莉娅举起星灯，和龙娘一起目送星鲸穿过云层。',[
      '嘘。往天上看。','海面上少了一头鲸。','早安。我们来得及看日出。']]
  ];
  var paths={
    play:'M6 4l13 8-13 8Z',pause:'M8 5v14m8-14v14',again:'M4 9a8.5 8.5 0 1 1 .4 7M4 3v6h6',
    close:'M5 5l14 14M5 19L19 5',
    photo:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
    sound:'M9 16V5l11-2v10M9 16c0 4-7 5-7 2s7-5 7-2Zm11-3c0 4-7 5-7 2s7-5 7-2ZM18 18v4m-3-2 3 2 3-2',
    fit:'M3 5h18v14H3zM7 12h10M9 10l-2 2 2 2m6-4 2 2-2 2',
    fill:'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5',
    volume:'M3 10h4l5-5v14l-5-5H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
    mute:'M3 10h4l5-5v14l-5-5H3ZM16 9l6 6m0-6-6 6'
  };
  function stamp(t) {
    var n=Math.max(0,Math.floor(t));
    return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  }
  function el(parent,tag,cls,text) {
    var node=document.createElement(tag);
    if(cls)node.className='anc-'+cls;
    if(text)node.textContent=text;
    parent.appendChild(node);return node;
  }
  function label(node,name) {node.setAttribute('aria-label',name);node.title=name;}
  function icon(node,key,title) {
    label(node,title);
    node.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
  }
  function button(parent,cls,action,text) {
    var b=el(parent,'button',cls,text);b.type='button';b.onclick=action;return b;
  }
  function action(parent,cls,fn,title) {
    var b=button(parent,cls,fn);icon(b,cls,title);return b;
  }
  function range(parent,cls,max,step,name) {
    var input=el(parent,'input',cls);
    input.type='range';input.min=0;input.max=max;input.step=step;label(input,name);return input;
  }
  function wave(blob) {
    var n=blob.left.length,ab=new ArrayBuffer(44+4*n),data=new DataView(ab);
    function ascii(offset,str) {
      for(var i=0;i<str.length;i++)data.setUint8(offset+i,str.charCodeAt(i));
    }
    function word(offset,value) {data.setUint16(offset,value,true);}
    function int(offset,value) {data.setUint32(offset,value,true);}
    ascii(0,'RIFF');int(4,ab.byteLength-8);ascii(8,'WAVEfmt ');int(16,16);
    word(20,1);word(22,2);int(24,blob.rate);int(28,4*blob.rate);word(32,4);word(34,16);
    ascii(36,'data');int(40,4*n);
    for(var i=0;i<n;i++) {
      data.setInt16(44+4*i,Math.round(blob.left[i]*32767),true);
      data.setInt16(46+4*i,Math.round(blob.right[i]*32767),true);
    }
    return new Blob([ab],{type:'audio/wav'});
  }
  function download(blob,name) {
    var url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;link.click();
    setTimeout(function () {URL.revokeObjectURL(url);},45000);
  }

  window.afCinema=function (panel,initial,api) {
    var live=true,fit=false,frame=0,last=0,current=-1,quote=-1,previous=-1,fixed;
    var track={starts:[0,25.669,48.652,75.02],end:104.635,notes:[],first:[0,0,0,0]};
    var position=track.starts[initial],playing=false,anchor=0,seeking=false,carry=false;
    var photos=[],requests=[],broken=[],worker,deadline,source,raw,buffer,ctx,bus,resumeRadio;
    var ready=false,silent=false,hideId=0,startTimer=0,serial=0;
    var home=document.getElementById('af-volume'),lastVolume=Number(home.value)||40;

    var stage=el(panel,'div','stage'),canvas=el(stage,'canvas','screen');
    canvas.setAttribute('role','img');
    var projector=window.afProjection(canvas);
    var status=el(stage,'div','status');status.setAttribute('role','status');
    var notice=el(status,'span'),retry=button(status,'retry',function () {expose(current);},'再试一次');
    var header=el(panel,'header','head'),heading=el(header,'div','title');
    el(heading,'small',null,'AFTERGLOW   /   夜航组曲');
    el(heading,'h2',null,'来得及看日出');
    var actions=el(header,'div','actions');
    var view=action(actions,'fit',function () {
      fit=!fit;icon(view,fit?'fill':'fit',fit?'回到分镜':'看完整画幅');
      panel.toggleAttribute('data-fit',fit);paint(true);
    },'看完整画幅');
    var camera=action(actions,'photo',function () {
      var i=current;
      if(!photos[i])return;
      projector.souvenir(i,position,track,photos,api.still(),function (image) {
        if(!live)return;
        if(image)download(image,'Afterglow-'+movements[i][0]+'.png');
        else warn('相片没能保存。请再试一次。');
      });
    },'保存无字相片');
    var save=action(actions,'sound',function () {
      // Query the current channels only during export. Starting a source can
      // detach earlier channel views, and keeping the worker copy costs 20 MB.
      var pcm=raw || (buffer && {left:buffer.getChannelData(0),right:buffer.getChannelData(1),rate:buffer.sampleRate});
      if(pcm)download(wave(pcm),'Afterglow-Nocturne.wav');
    },'保存整首音乐 · WAV');
    save.disabled=true;
    action(actions,'close',api.close,'退出夜航曲');

    var foot=el(panel,'footer','foot'),verse=el(foot,'div','verse');
    var speaker=el(verse,'span','speaker'),speech=el(verse,'p','line');
    var nav=el(foot,'nav','chapters');
    nav.setAttribute('aria-label','乐章');
    var chapters=movements.map(function (part,i) {
      var b=button(nav,'chapter',function () {jump(track.starts[i]);},part[1]);
      b.title='从「'+part[1]+'」开始';return b;
    });
    var deck=el(foot,'div','deck');
    var play=action(deck,'play',toggle,'播放夜航曲');play.disabled=true;
    play.setAttribute('aria-keyshortcuts','Space K');
    var left=el(deck,'time','elapsed','0:00'),rail=el(deck,'div','rail');
    var trail=el(rail,'canvas','score');trail.width=1600;trail.height=46;
    var glow=el(rail,'canvas','lit');glow.width=1600;glow.height=46;
    var seek=range(rail,'seek',track.end,.01,'夜航曲进度');
    var right=el(deck,'time','length',stamp(Math.round(track.end)));
    var levels=el(deck,'div','level');
    var mute=action(levels,'volume',function () {volume.value=Number(volume.value)?0:lastVolume;mix();},'静音');
    var volume=range(levels,'gain',100,1,'夜航曲音量');
    volume.value=home.value;volume.oninput=mix;
    var message=el(panel,'div','message'),info=el(message,'span');
    info.setAttribute('role','status');
    var renew=button(message,'renew',function () {pause();prepare();},'重试音乐');
    message.hidden=true;renew.hidden=true;
    function warn(text,again) {
      info.textContent=text;renew.hidden=!again;message.hidden=!text;
    }
    function expose(i) {
      if(photos[i]||requests[i])return;
      broken[i]=false;
      var name=movements[i][0];
      requests[i]=api.scenery(name+'Avif').catch(function () {
        if(live)return api.scenery(name+'Webp');
      }).then(function (img) {
        if(live)photos[i]=img;
      },function () {broken[i]=true;}).finally(function () {
        requests[i]=null;
        if(live && current===i)paint(true);
      });
      if(current===i)paint(true);
    }
    function staff() {
      [trail,glow].forEach(function (strip) {
        var p=strip.getContext('2d'),w=strip.width,y=strip.height;
        p.clearRect(0,0,w,y);
        p.fillStyle=strip===trail?'#b0ccdf':'#d4eeff';
        p.fillRect(0,y-5,w,2);
        track.notes.forEach(function (hit,k) {
          var next=track.notes[k+1],bar=(next?next[0]-hit[0]:.93)*w/track.end;
          var x=w*hit[0]/track.end,high=5+(hit[1]-55)*1.22;
          p.fillRect(x,y-7-high,Math.max(2,bar-2),4);
          p.globalAlpha=.44;p.fillRect(x,y-4,2,-high);p.globalAlpha=1;
        });
        track.starts.slice(1).forEach(function (t) {p.fillRect(w*t/track.end,0,3,y);});
      });
    }

    function mix() {
      var n=Number(volume.value);
      if(n)lastVolume=n;
      icon(mute,n?'volume':'mute',n?'静音':'取消静音');
      volume.setAttribute('aria-valuetext',n+'%');
      if(bus)bus.gain.setTargetAtTime(n/100,ctx.currentTime,.013);
    }
    function removeWorker() {
      clearTimeout(deadline);
      if(worker)worker.terminate();
      worker=null;
    }
    function quiet(reason,permanent) {
      removeWorker();silent=ready=true;play.disabled=false;
      warn(reason+' 仍可无声放映。',!permanent);
    }
    function prepare() {
      removeWorker();warn('');ready=silent=false;play.disabled=true;
      if(raw || buffer) {ready=true;play.disabled=false;return;}
      warn('正在调音…');
      try {
        worker=new Worker(api.score);
        worker.onmessage=function (e) {
          if(!live || e.target!==worker)return;
          var data=e.data;
          if(data.starts) {
            track=data;
            track.first=data.starts.map(function (t) {return data.notes.findIndex(function (x) {return x[0]>=t;});});
            seek.max=track.end;
            if(position===0 || Math.abs(position-track.starts[current])<.002)position=track.starts[current];
            right.textContent=stamp(Math.round(track.end));
            staff();paint(true);return;
          }
          removeWorker();raw=data;save.disabled=false;warn('');
          ready=true;play.disabled=false;
          if(!window.AudioContext && !window.webkitAudioContext)quiet('浏览器无法播放，可保存音乐。',true);
        };
        worker.onerror=function (e) {
          if(!live||e.target!==worker)return;
          e.preventDefault();quiet('乐谱没能载入。');
        };
        deadline=setTimeout(function () {quiet('调音超时。');},20000);
      } catch (_) {quiet('乐谱没能载入。');}
    }
    // Keep the selected radio, tape position and homepage volume intact.
    function acquire() {
      if(!silent && !resumeRadio && window.afHoldStation)resumeRadio=window.afHoldStation();
    }
    function stopVoice() {
      if(!source)return;
      var voice=source;source=null;
      var t=ctx.currentTime;
      voice.envelope.gain.cancelScheduledValues(t);
      voice.envelope.gain.setTargetAtTime(0,t,.005);
      voice.node.stop(t+.033);
      voice.node.onended=function () {voice.node.disconnect();voice.envelope.disconnect();};
    }
    function begin() {
      if(!live||document.hidden||!ready||seeking)return;
      clearTimeout(startTimer);
      var ticket=++serial;
      function start() {
        if(!live || ticket!==serial || document.hidden || seeking)return;
        clearTimeout(startTimer);
        if(!silent) {
          var voice=ctx.createBufferSource(),envelope=ctx.createGain();
          voice.buffer=buffer;voice.connect(envelope);envelope.connect(bus);
          var t=ctx.currentTime;
          envelope.gain.setValueAtTime(0,t);
          envelope.gain.linearRampToValueAtTime(1,t+.014);
          voice.start(t,position);source={node:voice,envelope:envelope};anchor=t-position;
          acquire();
        } else anchor=performance.now()/1000-position;
        playing=true;controls();wake();animate();
      }
      function blocked() {
        if(!live || ticket!==serial)return;
        clearTimeout(startTimer);serial++;
        stopVoice();playing=false;controls();quiet('声音启动失败。');
      }
      if(silent) {start();return;}
      try {
        if(!ctx || ctx.state==='closed') {
          var Engine=window.AudioContext||window.webkitAudioContext;
          ctx=new Engine();bus=ctx.createGain();bus.gain.value=Number(volume.value)/100;bus.connect(ctx.destination);
          ctx.onstatechange=function () {
            if(live && playing && !silent && ctx.state!=='running')pause();
          };
        }
        // Some mobile browsers keep resume() pending after an interruption.
        // Ignore that request if the viewer retries or leaves the screening.
        startTimer=setTimeout(blocked,4500);
        ctx.resume().then(start).catch(blocked);
        if(!buffer) {
          var audio=ctx.createBuffer(2,raw.left.length,raw.rate);
          audio.copyToChannel(raw.left,0);audio.copyToChannel(raw.right,1);
          buffer=audio;raw=null;
        }
      } catch (_) {blocked();}
    }
    function clock() {
      return Math.min(track.end,Math.max(0,(source?ctx.currentTime:performance.now()/1000)-anchor));
    }
    function pause() {
      serial++;clearTimeout(startTimer);cancelAnimationFrame(frame);
      if(playing)position=clock();
      playing=false;stopVoice();controls();paint(true);wake();
    }
    function toggle() {
      if(!ready || seeking)return;
      if(playing)pause();
      else {if(position>=track.end-.005)position=0;begin();}
    }
    function jump(at) {
      var run=playing;
      if(run)pause();
      position=Math.max(0,Math.min(track.end,at));
      paint(true);controls();wake();
      if(run && position<track.end)begin();
    }
    function controls() {
      var ended=position>=track.end-.005;
      icon(play,playing?'pause':ended?'again':'play',playing?'暂停夜航曲':ended?'重播夜航曲':'播放夜航曲');
      panel.toggleAttribute('data-playing',playing);
      panel.toggleAttribute('data-ended',ended);
    }
    function paint(force) {
      var id=track.starts.reduce(function (k,t,i) {return t<=position+.0005?i:k;},0);
      var still=api.still(),part=movements[id],at=position-track.starts[id];
      var entry=track.bars?track.bars[id*8+3]-track.starts[id]:8;
      var exit=track.bars?track.bars[id*8+6]-track.starts[id]:17;
      var line=at<entry?0:at<exit?1:2;
      if(id!==current) {
        current=id;force=true;quote=-1;
        canvas.setAttribute('aria-label',part[3]);
        chapters.forEach(function (b,i) {b.setAttribute('aria-pressed',String(current===i));});
      }
      if(force) {
        var noImage=!photos[id];
        status.hidden=!noImage;camera.disabled=noImage;retry.hidden=!broken[id];
        notice.textContent=broken[id]?'这张相片没能打开。':'正在打开相片…';
      }
      if(quote!==line) {
        quote=line;speaker.textContent=part[2];
        speech.textContent=part[4][line];
      }
      if(force||!still||still!==fixed) {
        projector.draw(id,position,track,photos,fit,still);fixed=still;
      }
      var stampNow=position>=track.end-.001?Math.round(track.end):Math.floor(position);
      if(previous!==stampNow) {
        previous=stampNow;left.textContent=stamp(stampNow);
        seek.setAttribute('aria-valuetext',left.textContent+' / '+right.textContent);
      }
      if(!seeking)seek.value=position;
      rail.style.setProperty('--cue',(100*position/track.end).toFixed(3)+'%');
    }
    function animate(now) {
      if(!live||!playing)return;
      if(!now||now-last>=(api.still()?82:31)) {
        last=now||0;position=clock();
        if(position>=track.end) {pause();return;}
        paint(false);
      }
      frame=requestAnimationFrame(animate);
    }

    function grip() {
      if(seeking)return;
      carry=playing;seeking=true;pause();
    }
    function release() {
      if(!seeking)return;
      seeking=false;paint(true);controls();
      if(carry&&position<track.end)begin();
      carry=false;
    }
    seek.onpointerdown=function (e) {if(e.isPrimary&&e.button===0)grip();};
    seek.oninput=function () {
      var n=Number(seek.value);
      if(seeking) {position=n;paint(true);}
      else jump(n);
    };
    seek.onchange=release;
    seek.onpointercancel=seek.onlostpointercapture=release;
    window.addEventListener('pointerup',release);
    function wake() {
      clearTimeout(hideId);panel.removeAttribute('data-quiet');
      if(playing && !api.still())hideId=setTimeout(function () {
        if(live && playing && !seeking && !panel.matches(':has(:focus-visible)'))panel.setAttribute('data-quiet','');
      },4100);
    }
    function keys(e) {
      if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
      wake();
      var k=e.key.toLowerCase();
      if(k==='k' || (k===' ' && (e.target===panel||e.target===play||e.target===seek))) {
        e.preventDefault();if(!e.repeat)toggle();
      } else if((k==='arrowleft'||k==='arrowright')&&e.target!==volume) {
        e.preventDefault();jump(position+(k==='arrowleft'?-5:5));
      } else if(e.target!==volume && (k==='home'||k==='end')) {
        e.preventDefault();jump(k==='home'?0:track.end);
      }
    }
    function visibility() {if(document.hidden)freeze();}
    function freeze() {carry=seeking=false;pause();}
    function resize() {if(live) {projector.size();paint(true);}}
    var observer=new ResizeObserver(resize);
    observer.observe(stage);panel.tabIndex=-1;
    panel.onkeydown=keys;panel.onpointermove=panel.onfocusin=panel.onpointerdown=wake;
    panel.focus({preventScroll:true});
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',freeze);
    controls();mix();staff();resize();prepare();
    expose(initial);movements.forEach(function (_,i) {if(initial!==i)expose(i);});
    return function () {
      live=false;serial++;removeWorker();observer.disconnect();
      clearTimeout(hideId);clearTimeout(startTimer);cancelAnimationFrame(frame);
      stopVoice();
      if(ctx) {
        ctx.onstatechange=null;
        setTimeout(function () {ctx.close().catch(function () {});},58);
      }
      document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('pagehide',freeze);
      window.removeEventListener('pointerup',release);
      panel.onkeydown=panel.onpointermove=panel.onpointerdown=panel.onfocusin=null;
      panel.removeAttribute('tabindex');
      ['playing','quiet','fit','ended'].forEach(function (n) {panel.removeAttribute('data-'+n);});
      projector.dispose();panel.replaceChildren();
      raw=buffer=null;photos.length=0;
      if(resumeRadio)resumeRadio();
    };
  };
}());
