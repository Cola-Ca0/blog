/* AF35 prints live only in this browser. Postcards are unlocked by the map,
   never copied into the limited photo storage. */
(function () {
  'use strict';
  var key=window.BLOG_BASE+':afterglow:album:v1',limit=8;
  var mail=[
    {id:'orbital',title:'航天发射中心',en:'ORBITAL',lines:[
      '倒数到一，','海上多了一颗太阳。','等声音追过海湾，','我才想起捂住耳朵。'
    ]},
    {id:'narvik',title:'纳尔维克',en:'NARVIK',lines:[
      '这里天黑得很早。','有人在窗前点灯，','山那边也跟着亮了。','是绿色的。'
    ]}
  ];
  function read() {
    var raw=localStorage.getItem(key);
    if(raw===null)return [];
    var rows=JSON.parse(raw);
    // Never replace a damaged collection with an empty one.
    if(!Array.isArray(rows) || rows.length>limit || !rows.every(function (row) {
      return row && typeof row.label==='string' && typeof row.image==='string' &&
        row.image.indexOf('data:image/webp;base64,')===0;
    }))throw new Error('Invalid album');
    return rows;
  }
  function collect(photo) {
    try {
      var rows=read(),copy=document.createElement('canvas');
      if(!photo || !photo.width || !photo.height)return '没有相片';
      var scale=Math.min(1,880/Math.max(photo.width,photo.height));
      copy.width=Math.round(photo.width*scale);copy.height=Math.round(photo.height*scale);
      var c=copy.getContext('2d');c.imageSmoothingQuality='high';
      c.drawImage(photo,0,0,copy.width,copy.height);
      var image=copy.toDataURL('image/webp',.86);
      if(image.indexOf('data:image/webp;base64,')!==0)return '无法保存';
      if(rows.some(function (row) {return row.image===image;}))return '已在相册';
      if(rows.length>=limit)return '相册已满';
      rows.unshift({image:image,label:photo.getAttribute('aria-label')||'旅行相片'});
      localStorage.setItem(key,JSON.stringify(rows));
      return '已收录 '+rows.length+'/'+limit;
    } catch(e) {return e.name==='QuotaExceededError'?'空间不足':'无法保存';}
  }

  var ink='#263952',red='#a73a38',paper='#ffebbf',tau=2*Math.PI;
  function box(c,f,x,y,w,h) {c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h||1);}
  function ring(c,f,x,y,r,n) {
    c.beginPath();c.arc(x,y,r,0,tau);
    if(n) {c.lineWidth=n;c.strokeStyle=f;c.stroke();}
    else {c.fillStyle=f;c.fill();}
  }
  function label(c,f,s,x,y,n,face) {
    c.font='bold '+n+'px '+(face||'"Microsoft YaHei",sans-serif');c.fillStyle=f;c.fillText(s,x,y);
  }
  function stamp(c,snow) {
    c.save();c.translate(665,40);c.rotate(.055);
    box(c,ink,0,0,144,140);
    for(var i=5;i<143;i+=10) {
      ring(c,paper,i,0,3);ring(c,paper,i,140,3);
      ring(c,paper,0,i,3);ring(c,paper,144,i,3);
    }
    var g=c.createLinearGradient(0,7,0,108);
    g.addColorStop(0,snow?'#354073':'#367ba0');g.addColorStop(1,snow?'#9be2d2':'#ffa572');
    box(c,g,8,8,128,103);
    ring(c,paper,52,51,19);
    for(i=8;i<136;i++) {
      var y=snow?85-34*Math.cos(.075*i)-8*Math.sin(.19*i):90+4*Math.sin(.13*i);
      box(c,ink,i,y,1,115-y);box(c,paper,i,y,1,snow?5:1);
    }
    if(snow) {
      box(c,red,27,86,32,21);box(c,paper,36,94,8,9);
      for(i=0;i<18;i++)box(c,paper,24+i,86-i,38-2*i,2);
    } else {
      c.strokeStyle=paper;c.lineWidth=2;c.beginPath();
      c.moveTo(83,93);c.quadraticCurveTo(121,65,95,28);c.stroke();
      box(c,paper,94,19,3,19);box(c,paper,86,27,19,3);
    }
    label(c,paper,snow?'NARVIK':'ORBITAL',21,130,18,'monospace');
    c.translate(-29,83);c.rotate(-.28);c.globalAlpha=.85;
    ring(c,red,0,0,55,4);ring(c,red,0,0,47,2);
    label(c,red,'POST',-25,-13,20,'monospace');label(c,red,snow?'07':'06',-20,25,35,'monospace');
    c.restore();
  }
  function postcard(canvas,card,front) {
    canvas.width=880;canvas.height=520;
    var c=canvas.getContext('2d'),seed=291;
    function random(){seed=seed*16807%2147483647;return seed/2147483647;}
    var g=c.createLinearGradient(0,0,830,480);
    g.addColorStop(0,'#efd5ab');g.addColorStop(.4,'#fcf0d6');g.addColorStop(1,'#eed2a9');
    box(c,g,0,0,880,520);
    for(var i=0;i<38;i++) {
      c.strokeStyle=i%2?red:ink;c.lineWidth=9;c.beginPath();
      c.moveTo(i*24,12);c.lineTo(i*24+12,1);c.moveTo(i*24,519);c.lineTo(i*24+12,508);c.stroke();
    }
    if(front) {
      var h=Math.min(364,840*front.naturalHeight/front.naturalWidth);
      box(c,ink,19,29,842,h+2);
      c.drawImage(front,20,30,840,h);
      var y=247+h*.5;
      label(c,ink,card.title,30,y+33,52);
      var w=c.measureText(card.title).width;
      box(c,red,w+53,y-9,3,44);
      label(c,ink,card.en,w+81,y+30,44,'Georgia,serif');
      label(c,red,'AF',772,y+26,38,'monospace');ring(c,red,795,y+13,37,3);
    } else {
      stamp(c,card.id==='narvik');
      box(c,'#ae8d73',493,48,2,421);
      label(c,red,'寄给天台上的你',48,94,37);
      card.lines.forEach(function (line,i) {
        box(c,'#aa8b75',45,197+61*i,404);
        label(c,ink,line,48,186+61*i,36,'"KaiTi","Microsoft YaHei",sans-serif');
      });
      label(c,ink,card.title,410-33*card.title.length,454,33);
      label(c,red,'TO',546,280,26,'monospace');
      label(c,ink,'汐见 · 电台天台',543,344,35);
      box(c,'#aa8b75',545,358,285,2);box(c,'#aa8b75',545,420,285,2);
      label(c,ink,'AFTERGLOW FM',546,409,27,'monospace');
    }
    for(i=0;i<9100;i++)box(c,i%2?'#89542a1a':'#ffefcc2b',880*random(),520*random(),1+Math.floor(3*random()));
  }
  function open(panel,api) {
    var cards=mail.filter(function (entry) {return api.has(entry.id);});
    var photos,blocked,serial=0,pending,backside=false,asking=false,photoAt=0,cardAt=0;
    function refresh() {
      try {photos=read();blocked=false;}
      catch (_) {photos=[];blocked=true;}
      photoAt=Math.max(0,Math.min(photoAt,photos.length-1));
    }
    refresh();
    var letters=!photos.length && !!cards.length;
    panel.innerHTML='<header><div><small>AFTERGLOW / AF35</small><h2>旅行相册</h2></div>'+
      '<nav aria-label="相册分类"><button type="button" data-album="photos"></button><button type="button" data-album="cards"></button></nav>'+
      '<button type="button" data-album="close" aria-label="合上相册">×</button></header>'+
      '<figure><canvas role="img" hidden></canvas><p></p></figure><p role="status"></p>'+
      '<footer><nav aria-label="相册翻页"><button type="button" data-album="prev" aria-label="上一张">‹</button><small></small>'+
      '<button type="button" data-album="next" aria-label="下一张">›</button></nav>'+
      '<div><button type="button" data-album="flip">看背面</button><button type="button" data-album="delete">删除</button>'+
      '<button type="button" data-album="save">下载 PNG</button></div>'+
      '<div hidden><button type="button" data-album="cancel">取消</button><button type="button" data-album="confirm">确认删除</button></div></footer>';
    function button(id) {return panel.querySelector('[data-album="'+id+'"]');}
    var canvas=panel.querySelector('canvas'),notice=panel.querySelector('figure p');
    var status=panel.querySelector('[role=status]'),page=panel.querySelector('footer small');
    var flip=button('flip'),remove=button('delete'),save=button('save'),yes=button('confirm'),no=button('cancel');
    function detach() {
      serial++;
      if(pending)pending.onload=pending.onerror=null;
      pending=null;
    }
    function confirmRemoval(on) {
      asking=on;yes.parentNode.hidden=!on;save.parentNode.hidden=on;
      page.parentNode.hidden=on;
    }
    function show() {
      detach();confirmRemoval(false);
      var idx=letters?cardAt:photoAt,list=letters?cards:photos,entry=list[idx];
      button('photos').textContent='相片 '+photos.length+'/'+limit;
      button('cards').textContent='明信片 '+cards.length+'/'+mail.length;
      button('photos').setAttribute('aria-pressed',String(!letters));
      button('cards').setAttribute('aria-pressed',String(letters));
      button('prev').disabled=button('next').disabled=list.length<2;
      page.textContent=(idx+1)+' / '+list.length;
      flip.hidden=!letters;remove.hidden=letters;
      flip.textContent=backside?'看正面':'看背面';
      save.disabled=true;canvas.hidden=true;canvas.removeAttribute('aria-label');notice.hidden=false;
      panel.querySelector('footer').hidden=!entry;
      if(!entry) {
        notice.textContent=letters?'还没有收到明信片。':blocked?'无法读取本机相册。':'第一张相片会放在这里。';
        status.textContent=letters?'到访远方后，来这里收信。':blocked?'仍可在取景器里直接下载相片。':'拍摄后选择「收入相册」，将相片留在本机。';
        return;
      }
      status.textContent=letters?entry.title+(backside?' · 背面':' · 正面'):entry.label;
      function done() {
        canvas.setAttribute('aria-label',status.textContent+(letters&&backside?'。'+entry.lines.join(''):''));
        notice.hidden=true;canvas.hidden=false;save.disabled=false;
      }
      if(letters && backside) {postcard(canvas,entry,null);done();return;}
      notice.textContent='正在翻页…';
      pending=new Image();
      pending.onerror=function () {notice.textContent='这张图片没有载入。';};
      pending.onload=function () {
        if(letters)postcard(canvas,entry,pending);
        else {
          canvas.width=pending.naturalWidth;canvas.height=pending.naturalHeight;
          canvas.getContext('2d').drawImage(pending,0,0);
        }
        done();
      };
      pending.src=letters?api.url(entry.id):entry.image;
    }
    function turn(dir) {
      var count=letters?cards.length:photos.length;
      if(asking || count<2)return;
      if(letters)cardAt=(cardAt+dir+count)%count;
      else photoAt=(photoAt+dir+count)%count;
      backside=false;show();
    }
    button('photos').onclick=function () {letters=backside=false;show();};
    button('cards').onclick=function () {letters=true;backside=false;show();};
    button('prev').onclick=function () {turn(-1);};
    button('next').onclick=function () {turn(1);};
    button('close').onclick=api.back;
    flip.onclick=function () {backside=!backside;show();};
    remove.onclick=function () {
      confirmRemoval(true);
      status.textContent='从本机删除这张相片？删除后无法恢复。';
      no.focus({preventScroll:true});
    };
    no.onclick=function () {
      confirmRemoval(false);status.textContent=photos[photoAt].label;remove.focus({preventScroll:true});
    };
    yes.onclick=function () {
      if(!asking)return;
      var ok=false;
      try {
        // Another tab may have added a photo since this page was opened.
        var rows=read(),target=photos[photoAt].image;
        var keep=rows.filter(function (row) {return row.image!==target;});
        if(keep.length<rows.length)localStorage.setItem(key,JSON.stringify(keep));
        ok=true;
      } catch (_) {}
      refresh();show();
      if(!ok)status.textContent='没有删除成功，请检查本机存储权限。';
      button('photos').focus({preventScroll:true});
    };
    save.onclick=function () {
      var id=serial,name=letters?cards[cardAt].id+(backside?'-back':'-front'):'photo-'+(photoAt+1);
      function failed() {if(serial===id)status.textContent='下载失败，请重试。';}
      try {
        canvas.toBlob(function (blob) {
          if(id!==serial)return;
          if(!blob)return failed();
          var url=URL.createObjectURL(blob),link=document.createElement('a');
          link.href=url;link.download='Afterglow-'+name+'.png';
          panel.appendChild(link);link.click();link.remove();
          setTimeout(function () {URL.revokeObjectURL(url);},1500);
        },'image/png');
      } catch (_) {failed();}
    };
    function keydown(e) {
      if(e.altKey || e.ctrlKey || e.metaKey || e.isComposing)return;
      if(asking && e.key==='Escape') {e.preventDefault();no.click();}
      else if(e.key==='ArrowLeft' || e.key==='ArrowRight') {e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}
    }
    function sync(e) {
      if(e.key!==key && e.key!==null)return;
      refresh();show();
    }
    panel.addEventListener('keydown',keydown);
    window.addEventListener('storage',sync);
    show();button('close').focus({preventScroll:true});
    return function () {
      detach();panel.removeEventListener('keydown',keydown);
      window.removeEventListener('storage',sync);
      panel.replaceChildren();
    };
  }
  window.afAlbum={collect:collect,open:open};
}());
