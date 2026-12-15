/* Another Side · the station stays tuned behind this dialog. */
(function () {
  'use strict';
  var places = {
    roof: ['电台天台','ROOFTOP FM',.163,.145,.17,.145],
    room: ['雨夜房间','SIDE B',.20,.465,.17,.465],
    coast:['汐见站','SHIOMI',.513,.465,.50,.465],
    flat: ['合租公寓','AFTER HOURS',.163,.785,.17,.785],
    pier: ['海滨码头','WEST PIER',.832,.465,.83,.465],
    tide: ['水没小镇','HIGH WATER',.476,.145,.50,.145],
    beacon:['海边灯塔','LANTERN ROOM',.795,.145,.83,.145],
    road: ['海滨公路','COAST ROAD',.795,.785,.83,.785],
    summit:['糸守观景台','ITOMORI',.476,.785,.50,.785],
    street:['雨夜街区','NEON CROSSING',.25,.655,.25,.655],
    lane:['电线坂','WIRE HILL',.25,.23,.25,.23],
    shrine:['废楼天台','SUN BREAK',.75,.23,.75,.23],
    vista:['洛圣都','LOS SANTOS',.75,.655,.75,.655],
    records:['唱片店','SIDE 39',.25,.655,.25,.655],
    garage:['停车场','PARKING 404',.25,.23,.25,.23],
    fuel:['谢谢再来','THANK YOU, COME AGAIN',.75,.23,.75,.23],
    duty:['LSPD 休息室','SHIFT CHANGE',.75,.655,.75,.655],
    orbital:['航天发射中心','ORBITAL',.27,.55,.28,.63],
    narvik:['纳尔维克','NARVIK',.73,.35,.72,.25],
    tokyo:['第三新东京市','TOKYO-3',.25,.23,.25,.23],
    liyue:['璃月港','LANTERN RITE',.75,.23,.75,.23],
    lyco:['喫茶リコリコ','LYCORECO',.25,.655,.25,.655],
    akiba:['秋叶原','AKIHABARA',.75,.655,.75,.655],
    school:['海边音乐室','AFTER SCHOOL',.25,.23,.25,.23],
    platform:['现实站','LAST LOCAL',.75,.23,.75,.23],
    dome:['星海天文馆','STAR THEATER',.75,.655,.75,.655],
    park:['海滨乐园','OCEAN LIGHTS',.25,.655,.25,.655],
    mailroom:['港口邮局','WEST PIER POST',.75,.655,.75,.655],
    grove:['林间小径','FERN TRAIL',.25,.23,.25,.23],
    temple:['山间神社','BELL OF RAIN',.75,.23,.75,.23],
    hall:['无名走廊','FLOOR 0',.25,.655,.25,.655]
  };
  var panoramas={
    pier:['seaside',.49,.312],tide:['seaside',.45,.303],
    road:['headland',.49,.27],beacon:['headland',.53,.628],summit:['headland',.5,.5],
    street:['city',.5,.553],lane:['city',.5,.775],shrine:['city',.53,.657],vista:['city',.5,.54],
    records:['nightshift',.5,.38],garage:['nightshift',.5,.42],
    fuel:['nightshift',.5,.468],duty:['nightshift',.5,.434],
    orbital:['far',.665,.665],narvik:['far',.5,.603],cabin:['far',.50,.502],
    tokyo:['geofront',.50,.53],hangar:['geofront',.50,.48],
    liyue:['harbor',.50,.49],lyco:['lyco',.55,.76],akiba:['akiba',.50,.50],
    school:['nightline',.48,.415],platform:['nightline',.49,.372],
    dome:['nightline',.745,.767],park:['nightline',.695,.695],
    mailroom:['trails',.5,.53],hall:['trails',.5,.5],
    grove:['trails',.51,.52],temple:['trails',.5,.56]
  };
  var echoes=['tokyo','liyue','lyco','akiba'];
  function pageFor(id) {
    if (id==='hangar'||echoes.indexOf(id)>=0) return 'echo';
    var region=panoramas[id] && panoramas[id][0];
    return ['city','nightshift','far','nightline','trails'].indexOf(region)>=0 ? region : 'coast';
  }
  var skies = {dusk:'黄昏',night:'夜晚',morning:'清晨'};
  var forecasts = {calm:'晴空',lantern:'天灯',meteor:'流星雨',aurora:'极光',rain:'阵雨'};
  var icons = {
    disc:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M5 12a7 7 0 0 1 7-7m7 7a7 7 0 0 1-7 7',
    bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20a2 2 0 0 0 4 0M12 2v1',
    city:'M2 21h20M4 21V8h6m0 13V3h9v18M13 7h3m-3 4h3m-3 4h3M7 12v1m0 3v1',
    cup:'M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 5V2m5 3V2',
    cat:'M4 10V3l5 4h6l5-4v7a8.5 7.4 0 1 1-16 0M8 12v1m8-1v1m-5 3h2',
    lift:'M2 7l20-5M12 5v5M6 10h12l3 6v5H3v-5zM4 16h16m-8-6v6',
    drive:'M4 10l2-6h12l2 6M3 10h18v9H3zM6 14h3m6 0h3M5 19v3m14-3v3',
    beacon:'M6 21h12l-2-11H8zM7 10h10V6l-5-4-5 4zM3 6h2m14 0h2M10 16h4',
    star:'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6zM19 2v5m-2.5-2.5h5',
    bag:'M4 20V10a8 8 0 0 1 16 0v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM8 21v-7h8v7M9 9h6',
    pier:'M2 13l3 1 4-1 3 1 3-1 4 1 3-1M3 18l3 1 3-1 3 1 3-1 3 1 3-1M6 11l1-6h10l1 6M9 5V2h6v3',
    fish:'M4 5l4 7-4 7 4-3c6 5 12-1 14-4-2-3-8-9-14-4zM17 11h.5',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
    score:'M9 18V6l11-3v12M9 10l11-3M9 18c0 4-7 4-7 1s7-4 7-1Zm11-3c0 4-7 4-7 1s7-4 7-1Z',
    door:'M3 21h18M6 21V3h12v18M14 12h1',
    friends:'M10 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0M2 19v-1a5 5 0 0 1 10 0v1M15 6a3 3 0 1 1 0 6m1 2a5 5 0 0 1 6 5',
    chat:'M21 14a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4zM7 9h10m-10 4h6',
    photo:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
    room:'M3 10l9-7 9 7v11H3zM9 21v-8h6v8',
    sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0',
    cloud:'M5 19a4 4 0 0 1 0-8 6.5 6.5 0 0 1 13-1 4.5 4.5 0 0 1 0 9Z',
    scope:'M3 10l16-7 3 8-17 4zm9 4-4 7m5-7 4 7M14 6l2 6',
    roof:'M3 19h18M5 15h14M7 15l5-13 5 13M10 10l5 4m-1-4-5 4',
    screen:'M2 4h20v13H2zM8 21h8m-4-4v4M7 8l3 2-3 2m6 0h3',
    left:'M20 12H4l7-7m-7 7 7 7',right:'M4 12h16l-7-7m7 7-7 7',
    pin:'M12 2v4m0 12v4M2 12h4m12 0h4M19 12a7 7 0 1 0-14 0 7 7 0 0 0 14 0',
    train:'M5 15V6q0-4 7-4t7 4v9q0 3-3 3H8q-3 0-3-3zm0-4h14M8 14h1m6 0h1M9 18l-3 4m9-4 3 4',
    lens:'M16 16l5 5M18 10a7.5 7.5 0 1 0-15 0 7.5 7.5 0 0 0 15 0'
  };
  function next(obj, key) {
    var keys = Object.keys(obj);
    return keys[(keys.indexOf(key)+1)%keys.length];
  }
  function clamp(v,a,b) { return Math.min(b,Math.max(a,v)); }
  function create(world, load) {
    var $ = function (s) { return world.querySelector(s); };
    var hud = $('.aw-hud'), pan = $('.aw-pan'), film = $('.aw-film'), picture = $('.aw-picture');
    var weather = $('.aw-weather'), points = $('.aw-points'), controls = $('.aw-controls');
    var overlay = $('.aw-overlay'), book = $('.aw-book'), machine = $('.aw-machine'), shore = $('.aw-coast');
    var visit = $('.aw-visit'), cafe = $('.aw-cafe'), files = JSON.parse(world.dataset.files), ratio;
    var bag=$('.aw-bag'), surf=$('.aw-surf'), carriage=$('.aw-carriage'), rail=$('.aw-rail');
    var journal=$('.aw-notes'), welcome=$('.aw-welcome'), closeup=$('.aw-closeup'), cinema=$('.aw-cinema');
    var camera=$('.aw-camera'), shutter=$('[data-act=camera]'), paper=$('.aw-paper'), pixels=$('.aw-pixel');
    var album=$('.aw-album'), cameraSpots=['street','lane','vista','fuel','records','garage','orbital','narvik','cabin'];
    cameraSpots=cameraSpots.concat(echoes,'hangar','road','pier','tide','shrine','beacon','duty',
      'school','platform','dome','park','mailroom','grove','temple','hall');
    // Interiors share a map pin with the surrounding district.
    function stop() { return place==='cabin'?'narvik':place==='hangar'?'tokyo':place; }
    function locationName() { return place==='cabin'?'雪夜木屋':place==='hangar'?'地下机库':places[place][0]; }
    var catHere=false, catAwake=-Infinity, letterHere=false;
    var waveAt=null, tideButton, pixelAt=null, signalAt=null, relay=false, nightCity=false;
    var seaside, trip, service, from, guests, magnification=1;
    var bay=$('.aw-bay'), vista=bay.querySelector('canvas'), portImage, portX=.5;
    var figures,decor,resetDetail;
    // Paint small props at the panorama's density. Never scale the next scene's
    // backing canvas or change the logical coordinates used for hit testing.
    function prepareDetail() {
      if (place==='street' || place==='room') {
        decor=window.afScenery && window.afScenery.gallery({scenery:scenery,still:still,draw:draw});
      }
      if (!['room','street','lane','vista','akiba','fuel','pier','tide'].includes(place))return;
      var layer=place==='room'?weather:surf,w=layer.width,h=layer.height,c=layer.getContext('2d');
      if(!c)return;
      layer.width=w*2;layer.height=h*2;
      // Akiba already derives its own transform from the buffer dimensions.
      if(place!=='akiba')c.scale(2,2);
      resetDetail=function () {layer.width=w;layer.height=h;};
    }
    function releaseDetail() {
      if(decor)decor.dispose();
      if(resetDetail)resetDetail();
      decor=resetDetail=null;
    }
    var listener=$('.aw-listener'),quietAt=0,waiting=false,moonAt=null;
    function wake() {
      if (place!=='roof')return;
      quietAt=tick;
      if(world.hasAttribute('data-quiet')) {
        world.removeAttribute('data-quiet');listener.hidden=true;
        glide=null;
        if(still())draw();
      }
    }
    world.addEventListener('pointerdown',wake,true);
    world.addEventListener('keydown',wake,true);
    function sit(t) {
      var age=t-quietAt-32;
      if(age<-9 || lens!==-1 || loading || drag)return;
      if(!waiting) {
        waiting=true;
        listener.onerror=function () {
          if(listener.src.indexOf('.avif')>=0)listener.src=files.listenerWebp;
        };
        listener.onload=function () {if(world.open&&place==='roof'&&still())draw();};
        listener.src=files.listenerAvif;
      }
      if(age<0)return;
      if(!world.hasAttribute('data-quiet')) {
        world.setAttribute('data-quiet',sky);
        focusScene(width<700 ? .476 : .586,.54,still()?0:3.7);
      }
      window.afLastTrain(weather,age,sky);
      if(age>=4 && listener.naturalWidth && listener.hidden) {
        listener.hidden=false;found('m08');
      }
    }
    function loadFigures() {
      if (!figures) {
        var sheet=new Image();
        sheet.src=files.figures;
        figures=Promise.all([sheet.decode(),load('pixels')]).then(function () {
          window.afFlatFigures(sheet);
        }).catch(function () { figures=null; }); // The native pixel cast is always available.
      }
      return figures;
    }
    var scope = $('.aw-scope'), detail = $('.aw-detail'), pause = $('[data-act=pause]'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
    var key = window.BLOG_BASE + ':afterglow:world:v1', discoveries = new Set(), durable = true;
    var news=window.afEvents(window.BLOG_BASE+':afterglow:evening:v1',found);
    var wishKey=window.BLOG_BASE+':afterglow:wish:v1', temporaryWish;
    function wish(text) {
      if (text===undefined) {
        if (temporaryWish!==undefined) return temporaryWish;
        try {return (localStorage.getItem(wishKey)||'').slice(0,24);}
        catch (_) {return '';}
      }
      try {
        if (text) localStorage.setItem(wishKey,text);
        else localStorage.removeItem(wishKey);
        temporaryWish=undefined;
        return true;
      } catch (_) {temporaryWish=text;return false;}
    }
    // Read again at the moment of sending or opening. A different tab may have
    // delivered a parcel since this room (or the post office) was drawn.
    var mailKey=window.BLOG_BASE+':afterglow:mail:v1', temporaryMail;
    function mail(record) {
      if (!record) {
        if (temporaryMail) return temporaryMail;
        try {
          var saved=JSON.parse(localStorage.getItem(mailKey));
          if (saved && typeof saved.text==='string' && Number.isInteger(saved.number) &&
              saved.number>=0 && saved.number<5 && typeof saved.opened==='boolean') return saved;
        } catch (_) {}
        return null;
      }
      try {
        localStorage.setItem(mailKey,JSON.stringify(record));
        temporaryMail=null;
        return true;
      } catch (_) {temporaryMail=record;return false;}
    }
    var place, sky, air, active, coast, clean, lastFocus, serial = 0, loading = false;
    var tick = 0, last = 0, timer = 0, paused = false, darkAt = null, seed = Math.floor(Math.random()*9999);
    var view = {x:.71,y:.5}, drag, glide, lens = -1, width, height, filmWidth, filmHeight;
    var scenes = [], current = -1;
    function read() {
      try {
        var stored = JSON.parse(localStorage.getItem(key));
        if (!Array.isArray(stored)) return;
        // Another open tab can retune the radio or repeat a wish. Keep its
        // saved order and any discoveries that this tab could not persist.
        var merged=new Set();
        stored.forEach(function (id) {
          if (typeof id === 'string' && /^[a-z0-9-]{1,48}$/.test(id)) merged.add(id);
        });
        discoveries.forEach(function (id) { merged.add(id); });
        discoveries=merged;
      } catch (_) { /* A damaged entry can be replaced on the next discovery. */ }
    }
    // L03 records the first break in the rain. Ringing the bell again changes
    // the weather for this visit, including the cafe and the directions.
    var rainAgain=false;
    function has(id) { return discoveries.has(id) && !(rainAgain && id==='city-clear'); }
    function lastChoice(ids) {
      var index=-1;
      discoveries.forEach(function (id) {
        var next=ids.indexOf(id);
        if (next>=0) index=next;
      });
      return index;
    }
    function count() {
      var names = Object.keys(places);
      return names.filter(has).length+'/'+names.length;
    }
    var headlines={l14:'show','bag-patch':'shift',l03:'sky','tide-bell':'bell','bag-star':'stars'};
    function found(id,retell) {
      if (headlines[id]) news.log(headlines[id]);
      if (has(id) && retell!==true) return;
      read();
      // Only the repeated wish or frequency moves to the end. Place discovery order stays intact.
      if (retell===true) discoveries.delete(id);
      discoveries.add(id);
      try { localStorage.setItem(key,JSON.stringify(Array.from(discoveries))); }
      catch (_) { durable = false; }
      $('#aw-count').textContent = count();
    }
    read();
    window.addEventListener('storage',function (e) {
      if (e.key !== key) return;
      var delivered=has('parcel-sent');
      read();
      if (!delivered && has('parcel-sent') && world.open && place==='room') {
        gift();
        if (!active && !loading) {projection();draw();}
      }
      $('#aw-count').textContent = count();
      if (world.open && active==='map') showPage(book.dataset.zone);
    });
    function caption(title, description) {
      $('.aw-caption strong').textContent = title;
      $('.aw-caption p').textContent = description;
    }
    function label() {
      shutter.hidden=!!trip || cameraSpots.indexOf(place)<0;
      if (trip && trip.shaft) {
        $('#aw-air').textContent='TOKYO-3  /  LIFT';
        $('#aw-place').textContent=trip.far==='hangar'?'下行 · 地下机库':'上行 · 山谷观景台';
        return;
      }
      if (trip && trip.far) {
        $('#aw-air').textContent='AFTERGLOW  /  TRANSIT';
        $('#aw-place').textContent=trip.far==='narvik'?'北行夜车':'海岸支线';
        return;
      }
      if (trip) {
        $('#aw-air').textContent=trip.lift?'SKY LINE  /  02':trip.drive?'PASS  /  07':'SHIOMI LINE  /  01';
        $('#aw-place').textContent=trip.lift?'空中缆车':trip.drive?'穿山隧道':'海上列车';
        return;
      }
      $('#aw-air').textContent = places[stop()][1] + (place==='roof' ? ' / '+skies[sky] : '');
      $('#aw-place').textContent = lens>=0 ? '望远镜' : locationName();
      $('#aw-count').textContent = count();
    }
    function button(parent,title,fn) {
      var el = document.createElement('button');
      el.type = 'button'; el.textContent = title; el.onclick = fn;
      parent.appendChild(el); return el;
    }
    function tool(name,title,fn,hint) {
      var el = button(controls,'',fn);
      if (title) {
        var text = document.createElement('span');
        text.textContent = title; el.appendChild(text);
      }
      el.setAttribute('aria-label',hint||title);
      el.title = hint||title;
      el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>');
      return el;
    }
    function still() { return paused || reduced.matches; }
    function rename(el,text) {
      el.lastChild.textContent=text; el.title=text; el.setAttribute('aria-label',text);
    }
    // Sample held directions, never queue a destination for OS key repeats.
    // If two keys are held the newest wins until released.
    var held = new Map(), direction = 0, animation = 0;
    function steer(key, dir) {
      if (dir) held.set(key,dir);
      else held.delete(key);
      var desired=0;
      held.forEach(function (d) { desired=d; });
      if (desired===direction) return;
      direction=desired;
      if (coast) coast.direction(desired);
    }
    function stopWalking() {
      held.clear();
      steer('',0);
      drag=null;
    }
    window.addEventListener('blur',stopWalking);
    document.addEventListener('keyup',function (e) { steer(e.code||e.key.toLowerCase(),0); });
    function arrow(dir,title) {
      var el=tool(dir<0?'left':'right','',function (e) {
        if (!e.detail && coast) coast.step(dir);
      },title);
      var down=null;
      el.onpointerdown=function (e) {
        if (!e.isPrimary || e.button!==0 || loading) return;
        el.setPointerCapture(e.pointerId);
        down=performance.now();
        if (!still()) steer('touch',dir);
      };
      el.onpointerup=function () {
        if (down===null) return;
        var tap=still() || (held.has('touch') && performance.now()-down<145);
        down=null;
        steer('touch',0);
        if (tap && coast && !active && !loading) coast.step(dir);
      };
      el.onlostpointercapture=el.onpointercancel=function () {
        down=null; steer('touch',0);
      };
      el.oncontextmenu=function (e) { e.preventDefault(); };
    }
    function applyMotion() {
      stopWalking();
      pause.hidden = reduced.matches;
      pause.title = paused ? '继续动效' : '暂停动效';
      pause.setAttribute('aria-label',pause.title);
      pause.querySelector('path').setAttribute('d',paused ? 'M6 4l13 8-13 8z':'M8 5v14m8-14v14');
      refresh();
    }
    function projection() {
      if (trip || place==='coast' || !place) return;
      var zoom = lens>=0 ? 4.6 : magnification;
      // A wide display can show all four roommates and the items at both ends.
      var minHeight = seaside ? height*(width<700 ? .68 : panoramas[place][0]==='seaside' ? .86 : .80) : place==='flat' ? height*.78
        : Math.min(height,Math.max(width*.67,height*.78));
      var baseHeight=Math.max(width/ratio,minHeight);
      // Include both halves of the picnic box even on a narrow screen.
      if(place==='summit' && zoom>1)zoom=Math.min(zoom,Math.max(1,width*7.16/(baseHeight*ratio)));
      filmHeight=baseHeight*zoom;
      filmWidth = filmHeight * ratio;
      film.style.height = filmHeight+'px';
      film.style.width = filmWidth+'px';
      var top = lens>=0 ? clamp(height/2-view.y*filmHeight,height-filmHeight,0) : (height-filmHeight)*.45;
      if (seaside) top=filmHeight>height ? clamp(height/2-view.y*filmHeight,height-filmHeight,0) : (height-filmHeight)*.39;
      if (place==='summit') {
        // Leave room for the lower caption and controls when looking down at the deck.
        var margin=height<500?51:width<700?Math.min(height*.31,180):Math.min(height*.16,95);
        // The open ribbon reaches slightly below the base. Reserve both lines
        // of the caption when the camera pushes in, including short windows.
        margin+=clamp((magnification-1)*1.7,0,1)*(height<500?41:width<700?2:height>width?66:43);
        top=Math.min(top,height-margin-.927*filmHeight);
      }
      if (place==='pier') {
        // Keep the shell on the quay within reach, even on very wide displays.
        var shoreLimit=controls.getBoundingClientRect().top-25-seaside.quay*filmHeight;
        top=filmHeight>height ? clamp(height/2-view.y*filmHeight,Math.min(height-filmHeight,shoreLimit),0)
          : Math.min(top,shoreLimit);
      }
      var left = clamp(width/2-view.x*filmWidth,width-filmWidth,0);
      film.style.transform = 'translate3d('+left+'px,'+(top-height/2)+'px,0)';
      if (!bay.hidden) positionBay();
    }
    function focusScene(x,y,duration,zoom) {
      if (duration && drag) return;
      zoom=zoom || magnification;
      if (duration && !still() && (filmWidth>width+1 || zoom!==magnification)) {
        glide={at:tick,from:view.x,top:view.y,x:x,y:y,seconds:duration,scale:magnification,zoom:zoom};
      } else {
        glide=null;magnification=zoom;view={x:x,y:y||.5};projection();
      }
    }
    function draw() {
      if (!place || !world.open) return;
      if (glide && !trip) {
        var u=clamp((tick-glide.at)/glide.seconds,0,1),ease=u*u*(3-2*u);
        view.x=glide.from+(glide.x-glide.from)*ease;
        view.y=glide.top+(glide.y-glide.top)*ease;
        magnification=glide.scale+(glide.zoom-glide.scale)*ease;
        if (u>=1) glide=null;
        projection();
      }
      drawScene();
      var duration=nightCity?5:9;
      if (signalAt!==null && tick-signalAt>=duration) signalAt=null;
      world.toggleAttribute('data-signal',signalAt!==null);
      if (trip || coast || lens>=0 || place==='flat') { pixels.hidden=true; return; }
      if (signalAt!==null) {
        var age=tick-signalAt;
        window.afSignal((place==='street'?surf:weather).getContext('2d'),place,tick,
          still()?1:clamp(Math.min(age*2,duration-age),0,1),nightCity);
      }
      if (pixelAt!==null) pixelFrame();
    }
    function drawScene() {
      if (!place || !world.open || place==='flat') return;
      if (trip) { trip.draw(); return; }
      if (seaside) {
        seaside.draw(tick);
        points.hidden=!!seaside.hold;
        if (guests) guests(tick);
        return;
      }
      if (coast) { coast.draw(tick,still()); return; }
      var tide=0;
      if (waveAt!==null) {
        var dt=tick-waveAt;
        tide=still()?1:clamp(Math.min(dt/4,(19-dt)/4),0,1);
        if (dt>=19) {
          waveAt=null;
          if (tideButton) rename(tideButton,'看潮');
        }
      }
      if (lens===0 && !bay.hidden) {
        window.afBay(vista,portImage,sky,air,tick,darkAt!==null,tide);
        return;
      }
      var age=darkAt===null ? -1 : still()?4:tick-darkAt;
      var moon=moonAt===null?null:still() ? .44 :(tick-moonAt)/4.7;
      if(moon>1)moonAt=moon=null;
      window.afWeather(weather,place==='room'?'sideb':sky,air,tick,seed,age,picture,lens,tide,moon);
      if(place==='roof'&&lens===-1)sit(tick);
      if (place==='room') {
        var c=weather.getContext('2d');
        if (catHere && c) window.afHousecat(c,tick,tick-catAwake,still());
        if (decor && (letterHere || has('parcel-sent'))) {
          var mailArt=decor.picture('letterset');
          if (letterHere) window.afEnvelope(c,mailArt);
          if (has('parcel-sent')) window.afEnvelope(c,mailArt,true);
        }
      }
    }
    function pixelFrame() {
      var dt=tick-pixelAt;
      if (dt>=5) { pixelAt=null; pixels.hidden=true; return; }
      var pen=pixels.getContext('2d');
      if (!pen || !picture.naturalWidth) return;
      var h=still()?100:Math.round(140-60*Math.min(1,dt,5-dt));
      if (pixels.height!==h) { pixels.width=Math.round(h*ratio); pixels.height=h; }
      pen.drawImage(picture,0,0,pixels.width,h);
      pen.drawImage(seaside?surf:weather,0,0,pixels.width,h);
      pixels.style.opacity=still()?1:clamp(Math.min(dt,5-dt)*1.6,0,1);
      pixels.hidden=false;
    }
    function pixelEcho() {
      if (!place || coast || trip || lens>=0 || place==='flat' || loading || active) return;
      if (pixelAt!==null) {
        pixelAt=null; pixels.hidden=true;
        caption('信号恢复','远处的灯又散开了。');
      } else {
        pixelAt=tick; news.log('pixels');
        caption('像素回声',still()?'再按一次，回到原来的画面。':'信号绕了一圈才回来，海风把画面吹成了小方格。');
      }
      draw();
    }
    function signal() {
      signalAt=tick; news.log('wire');
      relay=place==='room';
      if (relay) {
        view.x=.637; projection();
        caption('Present Day, Present Time','收音机和电脑同时亮起。雨夜街区的大屏也收到了这句话。');
      } else {
        view.x=.842; projection();
        caption('STILL HERE?','机箱旁的便签上，多了一行字。');
      }
      draw();
    }
    // Use one clock even when drawing a frame opens a panel or ends a ride.
    // Resting panoramas sleep between paints. Align moving scenery with refresh.
    var due=0;
    function cancelDraw() {
      clearTimeout(timer);cancelAnimationFrame(animation);
      timer=animation=0;
    }
    function interval() {
      if(coast || trip)return 0;
      return glide || signalAt!==null || (seaside && seaside.fast && seaside.fast())?1000/30:1000/16;
    }
    function queuePaint() {
      timer=0;animation=requestAnimationFrame(frame);
    }
    function schedule() {
      if(timer || animation || !world.open || !place || active || document.hidden || still() || place==='flat')return;
      var wait=due-performance.now();
      if(wait>36)timer=setTimeout(queuePaint,wait-17);
      else queuePaint();
    }
    function frame(now) {
      animation=0;
      if(!world.open || active || document.hidden || still())return;
      if(now+1<due) {queuePaint();return;}
      tick+=clamp((now-last)/1000,0,.09);last=now;
      var step=interval();
      due=step?Math.max(now+step/2,due+step):now;
      draw();schedule();
    }
    function refresh() {
      cancelDraw();
      if (seaside && seaside.silence && (!world.open || document.hidden || active || still())) seaside.silence();
      if (!world.open || document.hidden || active || !place) return;
      projection();draw();
      last=performance.now();due=last+interval();
      schedule();
    }
    function resize() {
      if (!world.open) return;
      width = pan.clientWidth; height = pan.clientHeight;
      if (coast) coast.resize();
      if (active) projection();
      if (active==='map') paintChart();
      refresh();
    }
    new ResizeObserver(resize).observe(pan);
    document.addEventListener('visibilitychange',function () { stopWalking(); refresh(); });
    reduced.addEventListener('change',applyMotion);
    pause.onclick = function () { paused=!paused; applyMotion(); };
    function loadScene(target, time, invitation, step) {
      if (loading || active) return;
      news.touch();
      stopWalking();
      var seq = ++serial, img = new Image(), source, channel, armor, unit;
      loading = true;
      world.setAttribute('aria-busy','true');
      var region=panoramas[target];
      if (target!=='coast') {
        channel = target==='flat'||region ? {avif:files[target+'Avif'], cover:files[target+'Webp']}
          : document.querySelector('[data-channel="'+(target==='room'?'sideb':time)+'"]').dataset;
        source = channel.avif;
        img.src = source;
      }
      if (!place) caption('正在调频','等远处的灯亮起来。');
      var arrival = target==='coast' ? load('coast') : img.decode().catch(function () {
        if (seq!==serial) return;
        source=channel.cover;
        img.src=source;
        return img.decode();
      });
      if (region) arrival=Promise.all([arrival,load(region[0])]);
      if (region && (region[0]==='nightline'||region[0]==='trails'||target==='summit')) {
        arrival=Promise.all([arrival,load('scenery')]);
        if (target==='park') arrival=Promise.all([arrival,load('wheel')]);
        var effects={summit:['firefly'],platform:['liner'],dome:['orrery'],park:['orrery','festivalSky']}[target] || [];
        if(effects.length)arrival=Promise.all([arrival].concat(effects.map(function (name) {
          return load(name).catch(function () {});
        })));
      }
      if (echoes.indexOf(target)>=0 || target==='pier' || target==='road') {
        // Optional travellers never keep a panorama from opening.
        var extras=[load('outings')];
        if (echoes.indexOf(target)>=0) extras.push(loadFigures());
        else if (has('cat-home')) extras.push(load('cat'));
        arrival=Promise.all([arrival,Promise.all(extras).catch(function () {})]);
      }
      if (target==='liyue') arrival=Promise.all([arrival,load('festival').catch(function () {})]);
      if (target==='lyco') arrival=Promise.all([arrival,load('city')]);
      if (target==='street'||target==='lane') arrival=Promise.all([arrival,load('cat').catch(function () {})]);
      if (target==='lane') arrival=Promise.all([arrival,load('scenery').catch(function () {})]);
      if (target==='street' || target==='room') arrival=Promise.all([arrival,load('scenery'),load('displays')]);
      if (target==='tokyo') {
        unit=new Image();
        unit.src=files.unit;
        arrival=Promise.all([arrival,unit.decode().catch(function () { unit=null; })]);
      }
      if (target==='orbital') arrival=Promise.all([arrival,load('orbitalFx'),
        Promise.all([load('front'),load('squadron')]).catch(function () {})]);
      if (region && region[0]==='far') arrival=Promise.all([arrival,load('passageFx')]);
      if (target==='cabin') {
        // Load the overlays with the cabin so the first click changes the view synchronously.
        armor=new Image();
        armor.src=files.snowArmor;
        arrival=Promise.all([arrival,load('winter').catch(function () {}),load('flyover').catch(function () {}),
          armor.decode().catch(function () { armor=null; })]);
      }
      var bringCat=target==='room' && (has('pet-alley') && !has('cat-home') ||
        (has('pet-alley') || has('k10')) && Math.random()<.35);
      if (bringCat) arrival=Promise.all([arrival,load('cat').catch(function () { bringCat=false; })]);
      if (target==='flat') {
        loadFigures();
        if (['echo-lift','echo-lantern','echo-coffee','echo-beat'].some(has)) {
          arrival=Promise.all([arrival,load('souvenirs').catch(function () {})]);
        }
        arrival=Promise.all([arrival,load('flat'),load('pixels'),load('flatStyle'),load('whale'),load('seaside').catch(function () {})]);
      }
      arrival.then(function () {
        if (seq!==serial) return;
        if (coast) coast.dispose();
        if (seaside && seaside.dispose) seaside.dispose();
        releaseDetail();
        clearRide(); from=place; coast=seaside=service=glide=null; magnification=1;
        lens = -1; current = -1; darkAt = null;
        quietAt=tick;moonAt=null;listener.hidden=true;world.removeAttribute('data-quiet');
        place = target;
        waveAt=tideButton=pixelAt=signalAt=null; pixels.hidden=true; nightCity=false;
        catHere=bringCat; catAwake=-Infinity;
        letterHere=place==='room' && news.pending();
        if (target==='roof') sky = time;
        world.dataset.place = target;
        world.toggleAttribute('data-panorama',!!region);
        weather.hidden = target==='flat'||!!region;
        surf.hidden=!region;
        ratio = target==='flat'||region ? img.naturalWidth/img.naturalHeight : 3;
        world.removeAttribute('data-dim');
        bay.hidden = detail.hidden = scope.hidden = true; points.hidden=false; shore.hidden = target!=='coast'; film.hidden = !shore.hidden;
        drag = null;
        view = {x:target==='room' ? .67 : (width<650 ? .754 : .70),y:.5};
        if (target==='flat') view.x=.19;
        if (region) view.x=region[width<700?2:1];
        if (place==='cabin') view.y=.34;
        air = sky==='morning' ? 'calm' : sky==='night' ? 'meteor' : 'lantern';
        if (target==='coast') {
          coast = window.afCoast(shore,{caption:caption,found:found,has:has,draw:draw,still:still,
            fromPier:from==='pier',fromTide:from==='tide',pier:pier,board:board,go:loadScene,
            ready:function () {
              rename(service,'上车');
              caption('车门开了','按 E 或点「上车」坐到窗边。这趟车会开到海的另一边。');
            }
          });
        } else picture.src=source;
        label();
        prepareDetail();
        setup(img,armor,unit);
        if (place==='street') {
          // The billboard's station break never replaces a message or the record shop cue.
          if (relay || (has('l13') && Math.random()<.12)) signal();
          else if (has('street') && !(has('bag-vinyl') && (!has('l14') || from==='records')) && Math.random()<.2) {
            signalAt=tick; nightCity=true;
            view.x=.84;
          }
        }
        found(target); resize();
        if (step) markClue(step);
        if(target==='flat' && fullBag() && (invitation===true || !has('homecoming'))) {
          requestAnimationFrame(function () {
            if (world.open && seq===serial && !active) homecoming();
          });
        }
      }).catch(function () {
        if (seq!==serial) return;
        if (trip) trip.failed=true;
        caption('信号中断','画面没有加载成功，可以再试一次。');
        if (!place) { controls.replaceChildren(); tool('right','重试',function () { loadScene(target,time); }); }
      }).finally(function () {
        if (seq===serial) { loading = false; world.removeAttribute('aria-busy'); }
      });
    }
    function setup(decoded,armor,unit) {
      points.replaceChildren(); controls.replaceChildren(); scenes = []; current=-1;
      guests=null;
      if (place==='flat') {
        window.afFlat({
          point:point,tool:tool,room:room,caption:caption,found:found,has:has,
          panel:visit,still:still,selfie:files.selfie,figures:loadFigures,back:back,event:news.log,
          show:function (done) { layer('visit'); clean=done; },
          focus:function (x) { view.x=x; projection(); }
        });
        if(fullBag())tool('star','欢迎会',homecoming);
        return;
      }
      if (place==='coast') {
        tool('pier','码头',pier);
        arrow(-1,'向左走');
        arrow(1,'向右走');
        tool('lens','看看',function () { coast.inspect(); });
        service=tool('train','等车',function () { coast.train(); });
        tool('room','回家',room);
        return;
      }
      if (panoramas[place]) {
        var init={seaside:window.afSeaside,headland:window.afHeadland,city:window.afCity,
          nightline:window.afNightline,trails:window.afTrails,
          nightshift:window.afNightshift,far:window.afFar,geofront:window.afGeofront}[panoramas[place][0]];
        var single={liyue:window.afHarbor,lyco:window.afLyco,akiba:window.afAkiba}[place];
        var api={
          found:found,has:has,caption:caption,point:point,tool:tool,rename:rename,draw:draw,
          board:board,station:beach,still:still,bag:openBag,cycle:cycle,travel:travel,event:news.log,
          setRain:function (on) {rainAgain=on;},
          audible:function () { return world.open && !document.hidden && !active && !paused; },
          go:loadScene,from:from,rocks:openRocks,visit:cityVisit,cabinRadio:files.cabinRadio,
          score:files.orbitalScore,orbitalRadio:files.orbitalRadio,inspect:inspectObject,shoot:shoot,wish:wish,
          picture:decoded || picture,scenery:scenery,decor:decor,concert:concert,
          armor:armor,unit:unit,
          newspaper:openPaper,clearSignal:function () { signalAt=null; },
          clock:function () { return tick; },
          zoom:function (factor) { magnification=factor; projection(); },
          focus:focusScene,
          lastChoice:lastChoice
        };
        seaside=single ? single(surf,api) : init(surf,place,api);
        if (window.afOutings) guests=window.afOutings(surf,place,api);
        return;
      }
      if (place==='roof') {
        var host = {morning:'龙娘',dusk:'小克',night:'大肥鱼'}[sky];
        var afterShift=has('bag-patch') && has('l14');
        caption(host+'正在值班','拖动看风景，点一下耳机和她打个招呼。');
        point('host-'+sky,host+'的耳机',sky==='night' ? .786 : .777,.446,function () {
          var greeting={night:['b01','j03'],dusk:['b02','j04'],morning:['b03','j06']}[sky];
          greeting.forEach(found);
          if (afterShift) {
            afterShift=false;
            caption(host+' · 夜班点播',{
              morning:'「昨晚四点，海面忽然变成薄荷绿了。原来是你放的那张唱片呀。」',
              dusk:'小克在清单上打了个勾。「交班、点歌……好，今天我们都准时下班。」',
              night:'「最后一首，送给那个给下一班留了咖啡的人。」她悄悄把星星别在了你的背包上。'
            }[sky]);
            return;
          }
          if (sky==='night') {
            caption('大肥鱼','“服务器繁忙，请稍后再……欸？你带了夜宵吗？”');
          } else if (sky==='dusk') {
            caption('小克的待办清单','修好天线，整理磁带，给鱼煮饭，提醒自己准时下班。最后一项又没打勾。');
          } else {
            caption('龙娘','“听海风收一枚 Token。看在你起这么早的份上，今天记我账上。”');
          }
        });
        point('radio','收音机',.893,.718,room);
        point('look','海湾',.54,sky==='morning' ? .596 : .63,function () { lensAt(0); });
        point('tower','铁塔',.648,.49,function () {
          if (sky==='night') {
            darkAt=darkAt===null ? tick : null;
            air='calm'; climate.lastChild.textContent=forecasts[air];
            found('l12'); view.x=.56; projection(); draw();
            caption(darkAt===null?'灯亮了':'凌晨停电',darkAt===null?'天台又有了熟悉的嗡嗡声。':'街区的灯一盏盏熄灭。再碰一下铁塔，城市就会醒过来。');
          } else caption('塔尖的灯','· · ·　·　· —　　/　　海。夜里再来一次，试着碰一碰这盏灯。');
        });
        point('tin','易拉罐',.964,.784,function () {
          caption('拉环下面','“喝完记得带走。” 贴纸底下压着一张去汐见的旧车票。');
        });
        point('rail-seat','靠栏杆坐一会儿',.546,.864,function () {
          quietAt=tick-(still()?38:32);draw();
        });
        if(sky==='night')point('moon','月牙旁的星光',.565,.433,function () {
          if(air==='rain') {air='calm';climate.lastChild.textContent=forecasts[air];}
          moonAt=tick;found('l07');
          caption('一张借条','「借几颗星星，天亮前还。」落款是雾雨魔理沙。月牙旁边，一把扫帚追着光飞了过去。');
          draw();
        });
        tool('sun',skies[sky],function () { loadScene('roof',next(skies,sky)); },'切换时段');
        var climate = tool('cloud',forecasts[air],function () {
          air = next(forecasts,air);
          if (sky==='morning' && air==='lantern') air = next(forecasts,air);
          darkAt=null;
          climate.lastChild.textContent = forecasts[air];
          var texts = {calm:'山脊重新露出来了。',lantern:'一点，两点。整座港口把愿望交给了风。',meteor:'有人在海的那边，也抬头了吗？',aurora:'绿色的光从屋顶上方流过。',rain:'雨点打在天线的金属外壳上。'};
          view.x=.56; projection();
          caption(forecasts[air],texts[air]); draw();
        },'切换天气');
        tool('scope','望远镜',function () { lensAt(0); });
        tool('room','回房间',room);
      } else {
        caption('窗外还在下雨','窗边的照片通往海边。台灯左边是书架，旁边的小熊带回了一张琴谱。');
        point('corner','窗边的书架',.373,.514,function () {inspectObject('shelf');});
        if (has('parcel-sent')) gift();
        point('neighbours','隔壁的邀请函',.558,.35,neighbours);
        if (has('flat')) souvenirs();
        point('shark','鲨鱼玩偶',.686,.217,function () { caption('一只鲨鱼','肚子上缝着小小的“A”。它替我看着这台电脑，已经很久了。'); });
        point('screen','老式电脑',.661,.49,computer).className='aw-inlay aw-crt';
        point('lamp','台灯',.45,.388,function () {
          var off = world.toggleAttribute('data-dim');
          caption(off?'熄灯':'开灯',off?'窗外的霓虹把天花板染成了紫色。':'灯罩还是暖的。');
        });
        point('postcard','海边照片',.748,.486,beach);
        point('polaroid','天台合影',.515,.316,roof);
        point('bear','提琴小熊',.49,.704,function () { loadScene('school'); });
        point('journal','旅行手记',.555,.861,function () {
          found('g27'); openNotes();
        });
        point('phones','耳机',.837,.765,function () { caption('耳机里夹着张纸条','“午夜，试着拨一下电台上的时钟。”'); });
        point('memo','机箱旁的便签',.752,.617,function () {
          found('g28');
          if (signalAt!==null) { signalAt=null; caption('广播结束','屏幕上只剩下一枚光标。'); draw(); }
          else signal();
        });
        point('dial','收音机调频旋钮',.647,.095,function () {inspectObject('radio',{pixel:pixelEcho});}).className='aw-inlay';
        if (catHere) {
          found('cat-home'); news.log('cat');
          caption('窗外还在下雨','黑猫跟到了家。键盘暖和，它一来，整行字都变成了 z。');
          point('pet','键盘上的黑猫',.644,.757,function () {
            var awake=tick-catAwake<5.6;
            catAwake=awake?-Infinity:tick;
            caption(awake?'睡着了':'一声很轻的喵',awake?'尾巴尖蜷回了爪子旁边。':'它朝你伸了个懒腰，又把回车键按了下去。');
            draw();
          }).className='aw-dial';
        }
        if (letterHere) {
          view.x=.725;
          caption('有一封信','键盘右边多了一封信，封口的红蜡上压着一颗星。');
          var letter=point('letter','没有署名的来信',.747,.761,function () {
            letterHere=false;
            scenes=scenes.filter(function (s) { return s.el!==letter; }); current=-1;
            letter.remove();
            controls.firstElementChild.focus({preventScroll:true});
            layer('paper'); clean=news.print(paper,back,true);
            caption('来信已收好','窗外还在下雨。');
          });
          letter.className='aw-inlay aw-mail';
        }
        point('window','雨窗',.883,.39,function () { caption('玻璃上的字',has('crt-letter')?'好久不见。':'雨水顺着一道指痕往下流。像有人在窗外写过字。'); });
        tool('roof','天台',roof);
        tool('screen','电脑',computer);
        tool('train','看照片',beach);
        tool('door','串门',neighbours);
        tool('city','出门',function () { loadScene('street'); });
      }
      tool('pin','',function () { cycle(1); },'下一个物件');
    }
    function roof() { loadScene('roof',sky); }
    function gift() {
      var parcel=mail();
      if (parcel && !parcel.opened && !active) {
        view.x=.504;
        caption('包裹到了','门外的包裹被搁在了台灯下的书堆旁。');
      }
      point('gift','房门外的包裹',.396,.717,function () {inspectObject('parcel');}).className='aw-inlay aw-mail';
    }
    function room() { loadScene('room'); }
    function beach() { loadScene('coast'); }
    function pier() { loadScene('pier'); }
    function cityVisit(name) {
      if (loading || active) return;
      var seq=++serial;
      loading=true;
      load(name).then(function () {
        if (seq!==serial || !world.open) return;
        layer('cafe');
        clean=seaside.visit(cafe,back);
      }).catch(function () {
        if (seq!==serial) return;
        if (active) back();
        caption('等一下',{cafe:'门铃没响，再推一次门吧。',valley:'镜片蒙上了水雾，再试一次。',
          deck:'唱针还没落下，再试一次。',meter:'机器停了一下，再按一次取票键。',arcade:'机台还在开机，再点一次试试。',
          handover:'纸页粘在了一起，再翻一次吧。'}[name]);
      }).finally(function () { if (seq===serial) loading=false; });
    }
    function openRocks() {
      if (loading || active) return;
      var seq=++serial;
      loading=true;
      load('rocks').then(function () {
        if (seq!==serial || !world.open) return;
        layer('visit'); visit.dataset.view='rocks';
        clean=seaside.watch(visit,back);
      }).catch(function () {
        if (seq!==serial) return;
        if (active) back();
        caption('潮位表没亮','再试一次，看看灯塔下面的水位。');
      }).finally(function () { if (seq===serial) loading=false; });
    }
    function fullBag() {return window.afKeepsakes && window.afKeepsakes.complete(has);}
    function returnHome() {
      if(!fullBag())return;
      if(active)back();
      if(place==='flat')homecoming();
      else {
        if(lens>=0)leaveLens();
        loadScene('flat',null,true);
      }
    }
    function travelPanel(type,jobs,build) {
      if(loading || (active && active!=='map') || !place)return;
      var seq=++serial,previous=active;
      loading=true;
      Promise.all(jobs).then(function () {
        if(seq!==serial || !world.open || previous!==active)return;
        layer(type);
        clean=build();
      }).catch(function () {
        if(seq!==serial)return;
        if(active)back();
        caption('还没有准备好',type==='notes'?'手账没有打开，按 J 可以重试。':
          type==='cinema'?'放映机没能启动，再点一次试试。':
          type==='closeup'?'这件东西没能看清，再碰一下试试。':'窗边的灯没有亮起来。再点一次「欢迎会」吧。');
      }).finally(function () {if(seq===serial)loading=false;});
    }
    function concert() {
      if(loading||active||trip)return;
      var first=['school','platform','road','dome'].indexOf(place);
      if(first<0)return;
      travelPanel('cinema',[load('cinemaStyle'),load('cinema'),load('projection')],function () {
        return window.afCinema(cinema,first,{still:still,close:back,scenery:scenery,score:files.nocturne});
      });
    }
    function inspectObject(id,options) {
      var jobs=[load('closeup'),load('closeupStyle'),load('scenery')];
      if(id==='parcel')jobs.push(load('collection'));
      if(id==='curtain')jobs.push(loadFigures(),load('pixels'),load('office'));
      if(id==='starmap') {
        jobs.push(load('starmap'));
        options=Array.from(discoveries).filter(function (id) {
          return Object.hasOwn(places,id);
        }).map(function (id) {return {id:id,name:places[id][0]};});
      }
      travelPanel('closeup',jobs,function () {
        return window.afCloseup(closeup,id,options||{},{
          still:still,has:has,found:found,back:back,event:news.log,caption:caption,scenery:scenery,mail:mail,lastChoice:lastChoice,
          go:function (to) { back();loadScene(to); }
        });
      });
    }
    function homecoming() {
      if(!fullBag() || place!=='flat')return;
      travelPanel('welcome',[load('welcome'),load('notesStyle'),load('souvenirs'),load('cat'),load('festival'),
        load('collection'),load('scenery'),loadFigures()],function () {
        return window.afHomecoming(welcome,{still:still,found:found,back:back,has:has,scenery:scenery});
      });
    }
    function followClue(id,step) {
      if (!has(id) || !Object.hasOwn(places,id)) return;
      back();
      if (lens>=0) leaveLens();
      if (id!==place || trip || (step && seaside && (seaside.hold || points.hidden))) loadScene(id,sky,false,step);
      else if (step) markClue(step);
    }
    function markClue(step) {
      var target=step[1],node;
      clearClue();
      caption('手账里的线索',step[2]);
      if (target[0]==='@') {
        var label=target.slice(1);
        node=Array.prototype.find.call(controls.children,function (b) {
          return !b.hidden && b.getAttribute('aria-label')===label;
        });
        if (!node && place==='coast') node=service;
        if (!node && place==='shrine') {
          node=controls.firstElementChild;
          caption('手账里的线索','又下雨了，先祈晴再搭缆车。');
        }
      } else {
        var spot=scenes.find(function (s) {return s.id===target;});
        if (spot) {
          focusScene(spot.x,spot.y);
          node=spot.el;
        }
      }
      if (node && !node.hidden) {
        node.setAttribute('data-guide','');
        node.focus({preventScroll:true});
      }
    }
    function clearClue() {
      var old=world.querySelector('[data-guide]');
      if (old) old.removeAttribute('data-guide');
    }
    world.addEventListener('click',clearClue,true);
    world.addEventListener('keydown',clearClue,true);
    function openNotes() {
      if(loading || !place || (active && active!=='map'))return;
      travelPanel('notes',[load('notes'),load('seaside'),load('notesStyle')],function () {
        return window.afNotes(journal,{still:still,has:has,found:found,back:back,home:returnHome,places:places,
          seen:Array.from(discoveries),stop:stop(),count:count(),saved:durable,
          go:followClue,
          ticket:function () {
            return load('ticket').then(function () {
              return scenery('platformAvif').catch(function () {return scenery('platformWebp');});
            });
          }});
      });
    }
    function bagAvailable() {
      // The night line reaches the pier without passing Shiomi or the city.
      return has('coast') || Object.keys(panoramas).some(has);
    }
    function openBag() {
      if (loading || (active && active!=='map')) return;
      var seq=++serial;
      loading=true;
      Promise.all([load('seaside'),load('souvenirs'),load('scenery'),load('collection')]).then(function () {
        if (seq!==serial || !world.open) return;
        layer('bag');
        clean=window.afBag(bag,has,back,returnHome,wish(),followClue,window.afCollection({scenery:scenery}));
      }).catch(function () {
        if (seq!==serial) return;
        if (active) back();
        caption('背包没拉开','再试一次吧。');
      }).finally(function () { if (seq===serial) loading=false; });
    }
    function clearRide() {
      if (!trip) return;
      trip=null; rail.hidden=carriage.hidden=true;
      film.inert=false;
      carriage.width=carriage.height=1;
      delete world.dataset.ride;
    }
    function cancelRide() {
      var previous=trip.shaft && trip.controls;
      clearRide();
      if (previous) {
        controls.replaceChildren(previous);
        caption('电梯门又开了','刚好赶在关门前退了出来。');
      } else if (place==='coast') {
        setup(); rename(service,'上车');
        caption('又回到了站台','车门还开着。');
      } else setup();
      label(); refresh();
    }
    function travel(route) {
      if (active || loading || trip) return;
      var seq=++serial, shaft=route==='hangar'||route==='tokyo';
      loading=true;
      (shaft?Promise.resolve():load('passageFx')).then(function () {
        if (seq!==serial || !world.open) return;
        var start=tick, progress=0;
        function arrive() {
          if (!trip || loading) return;
          progress=1;
          trip.failed=true;
          trip.draw();
          rename(skip,'重试到站');
          loadScene(route);
        }
        trip={far:route,shaft:shaft,advance:arrive,draw:function () {
          if (!still() && !trip.failed) progress=clamp((tick-start)/3,0,1);
          if (shaft) window.afGeoLift(carriage,route,progress,still());
          else window.afFarTravel(carriage,route,progress,still());
          rail.firstElementChild.style.transform='scaleX('+(still()?1:progress)+')';
          if (progress===1 && !trip.failed) arrive();
        }};
        world.dataset.ride=''; film.inert=true; carriage.hidden=rail.hidden=false;
        if (shaft) {
          trip.controls=document.createDocumentFragment();
          while (controls.firstChild) trip.controls.appendChild(controls.firstChild);
        }
        controls.replaceChildren();
        tool('left','折返',function () { if (!loading) cancelRide(); });
        var skip=tool('right','到站',arrive);
        var nextStop=shaft ? (route==='hangar'?'前往地下机库':'返回地面') : (route==='narvik'?'开往纳尔维克':'开往航天发射中心');
        caption(nextStop,'按 E 或点「到站」直接抵达。');
        label(); refresh();
      }).catch(function () {
        if (seq!==serial) return;
        if (trip) cancelRide();
        caption('车票没印好','请再试一次。');
      }).finally(function () { if (seq===serial) loading=false; });
    }
    function scenery(name) {
      var sky=new Image();
      sky.src=files[name];
      return sky.decode().then(function () { return sky; });
    }
    function board() {
      if (trip || loading || active) return;
      stopWalking();
      var seq=++serial, drive=place==='road', lift=place==='shrine'||place==='vista';
      var home=place==='tide'||place==='vista';
      var destination=lift?(home?'shrine':'vista'):drive?'summit':home?'coast':'tide';
      var duration=lift?12:drive?8:18;
      loading=true;
      if (lift) caption('检票','把靛色的车票对折，塞进窗边的票夹。');
      else if (drive) caption('发动旅行车','收好地图。下一站，糸守观景台。');
      else caption('检票','票上有一点海水的味道。');
      var assets=lift?[load('skyride'),scenery('skyline')]:
        drive?[load('passage'),scenery('coastline'),scenery('starlake'),load('dashboard')]:[load('carriage')];
      Promise.all(assets).then(function (loaded) {
        if (seq!==serial || !world.open) return;
        var render=lift?window.afSkyride(carriage,loaded[1]):
          drive?window.afPassage(carriage,loaded[1],loaded[2]):window.afCarriage(carriage,{cat:has('k10')});
        if (lift) found('bag-pass');
        else if (drive) found('f13');
        else { found('k11'); found('bag-ticket'); }
        var since=tick, progress=0, segment=-1;
        var scenes=lift?[
          ['废楼天台',home?'鸟居下的积水还映着晚霞。':'吊厢轻轻晃了一下，离开了屋顶。'],
          ['第一座支架','支架的影子从窗前一掠而过。'],
          ['擦肩','对面车厢里好像有人在向你挥手。'],
          ['环城线','低头看，车灯把整条高架描了出来。'],
          ['洛圣都',home?'山顶小站的灯慢慢远了。':'到了。站台旁有一架旧望远镜。']
        ]:drive?[
          ['海滨公路','车窗开了一道缝，海风吹进来。'],
          ['山口','前方的弯道尽头亮着一排灯。'],
          ['隧道里','电台失去了信号，只剩下轮胎的回声。'],
          ['出山','电台忽然清晰了。「这里是航天发射中心。三、二、一……」'],
          [places.summit[0],'到啦。把车灯关掉，抬头看。']
        ]:[
          ['汐见站','最后一扇车门关上了。站牌和长椅往后退去。'],
          ['越过防波堤','岸边的屋顶渐渐远了，海水刚好盖住枕木。'],
          ['浅海线',has('k10')?'站长把尾巴绕在脚边，眼睛一直追着水上的光。':'车厢里安静下来，只听得到轮子压过接缝的声音。'],
          ['旧街口','路牌只露出半截。顺着电线望过去，能看见一座钟楼。'],
          ['水没小镇','海水一直漫到了学校的走廊。']
        ];
        if (lift && home) scenes.reverse();
        else if (home) {
          scenes.reverse();
          scenes[0][1]='钟楼落在了身后。窗外，旧时的街道藏在海面下。';
          scenes[1][1]='电线杆越来越矮，最后一个屋顶也消失了。';
          scenes[3][1]='车窗染上了晚霞，防波堤的另一头传来汽笛。';
          scenes[4][1]='熟悉的站牌又出现了。';
        }
        function arrive() {
          if (!trip || loading) return;
          progress=1; segment=-1; trip.failed=true;
          trip.draw();
          rename(skip,drive?'重试登顶':'重试到站');
          loadScene(destination);
        }
        function advance() {
          if (loading || !trip) return;
          progress=Math.min(1,progress+.25);
          since=tick-progress*duration;
          if (progress===1) arrive();
          else draw();
        }
        trip={drive:drive,lift:lift,advance:advance,failed:false,draw:function () {
          if (!still() && !trip.failed) progress=clamp((tick-since)/duration,0,1);
          var index=drive?(progress<.13?0:progress<56/221?1:progress<152/221?2:progress<.89?3:4)
            :Math.min(4,Math.floor(progress*4.45));
          if (index!==segment) {
            segment=index;
            caption(scenes[index][0],scenes[index][1]);
          }
          render(home?1-progress:progress,tick,still());
          rail.firstElementChild.style.transform='scaleX('+progress+')';
          if (progress===1 && !trip.failed) arrive();
        }};
        world.dataset.ride=''; film.inert=true; carriage.hidden=rail.hidden=false;
        controls.replaceChildren();
        tool('left','折返',function () { if (!loading) cancelRide(); });
        tool('bag','背包',openBag);
        tool('right','下一段',advance);
        var skip=tool(lift?'lift':drive?'drive':'train',drive?'登顶':'到站',arrive);
        label(); refresh();
      }).catch(function () {
        if (seq!==serial) return;
        if (trip) cancelRide();
        if (lift) caption('缆车停靠中','等检票灯亮了，再试一次。');
        else if (drive) caption('还在路边','旅行车没发动，再试一次吧。');
        else caption('列车临时停靠','刚才没能上车，可以再试一次。');
      }).finally(function () { if (seq===serial) loading=false; });
    }
    function neighbours() { loadScene('flat'); }
    function souvenirs() {
      var gifts=['g01','g02','g03'].map(has);
      var mini=document.createElement('canvas');
      mini.className='aw-figures';
      mini.setAttribute('aria-hidden','true');
      load('pixels').then(function () {
        if (place!=='room' || !world.open || points.querySelector('.aw-figures')) return;
        window.afFlatShelf(mini,gifts);
        loadFigures().then(function () {
          if (!mini.isConnected) return;
          window.afFlatShelf(mini,gifts);
          if (active==='visit' && visit.dataset.view==='figures') window.afFlatShelf(visit.querySelector('canvas'),gifts);
        });
        points.appendChild(mini);
        point('figures','手办架',.561,.49,function () {
          layer('visit'); visit.dataset.view='figures';
          visit.innerHTML='<header><strong>隔壁送来的手办</strong><button type="button" aria-label="收起手办">×</button></header><canvas aria-hidden="true"></canvas><p></p>';
          var names=['大肥鱼','小克','龙娘'].filter(function (_,i) { return gifts[i]; });
          var text=names.length ? '已收藏 '+names.join('、')+'。' : '';
          visit.querySelector('p').textContent=text+(names.length===3 ? '三个刚好摆满一层。' : '去隔壁跟室友打个招呼，带一件手办回来。');
          var close=visit.querySelector('button');
          close.onclick=back; close.focus({preventScroll:true});
          window.afFlatShelf(visit.querySelector('canvas'),gifts);
          clean=function () { visit.replaceChildren(); };
        });
      }).catch(function () { /* The rest of the desk works offline. */ });
    }
    function point(id,name,x,y,fn) {
      var key = 'object-'+id;
      var el = button(points,'',function () {
        if (loading) return;
        found(key); el.setAttribute('data-seen','');
        fn();
      });
      var span = document.createElement('span');
      span.textContent = name;
      el.appendChild(span);
      el.setAttribute('aria-label',name);
      el.style.left = x*100+'%'; el.style.top = y*100+'%';
      if (has(key)) el.setAttribute('data-seen','');
      var item = {id:id,x:x,y:y,el:el};
      scenes.push(item); scenes.sort(function (a,b) { return a.x-b.x; });
      el.onfocus = function () {
        current = scenes.indexOf(item);
        // Moving a half-visible target between pointerdown and click loses the click.
        if (!el.matches(':focus-visible')) return;
        glide=null;
        var b = el.getBoundingClientRect();
        if (b.left<12 || b.right>width-12 || b.top<0 || b.bottom>height) {
          view.x=x; if (seaside) view.y=y; projection();
        }
      };
      return el;
    }
    function cycle(n) {
      clearClue();
      if (!scenes.length || (seaside && seaside.hold)) return;
      glide=null;
      if (current<0 && n<0) current = 0;
      current = (scenes.length+current+n)%scenes.length;
      var obj = scenes[current];
      if(place==='summit' && obj.id!=='summit-cake')magnification=1;
      view.x=obj.x; if (seaside) view.y=obj.y; projection();
      obj.el.focus({preventScroll:true});
      caption(obj.el.getAttribute('aria-label'),'再点一下亮点，或按 Enter 查看。');
    }
    var targets = [
      [.551,.65,'远方的港口','灯一盏接一盏地亮起来。远山脚下，也有人在过节。'],
      [.469,.777,'对面的窗','窗边那个人，好像也在看你。'],
      [.648,.47,'广播铁塔','塔下的海湾里，末班车沿着水面往东开。'],
      [.516,.664,'方块小岛','树冠是方的，沙滩也是。海风把旗子吹到了格子外面。']
    ];
    var watching;
    function positionBay() {
      var extra=Math.max(0,vista.clientWidth-bay.clientWidth);
      vista.style.transform='translateX('+(-portX*extra)+'px)';
    }
    function showBay() {
      portX=.5;
      if (portImage && portImage.naturalWidth) { bay.hidden=false; return; }
      if (portImage) return;
      // The pixel harbor remains usable while the telescope comes into focus.
      portImage=new Image();
      portImage.onload=function () {
        if (world.open && place==='roof' && lens===0) { bay.hidden=false; refresh(); }
      };
      portImage.onerror=function () { portImage=null; };
      portImage.src=files.bay;
    }
    function redSea() {
      if (waveAt!==null && tick-waveAt<19) {
        waveAt=null;
        caption('退潮','最后一道红光也被浪带走了。');
      } else {
        waveAt=tick; news.log('tide');
        caption('红色海洋','夕阳沉下去了，海面却比天空还红。收起望远镜也能看到。');
      }
      rename(tideButton,waveAt===null?'看潮':'退潮');
      draw();
    }
    function lensAt(n) {
      lens=n;
      bay.hidden=true;
      if (n===0) showBay();
      if (lens===1) {
        watching=!has('m01'); found('m01');
      }
      found('k12');
      scope.hidden=false;
      points.hidden=true;
      controls.replaceChildren();
      var item=targets[n];
      detail.hidden=n===2;
      if(n===3)found('f15');
      if (!detail.hidden) {
        detail.style.left=item[0]*100+'%'; detail.style.top=item[1]*100+'%';
        window.afDistance(detail,n,sky,watching);
      }
      var message=item[3];
      if (n===1 && !watching) message='灯灭了，窗前已经没有人了。';
      if (n===0) {
        if (sky==='morning') message='晨雾还没散，塔下的渡船已经靠岸了。';
        else if (air==='lantern') message='天灯从双塔后面升起来，顺着山风慢慢向海上飘去。';
        else if (darkAt!==null) message='岸边暗了下来，海面映出月光。';
        if (width<height*1.25) message+=' 左右拖动看全景。';
      }
      caption(item[2],message);
      // The morning shoreline is higher in the source illustration.
      view={x:item[0],y:n===0 && sky==='morning' ? .605 : item[1]};
      tool('left','',function () { lensAt((n+targets.length-1)%targets.length); },'上一处');
      tool('right','',function () { lensAt((n+1)%targets.length); },'下一处');
      tideButton=null;
      if (n===0 && sky==='dusk') {
        tideButton=tool('sun',waveAt===null?'看潮':'退潮',redSea);
        if (waveAt===null && !still() && Math.random()<.22) redSea();
      }
      if (n===0) tool('pier','去港口',function () { leaveLens(); loadScene('liyue'); });
      tool('scope','收起',leaveLens);
      label(); refresh();
    }
    function leaveLens() {
      quietAt=tick;
      tideButton=null;
      bay.hidden=detail.hidden=scope.hidden=true; points.hidden=false;
      view={x:width<650 ? .754 : .70,y:.5}; lens=-1;
      label(); setup(); refresh();
    }
    function openPaper() {
      if (loading || active) return;
      layer('paper');
      clean=news.print(paper,back,false);
    }
    // Keep only the part of the panorama visible in this viewport, without the HUD.
    function exposure() {
      var box=film.getBoundingClientRect(), top=Math.max(0,box.top);
      var h=Math.min(height,box.bottom)-top, scale=Math.min(2,1800/Math.max(width,h));
      var frame=document.createElement('canvas');
      frame.width=Math.round(width*scale); frame.height=Math.round(h*scale);
      var c=frame.getContext('2d');
      c.scale(scale,scale);
      c.translate(box.left,box.top-top);
      c.drawImage(picture,0,0,box.width,box.height);
      c.drawImage(surf,0,0,box.width,box.height);
      if (!pixels.hidden) {
        c.imageSmoothingEnabled=false;
        c.globalAlpha=Number(pixels.style.opacity);
        c.drawImage(pixels,0,0,box.width,box.height);
      }
      frame.project=function (x,y) {
        return {x:(box.left+box.width*x)*scale,y:(box.top-top+box.height*y)*scale,scale:box.height*scale/471};
      };
      return frame;
    }
    function shoot() {
      if (loading || active || shutter.hidden) return;
      // Freeze the instant the shutter was touched, even on the first lazy load.
      var seq=++serial, instant=exposure();
      var name=seaside && seaside.photoName && seaside.photoName() || locationName();
      loading=true;
      cancelDraw();
      if (seaside && seaside.silence) seaside.silence();
      Promise.all([load('camera'),load('cameraStyle')]).then(function () {
        if (seq!==serial || !world.open) return;
        layer('camera');
        clean=window.afCamera(camera,{place:place,name:name,still:still,has:has,
          found:found,event:news.log,capture:function () { return instant; },close:back,
          collect:function (photo) {
            return load('album').then(function () { return window.afAlbum.collect(photo); });
          }});
      }).catch(function () {
        if (seq!==serial) return;
        if (active) back(); else refresh();
        caption('相机没有打开','再按一次快门试试。');
      }).finally(function () { if (seq===serial) loading=false; });
    }
    function openAlbum() {
      if (loading || active!=='map') return;
      var seq=++serial;
      loading=true;
      Promise.all([load('album'),load('albumStyle')]).then(function () {
        if (seq!==serial || !world.open || active!=='map') return;
        layer('album');
        clean=window.afAlbum.open(album,{back:back,world:world,has:has,url:function (id,fallback) { return files[id+(fallback?'Webp':'Avif')]; }});
      }).catch(function () {
        if (seq!==serial) return;
        if (active) back();
        caption('相册没打开','请再试一次。');
      }).finally(function () { if (seq===serial) loading=false; });
    }
    function chartStops() {
      return Object.keys(places).filter(function (id) { return has(id) && pageFor(id)===book.dataset.zone; });
    }
    function paintChart() {
      if (active!=='map') return;
      var canvas=$('.aw-sea canvas');
      var mobile=canvas.clientWidth<390 || (canvas.clientWidth<520 && canvas.clientHeight>canvas.clientWidth*.78);
      var markers=chartStops().map(function (id) {
        var rule=places[id], k=mobile?4:2;
        var el=$('[data-stop="'+id+'"]');
        el.style.left=rule[k]*100+'%'; el.style.top=rule[k+1]*100+'%';
        return {id:id,active:id===stop(),x:rule[k],y:rule[k+1]};
      });
      if (window.afChart) window.afChart(canvas,markers);
    }
    function layer(type) {
      stopWalking();
      if (!active) lastFocus=document.activeElement;
      active=type; overlay.hidden=false;
      hud.inert=pan.inert=true;
      machine.hidden=type!=='computer'; book.hidden=type!=='map';
      visit.hidden=type!=='visit';
      cafe.hidden=type!=='cafe';
      bag.hidden=type!=='bag';
      journal.hidden=type!=='notes';welcome.hidden=type!=='welcome';
      closeup.hidden=type!=='closeup';cinema.hidden=type!=='cinema';
      paper.hidden=type!=='paper';
      camera.hidden=type!=='camera';
      album.hidden=type!=='album';
      refresh();
    }
    function back() {
      if (clean) { clean(); clean=null; }
      // Talking to another roommate can move the original hotspot off screen.
      // Focus a visible control instead of panning back to the first speaker.
      if (active==='visit' && lastFocus && points.contains(lastFocus)) {
        var r=lastFocus.getBoundingClientRect();
        if (r.left<12 || r.right>width-12) lastFocus=controls.firstElementChild;
      }
      overlay.hidden=book.hidden=machine.hidden=visit.hidden=bag.hidden=cafe.hidden=camera.hidden=album.hidden=paper.hidden=journal.hidden=welcome.hidden=closeup.hidden=cinema.hidden=true;
      hud.inert=pan.inert=false;
      active=null;
      if (world.open) {
        if (lastFocus && lastFocus.isConnected) lastFocus.focus({preventScroll:true});
        refresh();
      }
    }
    function showPage(page) {
      book.dataset.zone=page;
      var available=new Set(Object.keys(places).filter(has).map(pageFor));
      $('.aw-pages').hidden=available.size<2;
      $('.aw-pages').querySelectorAll('button').forEach(function (btn) {
        btn.hidden=!available.has(btn.dataset.page);
        btn.setAttribute('aria-pressed',String(btn.dataset.page===page));
      });
      $('[data-act=bag]').hidden=!bagAvailable();
      var stops=$('.aw-stops');
      stops.replaceChildren();
      $('#aw-progress').textContent='已发现 '+count();
      $('.aw-book footer span').textContent=durable?'本地存档':'仅本次访问';
      chartStops().forEach(function (id) {
        var el=button(stops,places[id][0],function () {
          back();
          if (id!==place || trip) {
            if (lens>=0) leaveLens();
            loadScene(id,sky);
          }
        });
        el.dataset.stop=id;
        if (id===stop()) el.setAttribute('aria-current','location');
      });
      // Positions are useful even if the illustration module can't be loaded.
      paintChart();
    }
    function map() {
      if (!place || loading) return;
      layer('map');
      showPage(pageFor(place));
      $('[data-act=back]').focus({preventScroll:true});
      if (!window.afChart) load('chart').then(paintChart).catch(function () {
        $('.aw-book footer span').textContent='地图插画未载入';
      });
    }
    function computer() {
      if (loading || active) return;
      var seq=++serial;
      loading=true;
      caption('开机中','显像管发出轻轻的一声响。');
      Promise.all(['crt','screen'].map(load)).then(function () {
        if (seq!==serial) return;
        layer('computer'); found('g06');
        clean=window.afComputer(machine,{has:has,found:found,still:still,close:function () {
          back(); caption('屏幕暗下来了','机箱的风扇停了。现在只剩雨声。');
        }});
      }).catch(function () {
        if (seq!==serial) return;
        if (active) back();
        caption('没能开机','稍后再点一次电脑试试。');
      }).finally(function () { if (seq===serial) loading=false; });
    }
    $('[data-act=back]').onclick=back;
    shutter.onclick=shoot;
    $('.aw-pages').querySelectorAll('button').forEach(function (btn) {
      btn.onclick=function () { showPage(btn.dataset.page); };
    });
    $('[data-act=map]').onclick=map;
    $('[data-act=bag]').onclick=openBag;
    $('[data-act=notes]').onclick=openNotes;
    $('[data-act=album]').onclick=openAlbum;
    $('[data-act=exit]').onclick=function () { world.close(); };
    overlay.onclick=function (e) { if (e.target===overlay) back(); };
    function leave() {
      if (active) back();
      else if (trip) cancelRide();
      else if (place==='cabin') loadScene('narvik');
      else if (place==='hangar') loadScene('tokyo');
      else if (lens>=0) leaveLens();
      else world.close();
    }
    world.oncancel=function (e) { e.preventDefault(); leave(); };
    // Switching scenes replaces the clicked control. Keys still work before the next focus event.
    document.addEventListener('keydown',function (e) {
      if (!world.open || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || active==='computer' || loading) return;
      var k=e.key.toLowerCase();
      // Consecutive native dialog cancel events can become non-cancelable.
      if (k==='escape') { e.preventDefault(); if (!e.repeat) leave(); return; }
      if (active==='closeup'||active==='cinema') return;
      if (k==='m' && !e.repeat) { if (active) back(); else map(); return; }
      if (k==='j' && !e.repeat) { if (active==='notes') back(); else if (!active||active==='map') openNotes(); return; }
      if (k==='b' && !e.repeat && bagAvailable()) {
        if (active==='bag') back();
        else if (!active || active==='map') openBag();
        return;
      }
      if (active) return;
      if (k==='c' && !e.repeat) { shoot(); return; }
      if (k==='p' && !e.repeat) { pixelEcho(); return; }
      if (trip) { if (k==='e'&&!e.repeat) trip.advance(); return; }
      var dir=k==='a'||k==='arrowleft'?-1:k==='d'||k==='arrowright'?1:0;
      if (dir) {
        e.preventDefault();
        if (coast) {
          if (still()) coast.step(dir);
          else if (!e.repeat) steer(e.code||k,dir);
        }
        else if (lens>=0) lensAt((lens+dir+targets.length)%targets.length);
        else cycle(dir);
      } else if (!e.repeat && (k==='e'||k==='w'||k==='arrowup')) {
        if (coast) coast.inspect(true);
        else if (current>=0 && lens<0 && !points.hidden) scenes[current].el.click();
      }
    });
    pan.onpointerdown=function (e) {
      glide=null;
      if (trip || loading || !e.isPrimary || e.button!==0 || e.target.closest('button') || !place) return;
      drag={x:e.clientX,y:e.clientY,base:view.x,baseY:view.y,port:portX};
      pan.setPointerCapture(e.pointerId);
    };
    pan.onpointermove=function (e) {
      if (!drag || !e.isPrimary || coast) return;
      if (lens===0 && !bay.hidden) {
        portX=clamp(drag.port+(drag.x-e.clientX)/Math.max(1,vista.clientWidth-bay.clientWidth),0,1);
        positionBay(); return;
      }
      var min=Math.min(.5,width/(filmWidth*2));
      view.x=clamp(drag.base+(drag.x-e.clientX)/filmWidth,min,1-min);
      if (lens>=0) view.y=clamp(drag.baseY+(drag.y-e.clientY)/filmHeight,0,1);
      if (seaside && filmHeight>height) {
        var minY=height/(filmHeight*2);
        view.y=clamp(drag.baseY+(drag.y-e.clientY)/filmHeight,minY,1-minY);
      }
      projection();
    };
    pan.onpointerup=function (e) {
      if (!drag || !e.isPrimary) return;
      if (coast) {
        if (Math.abs(e.clientX-drag.x)>40) coast.step(e.clientX<drag.x?1:-1);
        else coast.walk(e.clientX/width);
      }
      drag=null;
    };
    pan.onpointercancel=function () { drag=null; };
    world.onclose=function () {
      news.touch();
      serial++; loading=false; cancelDraw(); stopWalking();
      if (active) back();
      if (coast) coast.dispose();
      if (seaside && seaside.dispose) seaside.dispose();
      releaseDetail();
      clearRide(); place=coast=seaside=service=drag=guests=null;
      controls.replaceChildren(); points.replaceChildren(); points.hidden=false;
      picture.removeAttribute('src');
      var pen=weather.getContext('2d');
      if (pen) pen.clearRect(0,0,1086,362);
      delete world.dataset.place; delete world.dataset.panorama;
      bay.hidden=detail.hidden=scope.hidden=shore.hidden=true;
      document.getElementById('af-explore').focus({preventScroll:true});
    };
    return function () {
      news.visit();
      relay=false;
      var ch=document.body.dataset.station;
      sky=Object.hasOwn(skies,ch)?ch:'dusk';
      paused=document.getElementById('af-motion').getAttribute('aria-pressed')==='true';
      world.showModal(); resize(); applyMotion();
      loadScene(ch==='sideb'?'room':'roof',sky);
    };
  }
  var start;
  window.afExplore=function (world, load) {
    if (!start) start=create(world,load);
    start();
  };
}());
