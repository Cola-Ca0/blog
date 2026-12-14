/* 空中索道 · 朝山侧的观景窗。米制坐标，x 横跨两条车道，y 海拔，z 沿山坡。 */
(function () {
  'use strict';
  var abs=Math.abs,max=Math.max,min=Math.min,round=Math.round,sin=Math.sin,cos=Math.cos,PI=Math.PI;
  var spans=[-12,78,208,328], separation=9.4;
  function clamp(n) { return min(1,max(0,n)); }
  function random(seed) {
    return function () { seed=Math.imul(seed,1664525)+1013904223>>>0; return seed/4294967296; };
  }
  function layer(w,h) {
    var el=document.createElement('canvas');
    el.width=round(w);el.height=round(h);
    return el.getContext('2d');
  }
  function rect(c,color,x,y,w,h) { c.fillStyle=color;c.fillRect(x,y,w,h); }
  function line(c,color,x,y,u,v,d) {
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
    c.strokeStyle=color;c.lineWidth=max(.32,d);c.stroke();
  }
  function dot(c,color,x,y,r) {
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
  }
  function fill(c,pts,color) {
    c.beginPath();c.moveTo(pts[0].x,pts[0].y);
    for(var i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function ramp(c,x,y,u,v,colors) {
    var g=c.createLinearGradient(x,y,u,v);
    colors.forEach(function (color,i) {g.addColorStop(i/(colors.length-1),color);});
    return g;
  }
  function glow(c,x,y,r,color) {
    if(r<.55)return;
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    rect(c,g,x-r,y-r,r*2,r*2);
  }
  function cable(z) {
    for(var i=1;i<spans.length;i++) if(z<=spans[i]) {
      var a=spans[i-1], width=spans[i]-a,u=(z-a)/width;
      return 68+z*.132-width*.094*u*(1-u);
    }
    return 68+z*.132;
  }

  // 远景只做摄影机平移和调色，不变形。保留楼窗和暮光中的亮部。
  function panorama(w,h,photo) {
    var a=layer(w,h), b=layer(w,h), r=random(311),i,x,y;
    if(photo && photo.naturalWidth) {
      a.drawImage(photo,0,0,w,h);
    } else {
      rect(a,ramp(a,0,0,0,h,['#263665','#805c9c','#e78987','#594876','#1a253e']),0,0,w,h);
      glow(a,w*.3,h*.41,h*.4,'#ffbb80ac');
      for(i=0;i<3;i++) for(x=0;x<w;x++) {
        y=h*(.425+i*.032-.032*abs(sin(x*.008+i))-.015*cos(x*.023)+r()*.004);
        rect(a,['#735472','#514769','#38385c'][i],x,y,1,h-y);
      }
      for(i=0;i<w*1.6;i++) {
        x=r()*w;y=h*(.5+.6*i/(w*1.6));var f=r()*42+4;
        rect(a,'#2e3154',x,y-f,16,f);
        for(var j=0;j<17;j++) rect(a,j%2?'#ffc989aa':'#a1cdf4bb',x+13*r(),y-f*r(),2,1);
      }
    }
    b.drawImage(a.canvas,0,0);
    rect(b,ramp(b,0,0,0,h,['#071149db','#121f74cd','#142d80c4','#12225969','#0e184147']),0,0,w,h);
    b.globalCompositeOperation='screen';
    for(i=0;i<w*.84;i++) {
      x=r()*w;y=r()*h*.35;
      dot(b,'#d2e6ffad',x,y,r()*.95);
      if(i%46===0) glow(b,x,y,5,'#c6c9ff9a');
    }
    for(i=0;i<w*1.12;i++) {
      x=r()*w;y=h*(.59+.41*r());
      var size=r()*(y/h-.25)*2;
      rect(b,i%4?'#ffbf7dcc':'#9bd5ffb5',x,y,size*1.7,size);
      if(i%12===0) glow(b,x,y,5*size,'#ff953673');
    }
    return [a.canvas,b.canvas];
  }
  // 独立绘制的玻璃办公楼立面。近处有设备层、百叶和楼层间的窗帘。
  function frontage(r,index) {
    var c=layer(216,420), x,y;
    var glass=index%2 ? ['#966c83','#495580','#1c3458','#18213c']:['#786887','#3b5270','#22324e','#131d33'];
    rect(c,ramp(c,0,0,84,390,glass),0,0,216,420);
    for(y=14;y<420;y+=23) {
      rect(c,'#192139aa',0,y,216,19);
      var lit=r()>.36;
      for(x=5;x<207;x+=13) {
        var hot=lit && r()>.39;
        var color=hot?(r()>.28?'#ffcf91':'#c0ecff'):(r()>.5?'#414d6b':'#374560');
        rect(c,color,x,y+2,11,14);
        if(hot) {
          rect(c,'#fff2c4',x,y+2,11,2);
          rect(c,'#845052ad',x+1,y+6+r()*6,4+r()*6,5);
          glow(c,x+4,y+6,15,'#f9893733');
        }
        rect(c,'#202b4088',x,y+11,11,1);
      }
      rect(c,'#91889c7a',0,y+21,216,1);
    }
    for(x=0;x<216;x+=52) {
      rect(c,'#1e2941',x,0,4,420);rect(c,'#c19b9480',x,0,1,420);
    }
    rect(c,'#172137',0,0,216,12);rect(c,'#bc9291',0,0,216,2);
    if(index%3===1) rect(c,'#75b9e0',0,10,215,2);
    return c.canvas;
  }
  // 吊厢的玻璃是半透明的，背面、座椅、窗棂、釉面漆各有独立的遮挡层。
  function cabin(side) {
    var c=layer(480,460), x,i;
    var steel=ramp(c,0,0,480,0,['#10172b','#48505c','#161e2d','#303744','#111725']);
    var paint=ramp(c,0,308,0,450,['#ffc16b','#e17143','#a3372c','#642432','#291f33']);
    c.beginPath();c.moveTo(29,3);c.lineTo(450,3);c.quadraticCurveTo(477,4,480,55);
    c.lineTo(480,399);c.quadraticCurveTo(476,448,433,452);
    c.lineTo(48,452);c.quadraticCurveTo(2,448,0,396);c.lineTo(0,50);
    c.quadraticCurveTo(0,6,29,3);c.clip();
    rect(c,steel,0,0,480,460);
    rect(c,paint,0,307,480,139);
    rect(c,ramp(c,0,5,0,51,['#ffe4ac','#ec8b4d','#b94532','#4a232e']),0,3,480,54);
    rect(c,'#ffb76c',26,60,428,238);
    rect(c,ramp(c,0,60,0,304,['#563b44','#ffc982','#ba734a','#343345']),25,60,430,243);
    rect(c,'#feeaaa',104,67,274,7);
    for(x=62;x<449;x+=84) {
      rect(c,'#624450',x,72,7,222);
      rect(c,'#372b3f',x,265,76,27);
      rect(c,'#9f5044',x,244,76,26);
    }
    rect(c,'#522f37',29,223,428,6);
    for(i=0;i<4;i++) {
      x=93+i*94;rect(c,'#402c37',x,72,3,24);
      c.beginPath();c.arc(x+1,106,9,0,PI*2);c.strokeStyle='#845544';c.lineWidth=3;c.stroke();
    }
    rect(c,ramp(c,0,55,120,298,['#22335383','#ffd38333','#27456399']),25,55,430,250);
    for(i=0;i<3;i++) {
      x=80+148*i;
      fill(c,[{x:x,y:58},{x:x+24,y:58},{x:x-62,y:300},{x:x-90,y:300}],'#fbe3e321');
    }
    for(x=side?155:119;x<433;x+=side?169:242) {
      rect(c,'#181c29',x,48,12,270);rect(c,'#906757',x,59,2,243);
    }
    for(x=3;x<480;x+=462) {
      rect(c,'#101522',x,34,11,341);rect(c,'#a28578',x+1,52,2,267);
    }
    rect(c,'#241b26',0,304,480,18); rect(c,'#ffc578',7,318,466,3);
    rect(c,'#ffb25c',0,362,480,3);rect(c,'#28182b',0,418,480,11);
    for(x=39;x<450;x+=360) {
      rect(c,'#562635',x,378,43,15);rect(c,'#ffd57e',x+3,381,37,7);
      glow(c,x+22,384,41,'#ffa4439e');
    }
    if(side) rect(c,'#24133146',0,0,480,460);
    return c.canvas;
  }
  // 一片静止的曲面玻璃：室内暖光、密封条、雨滴的亮边都贴在玻璃上。
  function frame(w,h) {
    var c=layer(w,h),r=random(791),e=min(h*.042,w*.051),i,x,y;
    var g=c.createRadialGradient(w*.5,h*.45,w*.14,w*.5,h*.45,max(w*.72,h*.8));
    g.addColorStop(0,'#0c132800');g.addColorStop(1,'#0c152b7d');rect(c,g,0,0,w,h);
    for(i=0;i<w*h/90;i++) {
      x=r()*w;y=r()*h;
      rect(c,i%2?'#d8cde711':'#0c142b1c',x,y,1.4,1);
    }
    for(i=0;i<w/7;i++) {
      x=r()*w;y=r()*h;
      if(abs(x-w*.5)<w*.31 && y>h*.16 && r()>.18) continue;
      var radius=(.7+Math.pow(r(),3)*4.1)*h/824;
      c.save(); c.translate(x,y); c.scale(1,1+.55*r());
      dot(c,'#17223f44',0,0,radius);
      dot(c,'#96a9c85b',0,radius*.25,radius*.76);
      dot(c,'#def2fff0',-radius*.42,-radius*.48,radius*.21);
      c.beginPath(); c.arc(0,0,radius*.92,.35,2.21);c.strokeStyle='#e7eaff90';c.lineWidth=.71;c.stroke();
      if(radius>3 && r()>.55) line(c,'#dae4ff26',0,-radius,1,-radius*4,.7);
      c.restore();
    }
    for(i=0;i<2;i++) {
      c.save(); if(i){c.translate(w,0);c.scale(-1,1);}
      c.beginPath(); c.moveTo(-3,0); c.lineTo(w*.32,0);
      c.quadraticCurveTo(e*.7,e*.1,e*.92,e*2.9); c.lineTo(e*.77,h-e*2.6);
      c.quadraticCurveTo(e*.74,h-e*.74,e*4.6,h-e*.71); c.lineTo(-2,h);c.closePath();
      c.fillStyle=ramp(c,0,0,e,0,['#0d1421','#242934','#6b5660','#191928','#0e1422']); c.fill();
      c.strokeStyle='#101523';c.lineWidth=e*.21;c.stroke();
      line(c,'#f9b47b6b',e*.56,e*2.6,e*.49,h-e*2.2,1.4);
      rect(c,ramp(c,e,0,e*6,0,['#f2cfa622','#e1edff00']),e,e*2,e*5,h-4*e);
      c.restore();
    }
    rect(c,ramp(c,0,0,0,e*.7,['#101622','#282d38','#0e1424']),0,0,w,e*.68);
    rect(c,ramp(c,0,h-e*1.2,0,h,['#120f1b','#665560','#26263a','#0e1322']),0,h-e*1.2,w,e*1.2);
    line(c,'#e4a36998',w*.11,h-e*.79,w*.68,h-e*.79,1.2);
    c.save();c.translate(w*.72,h*.065);c.rotate(.058);
    rect(c,ramp(c,0,0,0,e*.75,['#ffe7ca00','#ffe7ca1e','#ffe7ca00']),0,0,w*.17,e*.75);
    rect(c,'#ffdcad17',6,e*.28,w*.155,e*.14);
    c.restore();
    return c.canvas;
  }

  // 树冠从右侧斜坡进入视野。三个不同距离的山脊分别投影。
  function woods(seed) {
    var c=layer(2410,870),r=random(seed), i,j,x,y;
    var base=ramp(c,0,0,0,870,['#33486a','#182e44','#0a172d']);
    function hill(x) {
      return 95+1.8*max(0,781-x)+16*cos(x*.025)+9*sin(x*.031)+
        74*sin(max(0,x-940)*.007)+.34*max(0,x-1130);
    }
    for(x=340;x<2410;x++) {
      y=hill(x)+r()*6;rect(c,base,x,y,1,max(0,870-y));
      if(x%17===0) {
        var tall=8+34*r();
        for(i=0;i<tall;i++) {
          var broad=i*(.1+r()*.19);
          rect(c,'#26394b',x-broad,y-tall+i,broad*2,2);
        }
      }
    }
    // 一簇枝叶有统一的受光方向，再用细笔点亮树冠。
    var leaves=['#14253b','#203347','#294557','#476067','#885c57'];
    for(y=16;y<886;y+=8) for(x=340;x<2420;x+=12) {
      var px=x+r()*10,py=y+r()*8;
      if(py<hill(px)) continue;
      var radius=4+r()*14;
      var bright=sin(px*.014+py*.009)+cos(py*.04)+r()*.53;
      dot(c,'#0e1f34',px,py,radius);
      for(j=0;j<7;j++) {
        var a=r()*PI*2, dx=cos(a)*radius*.71,dy=sin(a)*radius*.53;
        dot(c,leaves[dy<0?(bright>1.15?2:1):0],px+dx,py+dy-radius*.28,radius*.52);
        if(dy<0) dot(c,leaves[bright>1.8?4:bright>1?3:2],px+dx-r()*3,py+dy-radius*.69,.35+r()*1.32);
        if(dy<0) {
          var sx=px+dx-r()*6,sy=py+dy-radius*.51;
          line(c,bright>1?'#93a39a55':'#5d78984d',sx,sy,sx+2,sy-1,.75);
        }
      }
    }
    for(i=0;i<164;i++) {
      y=79+i*4.7;x=847-y*.32+56*sin(i*.063);
      rect(c,'#262638',x-1,y,23,6);rect(c,'#815951',x,y,21,1.7);
      if(i%8===0) {
        rect(c,'#14172b',x-2,y-18,3,18);rect(c,'#ad7754',x-1,y-15,.7,15);
        glow(c,x,y-15,23,'#ffab5187'); rect(c,'#ffe3a2',x-2,y-17,4,5);
      }
    }
    for(i=0;i<275;i++) {
      x=430+r()*1940; y=hill(x)+r()*198;
      if(y>883 || abs(x-847+y*.32)<108)continue;
      var tall=14+53*r(), ink=i%3?'#0c1e32':'#102a36';
      rect(c,ink,x-1,y-tall,2,tall);
      for(j=0;j<16;j++) {
        var dy=tall*j/18,d=dy*(.1+r()*.25);
        line(c,ink,x-d,y-tall+dy+5,x,y-tall+dy,3.6);
        line(c,ink,x+d,y-tall+dy+6,x,y-tall+dy,3.3);
        if(j%3===0) line(c,'#335067',x-d,y-tall+dy+3,x-d*.4,y-tall+dy,1);
      }
    }
    c.globalCompositeOperation='destination-in';
    rect(c,ramp(c,1850,0,2410,0,['#182535','#18253500']),0,0,2410,870);
    rect(c,ramp(c,0,532,0,870,['#182535','#18253500']),0,0,2410,870);
    return c.canvas;
  }

  window.afSkyride=function (canvas,backdrop) {
    var c=canvas.getContext('2d'),r=random(88),front=cabin(false),panel=cabin(true),slope=woods(588);
    var buildings=[],textures=[],cw=0,ch=0,w,h,f,cy,sy,level,eye,travel,clock,blend,hazeColor,glass,views;
    var own=.38, other=own-separation, center=(own+other)*.5;
    for(var i=0;i<10;i++) textures.push(frontage(r,i));
    // 索道正下方的净空和支架基础保持无建筑。真正的远处街区由画面提供。
    for(var z=20;z<278;z+=27) {
      for(var side=-1;side<=1;side+=2) {
        var offset=side<0?30:15;
        for(var j=0;j<(side<0?3:2);j++) {
          if(r()<.21) continue;
          var x=side*(offset+j*24+r()*3), width=13+r()*7, depth=13+r()*8;
          var high=12+19*r()+16*r()*r();
          if(side<0 && x<-62) continue;
          buildings.push({z:z+r()*3,x:x,w:width,d:depth,h:high,floor:floorIndex(r),type:'block'});
        }
      }
    }
    function floorIndex(rand) {return Math.floor(rand()*textures.length);}
    buildings.push({z:78,type:'tower'},{z:208,type:'tower'});
    buildings.sort(function (a,b){return b.z-a.z;});
    function resize() {
      if(!canvas.clientWidth || !canvas.clientHeight) return false;
      if(cw===canvas.clientWidth && ch===canvas.clientHeight) return true;
      cw=canvas.clientWidth; ch=canvas.clientHeight;
      var factor=min(1.5,window.devicePixelRatio||1,1920/cw,1200/ch);
      w=round(cw*factor);h=round(ch*factor);canvas.width=w; canvas.height=h;
      c.imageSmoothingEnabled=true;
      f=min(h*1.09,w*1.04);
      var yaw=min(.31,Math.atan(w*.162/f));
      cy=cos(yaw);sy=sin(yaw);
      var vh=max(h*1.235,w*1.035/2.55);
      views=panorama(round(vh*2.55),round(vh),backdrop);
      glass=frame(w,h); return true;
    }
    // 相机固定在上行线观景窗内，略向左看。返程沿同一轨迹后退。
    function project(x,y,z) {
      var dz=z-travel,depth=dz*cy-x*sy,k=f/max(.35,depth);
      return {x:w*.5+(x*cy+dz*sy)*k,y:level+(eye-y)*k,k:k,depth:depth};
    }
    function beam(a,b,width,color) {
      var dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||1;
      var l=max(.37,a.k*width*.5),r=max(.37,b.k*width*.5);
      dx/=d;dy/=d;
      fill(c,[{x:a.x-dy*l,y:a.y+dx*l},{x:b.x-dy*r,y:b.y+dx*r},
        {x:b.x+dy*r,y:b.y-dx*r},{x:a.x+dy*l,y:a.y-dx*l}],color);
    }
    // 梯形立面切为窄条，以透视深度插值，临近窗边也能看到真实的侧向收缩。
    function face(tex,a,b,height,shade) {
      if(max(a.x,b.x)<0 || min(a.x,b.x)>w || max(a.depth,b.depth)<.35 || min(a.y,b.y)>h) return;
      var cabinGlass=tex===front||tex===panel;
      var count=cabinGlass?min(690,max(8,Math.ceil(abs(a.k-b.k)*height*1.42))):
        min(64,max(1,Math.ceil(abs(a.k-b.k)*height*.68)));
      c.save();
      for(var s=0;s<count;s++) {
        var v=s/count,u=(s+1)/count;
        var left=v*b.depth/((1-v)*a.depth+v*b.depth),right=u*b.depth/((1-u)*a.depth+u*b.depth);
        var x=a.x+(b.x-a.x)*left, y=a.y+(b.y-a.y)*left;
        var dx=(b.x-a.x)*(right-left),dy=(b.y-a.y)*(right-left);
        var kh=(a.k+(b.k-a.k)*(left+right)*.5)*height;
        c.setTransform(dx,dy,0,kh,x,y);
        c.drawImage(tex,v*tex.width,0,tex.width/count,tex.height,0,0,1+.86/max(1,abs(dx)),1);
      }
      c.restore();
      if(shade) fill(c,[a,b,{x:b.x,y:b.y+b.k*height},{x:a.x,y:a.y+a.k*height}],shade);
    }
    function projectSign(x,y,z,wid,hei) {
      var a=project(x,y,z), b=project(x+wid,y,z);
      return [a,b,{x:b.x,y:b.y+b.k*hei},{x:a.x,y:a.y+a.k*hei}];
    }
    function roof(x,y,z,span,length,color) {
      var a=project(x,y,z), b=project(x+span,y,z),d=project(x,y,z+length),e=project(x+span,y,z+length);
      fill(c,[a,b,e,d],color);
      line(c,'#d7a793a8',a.x,a.y,b.x,b.y,max(.65,a.k*.09));
    }
    function block(item) {
      var z=item.z,d=item.d,x=item.x-item.w/2,far=x+item.w,H=item.h;
      if(z+d+1<travel) return;
      var a=project(x,H,z),b=project(far,H,z),u=project(x,H,z+d),v=project(far,H,z+d);
      if(min(a.x,u.x)>w || max(b.x,v.x)<0 || min(a.y,b.y,u.y,v.y)>h) return;
      var tex=textures[item.floor];
      c.save();
      face(tex,a,b,H,null);
      if(x>0) face(tex,u,a,H,'#0e1e38a4');
      else face(tex,b,v,H,'#16244294');
      fill(c,[a,b,v,u],ramp(c,u.x,u.y,b.x,b.y,['#3b4967','#4c5273','#333959']));
      beam(a,b,.24,'#cba393'); beam(a,u,.25,'#5a6381');beam(u,v,.25,'#5a6381');
      if(a.k>1) {
        for(var j=0;j<1+item.floor%3;j++) {
          var px=x+item.w*.28+j*item.w*.18;
          fill(c,projectSign(px,H+1.8,z+5,item.w*.165,1.8),'#212942');
          roof(px,H+1.8,z+5,item.w*.165,2.6,'#637393');
          var fan=project(px+1,H+1.8,z+6.1);
          dot(c,'#2b334b',fan.x,fan.y,.46*fan.k);
        }
        var boxX=x+item.w*(item.floor%2?.24:.49);
        fill(c,projectSign(boxX,H+3.1,z+10,5.4,3.1),'#272844');
        roof(boxX,H+3.1,z+10,5.4,5,'#686780');
        var top=project(boxX+1,H+7.5,z+12);
        beam(project(boxX+1,H+3,z+12),top,.12,'#20253b');
        dot(c,'#ff8c6a',top.x,top.y,max(.8,.12*top.k));glow(c,top.x,top.y,.96*top.k,'#ff4c4e90');
      }
      var haze=clamp((z-travel)/250)*.36;
      c.globalAlpha=haze;
      fill(c,[u,v,x<0?{x:v.x,y:v.y+v.k*H}:b,
        {x:b.x,y:b.y+b.k*H},{x:a.x,y:a.y+a.k*H},x>0?{x:u.x,y:u.y+u.k*H}:a],
        hazeColor);
      c.restore();
    }
    function support(s) {
      var y=cable(s),x=center,shade='#132034',metal='#334258',rim='#c49d89';
      function post(dx,dy,dz) {return project(x+dx,y+dy,s+dz);}
      function rod(x0,y0,z0,x1,y1,z1,width,col) {
        var a=post(x0,y0,z0),b=post(x1,y1,z1);
        if(max(a.depth,b.depth)<.4||max(a.x,b.x)<-8||min(a.x,b.x)>w+8||
           max(a.y,b.y)<-10||min(a.y,b.y)>h+20) return;
        beam(a,b,width,col);
      }
      // 门柱只在两条缆索的中间；所有轮架在吊厢顶以上。
      var side,depth,j,k;
      if(post(0,-y,6).y<h+8) {
        fill(c,projectSign(x-4,3,s-4,8,7),'#202943');
        roof(x-4,3,s-4,8,8,'#44516b');
        for(j=-1;j<=1;j+=2) {
          var lamp=project(x+j*3.6,3.1,s-3.8);
          glow(c,lamp.x,lamp.y,lamp.k*2,'#ffb26480');
          dot(c,'#ffd599',lamp.x,lamp.y,max(.9,lamp.k*.24));
        }
      }
      for(j=0;j<y;j+=5) {
        var a=.42+j*.017,b=a+.085;
        for(depth=1;depth>=-1;depth-=2) {
          for(side=-1;side<=1;side+=2) {
            rod(a*side,-j,a*depth,-b*side,-j-5,b*depth,.127,depth>0?shade:metal);
            rod(a*side,-j,a*depth,b*side,-j-5,b*depth,.29,shade);
            rod(a*side-.11,-j,a*depth,b*side-.11,-j-5,b*depth,.042,depth>0?metal:rim);
          }
          rod(-a,-j,a*depth,a,-j,a*depth,.19,depth>0?shade:metal);
          rod(a,-j,a*depth,b,-j-5,-b*depth,.13,shade);
          rod(a,-j,a*depth,a,-j,-a*depth,.14,metal);
        }
        rod(-a,-j+.07,-a,a,-j+.07,-a,.03,rim);
      }
      for(depth=1;depth>=-1;depth-=2) {
        rod(-5.96,1.31,depth*.67,5.96,1.31,depth*.67,.51,shade);
        rod(-5.96,1.48,depth*.67,5.96,1.48,depth*.67,.08,rim);
        rod(-5.85,2.42,depth*.67,5.85,2.42,depth*.67,.082,metal);
        for(k=-5;k<=5;k++) rod(k,1.36,depth*.67,k,2.42,depth*.67,.072,shade);
        for(side=-1;side<=1;side+=2) {
          rod(.26*side,-2.5,.46*depth,3.7*side,1.35,.67*depth,.32,shade);
          rod(.26*side,-2.32,.46*depth,3.7*side,1.49,.67*depth,.05,rim);
        }
      }
      for(side=-1;side<=1;side+=2) {
        var rail=side*separation*.5;
        rod(rail-.35,1.26,-.5,rail-.35,-.17,-.5,.21,metal);
        rod(rail-.35,1.26,.5,rail-.35,-.17,.5,.21,metal);
        rod(rail,-.22,-1.18,rail,-.22,1.18,.19,shade);
        for(k=-1;k<=1;k++) rod(rail-.27,-.19,k*.72,rail+.27,-.19,k*.72,.35,'#273347');
      }
      var beacon=post(0,2.53,0);
      if(beacon.depth>0) {
        dot(c,'#ffa587',beacon.x,beacon.y,max(1.3,beacon.k*.086));
        glow(c,beacon.x,beacon.y,beacon.k*.61,'#ff6436ac');
      }
    }
    function ropes() {
      for(var j=0;j<2;j++) {
        var x=j?own:other,old=project(x,cable(328),328);
        for(var z=327;z>=travel-1;z--) {
          var p=project(x,cable(z),z);
          var width=max(1.12,h*.0013,old.k*.043);
          line(c,'#151d2d',old.x,old.y,p.x,p.y,width);
          if(width>1.55) line(c,'#efb99199',old.x,old.y-width*.32,p.x,p.y-width*.32,width*.23);
          old=p;
        }
      }
    }
    function oncoming(z) {
      var y=cable(z),x=other;
      // 依据车尾的真实投影离场，宽屏中车头越界后侧窗仍然可见。
      var rear=project(x+1.78,y-2.14,z+1.76);
      if(rear.x<0||rear.depth<.36) return;
      var a=project(x-1.78,y-2.14,z-1.76), b=project(x+1.78,y-2.14,z-1.76);
      var hang=project(x,y,z),bolt=project(x-.42,y-.6,z),base=project(x-.42,y-2.14,z);
      var d=project(x-1.78,y-2.14,z+1.76);
      beam(hang,bolt,.22,'#172034'); beam(bolt,base,.2,'#191f34');
      beam(base,project(x+.72,y-2.14,z),.23,'#1c2136');
      beam(project(x,y,z-.38),project(x,y,z+.38),.21,'#25273c');
      line(c,'#c2987c',bolt.x-.064*bolt.k,bolt.y,base.x-.064*base.k,base.y,max(.6,.035*base.k));
      fill(c,[a,b,rear,d],'#222431');
      fill(c,[a,b,rear,{x:rear.x,y:rear.y+rear.k*3.25},
        {x:b.x,y:b.y+b.k*3.39},{x:a.x,y:a.y+a.k*3.24}],'#1a1826');
      face(panel,b,rear,3.41,null);
      face(front,a,b,3.41,null);
      var lamp=project(x,y-3.52,z-1.76);
      if(lamp.depth>1 && lamp.x>0) glow(c,lamp.x,lamp.y,lamp.k*2.1,'#ff9e401e');
    }
    function arrival() {
      var y=cable(328)-5.98,z=328,steel='#172741',light='#ffc071';
      function column(x,h1,h2,width,color) {beam(project(x,y+h1,z),project(x,y+h2,z),width,color);}
      function rail(a,b,height,width,color) {beam(project(a,y+height,z),project(b,y+height,z),width,color);}
      function wall(x0,top,width,hue,high) {fill(c,projectSign(x0,y+top,z,width,high),hue);}
      // 把轮廓不规则的林坡画到站房后方，保留左侧俯瞰市区的视野。
      var foot=project(0,y,z),unit=foot.k/9;
      var hillX=foot.x-829*unit,hillY=foot.y-46*unit;
      c.drawImage(slope,hillX,hillY,2410*unit,870*unit);
      for(var x=-20;x<12;x+=4) {
        var drop=7+1.65*max(0,-x-4);
        column(x,0,-drop,.52,steel); column(x-.17,-.5,-drop,.053,'#8d6a5b');
        for(var t=0;t<drop-5;t+=5) {
          beam(project(x,y-5-t,z),project(x+4,y-.72-t,z),.31,'#213149');
          beam(project(x,y-.72-t,z),project(x+4,y-5-t,z),.19,steel);
        }
      }
      roof(-22,y,z,35,7,'#634852');
      rail(-22,13,-.4,.8,steel); rail(-22,13,.03,.16,'#c49376');
      for(var step=0;step<9;step++) {
        var sx=foot.x+step*unit*.49,sy=foot.y+unit*step*4.3;
        rect(c,'#281e31',sx-unit*9,sy,20*unit,unit*4.5);
        rect(c,'#ba784b',sx-unit*9,sy,20*unit,unit*1.3);
      }
      line(c,steel,foot.x+unit*10,foot.y-5*unit,foot.x+unit*14,foot.y+32*unit,1.18*unit);
      line(c,steel,foot.x-unit*10,foot.y-5*unit,foot.x-unit*6,foot.y+32*unit,1.18*unit);
      wall(-14,8.42,25,'#252e45',8.4);
      wall(-14,8.14,25,'#804b3d',.43);
      for(x=-13.8;x<11;x+=.24) column(x,7.7,.23,.066,'#59414a');
      for(x=-13.6;x<11;x+=2) {
        column(x,7.7,.1,.18,steel);
        beam(project(x,y+7.25,z),project(x+1.64,y+7.25,z),.68,'#121d31');
        beam(project(x,y+7.33,z),project(x+1.56,y+7.33,z),.32,'#ffae58');
      }
      for(var j=0;j<2;j++) {
        var door=j?own:other;
        wall(door-2.69,6.86,5.38,'#142034',6.86);
        wall(door-2.32,6.25,4.64,'#192339',6.25);
        wall(door-2.08,5.38,4.16,'#54404a',.21);
        wall(door-1.55,5.19,3.1,'#ffbc76',.13);
        wall(door-1.63,4.44,3.26,'#101529',4.26);
        wall(door-1.33,3.91,2.66,'#975344',2.54);
        for(var s=-1;s<=1;s+=2) {
          wall(door+s*.58-.47,3.72,.96,'#ffbd78',1.76);
          wall(door+s*.58-.47,3.05,.96,'#623d3c',.09);
          column(door+s*1.78,4.78,.1,.12,'#a37d6d');
          column(door+s*2.16,4.19,.1,.23,'#344556');
        }
        rail(door-2,door+2,1.18,.21,'#543934');
        rail(door-2.34,door+2.34,.26,.16,'#fc9d55');
        column(door-2.41,6.34,.1,.135,'#b88961');
        column(door+2.41,6.34,.1,.135,'#83645c');
        var lamp=project(door,y+4.99,z);
        glow(c,lamp.x,lamp.y,lamp.k*1.77,'#ffb7645e');
      }
      for(x=4.19;x<10.5;x+=1.22) {
        wall(x,5.7,1.19,steel,4.02);wall(x+.07,5.51,.99,'#e5904e',3.29);
        wall(x+.09,5.32,.94,'#ffdaa1',1.89); wall(x,4.66,1.14,'#5c3c3b',.11);
        wall(x+.19,3.54,.65,'#af6640',1.27);
        wall(x+.12,3.31,.42,'#ffe9ac',.71);
        wall(x,2.79,1.12,'#614053',.1);
        var px=project(x+.5,y+4.56,z);
        glow(c,px.x,px.y,px.k*1.8,'#ffb15266');
      }
      rail(-15.1,12.37,8.63,.59,steel);rail(-15.1,12.37,8.34,.12,'#ffc277');
      rail(-15.1,12.37,8.99,.13,'#bc8d72');
      rail(3.4,11.3,5.9,.28,steel);rail(3.4,11.3,5.8,.11,'#ffd894');
      for(x=3.8;x<12;x+=.72) column(x,.16,1.43,.09,steel);
      rail(3.27,11.73,1.42,.13,steel);
      column(8.2,9,12.53,.09,steel);rail(7.49,8.91,11.62,.089,steel);
      var beacon=project(8.2,y+12.55,z);
      dot(c,'#fca26e',beacon.x,beacon.y,max(1,.115*beacon.k));
      glow(c,beacon.x,beacon.y,beacon.k*.74,'#ff7856a8');
      for(x=-22;x<-13;x+=1.4) column(x,.1,1.63,.1,steel);
      rail(-22,-13,1.62,.14,steel);
      for(j=0;j<2;j++) {
        sx=j?-21.8:-14.53;
        column(sx,.1,2.27,.15,steel);
        wall(sx-.21,2.51,.43,light,.59);
        px=project(sx,y+2.32,z);glow(c,px.x,px.y,px.k*1.7,'#ffa34f99');
      }
      beam(project(-19.41,y,z),project(-18.3,y+2.8,z),.14,steel);
      beam(project(-17.17,y,z),project(-18.3,y+2.8,z),.14,steel);
      beam(project(-19.8,y+3.46,z),project(-17.26,y+2.57,z),.46,steel);
      beam(project(-19.8,y+3.62,z),project(-17.26,y+2.73,z),.06,'#98a5b1');
      // 近林遮住桩基，随接近向画面两侧展开。
      c.save();c.beginPath();c.rect(0,foot.y+3*foot.k,w,h);c.clip();
      c.drawImage(slope,hillX,hillY,2410*unit,870*unit);c.restore();
    }
    // 直接沿远景中的高架走向描车灯，曲线使用原画坐标，无额外的路面贴片。
    var paths=[
      [[210,549],[300,555],[360,557],[420,574],[450,579],[480,590],[510,593],[480,598],[420,605],[330,611],[210,622],[150,631],[120,636]],
      [[300,666],[360,676],[480,691],[570,701],[660,710],[750,726],[840,740],[900,756]],
      [[1350,616],[1410,612],[1470,599],[1530,584],[1590,557],[1650,548]],
      [[1500,665],[1560,671],[1650,682],[1770,701],[1920,727],[1980,737]]
    ];
    function traffic(dx,dy,width,height) {
      if(!backdrop || !backdrop.naturalWidth) return;
      c.save(); c.translate(dx,dy); c.scale(width/2003,height/785);
      c.globalCompositeOperation='screen';
      for(var i=0;i<paths.length;i++) {
        var path=paths[i],start=0;
        for(var j=1;j<path.length;j++) {
          var a=path[j-1],b=path[j],u=b[0]-a[0],v=b[1]-a[1],d=Math.sqrt(u*u+v*v);
          for(var lane=-1;lane<=1;lane+=2) {
            var offset=lane*1.75,period=lane<0?18:21;
            var begin=((clock*lane*19-start)%period+period)%period;
            for(var s=begin;s<d;s+=period) {
              var x=a[0]+s/d*u,y=a[1]+s/d*v+offset;
              if(x*width/2003+dx<0||x*width/2003+dx>w) continue;
              line(c,lane>0?'#ffac62e0':'#ffe7b9de',x,y,x+4*u/d,y+4*v/d,1.1);
              glow(c,x,y,4,lane>0?'#ff79419b':'#ffe37e83');
            }
          }
          start+=d;
        }
      }
      c.restore();
    }
    return function draw(progress,t,still) {
      if(!resize()) return;
      var p=clamp(progress),a=.12;
      var u=(p<a?p*p/(2*a):p>1-a?1-a-(1-p)*(1-p)/(2*a):p-a*.5)/(1-a);
      travel=u*278;eye=cable(travel)-4.08;clock=u*12;
      blend=p*p*(3-2*p);level=h*(.505-.043*u);
      hazeColor='rgb('+round(139-blend*77)+','+round(112-blend*38)+',146)';
      var width=views[0].width,height=views[0].height;
      var dx=(w-width)*(.11+u*.125),dy=min(0,max(h-height,level-.537*height));
      c.drawImage(views[0],dx,dy);c.globalAlpha=blend;
      c.drawImage(views[1],dx,dy);c.globalAlpha=1;
      traffic(dx,dy,width,height);
      arrival();
      ropes();
      var car=294-travel;
      for(var i=0;i<buildings.length;i++) {
        var item=buildings[i];
        if(car>=item.z) {oncoming(car);car=-Infinity;}
        if(item.type==='tower') {
          if(item.z>travel-4) support(item.z);
        } else block(item);
      }
      if(car>-Infinity) oncoming(car);
      c.drawImage(glass,0,0);
    };
  };
}());
