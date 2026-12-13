/* 城市索道。以缆绳的水平里程为纵轴，楼顶、桥面和吊架共用同一个透视投影。 */
(function () {
  'use strict';
  var floor=Math.floor,round=Math.round,cos=Math.cos,sin=Math.sin,abs=Math.abs,min=Math.min,max=Math.max;
  function clamp(x) { return min(1,max(0,x)); }
  function random(seed) {
    return function () { seed=Math.imul(seed,1664525)+1013904223>>>0; return seed/4294967296; };
  }
  function layer(w,h) {
    var el=document.createElement('canvas');
    el.width=w; el.height=h;
    return el.getContext('2d');
  }
  function box(c,color,x,y,w,h) {
    c.fillStyle=color; c.fillRect(round(x),round(y),round(w),round(h));
  }
  function poly(c,color,p) {
    c.beginPath(); c.moveTo(round(p[0]),round(p[1]));
    for(var i=2;i<p.length;i+=2) c.lineTo(round(p[i]),round(p[i+1]));
    c.closePath(); c.fillStyle=color; c.fill();
  }
  function line(c,color,x,y,u,v,width) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.lineWidth=width||1; c.strokeStyle=color; c.stroke();
  }
  function glow(c,x,y,r,color) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    box(c,g,x-r,y-r,2*r,2*r);
  }
  function fade(c,y,h,colors) {
    var g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach(function (s,i) { g.addColorStop(i/(colors.length-1),s); });
    box(c,g,0,y,c.canvas.width,h);
  }
  // 远山压在城区天际线下，夕阳落尽后露出星星。
  function horizon(w,h,level,night) {
    var c=layer(w,h), r=random(818),x,y,i,j;
    fade(c,0,level,night?['#081643','#162767','#42479c','#9573be','#f393a0']:
      ['#282e6b','#575399','#9b689f','#fa857e','#ffd291']);
    if(night) {
      var stars=random(972);
      for(i=0;i<w*2;i++) {
        x=w*stars();y=level*stars();
        box(c,i%2?'#b5cdff99':'#f4dcffb0',x,y,1,1);
        if(i%67===0) glow(c,x,y,5,'#9bd0ffb0');
      }
    }
    for(i=0;i<11;i++) {
      var cx=r()*w, cy=level*(.25+r()*.5),a=44+r()*91;
      for(j=-a;j<a;j++) {
        var v=1-j*j/a/a, size=round(v*(10+8*sin(j*.063+i)+3*cos(j*.19)+3*r()));
        if(size<1) continue;
        x=cx+j; y=cy-j*.06+sin(j*.047)*2+r()*2;
        box(c,night?'#374499ac':'#b76185cf',x,y-size,1,size);
        box(c,night?'#6c70b48c':'#ff8d84',x,y-size,1,size*.43);
        box(c,night?'#d693cf6f':'#ffbc87',x,y-size,1,r()*2+1);
      }
    }
    if(!night) glow(c,w*.23,level-45,level*.71,'#ffaf636b');
    for(i=0;i<3;i++) {
      var mountain=night?['#47478a','#303773','#1e2e60']:['#aa5e84','#754e7a','#49416e'];
      for(x=0;x<w;x++) {
        var z=x+276*i;
        y=level-(2-i)*12-abs(13*sin(z*.018)+7*sin(z*.036)+3*sin(z*.13))-r()*2;
        box(c,mountain[i],x,y,1,level-y+1);
      }
    }
    fade(c,level,h-level,night?['#29396e','#17234a','#101529']:['#774f71','#413959','#1b2243']);
    for(j=0;j<3;j++) {
      for(x=0;x<w;) {
        var width=4+floor(r()*11), tall=round((15+34*r()+22*sin(x*.025+j))*(1-j*.22));
        if(r()>.92) tall+=23;
        y=level-tall+j*7;
        var paint=night?['#39447c','#2f3569','#212950']:['#865179','#694771','#3b3560'];
        box(c,paint[j],x,y,width,tall+18);
        box(c,night?'#6882c1':'#ef958b',x,y,1,tall);
        if(tall>44) {
          box(c,paint[j],x+3,y-8,1,9); box(c,'#ff9b87',x+3,y-9,1,2);
        }
        for(i=0;i<24;i++) if(r()>.32)
          box(c,i%2?'#ffdf90a8':'#acc7e2a3',x+2+r()*(width-3),y+3+r()*tall,1,1);
        x+=width+floor(r()*5);
      }
    }
    // 远处的通信塔由高低错落的楼顶托起。
    var mastX=round(w*.22),topY=level-min(110,round(level*.53));
    box(c,'#493965',mastX-1,topY,3,level-topY);
    for(x=-1;x<=1;x+=2) {
      line(c,'#414169',mastX+x*8,level,mastX+x*2,topY+24,2);
      line(c,'#ee9489',mastX+x*7,level,mastX+x,topY+24,1);
    }
    box(c,'#272554',mastX-7,topY+29,15,8);
    box(c,'#ffc990',mastX-7,topY+31,15,2);
    box(c,'#ffb988',mastX-1,topY-1,3,3);glow(c,mastX,topY,8,'#ff5145ad');
    for(j=1;j<=4;j++) for(x=0;x<w;x+=13+floor(r()*10)) {
      y=level+j*19+floor(r()*8);
      var top=y-round(14+r()*28);
      box(c,night?'#24274f':'#513758',x,top,18,y-top);
      box(c,night?'#131a39':'#362e49',x+14,top,4,y-top);
      box(c,night?'#5f638f':'#865b77',x,top,16,2);
      for(i=0;i<8;i++) {
        box(c,i%3?'#ffb97594':'#a6bcf56b',x+floor(r()*4)*3,top+4+floor(r()*(y-top-4)/4)*4,2,1);
      }
    }
    return c.canvas;
  }
  function avenue(z) { return 22*sin(z*.025-.72)+12*cos(z*.042)+.035*z; }
  function cable(z) {
    var spans=[-12,84,217,314,414];
    for(var i=1;i<spans.length;i++) if(z<=spans[i]) {
      var a=spans[i-1], d=spans[i]-a, u=(z-a)/d;
      return 44+z*.155-d*.116*u*(1-u);
    }
    return 44+z*.155;
  }
  // 同一栋楼始终用同一张窗格纹理。背光的侧面和设备平台在投影时单独绘制。
  function facade(r,index) {
    var floors=3+floor(r()*7), width=12+floor(r()*10), height=floors*3.4+2;
    if(index%7===2) { height+=19; floors+=6; }
    var w=width*3,h=round(height*3),c=layer(w,h);
    var shades=['#293059','#342b53','#39456d','#3e355d','#283a60','#463758'];
    var lights=['#ffce7a','#ffe5a6','#a4dcff','#ff9c63','#ffc986'];
    fade(c,0,h,[shades[index%shades.length],'#212342','#141b37']);
    var curtain=index%3===0;
    for(var y=6;y<h-6;y+=10) {
      box(c,'#696b8c80',0,y-2,w,1); box(c,'#161b34',2,y,w-4,7);
      for(var x=4;x<w-6;x+=6) {
        var lit=r();
        box(c,lit>.55?lights[floor(r()*5)]:'#34365a',x,y+1,curtain?5:4,5);
        if(lit>.85) box(c,'#bd7868',x,y+3,4,1);
      }
    }
    box(c,'#765975',0,0,w,3); box(c,'#fcae7f',1,0,w-3,1);
    if(curtain) for(x=2;x<w;x+=12) box(c,'#384166',x,3,2,h-3);
    if(index%4===0) {
      var neon=index%8?'#4dd8e9':'#ee6388';
      box(c,neon,2,3,2,h-12);
      box(c,neon,2,2,w-3,1);
    }
    return {image:c.canvas,w:width,h:height,side:index%2?'#1a2448':'#272442',antenna:index%5===0};
  }
  function city() {
    var r=random(120), facades=[],blocks=[];
    for(var i=0;i<37;i++) facades.push(facade(r,i));
    for(var z=18;z<=780;z+=24) {
      // 为高架和半山车站留出空地。
      var row=[], roadMin=min(avenue(z),avenue(z+20)),roadMax=max(avenue(z),avenue(z+20));
      for(var x=-530;x<530;x+=23) {
        if(abs(x)>z*1.5+24 || (z>390&&z<480&&x>-65&&x<93) ||
          (z<390&&x>roadMin-29&&x<roadMax+27)) continue;
        var f=facades[floor(r()*facades.length)];
        if(abs(x)<26 && f.h>32 && z<140) f=facades[1];
        row.push({x:x+r()*4,z:z+floor(3*r()),f:f});
      }
      row.sort(function(a,b){return abs(b.x)-abs(a.x);});
      blocks.push({z:z,row:row});
    }
    return blocks;
  }
  // 车站下方是森林，中间有蜿蜒的台阶和山灯。
  function forest(seed) {
    var c=layer(780,582),r=random(seed),x,y,i;
    function crown(px,py,size,color) {
      c.beginPath(); c.arc(px,py,size,0,Math.PI*2); c.fillStyle=color; c.fill();
    }
    function slope(x) {
      if(x<206) return 55+(206-x)*(1.12+max(0,80-x)*.014)+sin(x*.06)*12+sin(x*.16)*4;
      if(x<285) return 56;
      return 69+16*sin(x*.025)+.16*(x-285)+6*cos(.1*x)+max(0,x-509)*1.37;
    }
    // 分层树冠和窄长阴影。背后的暖光只能照到树梢。
    for(x=0;x<780;x++) {
      y=round(slope(x));
      box(c,'#152741',x,y,1,582-y);
      if(x%13<1 && x>290) {
        var tree=14+r()*23;
        for(i=0;i<tree;i++) box(c,'#263963',x-.22*i,y-tree+i,1+i*.43+r()*2,2);
      }
    }
    for(y=45;y<592;y+=6) for(x=0;x<780;x+=8) {
      var px=x+r()*7, py=y+r()*5;
      if(py<slope(px)+6) continue;
      var radius=4+r()*10, v=sin(px*.042)+cos(py*.062)+r()*.88;
      crown(px,py,radius,'#111d3d');
      crown(px-2,py-3,radius*.87,v>0?'#1b3553':'#172746');
      crown(px+1,py-radius*.86,radius*.43,v>.6?'#28486a':'#24395c');
      if(v>1.4) {
        crown(px-3,py-radius*.91,radius*.24,'#395574');
        box(c,'#758398',px-4,py-radius,2,1);
      }
    }
    // 观景台下的登山石阶沿山腰折返。
    for(i=0;i<161;i++) {
      x=165+sin(i*.122)*28+i*.12; y=50+i*2.7;
      box(c,'#25263a',x-3,y,20,5); box(c,'#654d50',x,y,14,3);
      box(c,'#ac765d',x,y,14,1);
      if(i%6===0) {
        box(c,'#36263e',x-2,y-9,2,11);
        box(c,'#ffd082',x-3,y-10,4,4);
        glow(c,x-1,y-8,14,'#ffab59cd');
      }
    }
    c.globalCompositeOperation='destination-in';
    var foot=c.createLinearGradient(0,508,0,582);
    foot.addColorStop(0,'#163052');foot.addColorStop(1,'#16305200');
    box(c,foot,0,0,780,582);
    return c.canvas;
  }
  function hillside(c,x,y,k,woods) {
    function boxAt(color,l,u,width,height) {
      box(c,color,x+l*k,y-u*k,width*k,height*k);
    }
    var ink='#15223e', trim='#8794af';
    c.drawImage(woods,round(x-47*k),round(y-12*k),round(163*k),round(122*k));
    // 车流从山脚的双洞口进入山腹，灯带在洞口收束。
    var foot=x+avenue(414)*k,road=y+(cable(414)-14.8)*k;
    c.fillStyle='#26314a';
    c.fillRect(foot-16*k,road-12*k,32*k,13*k);
    for(var dir=-1;dir<=1;dir+=2) {
      var mid=foot+dir*6.9*k;
      c.beginPath();c.arc(mid,road-3*k,6.2*k,Math.PI,Math.PI*2);
      c.lineTo(mid+6.2*k,road);c.lineTo(mid-6.2*k,road);c.fillStyle='#101831';c.fill();
      box(c,'#ffd17e',mid-3*k,road-7*k,6*k,.76*k);
      glow(c,mid,road-5*k,7*k,'#ef764578');
      box(c,dir<0?'#ff5b49':'#ffdb9b',mid-k,road-k,2*k,k);
    }
    // 缆车站的钢梁、进站门和木制露台。
    boxAt(ink,-18,1,43,5); boxAt('#967466',-17,.9,40,.6);
    boxAt('#243959',-14,8,32,8); boxAt('#122440',-14,7,32,2);
    for(var j=-12;j<18;j+=2) boxAt(j%3?'#ffbb6a':'#ffdf94',j,7,1.66,1.6);
    boxAt('#4d6182',-14,5,32,.65); boxAt('#15263f',-11,6.8,14,6.9);
    boxAt('#55718d',-5,6.8,.65,6.9); boxAt('#ffcd7a',-10,6.3,12,.25);
    boxAt('#69768b',-16,8.8,36,1); boxAt('#182841',-16,8,36,.55);
    boxAt('#e69263',-15,8.3,34,.16);
    boxAt('#394158',-12,9.6,7,.8); boxAt('#8991a1',-12,9.6,7,.12);
    for(j=-10;j<2;j+=7) {
      boxAt('#2b374c',j,5.5,4.1,4.5);
      boxAt('#120f26',j+.3,5.3,3.6,4.2);
      boxAt('#e7aa66',j+.4,5.1,3.4,.18);
      boxAt('#fcb977',j+.4,1.3,3.4,.16);
    }
    for(j=5;j<17;j+=2) {
      boxAt('#202039',j,4,1.4,2.8);
      boxAt('#e5a562',j,3.95,1.3,1.8);
      boxAt('#ffdfa0',j,3.85,1.3,.45);
      glow(c,x+(j+.7)*k,y-3*k,2.3*k,'#ff955840');
    }
    for(j=-16;j<25;j+=4) {
      boxAt('#17203a',j,1,.48,6);
      boxAt('#627187',j,1,.15,6);
      line(c,'#1b2540',x+j*k,y+5*k,x+(j+2.5)*k,y+2*k,max(1,k*.3));
    }
    // 露台向城区伸出，有低栏杆、望远镜和路灯。
    boxAt(ink,-32,1.4,20,1.6); boxAt(trim,-32,1.5,19,.27);
    boxAt('#0f1831',-31,.2,1.1,9); boxAt('#0f1831',-20,.2,1.1,7);
    line(c,ink,x-31*k,y+7*k,x-24*k,y,k*.65);
    for(j=-31;j<=-13;j+=2) {
      boxAt(ink,j,2.9,.16,1.6); boxAt(ink,j,2.9,2,.21);
      if(j%6===-1) {
        boxAt('#ffc577',j-.27,3.7,.55,.89);
        glow(c,x+j*k,y-3.2*k,1.54*k,'#ffa854ab');
      }
    }
    line(c,ink,x-25*k,y-1.4*k,x-23*k,y-5*k,k*.26);
    line(c,ink,x-21*k,y-1.4*k,x-23*k,y-5*k,k*.26);
    line(c,ink,x-26*k,y-6*k,x-21*k,y-4*k,k*.94);
    line(c,trim,x-26*k,y-6.4*k,x-21*k,y-4.4*k,k*.17);
    boxAt(ink,13,16,.22,8); boxAt(ink,12,14,2,.15);
    boxAt('#ff8965',12.87,16.1,.49,.53); glow(c,x+13*k,y-16*k,k*2,'#f64a699d');
  }

  function windowFrame(w,h) {
    var c=layer(w,h),r=random(356),edge=min(37,w*.075);
    // 旧式圆角观察窗。水滴上缘暗，下缘接住折射出的天光。
    for(var i=0;i<w*.12;i++) {
      var x=w*r(),y=h*r(),size=r()>.78?2:1;
      if(x>w*.22&&x<w*.78&&y>h*.2&&y<h*.73&&i%4) continue;
      box(c,'#182a526a',x-size,y-1,size*2,2+size);
      box(c,'#cbf0ff9e',x-size,y,1,1); box(c,'#e5f7ffb3',x,y+size,size,1);
      if(size===2) box(c,'#dceafa3b',x,y-4-r()*10,1,7);
    }
    for(i=0;i<12;i++) {
      x=edge+8+r()*w*.19;
      if(i%2) x=w-x;
      y=40+r()*(h-115);
      box(c,'#33406470',x-3,y-2,6,5);box(c,'#162d4d63',x-2,y-4,4,3);
      box(c,'#e0f1ffbb',x-2,y-2,1,2);box(c,'#c4e8ffb8',x,y+2,3,1);
      box(c,'#d1dcf532',x,y-r()*19-4,1,11);
    }
    for(i=0;i<2;i++) {
      c.save();
      if(i) { c.translate(w,0); c.scale(-1,1); }
      poly(c,'#10182e',[0,0,edge+36,0,edge+36,19,edge+11,25,edge,42,edge,h-54,edge+13,h-38,edge+38,h-31,0,h]);
      box(c,'#213248',0,19,edge-4,h-40); box(c,'#75636a',edge-6,35,2,h-81);
      box(c,'#dba075',edge-5,48,1,h-110);
      for(var j=48;j<h-31;j+=64) {
        box(c,'#111a2e',edge-16,j,5,5); box(c,'#9c8981',edge-16,j,4,2);
      }
      poly(c,'#f3daae0c',[edge+38,20,edge+62,20,edge,h*.72,edge,h*.56]);
      c.restore();
    }
    fade(c,0,20,['#10182c','#17243b','#282d40']);
    fade(c,h-31,31,['#4f4d5c','#202d42','#0b1226']);
    box(c,'#24263c',0,h-61,w,7); box(c,'#85818c',0,h-61,w,1);
    box(c,'#bc9978',0,h-60,w,1);
    return c.canvas;
  }

  window.afSkyride=function (canvas) {
    var c=canvas.getContext('2d'), w,h,side,level,focal,day,night,glass;
    var cw=0,ch=0,rows=city(),woods=forest(445),distance,eye,time;
    function resize() {
      var width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width || !height) return false;
      if(width===cw && height===ch) return true;
      cw=width; ch=height;
      h=round(min(678,max(456,264*ch/cw))); w=round(h*cw/ch);
      canvas.width=w;canvas.height=h;c.imageSmoothingEnabled=false;
      level=round(h*.412); focal=min(h*.93,w*.87); side=round(w*.54);
      day=horizon(w,h,level,false); night=horizon(w,h,level,true);
      glass=windowFrame(w,h);
      return true;
    }
    function scale(z) { return focal/max(.8,z-distance); }
    function height(y,k) { return level+(eye-y)*k; }

    function building(item) {
      var f=item.f,k=scale(item.z),back=scale(item.z+17);
      var x0=item.x-f.w*.5, x1=item.x+f.w*.5;
      var left=round(side+k*x0),right=round(side+k*x1);
      var l=round(side+back*x0),u=round(side+back*x1);
      var top=round(height(f.h,k)), y=round(height(f.h,back));
      if(l>w || u<0 || min(top,y)>h) return;
      var edge=item.x>0?left:right, end=item.x>0?l:u;
      var base=round(height(0,k)),foot=round(height(0,back));
      c.drawImage(f.image,left,top,max(1,right-left),max(1,base-top));
      if(abs(edge-end)>1) {
        poly(c,f.side,[edge,top,end,y,end,foot,edge,base]);
        if(k>1) for(var i=4;i<f.h;i+=5) {
          line(c,i%3?'#44517e':'#f6af7770',edge,top+i*k,end,y+i*back,max(1,.7*k));
        }
      }
      if(eye>f.h) {
        poly(c,'#4e5777',[left,top,right,top,u,y,l,y]);
        box(c,'#baa597',left,top,right-left,1);
        if(k>1) {
          var x=side+item.x*(k+back)*.5;
          if(k>1.6) {
            line(c,'#323f69',left,top-2,l,y-2,2);
            line(c,'#88829b',l,y,u,y,1);
            line(c,'#354567',right,top-2,u,y-2,2);
          }
          box(c,'#253354',x-2*k,y-2*k,5*k,3*k); box(c,'#748398',x-2*k,y-2*k,5*k,k);
          if(k>1.6) {
            box(c,'#425173',x-k,y-2*k,3*k,k);
            for(var n=0;n<4;n++) box(c,'#121d3d',x+(.9*n-1.5)*k,y-k,k*.45,k);
          }
          if(f.antenna) {
            box(c,'#15213a',x,y-8*k,1,7*k);
            box(c,'#ffc288',x-1,y-8*k,3,2); glow(c,x,y-8*k,5,'#ff683e80');
          }
        }
      }
    }
    // 由桥面每条像素行反推世界坐标。两列车灯在固定车道中反向移动。
    function expressway() {
      var start=max(round(height(8,scale(414))),level+1);
      for(var y=start;y<h;y++) {
        var k=(y-level)/(eye-8), z=distance+focal/k;
        var x=side+avenue(z)*k;
        box(c,z%48<6?'#26223c':'#191c36',0,y,w,1);
        if(z%24<.9) box(c,'#665166',0,y,w,1);
        for(var curb=-1;curb<=1;curb+=2) {
          var pavement=x+curb*22*k;
          box(c,'#2a2946',pavement-6*k,y,12*k,1);
          box(c,'#484263',pavement+4*k,y,1.5*k,1);
          if(z%12<5) box(c,'#88777b',pavement,y,max(1,k*.2),1);
        }
        box(c,'#10172e',x-15*k,y,30*k,1);
        box(c,'#62516b',x-11.7*k,y,23.4*k,1);
        box(c,'#282342',x-11*k,y,22*k,1);
        box(c,'#aa785d',x-.25*k,y,max(1,k*.5),1);
        for(var lane=0;lane<4;lane++) {
          var sign=lane<2?-1:1, px=x+sign*(2.8+lane%2*5.1)*k;
          var v=(z+time*sign*(10+lane%2*3)+lane*6.8)%15;
          var intensity=.5+.5*cos(v*.418879);
          c.globalAlpha=.1+intensity*.28;
          box(c,sign<0?'#ff6d46':'#ffbd6b',px-k*2.8,y,k*5.6,1);
          c.globalAlpha=.38+intensity*.55;
          box(c,sign<0?'#ff5543':'#ffe7ac',px-k*.48,y,max(1,k*.96),1);
          c.globalAlpha=1;
          if(v<1.54 || v>14.8) box(c,sign<0?'#ffac75':'#fff5d9',px-k*.92,y,max(1,1.84*k),1);
        }
      }
      for(var i=407;i>distance+2;i-=13) {
        k=scale(i); x=side+avenue(i)*k; y=height(8,k);
        if(y-6*k>=h) break;
        for(var dir=-1;dir<=1;dir+=2) {
          var lightX=x+dir*11.5*k;
          line(c,'#19182f',lightX,y,lightX,y-k*5,max(.6,k*.12));
          box(c,'#ffe2a6',lightX-2,y-k*5,4,max(1,.21*k));
          glow(c,lightX,y-k*5,min(k*1.7,15),'#ffc079a1');
        }
      }
    }

    // 索道中柱向上收分。横梁下的索轮承托两条方向相反的线路。
    function tower(z) {
      var k=scale(z), x=side-4*k,y=height(cable(z),k);
      if(x+7*k<0 || y>h) return;
      c.save(); c.translate(x,y); c.scale(k,k);
      var outer='#1a203c', rim='#a7a3ab', l=.16;
      for(var j=0;j<cable(z);j+=5) {
        var a=.48+j*.035,b=a+.175;
        for(var dir=-1; dir<=1;dir+=2) {
          line(c,outer,dir*a,j,dir*b,j+5,.38);
          line(c,rim,dir*a-.13,j,dir*b-.13,j+5,.07);
          line(c,'#383957',dir*a,j,-dir*b,j+5,l);
        }
        line(c,outer,-a,j,a,j,.32);
        line(c,'#828396',-a,j-.14,a,j-.14,.07);
      }
      for(dir=-1;dir<=1;dir+=2) {
        line(c,outer,0,4,dir*4.8,-1,.48);
        line(c,rim,0,3.7,dir*4.8,-1.3,.11);
        line(c,outer,dir*.8,-1,dir*4.6,-2.5,.18);
        line(c,outer,dir*4.6,-2.5,dir*4.6,-.9,.26);
        line(c,outer,dir*4.74,-.32,dir*3.26,-.32,.48);
        for(var u=-1;u<=1;u++) line(c,'#111b2c',dir*4+u*.46,-.55,dir*4+u*.46,0,.31);
      }
      line(c,outer,-5.6,-1,5.6,-1,.65);
      line(c,rim,-5.6,-1.28,5.6,-1.28,.13);
      line(c,outer,-5.5,-2.46,5.5,-2.46,.16);
      line(c,'#ff995e',-.2,-1.55,.2,-1.55,.32);
      c.restore();
    }
    function ropes() {
      for(var lane=0;lane<2;lane++) {
        for(var l=-1;l<=1;l+=2) {
          var offset=lane*-8+l*.17;
          c.beginPath();
          for(var z=414;z>distance;z-=2) {
            var k=scale(z),x=side+offset*k,y=height(cable(z),k);
            if(z===414) c.moveTo(x,y); else c.lineTo(x,y);
          }
          c.strokeStyle=l===1?'#191932':'#2d2543'; c.lineWidth=1.22; c.stroke();
        }
      }
    }
    // 对向吊厢的前面、侧窗、底架分别投影，接近时会自然看到更多侧面。
    function gondola(z) {
      var k=scale(z), kb=scale(z+3.7), py=cable(z);
      var x=side-8*k, y=height(py,k),x1=side-6.05*k,x2=side-6.05*kb,yy=height(py,kb);
      if(x2<0 || z<=distance+1) return;
      function local(color,a,b,w,h) {
        box(c,color,x+a*k,y+b*k,max(1,w*k),max(1,h*k));
      }
      var shade='#13203a', gloss='#fbab66';
      line(c,shade,x,y,x+.5*k,y+.8*k,max(1,.23*k));
      line(c,shade,x+.5*k,y+.8*k,x+.5*k,y+2.24*k,max(1,.23*k));
      line(c,'#b1b6be',x+.39*k,y+.8*k,x+.39*k,y+2.24*k,max(1,.07*k));
      local(shade,-.38,-.16,.76,.4);
      function panel(color,a,b) {
        poly(c,color,[x1,y+a*k,x2,yy+a*kb,x2,yy+b*kb,x1,y+b*k]);
      }
      panel(shade,2.19,6.64); panel('#6c4158',2.33,2.72);
      panel('#eb9b63',2.85,5.35); panel('#653352',4.76,5.14);
      panel('#994841',5.48,6.36); panel('#f2ab67',5.65,5.73);
      for(var j=0;j<3;j++) {
        var q=scale(z+j*1.3);
        line(c,shade,side-6.05*q,height(py-2.63,q),side-6.05*q,height(py-5.46,q),max(1,.14*q));
      }
      local(shade,-1.95,2.15,3.95,4.54);
      local('#864043',-1.85,2.27,3.71,4.2); local('#da6a4d',-1.85,2.27,3.71,.39);
      local('#ffd487',-1.91,2.34,3.8,.08); local('#ffd487',-1.84,5.63,3.65,.12);
      local(shade,-1.9,2.65,3.78,2.85); local(gloss,-1.72,2.9,3.44,2.39);
      local('#ffe7a7',-1.7,2.94,3.39,.3); local('#fff0c7',-.72,2.9,1.5,.12);
      local('#a65757',-1.7,4.92,3.4,.35); local('#71414f',-1.7,4.65,3.4,.11);
      poly(c,'#fff2cf59',[x-.2*k,y+3*k,x+.45*k,y+3*k,x-.29*k,y+4.62*k,x-.94*k,y+4.62*k]);
      for(j=-1;j<=1;j+=2) local(shade,j*.79-.06,2.77,.14,2.66);
      local('#c05b45',-1.78,5.82,3.5,.53); local(shade,-1.4,6.6,2.8,.23);
      local('#ffdb8b',-1.54,6,.39,.15); local('#ffdb8b',1.16,6,.39,.15);
      glow(c,x,y+3.85*k,2.8*k,'#ffe59b57');
    }

    return function draw(progress,t,still) {
      if(!resize()) return;
      // 两端慢行，中央匀速。所有几何均由进度直接求得，可倒放或跳转。
      var p=clamp(progress), a=.12;
      var trip=(p<a?p*p/(2*a):p>1-a?1-a-(1-p)*(1-p)/(2*a):p-a*.5)/(1-a);
      distance=357*trip; eye=cable(distance)-4.87; time=still?0:t||0;
      var blend=clamp((p-.14)/.77);
      c.drawImage(day,0,0);
      c.globalAlpha=blend*blend*(3-2*blend); c.drawImage(night,0,0); c.globalAlpha=1;
      for(var i=rows.length-1;i>=0;i--) {
        var row=rows[i],z=row.z;
        if(z+24<=distance) break;
        if(z===402) {
          var k=scale(414);
          hillside(c,side,height(cable(414)-6.8,k),k,woods);
          expressway();
        }
        for(var j=0;j<row.row.length;j++) if(row.row[j].z>distance) building(row.row[j]);
      }
      ropes();
      var car=395-distance*1.117, supports=[314,217,84];
      for(i=0;i<supports.length;i++) {
        if(car>supports[i]) { gondola(car);car=-1; }
        if(supports[i]>distance) tower(supports[i]);
      }
      if(car>distance) gondola(car);
      c.drawImage(glass,0,0);
    };
  };
}());
