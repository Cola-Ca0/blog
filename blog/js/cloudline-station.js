/* Cloudline · one route, two ways in. The index also works without WebGL. */
(function () {
  'use strict';
  var root=document.documentElement, $=function(s){return document.querySelector(s);};
  var all=function(s){return Array.from(document.querySelectorAll(s));};
  var canvas=$('#cl-world'), overlay=$('#cl-overlay'), sheet=$('.cl-drawer'), theme=$('.cl-themes');
  var sound=$('#cl-sound'), moon=$('#cl-night'), menu=$('#cl-menu'), search=$('#cl-search'), audio=window.CloudlineAudio;
  var dark=root.dataset.night==='1', playing=false, panel=false, lastFocus, filter='', notifyTimer;
  var reduced=matchMedia('(prefers-reduced-motion: reduce)');
  var lab=root.dataset.stop==='lab',city=$('#cl-city'),tripLink=$('[data-trip]'),journey=$('.cl-journey');
  var skyLayer=$('.cl-sky'),poster=$('#cl-print img'),printed=false,opening=true;
  var layers={day:$('#cl-day'), night:$('#cl-night-sky'), city:city};
  var lowPower=navigator.connection?.saveData || navigator.deviceMemory<=4 || navigator.hardwareConcurrency<=4;
  // Only fetch the current sky. Give the next station a head start on departure.
  function scenery(inside) {
    var key=inside?'city':dark?'night':'day', image=layers[key];
    if(!image.hasAttribute('src')){
      image.fetchPriority='high';
      image.onerror=function(){image.onerror=null;image.src=image.dataset.webp;};
      image.src=image.dataset.avif;
    }
    if(printed && poster.getAttribute('src')!==poster.dataset[key])poster.src=poster.dataset[key];
    return image;
  }
  function firstView(){
    if(!opening)return;
    opening=false;
    var first=scenery(lab);
    Promise.allSettled((printed?[first,poster]:[first]).map(function(img){return img.decode();}))
      .then(function(){document.dispatchEvent(new Event('home:ready'));});
  }
  var hasher=$('#cl-hash'), dispatch=$('#cl-dispatch'), atlas=$('#cl-atlas');
  var board=$('#cl-board');
  function clock(){
    var now=new Date(Date.now()+28800000).toISOString().slice(11,16);
    $('#cl-time').textContent=board.querySelector('p time').textContent=now;
    var minutes=Number(now.slice(0,2))*60+Number(now.slice(3));
    var next=minutes+((lab?8:7)-minutes%15+15)%15;
    all('.cl-times time').forEach(function(el,i){
      var time=(next+i*15)%1440;
      el.textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
    });
    if(reduced.matches)wake();
  }
  clock();setInterval(clock,15000);
  function notify(msg) {
    clearTimeout(notifyTimer);
    $('#cl-status').textContent=msg;
    notifyTimer=setTimeout(function(){$('#cl-status').textContent='';},2800);
  }
  function pressed(btn,on) { btn.setAttribute('aria-pressed',String(on)); }
  // One source owns the sound button. The receiver keeps its tuning on the train.
  var fm=window.AfterglowAudio, receiver=$('#cl-receiver'), tuner=$('#cl-tuner'), tuneButton=$('#cl-fm-play');
  var local=$('#cl-fm-local'), issue=$('#cl-discover a'), channel=dark||lab?1:0, radio=false, request=0;
  function showChannel(){
    var preset=$('[data-fm="'+channel+'"]'),active=playing&&radio;
    state.dial={frequency:Number(preset.dataset.frequency),active:active};
    wake();
    all('[data-fm]').forEach(function(btn){pressed(btn,btn===preset);});
    $('.cl-fm-display').style.setProperty('--dial',(Number(preset.dataset.frequency)-86)*5+'%');
    $('.cl-fm-screen strong').textContent=preset.dataset.track;
    $('.cl-fm-screen span').textContent=preset.dataset.frequency+' MHz';
    $('#cl-fm-link').href=preset.dataset.link;
    tuneButton.setAttribute('aria-label',(active?'Pause ':'Play ')+preset.dataset.track);
    tuneButton.querySelector('path').setAttribute('d',active?'M6 4h3v16H6zM15 4h3v16h-3z':'M6 3v18l15-9z');
    tuner.toggleAttribute('data-live',active);
    tuner.title='Afterglow FM (R)'+(active?' · '+preset.dataset.track:'');
    sound.setAttribute('aria-label',radio?'Afterglow FM · '+preset.dataset.track:'Station music');
    local.title=playing&&!radio?'Pause station music':'Play station music';
    pressed(local,playing&&!radio);
  }
  function soundState(on){
    playing=on;pressed(sound,on);
    sound.querySelector('span').textContent=on?(radio?'FM on':'Sound on'):'Sound off';
    showChannel();
    all('.cl-list a[data-section],.cl-entry a').forEach(function(a){
      if(on)a.target='_blank';else a.removeAttribute('target');
    });
  }
  function soundFail(){
    soundState(false);
    if(receiver.open)$('.cl-fm-screen strong').textContent='Unavailable';
    else notify('Sound unavailable in this browser');
  }
  function localFail(){if(!radio)soundFail();}
  function listen(useFM,on){
    var token=++request, old=radio?fm:audio, player=useFM?fm:audio;
    if(playing&&old&&(!on||radio!==useFM))old.pause();
    radio=useFM;
    if(!player)return soundFail();
    soundState(on);
    if(on)player.play(radio?channel:dark).catch(function(){if(request===token)soundFail();});
  }
  sound.onclick=function(){listen(radio,!playing);};
  tuneButton.onclick=function(){listen(true,!playing||!radio);};
  local.onclick=function(){listen(false,!playing||radio);};
  all('[data-fm]').forEach(function(btn){
    btn.onclick=function(){channel=Number(btn.dataset.fm);listen(true,true);};
  });
  tuner.onclick=function(){closeMenus();receiver.showModal();};
  $('#cl-discover button').onclick=tuner.onclick;
  $('#cl-receiver header button').onclick=function(){receiver.close();};
  receiver.onclick=function(e){
    if(e.target!==receiver)return;
    var r=receiver.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)receiver.close();
  };
  window.addEventListener('pagehide',function(){if(playing)listen(radio,false);});
  pressed(moon,dark);
  function setNight(on){
    dark=on;root.dataset.night=on?'1':'0';pressed(moon,dark);
    scenery(lab);
    if(!on&&!lab&&state.weather===3)setWeather(0);
    if(audio)audio.night(on).catch(localFail);
    wake();
  }
  moon.onclick=function(){setNight(!dark);try{localStorage.setItem('cloudline-night',root.dataset.night);}catch(err){}};
  window.addEventListener('storage',function(e){if(e.key==='cloudline-night')setNight(e.newValue==='1');});
  function closeMenus(){theme.open=false;menu.setAttribute('aria-expanded','false');}
  function setWeather(kind){
    state.weather=kind;
    root.dataset.weather=String(kind);
    all('[data-sky]').forEach(function(btn){pressed(btn,Number(btn.dataset.sky)===kind);});
    if(kind===3&&!lab&&!dark)setNight(true);
    wake();
  }
  function departures(){closeMenus();clock();board.showModal();}
  all('[data-board]').forEach(function(b){b.onclick=departures;});
  all('[data-sky]').forEach(function(b){b.onclick=function(){setWeather(Number(b.dataset.sky));board.close();};});
  board.onclick=function(e){
    if(e.target!==board)return;
    var r=board.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)board.close();
  };
  menu.onclick=function(){menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));};
  document.addEventListener('click',function(e){
    if(!e.target.closest('.cl-themes')||e.target.closest('[data-reading-open]'))theme.open=false;
    if(!e.target.closest('#cl-menu'))menu.setAttribute('aria-expanded','false');
  });
  // One return trip per tab. Never persist a search across browser sessions.
  function deskKey(){return window.BLOG_BASE+'/cloudline/desk/'+root.dataset.stop;}
  $('#journal').addEventListener('click',function(e){
    if (!e.target.closest('[data-section],.cl-entry a'))return;
    try{
      sessionStorage.setItem(deskKey(),JSON.stringify({filter:filter,query:search.value,top:sheet.scrollTop,signal:signal,
        view:view,yaw:yaw,pitch:pitch,zoom:zoom,orbit:orbit}));
    }catch(err){}
  });
  function returnToDesk(){
    if(location.hash!=='#journal')return;
    try{
      var saved=JSON.parse(sessionStorage.getItem(deskKey()));
      if(!saved)return;
      sessionStorage.removeItem(deskKey());
      filter=saved.filter;search.value=saved.query;signal=saved.signal||0;applyFilter();
      if(cameras[saved.view]&&[saved.yaw,saved.pitch,saved.zoom].every(Number.isFinite)){
        view=saved.view;yaw=saved.yaw;pitch=saved.pitch;zoom=saved.zoom;orbit=!!saved.orbit;
        controls();
      }
      sheet.scrollTop=saved.top;
    }catch(err){}
  }
  function route(){
    var hash=location.hash;
    var pane=['#journal','#projects','#about'].indexOf(hash)!==-1;
    if(pane&&!panel){lastFocus=document.activeElement;closeMenus();}
    $('.cl-stage').inert=pane;overlay.inert=!pane;
    root.classList.toggle('cl-open',pane);
    all('.cl-dhead nav a').forEach(function(link){
      if(link.hash===hash)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    });
    if(pane){
      if(sheet.dataset.pane!==hash)sheet.scrollTop=0;
      sheet.dataset.pane=hash;$('#cl-close').focus({preventScroll:true});
    } else if(panel&&lastFocus)lastFocus.focus({preventScroll:true});
    panel=pane;
    wake();
  }
  window.addEventListener('hashchange',route);
  // Every point corresponds to one visible, published journal entry.
  var signal=0, points=[], orbitMap=$('.cl-orbits'),selectedLink=$('.cl-entry a');
  function tune(index){
    if(!points.length)return;
    signal=(index+points.length)%points.length;
    var a=points[signal];
    selectedLink.href=a.href;
    selectedLink.textContent=a.querySelector('h3').textContent+' ↗';
    $('.cl-entry small').textContent=a.dataset.section+' · '+(signal+1)+' / '+points.length;
    Array.from(orbitMap.children).forEach(function(btn,i){pressed(btn,i===signal);});
  }
  function plot(){
    if(!lab)return;
    points=all('.cl-list [data-section]:not([hidden])');atlas.hidden=!points.length;
    orbitMap.replaceChildren();
    points.forEach(function(a,i){
      var distance=46*Math.sqrt((i+1)/points.length),angle=2.399963*i;
      var btn=document.createElement('button'),title=a.querySelector('h3').textContent;
      btn.style.left=50+distance*Math.cos(angle)+'%';btn.style.top=50+distance*Math.sin(angle)+'%';
      btn.style.setProperty('--tone',['#65fff1','#bc8cff','#ffb553','#ff82ac'][i%4]);
      btn.title=title;btn.setAttribute('aria-label',title);btn.tabIndex=i===0?0:-1;
      btn.onclick=function(){tune(i);};
      btn.onkeydown=function(e){
        if(!e.key.startsWith('Arrow'))return;
        e.preventDefault();tune(signal+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1));orbitMap.children[signal].focus();
      };
      orbitMap.appendChild(btn);
    });
    tune(signal);
  }
  $('.cl-entry button').onclick=function(){tune(signal+1);};
  function applyFilter(){
    var n=0,key=search.value.trim().toLowerCase();
    all('.cl-list [data-section]').forEach(function(a){
      var visible=(!filter||a.dataset.section===filter)&&(a.textContent+' '+a.dataset.key).toLowerCase().includes(key);
      a.hidden=!visible;if(visible)n++;
    });
    all('.cl-groups button').forEach(function(b){pressed(b,filter===b.dataset.group);});
    $('.cl-count').textContent=n+(n===1?' entry':' entries');
    $('#cl-empty').hidden=!!n;
    plot();
  }
  search.oninput=applyFilter;
  search.onkeydown=function(e){
    var item=$('.cl-list a[data-section]:not([hidden])');
    if(item&&e.key==='Enter')item.click();
    if(item&&e.key==='ArrowDown'){e.preventDefault();item.focus();}
  };
  all('.cl-groups button').forEach(function(b){b.onclick=function(){filter=b.dataset.group;applyFilter();};});
  $('#cl-empty').onclick=function(){search.value='';filter='';applyFilter();search.focus();};

  var gl,render,frame=0,prev=0,trip=null,focus=false,view=0,drag=false,hover=null,orbit=false;
  var yaw=-.795,pitch=.32,zoom=1,pi=Math.PI,tip=$('#cl-tip'),width,height,portrait;
  var state={at:[0,.75,0],yaw:yaw,pitch:pitch,radius:24,sx:0,sy:0,lens:3.27,
    moving:false,night:Number(dark),time:0,train:-.81,over:'',weather:0};
  var stationCameras=[
    ['Platform',-.795,.32,24,0,.75,0],
    ['Windmill',-.43,.16,11.8,-2.53,2.87,-1.46],
    ['Clock tower',.733,.255,12.6,1.16,2.87,-1.3],
    ['Garden',-2.994,.22,7.4,1.76,.97,-2.6],
    ['Viaduct',-.889,.142,14.4,-2.56,1.27,1.46],
    ['Radio',-.28,.355,2.72,-3.65,.995,-.428,true]
  ];
  var labCameras=[
    ['Lab deck',-.575,.397,25.3,0,2.96,-1.55],
    ['Console',-.17,.175,8.43,-1.775,3.19,-3.32],
    ['Atlas',-.485,.172,7.71,1.453,3.73,-1.814],
    ['Servers',-.395,.294,10.74,3.83,3.26,-1.8],
    ['Antenna',-.64,.231,10.55,-2.62,6.61,-5.08]
  ];
  if(issue)labCameras.push(['Graphite',-.24,.18,2.61,-3.87,2.538,-2.84,true]);
  var cameras=lab?labCameras:stationCameras;
  function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
  function wake(){if(render&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
  function size(){
    if(!render || !canvas.clientWidth || !canvas.clientHeight)return;
    width=canvas.clientWidth;height=canvas.clientHeight;portrait=width/height<=1.1;
    var dpi=Math.min(devicePixelRatio||1,lowPower?1.35:2,Math.sqrt((lowPower?1250000:3200000)/(width*height)));
    var w=Math.round(width*dpi),h=Math.round(height*dpi);
    if(canvas.width!==w)canvas.width=w;
    if(canvas.height!==h)canvas.height=h;
    wake();
  }
  function loseHit(){
    state.over='';hover=null;tip.hidden=true;canvas.style.cursor='';wake();
  }
  function controls(){
    root.classList.toggle('cl-focus',focus);
    root.classList.toggle('cl-detail',view!==0||zoom>1.22||orbit);
    root.classList.toggle('cl-trip',trip!==null);
    pressed($('#cl-focus'),focus||trip!==null);
    $('#cl-reset span').textContent=orbit||zoom!==1?'Reset view':cameras[view][0];
    $('#cl-discover').hidden=focus||trip!==null||!cameras[view][7]||orbit||zoom!==1;
    loseHit();
  }
  function go(n){
    view=(n+cameras.length)%cameras.length;
    pitch=cameras[view][2];yaw=cameras[view][1];zoom=1;orbit=false;
    controls();
  }
  all('.cl-mark,#cl-nav a[href="#station"]').forEach(function(a){a.onclick=function(){focus=false;go(0);};});
  function lineURL(href,inside){
    var url=new URL(href);
    if(inside)url.searchParams.set('stop','lab');else url.searchParams.delete('stop');
    return url;
  }
  function selectStop(inside){
    lab=inside;root.dataset.stop=lab?'lab':'station';
    if(!lab&&state.weather===3&&!dark)setNight(true);
    scenery(lab);
    state.lab=lab;state.shift=0;state.night=Number(lab||dark);
    cameras=lab?labCameras:stationCameras;
    document.title="Cola's security blog · Cloudline"+(lab?' · Relay 08':'');
    tripLink.href=lineURL(location.origin+window.BLOG_BASE+'/?theme=cloudline',!lab).href;
    canvas.setAttribute('aria-label',(lab?'Relay 08 laboratory':'Cloudline station')+'. Drag or use arrow keys to orbit. Plus and minus zoom. Home resets the camera.');
    all('.cl-list [data-section]').forEach(function(a){a.href=lineURL(a.href,lab).href;});
    if(audio)audio.lab(lab).catch(localFail);
    city.style.removeProperty('opacity');
    focus=false;go(0);plot();
  }
  function tripEnd(arrived){
    trip=null;
    if(arrived){
      var url=lineURL(location.href,!lab);url.hash='';
      history.pushState(null,'',url.href);
      selectStop(!lab);
      if(audio)audio.arrive();
    }else selectStop(lab);
  }
  function depart(){
    if(trip!==null||panel)return;
    if(audio)audio.depart(lab);
    if(reduced.matches||!render){tripEnd(true);return;}
    scenery(!lab);
    journey.querySelector('span').textContent=lab?'Relay 08':'Station';
    journey.querySelector('strong').textContent=lab?'Station':'Relay 08';
    journey.style.setProperty('--route-progress','0%');
    trip=0;controls();
  }
  tripLink.onclick=function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();depart();
  };
  $('#cl-skip').onclick=function(){if(trip!==null)tripEnd(true);};
  $('#cl-experiment').onclick=function(){window.CloudlineHash.open();};
  document.addEventListener('close',wake,true);
  window.addEventListener('popstate',function(){
    var inside=new URL(location.href).searchParams.get('stop')==='lab';
    if(inside!==lab||trip!==null){
      trip=null;
      if(hasher.open)hasher.close();
      if(dispatch.open)dispatch.close();
      if(postcard.open)postcard.close();
      if(receiver.open)receiver.close();
      if(board.open)board.close();
      selectStop(inside);prev=0;route();
    }
  });
  $('#cl-focus').onclick=function(){
    if(trip!==null){tripEnd(false);return;}
    focus=!focus;controls();
  };
  $('#cl-next').onclick=function(){go(view+1);};
  $('#cl-back').onclick=function(){go(view-1);};
  $('#cl-reset').onclick=function(){go(0);};

  // A local souvenir. Re-render the chosen camera into a clean framebuffer
  // before compositing the sky and the postmark. No screenshot service.
  var postcard=$('#cl-postcard'),preview=postcard.querySelector('canvas'),save=postcard.querySelector('a');
  function photograph(){
    if(!render || postcard.open)return;
    // Freeze the actual crossfade when the shutter fires mid-journey.
    var skies=all('.cl-sky img').map(function(image){
      return {image:image,alpha:Number(getComputedStyle(image).opacity)};
    }).filter(function(layer){return layer.alpha>0 && layer.image.hasAttribute('src');});
    if(skies.some(function(layer){return !layer.image.naturalWidth;})){notify('Waiting for the sky…');return;}
    var w=width, h=height, scale=Math.min(1900/Math.max(w,h),3);
    var border=22, cardWidth=1400, photoW=cardWidth-2*border, photoH=Math.round(h/w*photoW);
    var ctx=preview.getContext('2d'), footer=photoH+border, stampX=cardWidth-159;
    preview.width=cardWidth;preview.height=footer+174;
    ctx.fillStyle='#fcf9ee';ctx.fillRect(0,0,preview.width,preview.height);
    ctx.save();ctx.translate(border,border);
    ctx.beginPath();ctx.rect(0,0,photoW,photoH);ctx.clip();
    var sky=$('.cl-sky').getBoundingClientRect();
    ctx.filter=getComputedStyle($('.cl-sky')).filter;
    skies.forEach(function(layer){
      var image=layer.image;
      var factor=Math.max(sky.width/image.naturalWidth,sky.height/image.naturalHeight);
      var sw=image.naturalWidth*factor,sh=image.naturalHeight*factor;
      var skyOffset=image===city?(sky.width-sw)*.5:portrait?(sky.width-sw)*.5+.22*h-.41*w:(sky.width-sw)*.46;
      ctx.globalAlpha=layer.alpha;
      ctx.drawImage(image,(sky.x+skyOffset)*photoW/w,
        (sky.y+(sky.height-sh)*.5)*photoH/h,sw*photoW/w,sh*photoH/h);
    });
    ctx.globalAlpha=1;ctx.filter='none';
    try {
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      render(Object.assign({},state,{over:''}));
      ctx.drawImage(canvas,0,0,photoW,photoH);
    } finally {size();render(state);}
    ctx.restore();
    var time=new Date(Date.now()+28800000).toISOString();
    var date=time.slice(0,10).replace(/-/g,'.');
    ctx.fillStyle='#123950';ctx.font='italic 78px Georgia,serif';
    ctx.fillText(state.lab?'Relay 08':'Cloudline',55,footer+107);
    if(portrait && !view && !focus && !orbit && trip===null && zoom<=1.22){
      ctx.save();ctx.textAlign='center';ctx.fillStyle='#fff9e7';
      ctx.font='italic 214px Georgia,serif';ctx.fillText(lab?'Relay 08':'Cloudline',cardWidth/2,footer*.246);
      ctx.font='500 37px Consolas,monospace';ctx.fillText('C O L A _ C A O    /    N º  '+(lab?'0 8':'0 7'),cardWidth/2,footer*.246+97);
      ctx.restore();
    }
    ctx.fillStyle='#236881';ctx.font='600 24px "Segoe UI",sans-serif';
    ctx.fillText('H A N G Z H O U    /    '+(trip!==null?'IN TRANSIT':cameras[view][0].toUpperCase()),462,footer+76);
    ctx.font='24px Consolas,monospace';
    ctx.fillText('Cola_CaO   ·   '+date+'    '+time.slice(11,16)+' CST',462,footer+116);
    ctx.translate(stampX,footer+35);ctx.rotate(-.19);
    ctx.strokeStyle=ctx.fillStyle='#bb452b';ctx.lineWidth=4;
    [94,85].forEach(function(r){ctx.beginPath();ctx.arc(0,0,r,0,pi*2);ctx.stroke();});
    ctx.textAlign='center';ctx.font='bold 23px Georgia,serif';ctx.fillText('SKY RAIL',0,-42);
    ctx.beginPath();ctx.moveTo(-78,-29);ctx.lineTo(78,-29);ctx.moveTo(-78,34);ctx.lineTo(78,34);ctx.stroke();
    ctx.font='bold 49px Georgia,serif';ctx.fillText(state.lab?'Nº 08':'Nº 07',0,19);
    ctx.font='bold 18px Consolas,monospace';ctx.fillText(state.lab?'RELAY':dark?'NIGHT':'DAY',0,61);
    save.download=(state.lab?'Relay08-':'Cloudline-')+date+'-'+time.slice(11,19).replace(/:/g,'')+'.png';
    save.href=preview.toDataURL('image/png');
    postcard.showModal();
    window.CloudlineAlbum.open();
  }
  $('#cl-shot').onclick=photograph;
  postcard.onclose=function(){save.removeAttribute('href');preview.width=preview.height=1;wake();};
  postcard.onclick=function(e){if(e.target===postcard)postcard.close();};

  function tick(now){
    frame=0;
    if(!render||document.hidden)return;
    var dt=prev?Math.min(.09,(now-prev)/1000):0;
    var interval=lowPower ? (trip===null ? .04 : .031) : .021;
    if(dt>0 && dt<interval && !drag && !hover && (lowPower||trip===null) && !reduced.matches){wake();return;}
    prev=now;
    var still=reduced.matches,phase=0;
    if(!still)state.time+=dt;
    if(trip!==null){
      trip+=dt;
      if(trip>=8.55||still)tripEnd(true);
      else {
        // In the train's frame the two platforms pass at the same velocity.
        // Both are outside the fog boundary at the midpoint.
        phase=clamp((trip-1.12)/7.31,0,1);
        var crossing=phase*phase*(3-2*phase);
        state.lab=crossing<.5?lab:!lab;
        state.shift=56*(crossing-(crossing<.5?0:1))*(lab?-1:1);
        journey.style.setProperty('--route-progress',crossing*100+'%');
        city.style.opacity=Number(lab?phase<.38:phase>=.38);
      }
    }
    var cam=cameras[view], home=!view && !focus && !orbit && zoom<=1.22;
    var lens=home?(portrait?Math.min(1.98,width/height*3.8):Math.min(3.45,width/height*1.92)):Math.min(3.44,width/height*(view?4.3:3.51));
    if(view>0) lens=Math.min(lens,3.2);
    if(lab&&view===1) lens=Math.min(lens,width/height*3.21);
    var sx=home&&!portrait?(width<640?.435:.365):0, sy=home?(portrait?-.296:-.088):0;
    if(!home&&!focus&&view!==3)sy=-.115;
    if(cameras[view][7]&&height<=500&&width<590)sy=.1;
    var angle=yaw, tilting=pitch, distance=cam[3]/zoom, target=cam.slice(4,7);
    if(lab&&home){
      lens=portrait?Math.min(1.965,width/height*3.68):Math.min(3.28,width/height*1.92);
      sy=portrait?-.32:-.059;
      if(!portrait)sx=width<640?.43:.373;
    }
    if(trip!==null){
      var arc=Math.sin(phase*pi);
      angle=(lab?1:-1)*(.52+arc*.54);tilting=.207+.12*arc;distance=(portrait?18:15.5)-arc*3.16;
      target=[-.81,1.37,1.393];
      sx=0;sy=0;lens=portrait?Math.min(3.2,width/height*4.65):3;
    }
    var speed=still||!dt?1:1-Math.exp(-dt*(drag?21:5.2));
    function ease(old,next){return Math.abs(old-next)<.00015?next:old+(next-old)*speed;}
    var turn=angle-state.yaw;
    state.yaw=ease(state.yaw,state.yaw+Math.atan2(Math.sin(turn),Math.cos(turn)));
    state.pitch=ease(state.pitch,tilting);
    state.radius=ease(state.radius,distance);state.lens=ease(state.lens,lens);
    state.sx=ease(state.sx,sx);state.sy=ease(state.sy,sy);
    state.at=state.at.map(function(v,i){return ease(v,target[i]);});
    var night=dark||(trip===null?lab:lab?phase<.51:phase>.38);
    state.night=still?Number(night):clamp(state.night+dt*(night?1:-1)/.85,0,1);
    state.moving=trip!==null;
    skyLayer.style.transform='translate('+(1.8*Math.sin(state.yaw+.795))+'%,'+(1.1*Math.sin(state.pitch-.32))+'%)';
    if(opening){
      try {render(state,hover);}
      catch(e){console.warn('Using the illustrated station.',e);staticView();return;}
      firstView();
    }else render(state,hover);
    if(hover){showTip(hover);hover=null;}
    if(!still&&!$('dialog[open]')&&(!panel||trip!==null))wake();
  }

  var labels={journal:'Open journal',projects:'View projects',about:'Meet the stationmaster',hash:'Open bit lab',radio:'Signed dispatch',
    fm:'Tune in to Afterglow FM',issue:issue?issue.textContent:'Open journal'};
  function showTip(pos){
    tip.hidden=!state.over||!!drag;
    if(!tip.hidden){
      tip.textContent=state.over==='train'?(lab?'Ride back to Cloudline':'Ride to Relay 08'):lab&&state.over==='journal'?'Article atlas':labels[state.over];
      tip.style.left=clamp(width*pos.x+15,8,width-tip.offsetWidth-10)+'px';
      tip.style.top=Math.max(10,height*pos.y-45)+'px';
    }
    canvas.style.cursor=tip.hidden?'':'pointer';
  }
  function position(e){return {x:e.clientX/width,y:e.clientY/height};}
  var touches=new Map(),pinch=0,changed=false;
  function pinchSpan(){
    var p=Array.from(touches.values());
    return Math.max(1,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y));
  }
  function magnify(v){zoom=clamp(v,.78,view===3?1.22:1.69);controls();}
  function finishOrbit(){
    // Keep the object under the finger during drag. Reframe only on release.
    if(!view && (Math.cos(yaw-cameras[0][1])<.92 || Math.abs(pitch-.32)>.24))orbit=true;
    controls();
  }
  // The scene owns pan and pinch. Do not let a completed flick swallow the
  // next tap on a native navigation button. Links and the drawer stay native.
  canvas.addEventListener('touchstart',function(e){if(e.cancelable)e.preventDefault();},{passive:false});
  canvas.onpointerdown=function(e){
    if(e.button!==0||trip!==null)return;
    if(theme.open||menu.getAttribute('aria-expanded')==='true'){closeMenus();return;}
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    changed=touches.size>1;
    if(changed)pinch=pinchSpan()/zoom;
    drag={x:e.clientX,y:e.clientY,yaw:yaw,pitch:pitch};
    loseHit();
  };
  canvas.onpointermove=function(e){
    if(trip!==null)return;
    if(drag&&touches.has(e.pointerId)){
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(touches.size>1){magnify(pinchSpan()/pinch);return;}
      var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.hypot(dx,dy)>5)changed=true;
      if(changed) {
        yaw=drag.yaw-dx*5.6/Math.min(width,1100);
        pitch=clamp(drag.pitch+dy*2.6/height,.038,1.29);
        wake();
      }
    } else if(!drag && e.pointerType!=='touch'){
      hover=position(e);wake();
    }
  };
  function release(e) {
    if(!touches.delete(e.pointerId))return;
    if(touches.size){
      var p=touches.values().next().value;drag={x:p.x,y:p.y,yaw:yaw,pitch:pitch};return;
    }
    drag=false;
    if(changed)finishOrbit();
    if(e.type==='pointerup'&&!changed&&render){
      render(state,position(e));
      var hit=state.over;loseHit();
      if(hit==='train')depart();
      else if(hit==='hash')$('#cl-experiment').click();
      else if(hit==='radio')$('#cl-sign').click();
      else if(hit==='fm')tuner.click();
      else if(hit==='issue'&&issue)issue.click();
      else if(hit) location.hash=hit;
    }
    wake();
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
  canvas.onpointerleave=loseHit;
  canvas.addEventListener('wheel',function(e){
    if(!e.ctrlKey&&!e.metaKey && trip===null){e.preventDefault();magnify(zoom*Math.exp(-e.deltaY*.0012));}
  },{passive:false});
  canvas.ondblclick=function(){if(!panel)go(0);};
  document.addEventListener('keydown',function(e){
    if(e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]'))return;
    var key=e.key.toLowerCase();
    if(key==='escape'){
      if(panel)location.hash='station';
      else if(theme.open||menu.getAttribute('aria-expanded')==='true')closeMenus();
      else {if(trip!==null)tripEnd(false);focus=false;go(0);}
      return;
    }
    if(document.activeElement===search)return;
    if(trip!==null){
      if(key==='t'||key==='enter'){e.preventDefault();tripEnd(true);}
      if(key==='m')sound.click();
      if(key==='p')$('#cl-shot').click();
      return;
    }
    if(key==='/'){
      e.preventDefault();location.hash='journal';
      setTimeout(function(){route();search.focus();},35);return;
    }
    if(panel)return;
    if(key==='m')sound.click();else if(key==='n'&&!lab)moon.click();
    if(key==='r')tuner.click();
    if(key==='w')departures();
    if(key==='h'&&lab)$('#cl-experiment').click();
    if(key==='d'&&lab)$('#cl-sign').click();
    if(key==='t'){depart();return;}
    if(!render)return;
    if(key==='p')$('#cl-shot').click();
    if(key==='f')$('#cl-focus').click();
    if(key==='home')go(0);
    if(key==='+'||key==='=')magnify(zoom+.15);
    if(key==='-')magnify(zoom-.15);
    if(key.startsWith('arrow')){
      e.preventDefault();
      if(key==='arrowleft')yaw+=.21;
      if(key==='arrowright')yaw-=.21;
      if(key==='arrowup')pitch=clamp(pitch+.12,.038,1.29);
      if(key==='arrowdown')pitch=clamp(pitch-.12,.038,1.29);
      finishOrbit();
    }
  });
  function staticView(){
    render=null;printed=true;root.classList.remove('cl-live','cl-focus','cl-detail');
    focus=false;tripEnd();go(0);tip.hidden=true;
    firstView();
  }
  function init(){
    try {
      gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:true,powerPreference:'low-power'});
      if(!gl)return staticView();
      render=window.CloudlineGL(canvas,gl);
      printed=false;root.classList.add('cl-live');
      size();prev=0;
    }catch(e){console.warn('Using the illustrated station.',e);staticView();}
  }
  canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();staticView();});
  canvas.addEventListener('webglcontextrestored',init);
  // A mobile browser can settle dvh one layout after the window resize.
  // Track the actual stage so hit tests and the WebGL viewport stay in sync.
  if(window.ResizeObserver)new ResizeObserver(size).observe($('.cl-stage'));
  else window.addEventListener('resize',function(){requestAnimationFrame(size);});
  window.addEventListener('pageshow',function(e){
    if(!e.persisted)return;
    try{setNight(localStorage.getItem('cloudline-night')==='1');}catch(err){}
    route();returnToDesk();
  });
  document.addEventListener('visibilitychange',function(){prev=0;wake();});
  reduced.addEventListener('change',wake);
  showChannel();selectStop(lab);route();returnToDesk();init();
})();
