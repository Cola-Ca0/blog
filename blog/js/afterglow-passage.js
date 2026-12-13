/* 山口 · 驾驶席。公路和隧道使用同一组以米为单位的路桩坐标。 */
(function () {
  'use strict';
  var min=Math.min,max=Math.max,round=Math.round,floor=Math.floor,sin=Math.sin,cos=Math.cos,abs=Math.abs;
  var entry=60, exit=140, length=206;
  function random(seed) {
    return function () { seed=Math.imul(seed,1664525)+1013904223>>>0; return seed/4294967296; };
  }
  function plate(w,h) {
    var el=document.createElement('canvas');
    el.width=w; el.height=h;
    return el.getContext('2d');
  }
  function block(c,color,x,y,w,h) {
    c.fillStyle=color; c.fillRect(round(x),round(y),round(w),round(h));
  }
  function poly(c,color,p) {
    c.fillStyle=color; c.beginPath(); c.moveTo(round(p[0]),round(p[1]));
    for(var j=2;j<p.length;j+=2) c.lineTo(round(p[j]),round(p[j+1]));
    c.closePath(); c.fill();
  }
  function band(c,y,h,colors) {
    var g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach(function (color,i) { g.addColorStop(i/(colors.length-1),color); });
    block(c,g,0,y,c.canvas.width,h);
  }
  function glow(c,color,x,y,r) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    block(c,g,x-r,y-r,r*2,r*2);
  }
  function circle(c,color,x,y,r) {
    for(var j=-r;j<=r;j++) {
      var d=round(Math.sqrt(r*r-j*j));
      block(c,color,x-d,y+j,2*d+1,1);
    }
  }
  function clamp(v) { return max(0,min(1,v)); }
  // 延续海滨公路的蓝调时刻。左侧留出月牙，霞光沿山脊向上照亮积云。
  function evening(c,w,level,moon) {
    var r=random(42), y0=round(level*.317), x,y,i;
    glow(c,'#ffeecc39',moon,y0,18);
    for(y=-9;y<=9;y++) for(x=-9;x<=9;x++) {
      if(x*x+y*y<=81 && (x+2)*(x+2)+(y+2)*(y+2)>94)
        block(c,'#fff2c9',moon+x,y0+y,1,1);
    }
    for(i=0;i<w*.08;i++) block(c,'#f2d4ee99',r()*w,level*.47*r(),1,1);
    var colors=['#ffb88b','#ff9584','#ef808c','#db7191','#bd6592','#975c91'];
    // 背光云团相叠，左上缘染橙，靠海一侧拖出碎云。
    function wisp(cx,cy,rx,ry,shade) {
      for(var u=-rx;u<=rx;u++) {
        var half=ry*Math.sqrt(1-u*u/(rx*rx));
        var center=cy-.18*u+sin(u*.27)+r()*2;
        for(var v=round(-half-r()*1.5);v<half;v++) {
          var hue=shade+u/rx+2*v/ry+sin(.24*u+.41*v)*.5+r()*.9;
          block(c,colors[min(5,max(0,floor(hue)))],cx+u,center+v,1,1);
        }
      }
    }
    for(i=0;i<3;i++) {
      var cx=moon+137+i*142, cy=level*(.575-i*.115);
      wisp(cx,cy,102,10,3);
      for(var j=0;j<13;j++) {
        var u=j/12, height=round((6+21*r())*sin(u*Math.PI)+4);
        wisp(cx-83+147*u,cy+15-24*u-height*.7,round(height+r()*15),height,2);
      }
      wisp(cx+25,cy-7,81,8,2.6);
      wisp(cx-14,cy+6,59,4,3);
    }
    for(i=0;i<26;i++) {
      x=moon-242+372*r(); y=level*(.63+.08*r())-.09*(x-moon);
      wisp(x,y,round(r()*35+12),1+round(2*r()),3);
    }
    for(i=0;i<w*.21;i++) {
      x=r()*w; y=level*(.72+.21*r());
      block(c,i%3?'#94588e64':'#ffbb8b77',x,y,3+24*r(),1);
    }
  }

  function fishingLights(c,w,level) {
    var r=random(794);
    for(var x=18;x<w;x+=37+r()*75) {
      var y=round(level+6+r()*16), n=r()>.45?2:1;
      block(c,'#2a3960',x-5,y,9,2); block(c,'#314167',x-1,y-9,1,10);
      for(var j=0;j<n;j++) {
        var lamp=x-3+j*6;
        glow(c,'#ffa257c2',lamp,y-2,7);
        block(c,'#ffedb0',lamp,y-3,2,2);
        for(var k=0;k<11;k++)
          block(c,k<4?'#ffbd789c':'#ffb98559',lamp-1+r()*3,y+2+k*1.9,1+r()*3,1);
      }
    }
  }

  // 群山和云层各自有固定种子，逐帧只改变朝向。
  function landscape(w,h,level,night,moon) {
    var c=plate(w,h),r=random(night?194:79),i,j,x,y;
    band(c,0,level+22,night?['#080d2e','#111e59','#2e478f','#6497d3','#c8b2d8']:
      ['#253f86','#384f95','#55589a','#855c97','#cd7092','#ffa086','#955f91']);
    if(night) {
      // 从山脊向上延伸的稀疏星带，有一条暗尘带穿过。
      for(i=0;i<1200;i++) {
        y=r()*level;
        x=w*.63-y*.64+(r()+r()+r()-1.5)*104;
        glow(c,i%4?'#7799ff0d':'#d891ff0c',x,y,r()*28+2);
      }
      for(i=0;i<w*4;i++) {
        y=r()*level; x=i%2 ? r()*w : w*.63-y*.64+(r()+r()+r()-1.5)*87;
        if(!floor(r()*83)) {
          glow(c,'#80cbff92',x,y,6); block(c,'#d0e8ffbb',x-2,y,5,1); block(c,'#d0e8ffbb',x,y-2,1,5);
        }
        block(c,['#98caff8a','#fcf0d8','#c7d8ffa8','#9daadf66'][i%4],x,y,1,1);
      }
    } else {
      evening(c,w,level,moon);
    }
    // 云底平坦，顶缘被霞光照亮。
    for(i=0;i<(night?7:0);i++) {
      var x0=r()*w, y0=level-49-r()*level*.53, broad=50+r()*140;
      for(j=-broad;j<broad;j++) {
        x=round(x0+j);
        var d=max(0,round((9+sin(x*.049+i)*9+cos(x*.17)*2+sin(x*.4)+r()*3)*(1-j*j/broad/broad)));
        if(!d) continue;
        y=y0-d+sin(x*.02)*3+sin(x*.16)*.7;
        block(c,'#302b6166',x,y,1,d);
        block(c,'#6d77ba5e',x,y+d*.67,1,d*.3);
        if(r()>.12) block(c,'#c798d75a',x,y+d,1,r()>.8?2:1);
      }
    }
    for(i=0;i<(night?3:1);i++) {
      var ridge=night?['#4a5399','#30386e','#1c2950']:['#464677'];
      for(x=0;x<w;x++) {
        var a=x+198*i, amp=night?1.16:.91;
        var rise=abs(sin(a*.008)*38+cos(a*.019)*11+sin(a*.061)*4+cos(a*.17)*1.7);
        y=round(level+17*i-(night?29:-4)-amp*rise*(night?1:.32)+r()*3);
        block(c,ridge[i],x,y,1,h-y);
        if(night && i===0 && rise>35) block(c,'#87a6d3',x,y,1,1+max(0,cos(a*.064)*4+r()*3));
        if(i>1) block(c,night?'#142349':'#4c2d56',x,y-r()*3,1,5);
      }
    }
    // 海面在弯道左侧打开，到山顶后还能看到海湾对岸的灯。
    band(c,level+1,h-level,night?['#395183','#172851','#131d3e','#0f162a']:
      ['#45548a','#37447a','#253568','#171f42']);
    for(i=0;i<w*4;i++) {
      x=r()*w; y=level+2+r()*h*.48;
      var tint=r()>.67?'#b78fba51':'#8a9bdc38';
      block(c,night?'#7da1ca29':tint,x,y,2+r()*(y-level)*.07,1);
    }
    if(!night) fishingLights(c,w,level);
    if(night) for(i=0;i<w*2;i++) {
      x=r()*w; y=level-5+sin(x*.017)*4+r()*9;
      if(sin(x*.024)<-.45) continue;
      block(c,i%2?'#fec487':'#f3e4bb',x,y,2,1);
      if(i%4===0) {
        glow(c,'#ff894f70',x,y,5);
        for(j=0;j<9;j++) block(c,'#ffc5966b',x+r()*2,level+6+j*1.5,1+r()*2,1);
      }
    }
    return c.canvas;
  }
  function pines() {
    var c=plate(84,145),r=random(378);
    block(c,'#171429',40,12,5,133); block(c,'#3b3040',40,20,1,124);
    for(var i=11;i>=0;i--) {
      var y=4+i*9,span=5+i*2.5;
      for(var side=-1;side<=1;side+=2) {
        var broad=span*(.7+.39*r()), yy=y+4*r();
        for(var j=0;j<broad;j++) {
          var dy=j*.41+sin(j*.3)*1.8, x=42+side*j;
          block(c,'#0f1b32',x,yy+dy,1,5+r()*8+12*(1-j/broad));
          block(c,side<0?'#293858':'#1d2d44',x,yy+dy-2*r(),1,4+r()*5);
          if(side<0 && r()>.71) block(c,'#5e5573',x,yy+dy-1,1,2);
        }
      }
    }
    return c.canvas;
  }
  // 转向连续的右弯、直线隧道、左弯。透视消失点随切线转动。
  function bend(s) {
    return s<entry ? .0057*(entry-s)*(entry-s) : s<exit?0:40*(cos((s-exit)/60)-1);
  }
  function tangent(s) {
    return s<entry ? .0114*(s-entry) : s<exit?0:-40/60*sin((s-exit)/60);
  }
  window.afPassage=function (canvas) {
    var c=canvas.getContext('2d'),tree=pines(),w,h,level,focal,dusk,night,glass;
    var oldWidth,oldHeight,position,heading,axis;
    function resize() {
      var cw=canvas.clientWidth,ch=canvas.clientHeight;
      if(!cw || !ch) return false;
      if(oldWidth===cw && oldHeight===ch) return true;
      oldWidth=cw; oldHeight=ch;
      h=round(min(700,max(448,256*ch/cw))); w=round(h*cw/ch);
      canvas.width=w; canvas.height=h; c.imageSmoothingEnabled=false;
      level=round(h*.49); focal=min(h*.88,w*.85);
      var wide=w+round(focal*1.6);
      var moon=round(w*.255-(w-wide)*.5+focal*tangent(0)*.68);
      dusk=landscape(wide,h,level,false,moon); night=landscape(wide,h,level,true);
      glass=dashboard(w,h);
      return true;
    }
    function project(s) {
      var dz=max(.75,s-position), k=focal/dz;
      return {x:w*.5+(bend(s)-axis-dz*heading)*k,y:level+k*1.66,k:k};
    }
    function strip(a,b,l,u,r,v,color) {
      poly(c,color,[a.x+l*a.k,a.y-u*a.k,a.x+r*a.k,a.y-v*a.k,
        b.x+r*b.k,b.y-v*b.k,b.x+l*b.k,b.y-u*b.k]);
    }
    function horizon(image) {
      c.drawImage(image,round((w-image.width)*.5-focal*heading*.68),0);
    }

    // 按屏幕行反求路面距离。车道标线、路肩和灯带共享同一深度。
    function asphalt(from,to) {
      var near=min(h,round(level+focal*1.66/max(.8,from-position)));
      var far=round(level+focal*1.66/max(.8,to-position));
      for(var y=far;y<near;y++) {
        var scale=(y-level)/1.66, dz=focal/scale, z=position+dz;
        var x=round(w*.5+(bend(z)-axis-dz*heading)*scale);
        var tunnel=clamp((z-entry+4)/8)*clamp((exit-z+5)/10), lit=cos((z-entry)*Math.PI/4), bright=lit*.5+.5;
        var d=round(3.53*scale), shoulder=round(.69*scale);
        var road=z<entry-3?'#393249':'#22263f';
        block(c,'#17182e',x-d-shoulder,y,2*(d+shoulder),1);
        block(c,road,x-d,y,2*d,1);
        if(tunnel) {
          c.globalAlpha=tunnel*(.16+bright*.24);
          block(c,'#c7653d',x-d,y,2*d,1); c.globalAlpha=1;
        }
        var beam=clamp(1-abs(dz-8)/24);
        if(beam>0) {
          c.globalAlpha=.1*beam;
          block(c,'#f9d698',x-d,y,2*d,1);
          c.globalAlpha=.032*beam;
          for(var j=0;j<7;j++) {
            var cone=(dz*.068+1.74-j*.21)*scale;
            var lo=max(x-d,w*.5-cone), hi=min(x+d,w*.5+cone);
            if(hi>lo) block(c,'#ffe1ad',lo,y,hi-lo,1);
          }
          c.globalAlpha=1;
        }
        block(c,'#ed9d4d',x-round(scale*.07),y,max(1,scale*.14),1);
        var size=max(1,round(.115*scale));
        for(var side=-1;side<=1;side+=2) {
          block(c,tunnel?'#ffe1b0':'#d5cbcd',x+side*(d-size)-floor(size*.5),y,size,1);
          block(c,tunnel?'#975341':'#765b69',x+side*(d+round(.38*scale)),y,size,1);
          if(tunnel) {
            c.globalAlpha=bright*tunnel*.53;
            block(c,'#ec894c',x+side*scale*2.87-scale*.15,y,scale*.4,1);
            c.globalAlpha=1;
          }
        }
        if(dz<44) {
          var seed=floor(z*7.33);
          for(var k=1;k<4;k++) block(c,'#151d322f',x+sin(seed*k)*d*.91,y,1+scale*.07,1);
        }
      }
    }

    function chevron(p,side) {
      var size=p.k, x=p.x+4.6*size*side, y=p.y-2.1*size;
      block(c,'#28223b',x,y,.1*size,2.1*size);
      block(c,'#292644',x-.46*size,y-.55*size,.92*size,1.06*size);
      block(c,'#ffc36f',x-.41*size,y-.5*size,.82*size,.96*size);
      c.save(); c.translate(round(x),round(y)); c.scale(-side*size,size);
      c.fillStyle='#53283a'; c.beginPath();
      c.moveTo(-.32,-.41); c.lineTo(-.07,-.41); c.lineTo(.31,-.01);
      c.lineTo(-.07,.37); c.lineTo(-.32,.37); c.lineTo(.04,-.01); c.fill();
      c.restore();
    }
    function verge(from,to) {
      if(from>=to) return;
      var ridge=from>=exit;
      for(var s=floor(to/4)*4;s+4>from;s-=4) {
        var b=project(min(to,s+4)), a=project(max(from,s));
        if(a.k>focal/.77 && b.k>focal/.77) continue;
        // 外弯是临崖的金属护栏，内弯有高矮不一的山松。
        var side=ridge?-1:1;
        if(ridge) {
          strip(a,b,-4.35,0,-12,1.3,'#17263b');
          strip(a,b,-7,.28,-17,2.4,'#142335');
          strip(a,b,-4.43,.05,-5.17,.18,'#263747');
        }
        if(s>from && s<to) {
          var span=a.k*(4.1+sin(s)*1.7);
          var foot=a.y-(ridge?.16:3.25)*a.k;
          c.drawImage(tree,round(a.x+side*a.k*(7+sin(s))-.5*span),round(foot-1.94*span),
            max(1,round(span)),max(2,round(span*2)));
          c.drawImage(tree,round(a.x+side*a.k*(9.1+cos(s))-.57*span),round(foot-2.38*span),
            max(1,round(span*1.2)),max(2,round(span*2.4)));
        }
        if(s>from && s%12===0 && s<exit+92 && s<to-1 && s>position+1 && s<position+60) chevron(a,-side);
        for(var i=-1;i<=1;i+=2) {
          strip(a,b,i*4.03,0,i*4.69,0,'#292438');
          if(!ridge && i>0) {
            strip(a,b,4.54,0,6.33,4.1,'#4d354f');
            strip(a,b,4.58,.08,6.2,3.9,'#64455b');
            strip(a,b,6.14,3.66,6.55,4.54,'#25233c');
            strip(a,b,6.5,4.45,9.4,7.8,'#243340');
            strip(a,b,6.2,4.01,6.44,4.04,'#f29f75');
            strip(a,b,4.76,.51,4.84,.62,'#392e42');
            strip(a,b,5.16,1.45,5.24,1.5,'#392e42');
            if(s>=from) {
              var joint=project(s+.055);
              strip(a,joint,4.55,0,6.31,4,'#4c3951');
              strip(a,joint,6.25,3.94,6.58,4.8,'#22333b');
            }
            if(s%16===4 && s>=from) {
              var top=a.y-a.k*7.8, poleX=a.x+4.82*a.k;
              block(c,'#2d2340',poleX,top,.15*a.k,7.8*a.k);
              block(c,'#2d2340',poleX-.68*a.k,top+.38*a.k,1.35*a.k,.18*a.k);
              block(c,'#d58770',poleX,top,max(1,.024*a.k),7.8*a.k);
            }
            for(var wire=0;wire<3;wire++) {
              var high=7.6-wire*.29;
              strip(a,b,4.8,high,4.8,high+.026,'#1d2136');
            }
            continue;
          }
          strip(a,b,i*4.15,.48,i*4.15,.78,'#53485e');
          strip(a,b,i*4.15,.78,i*4.15,.83,ridge?'#8298ba':'#efa88d');
          strip(a,b,i*4.15,.52,i*4.15,.59,'#1a1b33');
          if(s<from) continue;
          var px=a.x+4.15*a.k*i, sw=max(1,a.k*.15);
          block(c,'#332f47',px-sw*.5,a.y-.86*a.k,sw,.86*a.k);
          block(c,'#fdb25f',px-sw*.5,a.y-.82*a.k,sw,max(1,.13*a.k));
        }
      }
    }
    // 断面由两边的排水沟、直壁和椭圆拱构成。入口、灯位和衬砌共用这条轮廓。
    var contour=[[-4.75,0],[-4.75,3.05]];
    for(var i=1;i<=14;i++) contour.push([-4.75*cos(Math.PI*i/14),3.05+3.4*sin(Math.PI*i/14)]);
    contour.push([4.75,0]);
    function arch(p,extra) {
      c.beginPath();
      for(var j=0;j<contour.length;j++) {
        var x=p.x+p.k*contour[j][0]*(1+extra/4.75);
        var y=p.y-p.k*contour[j][1]*(1+extra/6.45);
        if(j) c.lineTo(round(x),round(y)); else c.moveTo(round(x),round(y));
      }
      c.closePath();
    }
    function portal(p) {
      var x=p.x, y=p.y, k=p.k;
      var profile=[-16,0,-15,1,-13,1.4,-12,4.8,-11,5,-10,7,-9,7.4,-7,10.2,-6,10.4,-4,13,-2,12.8,0,14,3,14,6,17,12,19,25,16,50,0];
      var points=[];
      for(var j=0;j<profile.length;j+=2) points.push(x+profile[j]*k,y-profile[j+1]*k);
      poly(c,'#2d2948',points);
      poly(c,'#4b3559',[x-16*k,y,x-12*k,y-4.8*k,x-11*k,y-5*k,x-10*k,y-7*k,x-9*k,y-7.4*k,x-12*k,y]);
      for(j=0;j<18;j++) {
        block(c,'#ffc085a0',x-k*(11.8+j*.39+sin(j)),y+k*.13*(j%4),k*.58,1);
      }
      for(j=-10;j<15;j++) {
        var height=13+j*.44+sin(j*3.7);
        c.drawImage(tree,round(x+(j-1)*k),round(y-height*k),round(3*k),round(7*k));
      }
      block(c,'#73516a',x-7.2*k,y-8.1*k,14.4*k,8.1*k);
      block(c,'#d98b77',x-7.4*k,y-8.1*k,14.8*k,.21*k);
      block(c,'#493953',x-7.4*k,y-7.9*k,14.8*k,.32*k);
      block(c,'#25233c',x-1.55*k,y-7.76*k,3.1*k,.61*k);
      for(j=-1;j<=1;j++) {
        block(c,'#f8d9a6',x+(j*.62-.17)*k,y-7.58*k,.32*k,.12*k);
        block(c,'#f8d9a6',x+(j*.62-.08)*k,y-7.58*k,.15*k,.28*k);
      }
      arch(p,.9); c.fillStyle='#ac766f'; c.fill();
      arch(p,.76); c.fillStyle='#634859'; c.fill();
      arch(p,.35); c.fillStyle='#35273d'; c.fill();
      for(var side=-1;side<=1;side+=2) {
        var x0=x+side*5.34*k;
        block(c,'#1d1f36',x0-.32*k,y-2.81*k,.64*k,2.81*k);
        for(j=0;j<4;j++) {
          var y0=y-(.43+j*.66)*k;
          poly(c,'#ffb95f',[x0-.32*k,y0,x0+.32*k,y0+.28*k,x0+.32*k,y0+.53*k,x0-.32*k,y0+.25*k]);
        }
        block(c,'#e2f7aa',x0-.32*k,y-3.75*k,.64*k,.23*k);
        glow(c,'#92f2ceab',x0,y-3.66*k,1.24*k);
      }
    }
    function tunnel() {
      if(position>=exit-1) return;
      var first=max(entry,position+.8), a,b,j,s,side;
      // 深色底层遮住洞外远山，出口轮廓内保留前方路面。
      arch(project(exit),0);
      c.rect(0,0,w,h); c.fillStyle='#201629'; c.fill('evenodd');
      var palette=['#824332','#5d3437','#412533','#322132','#291f30','#241a28','#2d202a','#211828'];
      for(s=exit-4;s+4>first;s-=4) {
        a=project(max(s,first)); b=project(s+4);
        for(j=1;j<contour.length;j++) {
          var left=contour[j-1],right=contour[j],idx=min(j-1,contour.length-1-j);
          strip(a,b,left[0],left[1],right[0],right[1],palette[idx]);
          if(s>=first && s%8===4) strip(a,project(s+.09),left[0],left[1],right[0],right[1],'#190f21');
        }
        for(side=-1;side<=1;side+=2) {
          var wall=4.75*side;
          strip(a,b,side*4.14,0,wall,0,'#995036');
          strip(a,b,wall,0,wall,.65,'#442632');
          strip(a,b,wall,.58,wall,.67,'#ee8749');
          strip(a,b,wall,1.15,wall,1.2,'#522837');
          strip(a,b,wall,1.21,wall,1.25,'#d56e37');
          strip(a,b,wall,1.97,wall,2.02,'#693038');
          strip(a,b,wall,2.7,wall,2.77,'#e37539');
          strip(a,b,wall,2.8,wall,3.05,'#39212f');
          strip(a,b,side*3.8,5.02,side*3.4,5.38,'#110f20');
          strip(a,b,side*3.69,5.13,side*3.64,5.19,'#a25a3f');
          if(s>=first && s%16===0) {
            strip(a,project(s+.6),wall,1.28,wall,1.89,'#352031');
            strip(a,project(s+.4),wall,1.4,wall,1.73,'#ffbe71');
          }
          if(s%8===4 && s+2.4>first) {
            var lamp=project(max(first,s)), tail=project(s+2.4);
            strip(lamp,tail,side*3.76,5.06,side*3.44,5.34,'#ffa340');
            strip(lamp,tail,side*3.7,5.11,side*3.49,5.29,'#fff0ae');
            var center=project(s+1.2);
            if(center.k<focal*.65) {
              glow(c,'#ff84368a',center.x+side*3.6*center.k,center.y-5.19*center.k,1.9*center.k);
              glow(c,'#ff7d3459',center.x+wall*center.k,center.y-2.3*center.k,2.58*center.k);
              block(c,'#ffcf6a',center.x+wall*center.k,center.y-.95*center.k,
                max(1,center.k*.08),max(1,center.k*.24));
            }
          }
        }
      }
    }

    return function draw(progress,t,still) {
      if(!resize()) return;
      position=length*clamp(progress);
      heading=tangent(position);
      axis=bend(position)-1.22;
      var near=position+.8, far=position+154, outside=near<entry;
      if(outside) {
        horizon(dusk);
        var mouth=project(entry);
        portal(mouth);
        c.save(); arch(mouth,0); c.clip();
      }
      horizon(night);
      asphalt(max(near,exit),far);
      verge(max(near,exit),far);
      tunnel();
      if(near<exit) asphalt(max(near,entry),exit);
      if(outside) {
        c.restore();
        asphalt(near,entry);
        verge(near,entry);
      }
      // 车窗只映出极淡的沿途色温，不叠加全屏闪白。
      c.drawImage(glass,0,0);
      var warm=clamp((position-entry+6)/12)*clamp((exit-position+6)/12);
      if(warm>0) {
        c.globalAlpha=warm*(.4+.15*cos(position*Math.PI/4));
        glow(c,'#ff904450',w*.3,h*.9,h*.4);
        glow(c,'#ff693f42',w*.9,h*.86,h*.37);
        c.globalAlpha=1;
      }
    };
  };

  function dashboard(w,h) {
    var c=plate(w,h), t=round(.842*h), mid=round(w*.44), i;
    var shadow='#0b1021', edge='#27273f', trim='#494561';
    poly(c,shadow,[0,0,w,0,w,17,w*.8,9,w*.2,9,0,17]);
    for(i=0;i<2;i++) {
      c.save(); if(i) {c.translate(w,0);c.scale(-1,1);}
      poly(c,shadow,[0,0,.092*w,0,0,h*.56]);
      poly(c,edge,[0,0,.076*w,0,0,h*.46]);
      poly(c,'#827097',[w*.079,0,w*.082,0,0,h*.51,0,h*.49]);
      c.restore();
    }
    var light=c.createLinearGradient(0,t-8,0,t+24);
    light.addColorStop(0,'#666183'); light.addColorStop(.3,'#282e4a'); light.addColorStop(1,'#121629');
    poly(c,light,[0,t-2,w*.15,t-7,w*.84,t-7,w,t-2,w,h,0,h]);
    block(c,'#847898',w*.15,t-7,w*.69,1);
    for(i=0;i<2;i++) {
      var wx=w*(i?.67:.23);
      poly(c,shadow,[wx-w*.16,t-14,wx+w*.12,t-11,wx+w*.18,t-6,wx+w*.1,t-7,wx-w*.16,t-11]);
    }
    block(c,shadow,0,t+24,w,h-t-24);
    for(i=0;i<2;i++) {
      var cx=mid+94*i-47,cy=t+64;
      circle(c,'#10132b',cx,cy,62); circle(c,trim,cx,cy,49); circle(c,shadow,cx,cy,46);
      for(var j=0;j<=32;j++) {
        var a=(j/32*1.16+.92)*Math.PI;
        for(var k=0;k<(j%4?3:7);k++) block(c,j>26?'#eb654e':'#efae66',cx+cos(a)*(41-k),cy+sin(a)*(41-k),2,2);
      }
      poly(c,'#f85f39',[cx-3,cy,cx+(i?9:-18),cy-34,cx+4,cy]);
      circle(c,edge,cx,cy,7);
    }
    c.beginPath(); c.arc(mid,t+154,158,Math.PI,Math.PI*2);
    c.lineWidth=15; c.strokeStyle=shadow; c.stroke();
    c.beginPath(); c.arc(mid,t+154,166,Math.PI,Math.PI*2);
    c.lineWidth=2; c.strokeStyle=trim; c.stroke();
    return c.canvas;
  }
}());
