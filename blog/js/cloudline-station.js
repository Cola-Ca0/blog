/* Cloudline · one route, two ways in. The index also works without WebGL. */
(function () {
  'use strict';
  var root=document.documentElement, $=function(s){return document.querySelector(s);};
  var all=function(s){return Array.from(document.querySelectorAll(s));};
  var canvas=$('#cl-world'), overlay=$('#cl-overlay'), sheet=$('.cl-drawer'), theme=$('.cl-themes');
  var sound=$('#cl-sound'), moon=$('#cl-night'), menu=$('#cl-menu'), search=$('#cl-search'), audio=window.CloudlineAudio;
  var dark=root.dataset.night==='1', playing=false, panel=false, lastFocus, filter='', notifyTimer;
  var reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function clock(){
    $('#cl-time').textContent=new Date(Date.now()+28800000).toISOString().slice(11,16);
    if(reduced.matches)wake();
  }
  clock();setInterval(clock,15000);
  function notify(msg) {
    clearTimeout(notifyTimer);
    $('#cl-status').textContent=msg;
    notifyTimer=setTimeout(function(){$('#cl-status').textContent='';},2800);
  }
  function pressed(btn,on) { btn.setAttribute('aria-pressed',String(on)); }
  function soundState(on){
    playing=on;pressed(sound,on);
    sound.querySelector('span').textContent=on?'Sound on':'Sound off';
    all('.cl-list a[data-section]').forEach(function(a){
      if(on)a.target='_blank';else a.removeAttribute('target');
    });
  }
  function soundFail(){soundState(false);notify('Sound unavailable in this browser');}
  sound.onclick=function(){
    if(!audio)return soundFail();
    if(playing){soundState(false);audio.pause();return;}
    soundState(true);audio.play(dark).catch(soundFail);
  };
  pressed(moon,dark);
  function setNight(on){
    dark=on;root.dataset.night=on?'1':'0';pressed(moon,dark);
    if(audio)audio.night(on).catch(soundFail);
    wake();
  }
  moon.onclick=function(){setNight(!dark);try{localStorage.setItem('cloudline-night',root.dataset.night);}catch(err){}};
  window.addEventListener('storage',function(e){if(e.key==='cloudline-night')setNight(e.newValue==='1');});
  function closeMenus(){theme.open=false;menu.setAttribute('aria-expanded','false');}
  menu.onclick=function(){menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'));};
  document.addEventListener('click',function(e){
    if(!e.target.closest('.cl-themes'))theme.open=false;
    if(!e.target.closest('#cl-menu'))menu.setAttribute('aria-expanded','false');
  });
  // One return trip per tab. Never persist a search across browser sessions.
  var deskKey=window.BLOG_BASE+'/cloudline/desk';
  $('.cl-list').addEventListener('click',function(e){
    if (!e.target.closest('[data-section]'))return;
    try{
      sessionStorage.setItem(deskKey,JSON.stringify({filter:filter,query:search.value,top:sheet.scrollTop,
        view:view,yaw:yaw,pitch:pitch,zoom:zoom,orbit:orbit}));
    }catch(err){}
  });
  function returnToDesk(){
    if(location.hash!=='#journal')return;
    try{
      var saved=JSON.parse(sessionStorage.getItem(deskKey));
      if(!saved)return;
      sessionStorage.removeItem(deskKey);
      filter=saved.filter;search.value=saved.query;applyFilter();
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
  function applyFilter(){
    var n=0,key=search.value.trim().toLowerCase();
    all('.cl-list [data-section]').forEach(function(a){
      var visible=(!filter||a.dataset.section===filter)&&(a.textContent+' '+a.dataset.key).toLowerCase().includes(key);
      a.hidden=!visible;if(visible)n++;
    });
    all('.cl-groups button').forEach(function(b){pressed(b,filter===b.dataset.group);});
    $('.cl-count').textContent=n+(n===1?' entry':' entries');
    $('#cl-empty').hidden=!!n;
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
    moving:false,night:Number(dark),time:0,train:-.81,over:''};
  var cameras=[
    ['Platform',-.795,.32,24,0,.75,0],
    ['Windmill',-.43,.16,11.8,-2.53,2.87,-1.46],
    ['Clock tower',.733,.255,12.6,1.16,2.87,-1.3],
    ['Garden',-2.994,.22,7.4,1.76,.97,-2.6],
    ['Viaduct',-.889,.142,14.4,-2.56,1.27,1.46]
  ];
  function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
  function wake(){if(render&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
  function size(){
    if(!render || !canvas.clientWidth || !canvas.clientHeight)return;
    width=canvas.clientWidth;height=canvas.clientHeight;portrait=width/height<=1.1;
    var dpi=Math.min(devicePixelRatio||1,2,Math.sqrt(3200000/(width*height)));
    canvas.width=Math.round(width*dpi);canvas.height=Math.round(height*dpi);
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
    loseHit();
  }
  function go(n){
    view=(n+cameras.length)%cameras.length;
    pitch=cameras[view][2];yaw=cameras[view][1];zoom=1;orbit=false;
    controls();
  }
  all('.cl-mark,#cl-nav a[href="#station"]').forEach(function(a){a.onclick=function(){go(0);};});
  function tripEnd(){
    trip=null;state.train=-.81;
    $('[data-trip]').disabled=false;controls();
  }
  function depart(){
    if(!render||trip!==null)return;
    if(audio)audio.depart();
    if(reduced.matches){
      state.train=state.train< -1?-.81:-6;
      state.moving=true;render(state);
      notify(state.train< -1?'Train 07 · Crossing the viaduct':'Train 07 · Back at the station');wake();return;
    }
    trip=0;$('[data-trip]').disabled=true;controls();
  }
  $('[data-trip]').onclick=depart;
  $('#cl-focus').onclick=function(){
    if(trip!==null){tripEnd();return;}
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
    var skies=all('.cl-sky img'),image=skies[Number(dark)];
    if(!image.naturalWidth){notify('Waiting for the sky…');return;}
    var w=width, h=height, scale=Math.min(1900/Math.max(w,h),3);
    var border=22, cardWidth=1400, photoW=cardWidth-2*border, photoH=Math.round(h/w*photoW);
    var ctx=preview.getContext('2d'), footer=photoH+border, stampX=cardWidth-159;
    preview.width=cardWidth;preview.height=footer+174;
    ctx.fillStyle='#fcf9ee';ctx.fillRect(0,0,preview.width,preview.height);
    ctx.save();ctx.translate(border,border);
    ctx.beginPath();ctx.rect(0,0,photoW,photoH);ctx.clip();
    var sky=$('.cl-sky').getBoundingClientRect();
    var factor=Math.max(sky.width/image.naturalWidth,sky.height/image.naturalHeight);
    var sw=image.naturalWidth*factor,sh=image.naturalHeight*factor;
    var skyOffset=portrait?(sky.width-sw)*.5+.22*h-.41*w:(sky.width-sw)*.46;
    ctx.drawImage(image,(sky.x+skyOffset)*photoW/w,
      (sky.y+(sky.height-sh)*.5)*photoH/h,sw*photoW/w,sh*photoH/h);
    try {
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      render(Object.assign({},state,{over:'',night:Number(dark)}));
      ctx.drawImage(canvas,0,0,photoW,photoH);
    } finally {size();render(state);}
    ctx.restore();
    var time=new Date(Date.now()+28800000).toISOString();
    var date=time.slice(0,10).replace(/-/g,'.');
    ctx.fillStyle='#123950';ctx.font='italic 78px Georgia,serif';
    ctx.fillText('Cloudline',55,footer+107);
    if(portrait && !view && !focus && !orbit && trip===null && zoom<=1.22){
      ctx.save();ctx.textAlign='center';ctx.fillStyle='#fff9e7';
      ctx.font='italic 214px Georgia,serif';ctx.fillText('Cloudline',cardWidth/2,footer*.246);
      ctx.font='500 37px Consolas,monospace';ctx.fillText('C O L A _ C A O    /    N º  0 7',cardWidth/2,footer*.246+97);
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
    ctx.font='bold 49px Georgia,serif';ctx.fillText('Nº 07',0,19);
    ctx.font='bold 18px Consolas,monospace';ctx.fillText(dark?'NIGHT':'DAY',0,61);
    save.download='Cloudline-'+date+'-'+time.slice(11,19).replace(/:/g,'')+'.png';
    save.href=preview.toDataURL('image/png');
    postcard.showModal();
  }
  $('#cl-shot').onclick=photograph;
  postcard.onclose=function(){save.removeAttribute('href');preview.width=preview.height=1;wake();};
  postcard.onclick=function(e){if(e.target===postcard)postcard.close();};

  function tick(now){
    frame=0;
    if(!render||document.hidden)return;
    var dt=prev?Math.min(.09,(now-prev)/1000):0;
    if(dt>0 && dt<.021 && !drag && !hover && trip===null && !reduced.matches){wake();return;}
    prev=now;
    var still=reduced.matches;
    if(!still)state.time+=dt;
    if(trip!==null){
      trip+=dt;
      if(trip>=9.1||still)tripEnd();
      else {
        var phase=clamp((trip-1.15)/7.95,0,1);
        state.train=-.81+(phase<.5?-1:1)*18*Math.pow(2*Math.min(phase,1-phase),2);
      }
    }
    var cam=cameras[view], home=!view && !focus && !orbit && zoom<=1.22;
    var lens=home?(portrait?Math.min(1.98,width/height*3.8):Math.min(3.45,width/height*1.92)):Math.min(3.44,width/height*(view?4.3:3.51));
    if(view>0) lens=Math.min(lens,3.2);
    var sx=home&&!portrait?(width<640?.435:.365):0, sy=home?(portrait?-.296:-.088):0;
    if(!home&&!focus&&view!==3)sy=-.115;
    var angle=yaw, tilting=pitch, distance=cam[3]/zoom, target=cam.slice(4);
    if(trip!==null){
      // Pan with the departing car, cut across the viaduct, then ease home.
      angle=trip<5.1?-.52:-.96;tilting=.207;distance=portrait?18:15.5;
      target=[clamp(state.train,-5.2,4.2),1.37,1.393];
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
    state.night=still?Number(dark):clamp(state.night+dt*(dark?1:-1)/.85,0,1);
    state.moving=trip!==null;
    $('.cl-sky').style.transform='translate('+(1.8*Math.sin(state.yaw+.795))+'%,'+(1.1*Math.sin(state.pitch-.32))+'%)';
    render(state,hover);
    if(hover){showTip(hover);hover=null;}
    if(!still&&((!panel&&!postcard.open)||trip!==null))wake();
  }

  var labels={train:'Depart · Train 07',journal:'Open journal',projects:'View projects',about:'Meet the stationmaster'};
  function showTip(pos){
    tip.hidden=!state.over||!!drag;
    if(!tip.hidden){
      tip.textContent=labels[state.over];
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
    if(e.altKey||e.metaKey||e.ctrlKey||$('#cl-postcard').open)return;
    var key=e.key.toLowerCase();
    if(key==='escape'){
      if(panel)location.hash='station';
      else if(theme.open||menu.getAttribute('aria-expanded')==='true')closeMenus();
      else {if(trip!==null)tripEnd();focus=false;go(0);}
      return;
    }
    if(document.activeElement===search)return;
    if(key==='/'){
      e.preventDefault();location.hash='journal';
      setTimeout(function(){route();search.focus();},35);return;
    }
    if(panel)return;
    if(key==='m')sound.click();else if(key==='n')moon.click();
    if(!render)return;
    if(key==='p')$('#cl-shot').click();
    if(key==='t')depart();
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
    render=null;root.classList.remove('cl-live','cl-focus','cl-detail');
    focus=false;tripEnd();go(0);tip.hidden=true;
  }
  function init(){
    try {
      gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:true,powerPreference:'low-power'});
      if(!gl)return staticView();
      render=window.CloudlineGL(canvas,gl);
      root.classList.add('cl-live');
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
  route();returnToDesk();init();
})();
