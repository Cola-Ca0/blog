/* The instant camera takes a local exposure of the world, never the device camera. */
(function () {
  'use strict';
  var shot=0;
  // Foot positions, measured on the panoramas. Height is in units of a 471px film.
  // Use another patch of pavement when the player has panned away from the first.
  var spots={
    street:[[.422,.747,101],[.787,.717,83],[.514,.737,99],[.639,.702,75],[.284,.767,111],[.923,.778,117],[.075,.805,130]],
    lane:[[.69,.868,139],[.329,.828,106],[.843,.876,137],[.503,.910,145],[.228,.898,143],[.721,.879,138]],
    vista:[[.428,.948,127],[.635,.938,124],[.555,.944,126],[.304,.952,131],[.777,.95,129],[.921,.965,135],[.187,.965,134]],
    fuel:[[.648,.696,92],[.442,.714,101],[.266,.696,93],[.886,.70,96],[.111,.70,93]],
    records:[[.495,.775,180],[.692,.881,203],[.396,.915,209],[.84,.873,202],[.112,.808,176]],
    garage:[[.498,.809,145],[.748,.786,138],[.386,.896,163],[.128,.897,158],[.872,.895,172]]
  };
  var lighting={
    street:['#bcfff8','#f39ccd'], lane:['#ffe7a0','#e08974'], vista:['#a6c4ff','#9989f1'],
    fuel:['#ffde94','#ec9b59'], records:['#ffdc8a','#ffad62'], garage:['#fab76d','#7cc5ef']
  };
  function surface(w,h) {
    var el=document.createElement('canvas');
    el.width=w; el.height=h;
    return el;
  }

  // A hand-drawn travelling photographer. The red scarf, brass clasp and scarf pin
  // recur in each shot while the rim lighting comes from the surrounding storefront.
  function traveller(place) {
    var sprite=surface(114,162), c=sprite.getContext('2d');
    c.translate(57,0);
    var sun=lighting[place][0], rim=lighting[place][1], ink='#171629';
    var shadow='#24233f', fold='#34395a', wool='#465579', wine='#722e4a', red='#cc4c4a';
    function path(fill,d,stroke,width) {
      var shape=new Path2D(d);
      if (fill) { c.fillStyle=fill; c.fill(shape); }
      if (stroke) { c.strokeStyle=stroke; c.lineWidth=width||1; c.stroke(shape); }
    }
    function seam(color,d,width) { path(null,d,color,width); }
    c.lineJoin='round'; c.lineCap='round';
    // Uneven stance, boot heels, trouser folds and a narrow rim along each calf.
    path(ink,'M-14 93 L13 93 Q14 112 11 122 L10 149 L14 156 L13 159 L5 159 L4 149 L0 125 L-2 108 L-7 126 L-10 151 L-12 156 L-23 156 L-23 153 L-17 148 L-16 127 Z');
    path(fold,'M-14 104 L-5 105 L-9 122 L-14 141 L-16 139 L-14 123 Z M3 108 L12 104 L10 119 L8 141 L6 140 L5 122 Z');
    seam(sun,'M-15 112 L-15 124 L-17 142 M-22 153 L-17 149 L-17 143');
    seam(rim,'M12 110 L10 122 L10 142 M10 149 L13 155');
    path('#694259','M-17 142 L-10 143 L-12 146 L-17 145 Z M4 142 L11 141 L11 144 L4 145 Z M-22 152 L-16 149 L-14 151 L-17 153 Z M6 152 L10 150 L12 155 L6 155 Z');
    seam('#b47468','M-17 142 l6 1 M5 143 l5 -1 M-21 155 h7 M6 157 h6');
    // Double-layered coat and the slit over the back pleat.
    path(shadow,'M-12 35 Q-20 38 -20 51 L-16 67 L-23 96 L-27 106 Q-19 111 -9 110 L-3 107 L3 112 Q15 111 22 106 L15 69 Q23 46 14 37 Q8 31 -12 35Z',ink,1.5);
    path(fold,'M-14 37 L11 38 L15 49 L11 66 L19 100 L8 107 L-4 74 L-5 101 L-21 105 L-12 64 L-18 47Z');
    path(wool,'M-12 39 L0 42 L-12 64 L-16 52Z M-12 68 L-5 71 L-19 99Z M2 73 L12 68 L17 101 L12 103Z');
    seam(sun,'M-14 37 L-18 44 M-18 83 L-22 99 L-26 106 L-18 108');
    seam(rim,'M17 79 L21 105 L14 109 M7 105 L4 88');
    seam(ink,'M-2 73 L-4 104 M-9 91 L-12 104 M0 80 L5 105');
    path(ink,'M-15 64 L14 64 L15 69 L-16 69Z');
    seam('#776078','M-13 65 H13');
    seam(sun,'M-6 65 h4 v3 h-4 z');
    // Sleeves taper at the cuffs. The right hand holds a small box camera.
    path(fold,'M-15 37 Q-23 41 -22 55 L-24 68 L-22 79 L-16 78 L-15 67 L-14 57 L-11 46 M12 37 Q18 39 19 52 L22 65 L20 80 L15 79 L13 64 L11 48',ink);
    path(shadow,'M-13 49 L-16 74 L-21 77 L-19 62 L-22 64 L-16 58Z M14 49 L19 69 L15 64 L18 77 L14 79Z');
    seam(sun,'M-15 37 Q-22 40 -22 51 L-21 55 L-24 67 L-23 76 M-22 73 l6 -1');
    seam(rim,'M15 40 L19 56 L18 59 L22 66 L20 78 M15 75 L20 76');
    path('#c4887a','M-22 78 L-18 78 L-17 83 L-21 85 L-23 81Z M16 79 L20 80 L21 85 L18 87 L15 84Z',ink);
    seam(ink,'M18 83 q-8 12 1 10 q8 -1 1 -10');
    path(ink,'M13 87 h4 v-2 h5 v2 h4 v9 h-13Z');
    seam(sun,'M14 88 h10 M18 86 h3');
    seam('#647295','M15 91 h5 v3 h-5 Z M22 91 h2');
    // Leather satchel, stitched flap, wide strap and brass fittings.
    seam(ink,'M-13 37 Q-3 58 12 72',5);
    seam('#b67251','M-13 37 Q-3 58 12 72',3);
    seam(sun,'M-4 55 L0 60 M-3 54 l-3 2 l2 3 l3 -2 Z');
    path('#753f40','M3 70 L17 66 L21 84 L7 88 L4 86Z',ink);
    path('#b46442','M2 69 L17 66 L18 75 L13 79 L4 77Z',ink);
    seam(sun,'M3 70 L16 67 M10 75 l2 5 M11 79 l3 -1');
    seam(rim,'M18 70 L20 83 L10 86');
    // Scarf caught in the same breeze as the ends of the hair.
    path(wine,'M-10 35 C-20 53 -26 37 -36 58 L-46 63 L-43 56 C-34 42 -31 49 -23 37 L-13 33Z',ink);
    path(red,'M-12 36 Q-23 46 -33 48 L-43 59 Q-40 49 -33 46 Q-20 42 -19 35Z');
    path(red,'M-10 37 Q-21 45 -35 38 L-48 42 L-43 36 Q-36 32 -29 35 Q-22 37 -14 31Z',wine);
    seam(sun,'M-44 37 Q-37 33 -31 35 L-23 36 M-42 55 L-36 49 L-30 47');
    path(wine,'M-13 29 Q-1 32 9 30 L13 36 Q7 43 -8 41 Q-19 39 -13 29Z',ink);
    path(red,'M-12 30 L9 30 L9 36 Q-4 40 -14 37Z');
    seam('#ff9d68','M-14 33 Q-12 39 3 36 M-9 40 Q-2 42 6 39');
    // Tousled, chin-length hair with a single crossed hair pin.
    path(ink,'M-10 30 Q-16 29 -16 24 L-11 25 Q-17 10 -6 5 Q7 -1 12 11 Q16 19 11 25 L14 29 L9 28 L11 31 L0 34 L-11 31 L-18 33Z');
    path('#302644','M-11 20 Q-14 9 -5 5 Q5 2 10 10 L7 13 L11 12 Q14 21 7 28 L8 23 L1 31 L2 23 L-5 31 L-4 24 L-12 28Z');
    seam('#68516c','M-9 13 Q-8 8 -3 7 M-11 16 L-10 13 M5 7 L8 11 M7 16 L10 14 M-9 25 L-7 20',1.4);
    seam(sun,'M-12 19 Q-15 8 -5 5 L1 4 M-12 27 L-16 25 M-10 29 L-15 32 M-4 5 Q-8 1 -12 6');
    seam(rim,'M6 5 Q16 10 11 22 L12 25 M9 27 L13 29');
    seam('#f9d58b','M7 20 l5 3 M8 24 l4 -5');
    return sprite;
  }

  function ground(frame,place) {
    var choices=spots[place]||[];
    for (var i=0;i<choices.length;i++) {
      var spot=choices[i], p=frame.project(spot[0],spot[1]), h=p.scale*spot[2];
      // Leave enough room for the scarf and both shoes, even in a portrait crop.
      if (p.x>h*.36 && p.x<frame.width-h*.36 && p.y>h*1.05 && p.y<frame.height-h*.04) {
        return {x:p.x,y:p.y,h:h};
      }
    }
  }

  function expose(c,place,feet) {
    var person=traveller(place), s=feet.h/159;
    c.save();
    c.translate(feet.x,feet.y); c.scale(s,s);
    if (place!=='vista') {
      // Broken reflections on the wet pavement, faint in the distance.
      for (var i=0;i<100;i+=2) {
        c.globalAlpha=(1-i/100)*(.34+.14*Math.sin(5*i));
        c.drawImage(person,0,157-i,114,2,-57+Math.sin(i*i)*(1+i*.05),i*.72,114,1.55);
      }
    }
    c.globalAlpha=1;
    var shadow=c.createRadialGradient(-3,0,4,-3,0,45);
    shadow.addColorStop(0,'#0d0e26df'); shadow.addColorStop(1,'#0d0e2600');
    c.save(); c.scale(1,.17); c.fillStyle=shadow; c.fillRect(-48,-45,90,90); c.restore();
    c.drawImage(person,-57,-159);
    c.restore();
  }

  function number(n) { return String(n).padStart(2,'0'); }

  function print(frame,name,place,feet) {
    var w=frame.width,h=frame.height, edge=Math.round(Math.min(w,h)*.038);
    var size=Math.max(11,Math.round(Math.min(w*.044,h*.046)));
    var photo=surface(w+2*edge,h+2*edge+size*2), c=photo.getContext('2d');
    c.fillStyle='#f3ecd9'; c.fillRect(0,0,photo.width,photo.height);
    c.save(); c.translate(edge,edge);
    c.beginPath(); c.rect(0,0,w,h); c.clip();
    c.drawImage(frame,0,0);
    if (feet) expose(c,place,feet);
    var r=Math.hypot(w,h)/2, glass=c.createRadialGradient(w/2,h/2,r*.33,w/2,h/2,r);
    glass.addColorStop(0,'#ffb27c09'); glass.addColorStop(.7,'#64345214'); glass.addColorStop(1,'#220f3563');
    c.fillStyle=glass; c.fillRect(0,0,w,h);
    c.restore();
    // A small irregular grain tile avoids reading back a full-resolution canvas.
    var tile=surface(149,157), g=tile.getContext('2d'), grain=g.createImageData(tile.width,tile.height);
    var seed=shot*151;
    for (var i=0;i<grain.data.length;i+=4) {
      seed=seed*16807%2147483647;
      grain.data[i]=grain.data[i+1]=grain.data[i+2]=seed%2?237:23;
      grain.data[i+3]=seed%15;
    }
    g.putImageData(grain,0,0);
    c.fillStyle=c.createPattern(tile,'repeat'); c.fillRect(0,0,photo.width,photo.height);
    var date=new Date(Date.now()+8*3600000).toISOString().slice(0,10).replace(/-/g,'.');
    var y=edge+h+(photo.height-edge-h)*.53;
    c.textBaseline='middle';
    c.fillStyle='#3e3b46'; c.font='600 '+size+'px "Microsoft YaHei", sans-serif';
    c.fillText(name,edge,y,w*.42);
    c.textAlign='right'; c.fillStyle='#705852';
    c.font='bold '+Math.round(size*.78)+'px Consolas,monospace';
    c.fillText('AF '+number(shot)+'  /  '+date,w+edge,y,w*.53);
    return photo;
  }

  window.afCamera=function (panel,api) {
    var frame,photo,closed=false;
    panel.innerHTML='<div class="ac-case"><header><strong>AF<span>35</span></strong>'+
      '<b></b><small></small><button type="button" data-camera="close" aria-label="收起相机" title="收起相机">'+
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg></button></header>'+
      '<div class="ac-back"><div class="ac-frame"></div></div>'+
      '<footer><p role="status"></p><div class="ac-actions">'+
      '<button type="button" data-camera="snap"><i aria-hidden="true"></i>拍摄</button>'+
      '<button type="button" data-camera="retry" hidden>重拍</button>'+
      '<button type="button" data-camera="collect" hidden>收入相册</button>'+
      '<button type="button" data-camera="save" hidden><svg viewBox="0 0 24 24" aria-hidden="true">'+
      '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>保存相片</button>'+
      '</div></footer></div>';
    var view=panel.querySelector('.ac-frame'), status=panel.querySelector('p'), count=panel.querySelector('small');
    function control(id) { return panel.querySelector('[data-camera="'+id+'"]'); }
    var snap=control('snap'), retry=control('retry'), save=control('save'), collect=control('collect');
    panel.querySelector('b').textContent=api.name;
    function show(image,visitor) {
      var result=!!photo;
      panel.dataset.state=result?'print':'view';
      panel.toggleAttribute('data-still',api.still());
      if (visitor) panel.dataset.visitor='true';
      else delete panel.dataset.visitor;
      view.replaceChildren(image);
      view.style.setProperty('--ratio',image.width/image.height);
      image.setAttribute('role','img');
      image.setAttribute('aria-label',api.name+(visitor?'，相片里多了一个系红围巾的背影':result?'的相片':'的取景画面'));
      count.textContent=(result?'PRINT ':'FRAME ')+number(result?shot:shot+1);
      snap.hidden=result; retry.hidden=save.hidden=collect.hidden=!result;
      collect.disabled=false;
      status.textContent=visitor?'取景时，有这个背影吗？':result?'相片冲洗好了。':'35 mm  ·  ISO 400';
      (result?retry:snap).focus({preventScroll:true});
    }
    function preview() {
      frame=api.capture(); photo=null;
      show(frame,false);
    }
    function take() {
      if (closed || photo) return;
      var first=!api.has('k13'), spot=ground(frame,api.place);
      var visitor=spot && ((first && api.has('camera-two')) || Math.random()<(first ? .28 : .15));
      shot++;
      photo=print(frame,api.name,api.place,visitor?spot:null);
      show(photo,visitor);
      if (visitor) api.event('visitor');
      else if (first && spot) api.found(api.has('camera-one')?'camera-two':'camera-one');
    }
    function download() {
      var copy=photo, name='Afterglow-'+api.place+'-'+number(shot)+'.png';
      if (!copy || closed) return;
      function failed() {
        if (!closed && photo===copy) status.textContent='保存失败，请重试。';
      }
      try {
        copy.toBlob(function (blob) {
          if (!blob) { failed(); return; }
          if (closed || photo!==copy) return;
          var link=document.createElement('a'), url=URL.createObjectURL(blob);
          link.href=url; link.download=name;
          panel.appendChild(link); link.click(); link.remove();
          setTimeout(function () { URL.revokeObjectURL(url); },1500);
        },'image/png');
      } catch (_) { failed(); }
    }
    control('close').onclick=api.close;
    collect.onclick=function () {
      var copy=photo;
      collect.disabled=true;
      api.collect(copy).then(function (message) {
        if (closed || copy!==photo) return;
        status.textContent=message;
        collect.disabled=message.indexOf('已')===0;
      }).catch(function () {
        if (closed || copy!==photo) return;
        status.textContent='相册未打开，请重试。';
        collect.disabled=false;
      });
    };
    snap.onclick=take; retry.onclick=preview; save.onclick=download;
    preview();
    return function () {
      closed=true; frame=photo=null;
      panel.replaceChildren();
      delete panel.dataset.state; delete panel.dataset.visitor; delete panel.dataset.still;
    };
  };
}());
