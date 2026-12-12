/* Explicit on-device keepsakes. Opening or downloading a card never stores it. */
(function(){
  'use strict';
  var dialog=document.getElementById('cl-postcard'), nav=dialog.querySelector('nav');
  var keep=document.getElementById('cl-keep'), save=dialog.querySelector('a'), photo=dialog.querySelector('img');
  var notice=dialog.querySelector('output'), canvas=dialog.querySelector('canvas');
  var limit=8, generation=0, cards=[], selected=null, original, current, confirming=false;
  function release(){
    photo.removeAttribute('src');
    if(current)URL.revokeObjectURL(current);
    current=null;
  }
  function reset(){
    release();
    cards=[];nav.replaceChildren();keep.hidden=true;
    selected=null;photo.hidden=true;canvas.hidden=false;notice.textContent='';
  }
  function show(card){
    release();
    selected=card;
    confirming=false;
    photo.hidden=!card;canvas.hidden=!!card;
    if(card){
      current=URL.createObjectURL(card.blob);
      save.href=photo.src=current;save.download=card.name;
    }else{
      save.href=original.href;save.download=original.name;
    }
    keep.hidden=false;
    keep.textContent=card?'Remove':'Keep here';
    keep.disabled=!card&&cards.length>=limit;
    notice.textContent='On this device · '+cards.length+' / '+limit+(keep.disabled?' · Album full':'');
    nav.replaceChildren();
    if(!cards.length)return;
    [null].concat(cards).forEach(function(item,i){
      var b=document.createElement('button');
      b.type='button';b.textContent=i?String(i).padStart(2,'0'):'Now';
      b.setAttribute('aria-pressed',String(item===selected));
      if(item){b.title=item.name;b.setAttribute('aria-label','Postcard '+i+' · '+item.name);}
      b.onclick=function(){show(item);nav.children[i].focus({preventScroll:true});};
      nav.appendChild(b);
    });
  }
  // One private directory per deployment. Only our postcard PNGs belong to the album.
  var folder='cloudline-cards-'+encodeURIComponent(window.BLOG_BASE);
  var pattern=/^card-\d{13}-[a-f0-9-]+-((?:Relay08|Cloudline)-\d{4}\.\d{2}\.\d{2}-\d{6}\.png)$/;
  async function access(token,change){
    var name=original.name;
    async function update(){
      var root=await navigator.storage.getDirectory();
      var dir=await root.getDirectoryHandle(folder,{create:true});
      var list=[], saved=null;
      for await(var [id,entry] of dir.entries()){
        var match=pattern.exec(id);
        if(!match||entry.kind!=='file')continue;
        if(change&&change.id===id){await dir.removeEntry(id);continue;}
        var file=await entry.getFile();
        if(file.size)list.push({id:id,name:match[1],blob:file});
      }
      if(change&&change.blob&&list.length<limit){
        var key='card-'+Date.now()+'-'+crypto.randomUUID()+'-'+name;
        var handle=await dir.getFileHandle(key,{create:true});
        try{
          var writer=await handle.createWritable();
          await writer.write(change.blob);
          await writer.close();
        }catch(error){
          if(writer)await writer.abort().catch(function(){});
          await dir.removeEntry(key).catch(function(){});
          throw error;
        }
        saved={id:key,name:name,blob:change.blob};
        list.push(saved);
      }
      if(token!==generation)return;
      cards=list.sort(function(a,b){return a.id.localeCompare(b.id);});
      show(saved);
    }
    try{
      // Serialize capacity checks and writes from separate tabs.
      if(navigator.locks)await navigator.locks.request(folder,update);
      else await update();
    }catch(e){
      if(token!==generation)return;
      reset();save.href=original.href;save.download=original.name;
      notice.textContent='Album unavailable · You can still download this postcard.';
    }
  }
  keep.onclick=function(){
    if(selected&&!confirming){
      confirming=true;
      keep.textContent='Confirm removal';
      notice.textContent='Remove this postcard from this device?';
      return;
    }
    var token=generation;
    keep.disabled=true;
    nav.replaceChildren();
    if(selected){access(token,{id:selected.id});return;}
    canvas.toBlob(function(blob){
      if(token!==generation)return;
      if(blob)access(token,{blob:blob});
      else {show(null);notice.textContent='Could not save · Download is still available.';}
    },'image/png');
  };
  dialog.addEventListener('close',function(){generation++;original=null;reset();});
  window.CloudlineAlbum={open:function(){
    original={href:save.href,name:save.download};
    access(++generation);
  }};
}());
