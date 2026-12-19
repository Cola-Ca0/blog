/* Welcome Home. A live print using the player's actual keepsakes and the
   apartment cast. No visits or photographs are sent to a server. */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,W=1600,H=920;
  function box(c,x,y,w,h,f) { c.fillStyle=f;c.fillRect(x,y,w,h); }
  function grad(c,y,h,colors) {
    var g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach(function (f,i) {g.addColorStop(i/(colors.length-1),f);});return g;
  }
  function glow(c,x,y,r,col,p) {
    c.save();c.globalCompositeOperation='screen';c.globalAlpha=p;
    var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
    box(c,x-r,y-r,r*2,r*2,g);c.restore();
  }
  function ellipse(c,x,y,w,h,col) {
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill();
  }
  function text(c,name,x,y,font,col) {
    c.font=font;c.fillStyle=col;c.textAlign='center';c.fillText(name,x,y);
  }
  function city() {
    var pic=document.createElement('canvas');pic.width=W;pic.height=H;
    var c=pic.getContext('2d'),i,j,k,x,y;
    box(c,0,0,W,H,grad(c,0,575,['#141936','#353669','#b7778f','#ffb675']));
    for(i=0;i<256;i++) {
      x=i*83%W;y=i*197%322;
      box(c,x,y,1+i%3,1+i%3,'#f1edc687');
    }
    for(k=0;k<3;k++)for(i=0;i<31;i++) {
      x=i*56-19*k;y=211+(.5+.5*sin(i*i*6+k*3))*105+54*k;
      var width=42+cos(3*i)*13;
      box(c,x,y,width,532,'#272349');
      box(c,x+2,y+2,width-5,480,['#594c73','#352f58','#231f41'][k]);
      for(j=0;j<70;j++) {
        if(cos(j*5+i*i)>-.12)continue;
        box(c,x+5+(j%5)*width*.18,y+9+12*Math.floor(j/5),width*.114,5,j%7?'#f6ab6ca1':'#a3d5efae');
      }
      if(i%3===0) {
        box(c,x+12,y-19,2,19,'#403050');
        glow(c,x+13,y-19,7,'#ff6c38',1);
      }
    }
    return pic;
  }
  function lanterns() {
    var pic=document.createElement('canvas');pic.width=W;pic.height=H;
    var c=pic.getContext('2d'),i;
    for(i=0;i<5;i++) {
      var x=400*i;
      box(c,x-12,0,24,588,'#292039');box(c,x-9,0,3,588,'#83504e');
    }
    box(c,0,260,W,16,'#2a2037');box(c,0,261,W,3,'#8e5550');
    box(c,0,516,W,196,grad(c,516,168,['#ffb865','#803f3e','#452542','#1c203a']));
    for(i=0;i<2;i++) {
      c.save();if(i) {c.translate(W,0);c.scale(-1,1);}
      c.beginPath();c.moveTo(0,0);c.lineTo(210,0);c.quadraticCurveTo(115,220,48,344);
      c.lineTo(134,512);c.lineTo(0,523);c.closePath();
      c.fillStyle='#612f49';c.fill();
      for(var j=0;j<6;j++) {
        c.beginPath();c.moveTo(29+j*29,0);c.quadraticCurveTo(25+j*20,220,17+5*j,344);
        c.lineTo(25+j*18,511);c.lineWidth=j%2?7:12;c.strokeStyle=j%2?'#a35357':'#462540';c.stroke();
      }
      c.restore();
    }
    for(i=0;i<2;i++) {
      c.save();c.translate(i*800,0);
      c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(385,179,800,-8);
      c.strokeStyle='#311e37';c.lineWidth=4;c.stroke();
      for(j=1;j<14;j++) {
        var u=j/14,bx=u*800,by=372*u*(1-u)-8;
        box(c,bx-3,by-3,6,10,'#998366');glow(c,bx,by+11,46,'#ffa243',.68);
        glow(c,bx,by+11,13,'#ffb756',1);ellipse(c,bx,by+11,5,7,'#fff1c3');
      }
      c.restore();
    }
    return pic;
  }
  function counter(collection,room) {
    var pic=document.createElement('canvas');pic.width=W;pic.height=H;
    var c=pic.getContext('2d');
    if(room) {
      c.drawImage(room,0,603,1655,347,0,630,W,H-630);
      box(c,0,630,W,H-630,grad(c,630,290,['#22183633','#2a103c52','#241632a1']));
    } else box(c,0,630,W,310,grad(c,630,278,['#e09756','#6a363b','#402c3d','#211c32']));
    box(c,0,630,W,3,'#ffcf8a98');
    var sticker=document.createElement('canvas');
    window.afKeepsakes.items.forEach(function (entry,i) {
      var item=entry[0];
      var x=i<11?117+i*136:176+(i-11)*138,y=i<11?687:773;
      c.save();c.translate(x,y);c.rotate(.14*sin(i*33));
      ellipse(c,1,27,44,7,'#2d183d5c');
      c.shadowColor='#220d21bf';c.shadowBlur=6;c.shadowOffsetY=4;
      if(!collection || !collection.paint(c,item,0,0,111,85)) {
        window.afSouvenir(sticker,item);c.imageSmoothingEnabled=false;
        c.drawImage(sticker,-56,-42,112,84);
      }
      c.restore();
    });
    var foil=grad(c,844,46,['#db995d','#ffe1ac','#e4ae71']);
    box(c,50,834,1500,1,'#ffca8390');
    [228,1372].forEach(function (x) {
      box(c,x-112,869,224,1,'#fbd692aa');
      window.afScenery.star(c,x,870,10,'#ffdc98');
    });
    c.shadowColor='#1c0b1ede';c.shadowOffsetY=2;c.shadowBlur=3;
    text(c,'A F T E R G L O W      /      W E L C O M E   H O M E      •      2 1   O F   2 1',800,878,
      '600 22px monospace',foil);
    return pic;
  }
  function art(collection,room) {
    var sky,frame,table=counter(collection,room);
    if(room) {
      var backdrop=window.afScenery.buffer(W,631);
      backdrop.imageSmoothingQuality='high';
      backdrop.drawImage(room,0,0,1655,604,0,0,W,631);
      sky=backdrop.canvas;
    } else {sky=city();frame=lanterns();}
    var people=[[0,250,425],[1,585,403],[2,1031,435],[3,1368,415]];
    return function (c,t,open) {
      c.imageSmoothingQuality='high';
      c.drawImage(sky,0,0);
      if(open) {
        c.save();
        // The fireworks sit behind the drapes and strings of lights.
        c.beginPath();c.moveTo(192,37);c.lineTo(1410,37);c.lineTo(1485,351);
        c.lineTo(110,352);c.closePath();c.clip();
        window.afFireworks(c,(t%7)+.15,W,H);c.restore();
      }
      if(frame)c.drawImage(frame,0,0);
      if(room) {
        glow(c,113,527,83,'#ffaf46',.46+.12*sin(t*2));
        glow(c,1500,527,89,'#ffb841',.41+.1*sin(t*1.91));
        window.afScenery.dust(c,t,218,486,1162,102,'#ffdc9f',52);
      }
      people.forEach(function (p,i) {
        var y=649+3*sin(t*2+i);
        glow(c,p[1],446,280,'#ff9148',.25);
        window.afGuest(c,p[0],p[1],y,p[2],t);
      });
      c.drawImage(table,0,0);
      c.save();c.translate(801,636);c.scale(1.8,1.8);c.translate(-699,-298);
      window.afHousecat(c,t,t%7,false);c.restore();
      if(open) {
        for(var i=0;i<45;i++) {
          var x=65+i*453%1470+25*sin(i*4+t*1.7),y=18+((i*89+t*55)%719);
          c.save();c.translate(x,y);c.rotate(i+t*2.4);
          box(c,0,0,4+3*sin(t*3+i),10,['#ffc058','#dd797c','#b9d8ef'][i%3]);c.restore();
        }
      } else {
        box(c,0,0,W,H,'#07172ce2');glow(c,804,443,282,'#607394',.46);
        text(c,'门 里 有 人 在 偷 笑',800,426,'bold 42px "Microsoft YaHei", sans-serif','#d8eaf8');
        text(c,'“ 嘘 ， 钥 匙 响 了 。 ”',800,495,'31px "Microsoft YaHei", sans-serif','#aec4d9');
      }
    };
  }

  window.afHomecoming=function (panel,api) {
    var seen=api.has('homecoming'),stage=seen?2:0,timer,start,stopped=false;
    panel.innerHTML='<header><div><small>AFTER HOURS / 21 OF 21</small><h2>门口的脚印</h2></div>'+
      '<button type="button" aria-label="离开欢迎会">×</button></header>'+
      '<canvas width="1600" height="920" role="img" aria-label="窗外是烟花，室友和黑猫围着一桌旅行纪念品"></canvas>'+
      '<p role="status"></p><footer><button type="button">开灯</button><a download="Afterglow-Homecoming.png" hidden>保存纪念画</a></footer>';
    var collection=window.afCollection(api),canvas=panel.querySelector('canvas'),c=canvas.getContext('2d');
    var paint=art(),ready=false;
    var background=window.afScenery.artwork(api,'homebay',function () {return !stopped;}).catch(function () {return null;});
    Promise.all([background,collection.all()]).then(function (layers) {
      if(stopped)return;
      paint=art(collection,layers[0]);ready=true;
      link.hidden=stage===0;refresh();
    });
    var exit=panel.querySelector('header button'),next=panel.querySelector('footer button'),link=panel.querySelector('a');
    exit.onclick=api.back;
    function draw() {
      if(stopped)return;
      var t=api.still()?1.95:(performance.now()-start)/1000+1.21;
      paint(c,t,stage>0);
      if(!api.still() && stage>0 && !document.hidden)timer=setTimeout(draw,58);
    }
    function page() {
      panel.querySelector('h2').textContent=['门口的脚印','今晚不值班','欢迎回来，可乐。'][stage];
      panel.querySelector('p').textContent=[
        '屋里没开灯。一只小爪子从门缝里伸出来，轻轻碰了一下你的鞋。',
        '“欢迎回来！” 四个人挤在窗边。大肥鱼小声补了一句，“你的那份蛋糕我有好好留着哦。”',
        '你的世界，比我们想象中还要大。今晚先把背包放下，饭还热着呢。'
      ][stage];
      next.textContent=['开灯','翻开贺卡','再看一次'][stage];
      link.hidden=stage===0 || !ready;
      if(stage>0)api.found('homecoming');
      clearTimeout(timer);start=performance.now();draw();
    }
    link.onclick=function () {
      if(!ready || stopped)return false;
      if(link.hasAttribute('href'))return;
      // Reuse the resolved skyline and table, including any individual fallback sprites.
      var print=document.createElement('canvas');print.width=W;print.height=H;
      paint(print.getContext('2d'),2.07,true);
      link.href=print.toDataURL('image/png');
    };
    next.onclick=function () {stage=(stage+1)%3;page();};
    function refresh() {clearTimeout(timer);if(!document.hidden)draw();}
    var media=window.matchMedia('(prefers-reduced-motion: reduce)');
    media.addEventListener('change',refresh);
    document.addEventListener('visibilitychange',refresh);
    page();next.focus({preventScroll:true});
    return function () {
      stopped=true;collection.dispose();clearTimeout(timer);media.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);panel.replaceChildren();
    };
  };
}());
