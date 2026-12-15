/* 探索模式的透明天气层。坐标沿用首页天空的 1086 × 362 网格。
   由场景时钟提供累计秒数。相同的种子和时刻得到同一帧，暂停时也能重绘。 */
(function () {
  'use strict';
  var width = 1086, height = 362;
  var windows = [[270,289],[300,282],[327,305],[356,277],[381,291],[401,283],
    [451,275],[467,289],[502,284],[530,292],[548,291],[578,284],[629,285]];

  function pixel(c,x,y,w,h,color,a) {
    if (a <= 0) return;
    c.globalAlpha = a;
    c.fillStyle = color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function glow(c,x,y,r,color,a) {
    var halo = c.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,color);
    halo.addColorStop(1,'transparent');
    pixel(c,x-r,y-r,2*r,2*r,halo,a);
  }
  function phase(x) { return x-Math.floor(x); }
  function pulse(x) { return .5+.5*Math.sin(x); }

  function shoreline(c,t,random,morning,night) {
    var cx = morning ? 572 : 606, cy = morning ? 224 : 245;
    var color = morning ? '#fff3bb' : night ? '#a2e5ff' : '#ffca76';
    for (var i=0; i<95; i++) {
      var depth = random(), theta = i*8.21+t*(1.4+random()*2);
      var x = cx+Math.sin(theta*.6)*3+(random()-.5)*(morning ? 170 : 100)-depth*16;
      var y = cy+depth*(morning ? 39 : 28);
      if (!morning && (x > 657-depth*61 || x < 500+depth*62)) continue;
      pixel(c,x,y,2+i%7,1,color,.86*Math.pow(pulse(theta),4));
    }
    if (morning) return;
    windows.forEach(function (p,k) {
      var a = Math.pow(pulse(t*.52+k*4.25),5)*.8;
      glow(c,p[0],p[1],4,'#fe9253',a*.6);
      pixel(c,p[0],p[1],2,2,'#ffda92',a);
    });
    for (i=0; i<44; i++) {
      pixel(c,420+random()*259,231+random()*11,1+i%2,1,'#ffc87a',.76*Math.pow(pulse(t+i*1.24),3));
    }
    var flare = Math.pow(pulse(t*2.7),5);
    glow(c,704,163,9,'#fe6350',flare*.9);
    pixel(c,703,162,2,2,'#ffe0ab',flare);
  }

  function sky(c,t,random,night,morning) {
    if (night) {
      for (var i=0; i<100; i++) {
        var x = random()*721, y = random()*120;
        var a = Math.pow(pulse(t*(.57+random())+i),6);
        if (y > 100 && x > 329 && x < 431) continue;
        pixel(c,x,y,1,1,'#ddebff',a);
        if (a > .6 && i%3 === 0) {
          glow(c,x,y,6,'#b3cdff',a-.6);
          pixel(c,x-2,y,5,1,'#ddebff',a-.6);
          pixel(c,x,y-2,1,5,'#ddebff',a-.6);
        }
      }
      return;
    }
    // 海鸥掠过远云，慢慢滑翔，偶尔扇动翅膀。
    for (var k=0; k<4; k++) {
      var u = phase(t/29+.38-.039*k);
      var left = 716-u*430, top = 103+u*54+Math.sin(t*.74+k)*3+(k%2 ? 7 : -5);
      var flap = Math.sin(t*5+k)*Math.pow(pulse(t*.7+k),3);
      var ink = morning ? '#f8eaca' : '#271834';
      var opacity = Math.min(1,u*9,(1-u)*7)*.9;
      pixel(c,left-1,top,3,1,ink,opacity);
      for (var j=2; j<=4; j++) {
        var wing = top-.5*j+flap*(j-1);
        pixel(c,left-j,wing,1,1,ink,opacity);
        pixel(c,left+j,wing,1,1,ink,opacity);
      }
    }
  }

  // Three distant specks take a high route across the bay at sundown.
  function crossing(c,t) {
    var u=phase((t+6)/78)*3;
    if (u>=1) return;
    var opacity=Math.min(1,u*10,(1-u)*10);
    for(var i=0;i<3;i++) {
      var x=695-u*460+(i?23:0), y=59+u*54+(i===1?-9:i===2?13:0);
      for(var s=3;s<63;s++) {
        pixel(c,x+s,y-s*.12,1,1,'#ffd3ad',opacity*.38*(1-s/63));
      }
      pixel(c,x-5,y,10,1,'#332044',opacity);
      pixel(c,x,y-1,3,3,'#332044',opacity);
      pixel(c,x+2,y-2,1,5,'#332044',opacity);
      pixel(c,x+4,y-2,1,2,'#332044',opacity);
      pixel(c,x-3,y-1,3,1,'#ffd497',opacity*.88);
    }
  }
  function twinTail(c,t) {
    var u=phase((t+14)/92)*2;
    if (u>=1) return;
    var x=649-263*u, y=22+120*u, opacity=Math.min(1,u*10,(1-u)*10);
    for(var i=0;i<192;i++) {
      var spread=8*Math.pow(i/192,1.26), a=(1-i/192)*opacity, dy=y-i*.41;
      pixel(c,x+i,dy-spread-3,1,7,'#b880ff',a*.24);
      pixel(c,x+i,dy-spread,1,1,'#ffbcf3',a);
      pixel(c,x+i,dy+spread-2,1,6,'#73c5fb',a*.35);
      pixel(c,x+i,dy+spread,1,1,'#ddf5fc',a);
    }
    glow(c,x,y,17,'#f9adff',opacity);
    pixel(c,x-2,y-1,5,3,'#ffefcf',opacity);
    pixel(c,x-1,y-2,2,5,'#e5fbfe',opacity);
  }
  var lights;
  function blackout(c,t,photo) {
    // Find the lit windows once. The mountains and the blue reflections stay visible.
    if (!photo || !photo.naturalWidth) return;
    if (!lights) {
      lights=document.createElement('canvas');
      lights.width=740; lights.height=155;
      var ctx=lights.getContext('2d');
      ctx.drawImage(photo,0,414,1480,310,0,0,740,155);
      var im=ctx.getImageData(0,0,740,155), data=im.data;
      for (var y=0;y<155;y++) for (var x=0;x<740;x++) {
        var p=(y*740+x)*4, r=data[p], g=data[p+1], b=data[p+2];
        var edge=Math.min(1,y/13,(260-y-x*.2)/9,(732-y*.77-x)/23);
        var warm=Math.max(0,Math.min(1,(r-b*.72)/27));
        var water=x>536+y*.18 && x<682-y*.72 && y>35 && y<69;
        var nightBlue=Math.max(0,Math.min(1,1-y/108));
        data[p]=9; data[p+1]=15+nightBlue*8; data[p+2]=44+nightBlue*41;
        data[p+3]=Math.max(0,edge)*(water ? 100 : Math.min(253,48+240*warm));
      }
      ctx.putImageData(im,0,0);
    }
    c.save();
    for(var i=0;i<74;i++) {
      c.globalAlpha=Math.min(1,Math.max(0,(t-i*.033)*2));
      c.drawImage(lights,i*10,0,10,155,i*10,207,10,155);
    }
    c.restore();
  }
  function meteorShower(c,t,random) {
    for (var i=0; i<11; i++) {
      var age = phase(t/(4+random()*3)+i*.31+.08)*4;
      var x = 260+random()*425-age*165, y = 10+random()*58+age*72;
      if (age >= 1) continue;
      var a = Math.sin(age*Math.PI);
      for (var k=0; k<83; k++) {
        var strength = Math.pow(1-k/83,2)*a;
        pixel(c,x+k,y-k*.435,2,1,'#cfecff',strength);
        pixel(c,x+k,y-k*.435-2,2,4,'#81baff',strength*.24);
      }
      glow(c,x,y,12,'#93caff',a*.8);
      pixel(c,x-1,y-1,3,3,'#fcf3ff',a);
      pixel(c,x-3,y,7,1,'#e4f1ff',a*.7);
      pixel(c,x,y-3,1,7,'#e4f1ff',a*.7);
    }
  }

  // 港口与望远镜共用一张建筑图。天台按 1:4 缩绘，镜内直接用高清图层。
  var harbors = {};
  function harbor(c,scene) {
    if (!harbors[scene]) {
      var port=document.createElement('canvas');
      port.width=320; port.height=256;
      window.afDistance(port,0,scene);
      harbors[scene]=port;
    }
    c.globalAlpha=scene==='morning' ? .76 : .86;
    c.drawImage(harbors[scene],.551*width-40,.65*height-32,80,64);
  }
  function lanterns(c,t,random,zoom) {
    // 只在港口码头和塔间放灯。先上升，越过屋顶后才被风带向山谷。
    var quays=[583,590,598,605,614,621];
    c.save();
    for (var i=0;i<35;i++) {
      var z=random(), u=phase(i*.618+random()*.06+t*(.017+z*.009));
      var wind=u*u*(18+random()*68);
      var x=quays[i%quays.length]+(random()-.5)*7-wind+3*u*Math.sin(t*.41+i);
      var y=241-u*(64+random()*64);
      var a=Math.min(1,u*22,(1-u)*4)*(.79+.19*pulse(i+t*2.1));
      var s=(.72+z*.81)*(zoom ? .76 : 1);
      // 使用暖色零透明度边缘；渐隐时仍保持明亮的纸芯。
      var r=3.5*s, g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#ff8f39');g.addColorStop(1,'#ff8f3900');
      c.globalAlpha=a*.45; c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r);
      c.globalAlpha=a; c.fillStyle='#ff9143'; c.fillRect(x-s*.5,y-s*.8,s,s*1.55);
      c.fillStyle='#fff4b4'; c.fillRect(x-s*.42,y-s*.42,s*.84,s);
    }
    c.restore();
  }

  function aurora(c,t) {
    // 连续的帘幕叠上细密竖纹，底缘最亮，向高空消散。
    for (var i=0; i<2; i++) {
      var light = c.createLinearGradient(0,-110,0,9);
      light.addColorStop(0,'transparent');
      light.addColorStop(.43,i ? '#9893fc' : '#4886e6');
      light.addColorStop(.79,i ? '#73d4ed' : '#5ce8dc');
      light.addColorStop(.92,i ? '#b0f3f0' : '#7bfab7');
      light.addColorStop(1,'transparent');
      var a = t*.17+i*1.8;
      c.save();
      for (var x=30; x<735; x+=2) {
        var u = (x-30)/705;
        var wave = u*8+a+.68*Math.sin(u*14-a);
        var y = 102-27*i+34*Math.sin(wave)+9*Math.sin(2*wave+t*.3)+3*Math.cos(43*u-a);
        c.setTransform(1,0,0,1,x,Math.round(y));
        var ray = .65+.18*Math.cos(x*.31+a)+.17*Math.sin(x*1.33);
        pixel(c,0,-110,2,119,light,Math.sin(u*Math.PI)*ray*(i ? .38 : .54));
      }
      c.restore();
    }
  }

  function rain(c,t,random,room) {
    c.save();
    if (room) {
      // 窗户被显示器、绿植、窗框分割。单独裁切，防止雨丝穿过室内物品。
      c.beginPath();
      c.moveTo(922,0); c.lineTo(1050,0); c.lineTo(1050,217);
      c.lineTo(939,212); c.lineTo(924,190); c.lineTo(893,186);
      c.lineTo(893,112); c.lineTo(921,112); c.closePath();
      c.rect(1069,0,17,217);
      c.clip();
      for (var i=0; i<68; i++) {
        var x = 892+random()*194;
        var y = phase(random()+t*(.018+random()*.08)+.009*Math.sin(i+t))*225;
        var tint = i%3 ? '#e0b4ff' : '#ffd291';
        pixel(c,x,y-9,1,9,tint,.25);
        pixel(c,x,y,2,3,'#42336f',.6);
        pixel(c,x,y+2,1,1,tint,.95);
      }
    } else {
      // 只往远景落雨，避开前景人物与栏杆。
      c.beginPath();
      c.moveTo(0,0); c.lineTo(756,0); c.lineTo(749,177); c.lineTo(667,265);
      c.lineTo(652,295); c.lineTo(0,346); c.closePath(); c.clip();
    }
    for (var k=0; k<(room ? 140 : 680); k++) {
      var depth = random();
      var dy = phase(random()+t*(.64+depth*.77))*(room ? 245 : 380);
      var dx = room ? 885+random()*223-dy*.05 : random()*827-dy*.17;
      var alpha = (.08+depth*.25)*Math.sin(dy/(room ? 245 : 380)*Math.PI);
      pixel(c,dx,dy,1,3,'#bee1fa',alpha);
      if (depth > .5) pixel(c,dx-1,dy+3,1,4,'#becefa',alpha*.7);
    }
    c.restore();
  }

  // 两幅黄昏图各自的水线。坐标使用实际显示的画幅，望远镜还要留出
  // 船身、帆索、两道飘带和桥墩，屋顶则按前排楼房的高度逐段收口。
  var tideCache=[];
  function tideLayer(image,bay) {
    var x=bay?0:290,y=bay?301:243,w=bay?844:370,h=bay?211:36;
    var edge=bay ?
      'M0 302H80L73 319L77 341L73 341L80 362L78 388H71L69 357L62 332L59 348L49 343'+
      'L42 390H52L39 394L33 401V419L40 421L50 439L58 442L81 442L124 437L174 429L184 403'+
      'L192 389L181 396L171 398L169 395L169 353L159 341L157 325L155 339L144 331L142 341'+
      'L136 321L139 302H210L207 308L196 312L189 321L202 314L208 316L218 302H233V369'+
      'L255 369L274 371L309 370V378H334V388H371L384 387L414 389L448 388V373H460V378H476'+
      'V382H498V385H510V393H522V397H542V390H557V400H593V396H612V390H622V378H705V373'+
      'L739 377L768 379L787 386L812 388L831 390L820 407L810 413L780 414L768 432'+
      'L751 435L755 443L770 447L756 459L735 462L722 461L712 450L694 457L681 470L679 485'+
      'L659 482L640 479L629 484L613 512H0Z'+
      ' M313 302H337L334 306L339 307L329 319L313 319Z M351 302H362V318H342V314Z'+
      ' M80 384L117 386V405H113L109 395L95 388L82 389Z M125 387L140 388V404L125 405Z' :
      'M290 260L416 255L470 254L455 244L524 245L577 246L657 245L648 250L641 257'+
      'L630 260L628 264L618 266L608 270L602 274L590 271L585 275L573 271L568 275'+
      'L561 269L550 271L543 268L530 269L526 263L517 263L511 267L502 267L499 270'+
      'L486 266L473 273L459 270L455 264L447 266L440 264L427 263L418 268L405 266'+
      'L396 269L378 267L353 272L320 271L300 280L290 280Z';
    var mask=new Path2D(edge);
    if(bay) {
      // 栈桥下面的缝隙，细柱仍留在水面上方。
      [[238,242,336],[247,251,340],[316,324,352],[330,334,354],[345,351,356],
        [364,368,357],[463,469,358],[479,482,361],[498,502,367],[522,527,374],
        [543,553,383],[571,583,386],[603,609,387],[624,628,360],[636,649,359],
        [657,665,357],[679,684,357],[690,698,357]].forEach(function(slot) {
        mask.rect(slot[0],slot[2],slot[1]-slot[0],410-slot[2]);
      });
    }
    var opacity=document.createElement('canvas');
    opacity.width=w;opacity.height=h;
    var stencil=opacity.getContext('2d',{willReadFrequently:true});
    stencil.translate(-x,-y);stencil.fill(mask);
    var soft=stencil.getImageData(0,0,w,h),d=soft.data;
    // 桥柱、船舷和近岸保留一圈背光水影，蒙版只向水面内侧羽化。
    var distance=new Uint16Array(w*h),i;
    for(i=0;i<distance.length;i++) {
      if(d[4*i+3])distance[i]=1+Math.min(i%w?distance[i-1]:w,i>=w?distance[i-w]:0);
    }
    for(i=distance.length-1;i>=0;i--) {
      if(!distance[i])continue;
      var n=i%w;
      distance[i]=Math.min(distance[i],n<w-1?1+distance[i+1]:w,i<distance.length-w?1+distance[i+w]:h);
      var fade=bay?Math.min(1,distance[i]/5):Math.min(1,distance[i]/3,n/180);
      d[i*4+3]*=fade;
    }
    stencil.putImageData(soft,0,0);
    var plate=document.createElement('canvas');
    plate.width=w;plate.height=h;
    var pen=plate.getContext('2d',{willReadFrequently:true});
    if(bay)pen.drawImage(image,0,513,1024,510,0,-y,1024,512);
    else pen.drawImage(image,-x,-y,width,height);
    // 保留原图的光路和细碎倒影。只在第一次进红潮时读水面像素。
    var data=pen.getImageData(0,0,w,h),a=data.data;
    for(i=0;i<a.length;i+=4) {
      var l=a[i]*.23+a[i+1]*.59+a[i+2]*.18;
      var gold=Math.max(0,Math.min(1,(l-111)/92));
      a[i]=Math.min(253,l*1.52+4);
      a[i+1]=(7+l*.12)*(1-gold)+a[i+1]*gold;
      a[i+2]=(21+l*.30)*(1-gold)+a[i+2]*gold;
    }
    pen.putImageData(data,0,0);
    // 曲折的潮头先从远岸推入水道，再沿着两侧的岸壁散开。
    var front=document.createElement('canvas'),frame=document.createElement('canvas');
    frame.width=front.width=w;frame.height=h;front.height=3*h;
    var field=front.getContext('2d'),ramp=field.createLinearGradient(0,-h*.1,0,h*.1);
    ramp.addColorStop(0,'#081828');ramp.addColorStop(1,'#08182800');
    field.fillStyle=ramp;
    for(i=0;i<w;i++) {
      var bend=.083*Math.sin(i/w*3.7)+.025*Math.sin(i/w*13)+.012*Math.sin(i/w*34);
      field.setTransform(1,0,0,1,i,h*(1.5+bend));
      field.fillRect(0,-2*h,1,4*h);
    }
    return {image:image.currentSrc,opacity:opacity,plate:plate,front:front,frame:frame,x:x,y:y,w:w,h:h};
  }
  function tide(c,image,bay,t,strength) {
    if(!(strength>0) || !image || !image.complete || !image.naturalWidth)return;
    var id=bay?1:0,water=tideCache[id];
    if(!water || water.image!==image.currentSrc)water=tideCache[id]=tideLayer(image,bay);
    var w=water.w,h=water.h,p=water.frame.getContext('2d'),x,y,i;
    var edge=(Math.min(1,strength)*1.42-.21)*h;
    p.save();
    p.drawImage(water.plate,0,0);
    // 涟漪往近处变宽，水脊上补亮光、波谷压暗，保持原有的夕阳和岸灯反射。
    for(i=0;i<(bay?480:90);i++) {
      var u=phase(i*.61803),v=phase(i*.37171),osc=t*(1.1+.7*phase(i*.63))+i*4.1;
      var size=(bay?1:.55)*(.25+.9*v);
      x=u*w+Math.sin(osc*.65)*size*5;
      y=v*h+Math.cos(osc)*size*1.3;
      var twinkle=pulse(osc);
      pixel(p,x,y,Math.ceil((3+i%19)*size),1,i%3?'#ff684a':'#350b2c',.34*twinkle);
      if(i%4===0)pixel(p,x+2,y,1+i%5,1,'#ffb765',.76*Math.pow(twinkle,5));
    }
    p.globalAlpha=1;
    p.globalCompositeOperation='destination-in';
    p.drawImage(water.opacity,0,0);
    if(strength<1) {
      p.drawImage(water.front,0,1.5*h-edge,w,h,0,0,w,h);
    }
    p.restore();
    c.save();
    c.globalAlpha=Math.min(.94,strength*4);
    c.drawImage(water.frame,water.x,water.y);
    c.restore();
  }

  // The three stacked panoramas share their piers, waterfront and waterline.
  // Source coordinates let the lights rise from the same roofs while panning.
  window.afBay = function (canvas,image,sky,weather,t,dark,strength) {
    var c=canvas.getContext('2d'), row=sky==='morning'?0:sky==='dusk'?1:2;
    if (!c) return;
    c.save();
    c.drawImage(image,0,512*row+1,1024,510,0,0,1024,512);
    if(sky==='dusk')tide(c,image,true,t,strength);
    if (dark) pixel(c,0,0,1024,512,'#05122e',.65);
    for (var i=0;i<124;i++) {
      var x=27+i*577%717, y=367+i*83%134;
      if (x<199 && y<446 || x>695 && y>464 || x>735) continue;
      pixel(c,x+2*Math.sin(t+i),y,2+i%6,1,i%3?'#ffe4a3':'#b5e9f5',.38*pulse(t*2+i));
    }
    if (weather==='lantern' && row!==0) {
      var start=[[352,317],[459,295],[512,304],[564,333],[628,308],[754,260],[688,178],[582,193]];
      for (i=0;i<38;i++) {
        var pt=start[i%start.length], z=phase(i*.473), life=phase(i*.618+t*(.017+z*.009));
        x=pt[0]+Math.cos(i*7)*20+Math.sin(2*i+t*.44)*life*9-life*life*(52+164*phase(i*.871));
        y=pt[1]-life*(pt[1]-8+Math.sin(i)*29);
        var opacity=Math.min(1,life*14,(1-life)*5)*(.8+.2*pulse(t*2+i));
        var size=(.45+z*.52)*(pt[1]<240 ? .73 : 1);
        c.save();
        c.translate(x,y); c.rotate(Math.sin(t*.55+i)*.12); c.scale(size,size);
        var glow=c.createRadialGradient(0,0,0,0,0,18);
        glow.addColorStop(0,'#ffbb6dbc'); glow.addColorStop(1,'#ff782800');
        pixel(c,-18,-18,36,36,glow,opacity);
        pixel(c,-4,-6,8,10,'#fc7846',opacity);
        pixel(c,-3,-5,6,10,'#ffb546',opacity);
        pixel(c,-2,-2,4,6,'#fff1ac',opacity);
        pixel(c,-3,5,6,1,'#f07c38',opacity);
        c.restore();
      }
    } else if (weather==='rain') {
      pixel(c,0,0,1024,512,'#121a43',.27);
      for (i=0;i<460;i++) {
        y=phase(i*.782+t*(.7+phase(i*.91)))*520;
        x=(i*613%1120)-y*.16;
        pixel(c,x,y,1,4,'#cdedfc',.28);
        pixel(c,x-1,y+4,1,4,'#cdedfc',.16);
      }
    } else if (weather==='meteor' || weather==='aurora') {
      c.beginPath();
      c.moveTo(150,0); c.lineTo(380,160); c.lineTo(516,120); c.lineTo(572,0); c.clip();
      c.translate(160,2); c.scale(.59,.61);
      if (weather==='meteor') {
        var n=47;
        meteorShower(c,t,function () { return phase(++n*.618); });
      } else aurora(c,t);
    }
    c.restore();
  };

  // A distant, empty broom and its wake pass over the crescent.
  function moonlight(c,u) {
    if(u<0 || u>1)return;
    var x=491+242*u,y=185-77*u+8*Math.sin(u*3.4),fade=Math.min(1,u*8,(1-u)*6);
    for(var j=0;j<30;j++) {
      var d=(j*7+u*29)%34;
      pixel(c,x-d-9,y+d*.32+Math.sin(j*4)*d*.28,1,1,'#ffdf9a',fade*(1-d/34)*.85);
    }
    for(var k=-13;k<14;k++) {
      var r=Math.max(0,Math.floor((-k-4)/2.5));
      pixel(c,x+k,y-k*.32-r,1,1+2*r,'#15102f',fade);
    }
    pixel(c,x-6,y+1,2,3,'#bb7849',fade);glow(c,x+13,y-4,6,'#ffd888',fade*.6);
  }
  window.afLastTrain=function (canvas,age,sky) {
    var c=canvas.getContext('2d'),u=age/15;
    if(!c||u<0||u>=1)return;
    c.save();
    var x=706-u*362,y=sky==='morning'?258:266;
    c.beginPath();c.rect(399,y-10,297,26);c.clip();
    for(var i=0;i<6;i++) {
      var xx=x+13*i,yy=y-(xx-540)*.031;
      var a=Math.min(1,Math.max(0,(xx-470)/60),Math.max(0,(686-xx)/32));
      pixel(c,xx,yy,12,5,'#2a3048',a);
      pixel(c,xx,yy,12,1,sky==='morning'?'#a6e6df':'#898ac3',a);
      for(var j=0;j<4;j++)pixel(c,xx+1+3*j,yy+1,2,2,'#ffcf79',a);
      if(i===0)glow(c,xx,yy+2,6,'#ffcf8e',a*.7);
    }
    c.restore();
  };
  window.afWeather = function (canvas,scene,weather,t,seed,blackoutAge,photo,lens,strength,moon) {
    var c = canvas.getContext('2d');
    if (!c) return;
    var state = seed >>> 0;
    function random() {
      state = (1664525*state+1013904223) >>> 0;
      return state/4294967296;
    }
    c.save();
    c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    c.clearRect(0,0,width,height);
    if (scene === 'sideb') {
      rain(c,t,random,true);
    } else {
      if(scene==='dusk')tide(c,photo,false,t,strength);
      if (weather === 'rain') pixel(c,0,0,width,height,'#191b46',.22);
      shoreline(c,t,random,scene === 'morning',scene === 'night');
      if (weather !== 'rain') sky(c,t,random,scene === 'night',scene === 'morning');
      if (scene==='dusk' && weather!=='rain') crossing(c,t);
      if (scene==='night' && weather==='calm') twinTail(c,t);
      if (scene==='night' && lens<0 && weather!=='rain') moonlight(c,moon===null?(t%88-20)/5:moon);
      if (lens!==0) harbor(c,scene);
      if (scene==='night' && blackoutAge>=0) blackout(c,blackoutAge,photo);
      switch (weather) {
        case 'rain': rain(c,t,random,false); break;
        case 'meteor': meteorShower(c,t,random); break;
        case 'lantern':
          if (scene==='dusk' || scene==='night') lanterns(c,t,random,lens>=0);
          break;
        case 'aurora': aurora(c,t); break;
      }
    }
    c.restore();
  };
}());

/* Long lens inserts. One native canvas pixel equals a quarter of a weather pixel. */
window.afDistance = function (canvas, target, sky, occupied) {
  'use strict';
  var c=canvas.getContext('2d'), state=619;
  if (!c) return;
  function rng() { state=state*16807%2147483647; return state/2147483647; }
  function box(color,x,y,w,h) {
    c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function shine(x,y,r) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#ffb44e75'); g.addColorStop(1,'#f7683400');
    box(g,x-r,y-r,r*2,r*2);
  }
  var morning=sky==='morning', night=sky==='night';
  var ink=night?'#111536':morning?'#144253':'#231634';
  var wall=night?'#27366b':morning?'#448384':'#5d355b';
  var rim=night?'#7594d5':morning?'#ffe4a2':'#e7847e';
  var light=morning?'#ffe09a':night?'#ffcb7e':'#ffba6b';
  var shade=night?'#1e2652':morning?'#2d6671':'#3a214c';
  var i,j,x,y;
  c.clearRect(0,0,320,256);
  if (target===3) {
    // Small stepped islands, hand-built in isometric columns. No tile textures.
    function block(col,row,z,cap,deep) {
      var a=159+(col-row)*12,b=112+6*(col+row)-z*12;
      for(var k=-12;k<12;k++) {
        var r=Math.floor(Math.abs(k+.5)*.5),level=6-r;
        box(k<0?deep:shade,a+k,b+level,1,12);
        box(cap,a+k,b-level,1,2*level);
      }
    }
    var grass=morning?'#7db477':night?'#5583a4':'#977071',soil=morning?'#8b7653':'#50405a';
    for(i=0;i<136;i++) {
      x=43+Math.floor(rng()*226);y=145+Math.abs(x-160)*.07+Math.floor(rng()*36);
      if(Math.abs(x-160)<90)box(i%4?rim:light,x,y,3+Math.floor(11*rng()),1);
    }
    for(var row=0;row<7;row++)for(var col=0;col<8;col++) {
      var dist=Math.hypot(col-3.5,row-3);
      if(dist>4.2)continue;
      var h=dist>3.2?0:dist>2?1:col<4?3:2;
      for(var k=0;k<=h;k++)block(col,row,k,h?grass:rim,soil);
    }
    // A crown extends over adjacent columns. Draw it only after the ground.
    function tree(col,row,h) {
      var x=159+12*(col-row),y=112+6*(col+row)-h*12;
      var leaves=night?'#499a9a':morning?'#6ab57c':'#b38a60';
      box(ink,x-6,y-51,12,52);box(soil,x-5,y-51,5,51);
      for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++) {
        block(col+i,row+j,h+5,leaves,night?'#286477':'#436364');
      }
      block(col,row,h+6,leaves,wall);
    }
    tree(2,3,3);tree(5,2,2);
    box(ink,170,111,2,38);box(light,172,111,15,9);shine(183,112,11);
    return;
  }
  if (target===1) {
    // Penthouse, antenna, ducts, railings and the silhouette behind the glass.
    box(ink,82,86,159,170); box(shade,84,89,145,167);
    box(wall,84,89,145,9); box(ink,80,83,164,6); box(rim,81,83,163,1);
    box(ink,176,60,45,23);box(wall,176,62,38,21);box(rim,174,59,48,2);
    box(shade,182,67,18,16);box(ink,184,68,14,15);box(rim,187,70,8,3);
    box(ink,118,32,2,52);
    [43,49,53].forEach(function (y,i) { box(ink,108+i*3,y,28-i*5,1); });
    box(ink,115,77,8,6); box(light,118,31,2,2); shine(119,32,6);
    for(i=0;i<13;i++) box(ink,82+7*i,72,1,11);
    box(ink,82,72,86,1);
    for(j=0;j<3;j++) {
      y=105+67*j;
      for(i=0;i<3;i++) {
        x=92+i*48;
        var lit=i===1&&!j ? occupied : rng()>.55;
        box(ink,x-2,y-2,43,46);box(lit?light:wall,x,y,39,42);
        box(lit?'#ffdd9e':shade,x+4,y+6,33,36);
        if (lit) shine(x+19,y+18,42);
        box(ink,x+1,y+8,37,2);
        box(ink,x+7,y,1,42);box(ink,x+32,y,1,42);
        for(var a=0;a<5;a++) {
          box(lit?'#d47d5b':wall,x+2*a,y,2,40-a*7);
          box(lit?'#df895c':wall,x+37-2*a,y,2,41-a*7);
        }
      }
      box(ink,79,y+44,159,11);box(wall,79,y+44,148,5);box(rim,79,y+44,148,1);
      for(i=0;i<23;i++) box(ink,81+7*i,y+30,1,14);
      box(ink,79,y+30,157,2);
    }
    if (occupied) {
      box(ink,155,116,11,14);box(ink,153,119,15,12);
      box(ink,151,131,19,17);box(ink,149,135,23,8);
      box(ink,151,122,19,6);box(rim,152,122,17,1);
      [153,163].forEach(function (x) {
        box('#596282',x,123,5,4);box('#bbcef6',x,123,2,2);
      });
      box('#865975',153,140,15,1);
    }
    for(i=0;i<28;i++) box(ink,108+rng()*15,130+rng()*12,3,5);
    box(wall,108,141,14,8);box(rim,107,140,16,1);
    for(i=0;i<7;i++) {
      x=35+i*39; y=176+rng()*45;
      box(ink,x,y,42,90);box(wall,x,y,38,3);
      for(j=0;j<8;j++) box(rng()>.55?light:shade,x+5+8*(j%4),y+9+14*(j>>2),5,7);
    }
    for(i=0;i<320;i++) {
      box(ink,i,158+29*Math.sin(i/117),1,2);
      box(ink,i,165+27*Math.sin(i/114),1,1);
    }
  } else {
    // 天亮后水面与山脚抬高，屋脊跟随晨景岸线，窗格只留下水色倒影。
    c.save();
    if (morning) {
      c.translate(0,-19); c.scale(1,.61); c.globalAlpha=.68;
      ink='#27626d'; shade='#5d9387'; light='#86ada0';
    }
    var tile=morning?'#387d78':night?'#174069':'#593056';
    var facade=morning?'#f4d098':night?'#773e4c':'#a74946';
    var stone=morning?'#7bb4b5':night?'#183678':'#623467';
    var sunlit=morning?'#a1c4b3':night?'#224786':'#763968';
    var gold=morning?'#e7a654':night?'#ffad54':'#ffd081';
    var leaves=morning?'#ed914a':night?'#ac4842':'#bc453f';
    // 山壁分成参差的石柱和缓坡。朝向海湾的岩面略亮，山脚留出水道。
    function ridge(points,base) {
      for(var n=1;n<points.length;n++) {
        var left=points[n-1], right=points[n];
        var tint=rng()>.7 ? shade : stone;
        for(var px=left[0];px<right[0];px++) {
          var u=(px-left[0])/(right[0]-left[0]);
          var py=Math.round(left[1]+(right[1]-left[1])*u+rng()*2);
          var depth=base-py;
          box(tint,px,py,1,depth);
          if(u<.3) box(sunlit,px,py,1,Math.floor(depth*(.5-1.5*u+rng()*.08)));
          box(tile,px,py,1,2+Math.floor(rng()*3));
          if(rng()>.4) box(sunlit,px,py,1,1);
        }
      }
    }
    ridge([[0,126],[24,106],[44,98],[53,morning?94:68],[66,morning?90:65],[73,morning?94:74],[78,97],[90,94],
      [104,99],[132,109],[155,103],[163,69],[179,66],[189,88],[223,81],
      [238,64],[246,morning?62:37],[262,morning?59:31],[279,67],[302,61],[320,morning?59:51]],148);
    ridge([[0,133],[39,113],[61,109],[76,118],[109,129],[124,122],[145,116],
      [165,108],[184,93],[202,79],[220,87],[248,76],[265,65],[289,72],[320,65]],152);
    function tree(px,py,r) {
      box(ink,px,py-r,2,r+1);
      for(var k=0;k<24;k++) {
        var a=rng()*6.28, d=rng()*r;
        var dx=d*Math.cos(a), dy=d*Math.sin(a)*.8;
        box(dy<-.24*r && k%3 ? gold : leaves,px+dx-2,py-r+dy-2,4,4);
        if(k%3===0) box(gold,px+dx,py-r+dy-1,2,1);
      }
    }
    // 临水街廊、错层的山城与飞檐。下层屋檐比上层开阔。
    function pavilion(p,base,levels,span) {
      var roof;
      for (var level=0;level<levels;level++) {
        var half=span-2*level;
        roof=base-12-level*13;
        box(ink,p-half+4,roof,2*half-7,13);
        box(facade,p-half+5,roof+2,half*2-10,9);
        for(var wx=p-half+7;wx<p+half-6;wx+=4) {
          if (rng()>.17) box(light,wx,roof+4,2,6);
          box(facade,wx,roof+6,2,1);
        }
        for(var dx=-half;dx<=half;dx++) {
          var f=Math.abs(dx/half);
          var rise=Math.round(9*(1-f)*(1-f)+Math.pow(f,7)*6);
          var tip=Math.round(Math.pow(f,6)*5);
          box(tile,p+dx,roof-rise,1,rise+2-tip);
          box(ink,p+dx,roof+1-tip,1,2);
          box(rim,p+dx,roof-rise,1,1);
        }
        box(gold,p-half+2,roof,2,3); box(gold,p+half-3,roof,2,3);
        if (!morning) shine(p,roof+7,span);
      }
      box(ink,p,roof-13,1,5); box(rim,p-1,roof-13,3,1);
    }
    pavilion(53,141,1,24); tree(74,142,9);
    pavilion(94,143,1,15); tree(105,137,6);
    tree(229,91,10); pavilion(204,94,morning?1:2,18);
    pavilion(249,115,morning?2:3,16); tree(268,113,12);
    pavilion(216,122,2,18); tree(184,104,9);
    pavilion(163,135,2,21); tree(147,141,8);
    pavilion(273,137,1,30); pavilion(225,152,2,18);
    tree(246,137,11); pavilion(284,156,1,24);
    // 码头斜接暖色石阶，靠海一侧有一对悬彩门楼。
    for(i=0;i<25;i++) {
      x=199-i*1.3+3*Math.cos(i/5); y=104+i*2;
      box(shade,x-2,y,17,4); box(facade,x,y,13,3); box(gold,x,y,13,1);
      if(i%4===0) {
        box(ink,x-2,y-6,1,6); box(light,x-3,y-7,3,3);
        if(!morning) shine(x-2,y-5,7);
      }
    }
    pavilion(198,154,1,18); tree(216,157,6);
    function pier(start,end,level,slope) {
      for(var px=start;px<=end;px++) {
        var py=level+(px-start)*slope;
        box(ink,px,py,1,4); box(gold,px,py,1,1);
        if((px-start)%9===0) {
          box(ink,px,py-3,2,13); box(light,px,py-4,2,2);
          if(!morning) shine(px,py-3,6);
        }
      }
    }
    pier(87,165,164,-.17); pier(125,179,176,-.37); pier(176,274,156,0);
    function gate(px,base) {
      box(ink,px-7,base-25,15,27); box(facade,px-5,base-22,11,19);
      box(light,px-3,base-18,6,11); box(ink,px-6,base-13,12,2);
      pavilion(px,base-20,1,15);
      for(var k=0;k<27;k++) {
        var drop=1-Math.pow(1-k/27,2.6);
        box(gold,px-6-k,base-23+drop*22,2,2);
        box(facade,px-6-k*.7,base-23+drop*27,2,2);
      }
      if(!morning) shine(px,base-12,12);
    }
    gate(101,162); gate(135,175); tree(165,161,8); tree(234,155,7);
    // 左侧留白给双桅帆船。帆骨随帆面弯曲，水中只留碎光。
    function sail(px,py,h) {
      box(ink,px,py-h-4,2,h+4); box(gold,px-6,py-h-3,6,2);
      for(var k=0;k<h-4;k++) {
        var spread=Math.round(h*(.2+.17*Math.sin(k*3/h)));
        box(morning?'#ffdfa0':night?'#b98a65':'#f8aa5e',px-spread,py-h+k,spread,1);
        if(k%7===3) box(ink,px-spread,py-h+k,spread,1);
      }
    }
    sail(54,175,38); sail(70,175,26);
    for(i=0;i<7;i++) box(ink,34+i,174+i,49-2*i,1);
    box(light,38,173,39,1); box(light,64,171,3,2);
    [54,70,101,135,164,193,225,247,272].forEach(function (p) {
      for(var k=0;k<24;k++) {
        var v=rng(), dy=(p<=135?182:165)+Math.round(v*30), drift=rng()*(12+v*8);
        box(morning?'#38798075':k%3?'#ffab6480':'#49285752',p+drift-9,dy,2+Math.round(rng()*4),1);
      }
    });
    c.restore();
  }
  c.save();c.globalCompositeOperation='destination-in';
  var fade=c.createLinearGradient(0,0,320,0);
  fade.addColorStop(0,'transparent');fade.addColorStop(.25,ink);fade.addColorStop(.75,ink);fade.addColorStop(1,'transparent');
  box(fade,0,0,320,256);
  var bottom=c.createLinearGradient(0,190,0,256);
  bottom.addColorStop(0,ink);bottom.addColorStop(1,'transparent');
  box(bottom,0,0,320,256);
  c.restore();
};
