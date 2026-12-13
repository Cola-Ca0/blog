/* Afterglow · 山口。用米制坐标求视线与拱壁、路面的交点，近景不会越过洞口。 */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,pi=Math.PI,min=Math.min,max=Math.max,abs=Math.abs;
  var entry=56, exit=152, end=221, radius=4.8, eye=1.62, lane=-1.63;
  var period=12, lightAt=4.72, half=eye+pi*radius/2;
  // One unwrapped 12 m bay. The low ten bits of a texel address run along the road.
  var stride=1024, rows=768, step=stride/period;
  function random(seed) {
    return function () {seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296;};
  }
  function clamp(x) {return max(0,min(1,x));}
  function plate(w,h,read) {
    var s=document.createElement('canvas');
    s.width=w; s.height=h;
    return s.getContext('2d',{willReadFrequently:!!read});
  }
  function box(c,color,x,y,w,h) {c.fillStyle=color;c.fillRect(x,y,w,h);}
  function gradient(c,h,colors) {
    var g=c.createLinearGradient(0,0,0,h);
    colors.forEach(function (color,i) {g.addColorStop(i/(colors.length-1),color);});
    return g;
  }
  function glow(c,x,y,w,h,color) {
    c.save();c.translate(x,y);c.scale(w,h);
    var g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.42,color.slice(0,7)+'30');g.addColorStop(1,color.slice(0,7)+'00');
    box(c,g,-1,-1,2,2);c.restore();
  }
  function grit(c,r,dust) {
    var img=c.getImageData(0,0,c.canvas.width,c.canvas.height), a=img.data;
    for(var i=0;i<a.length;i+=4) {
      var n=(r()+r()-1)*dust;
      a[i]+=n; a[i+1]+=n; a[i+2]+=n;
    }
    c.putImageData(img,0,0);
  }
  function texels(c) {
    // Distant ribs are narrower than a screen pixel. Prefilter along the road
    // to keep seams and tile joints from sparkling as the camera advances.
    var raw=new Uint32Array(c.getImageData(0,0,stride,rows).data.buffer);
    var small=plate(stride/8,rows);
    small.imageSmoothingQuality='high';
    small.drawImage(c.canvas,0,0,stride/8,rows);
    return [raw,new Uint32Array(small.getImageData(0,0,stride/8,rows).data.buffer)];
  }
  function lining() {
    var c=plate(stride,rows,true), r=random(74), lamp=lightAt*rows/half, j,x,y;
    box(c,gradient(c,rows,['#302332','#734338','#966347','#523237','#603539','#392533','#1d1729','#16162b']),0,0,stride,rows);
    // Water stains, formwork and glazed tile below the curved concrete vault.
    for(j=0;j<420;j++) {
      x=r()*stride;y=r()*rows;
      box(c,j%2?'#25182914':'#f8bc7510',x,y,1+r()*14,15+r()*158);
    }
    for(y=58;y<202;y+=14) {
      box(c,'#2f182a70',0,y,stride,1);
      for(x=0;x<stride;x+=32) {
        box(c,'#42233373',x,y,1,14);
        box(c,'#ffd298',x+1,y+1,30,.75);
        box(c,j++%2?'#47383816':'#ffcc9921',x,y,32,14);
      }
    }
    for(x=0;x<stride;x+=512) {
      box(c,'#140e1ecb',x,0,3,rows);box(c,'#ec934940',x+4,0,2,rows);
      for(y=235;y<rows;y+=90) box(c,'#170f21',x+6,y,4,4);
    }
    [40,48,202,219,lamp-30,lamp+28,604].forEach(function (v) {
      box(c,'#201625',0,v-4,stride,10);box(c,'#b16942',0,v+3,stride,2);
      box(c,'#593637',0,v-1,stride,2);
      for(x=0;x<stride;x+=128) box(c,'#261f28',x,v-5,4,13);
    });
    for(x=128;x<stride;x+=256) {
      box(c,'#2e1f28',x-15,17,30,11);box(c,'#f7bd64',x-9,22,18,4);
    }
    box(c,'#302334',183,76,47,84);box(c,'#753335',186,79,41,77);
    box(c,'#ca4f34',189,81,36,61);box(c,'#29202b',190,124,34,16);
    box(c,'#ffaf80',196,132,22,3);
    glow(c,206,147,46,23,'#fa5a27ac');
    glow(c,512,lamp-90,508,460,'#ff9f2fa6');
    glow(c,512,156,367,189,'#ffb54481');
    for(x=441;x<=583;x+=71) box(c,'#35222c',x,lamp-40,7,80);
    box(c,'#241828',418,lamp-18,188,36);
    box(c,'#995934',420,lamp-14,184,30);
    glow(c,512,lamp,257,139,'#ff9129cc');
    glow(c,512,lamp,152,54,'#ffcf71e6');
    box(c,'#ffbb46',429,lamp-13,166,26);box(c,'#fff6cd',432,lamp-9,160,18);
    grit(c,r,15);
    return texels(c);
  }
  function asphalt(mode) {
    var c=plate(stride,rows,true), r=random(922),inside=mode===1,night=mode===2;
    var colors=inside?['#261e2a','#503335','#30232d','#48313a','#2e2534']:
      night?['#0d162c','#203053','#141c30','#283051','#11192d']:
        ['#392d44','#5d485a','#393445','#474059','#23253c'];
    box(c,gradient(c,rows,colors),0,0,stride,rows);
    var j,x,y;
    for(j=0;j<2300;j++) {
      x=r()*stride; y=r()*rows;
      box(c,j%3?'#1013291c':'#f6c79b16',x,y,3+r()*58,r()*2);
    }
    // A drainage channel, paint and metal studs, all fixed in road coordinates.
    for(var d=-1;d<=1;d+=2) {
      c.save();
      if(d===1) {c.translate(0,rows);c.scale(1,-1);}
      box(c,'#151626',0,0,stride,61);box(c,inside?'#875338':'#424156',0,0,stride,49);
      box(c,inside?'#d19160':'#7b7a91',0,45,stride,3);
      box(c,inside?'#d3ae81':'#bac0d0',0,91,stride,9);
      for(x=0;x<stride;x+=128) {
        box(c,'#1b1829',x,0,2,48);
        box(c,'#f5d19b',x,74,8,5);
      }
      for(x=28;x<108;x+=6)box(c,'#161220',x,16,4,28);
      [177,297].forEach(function (center) {
        for(var i=0;i<90;i++) box(c,'#0b0c1924',r()*stride,center-15+r()*30,r()*256,1);
      });
      if(inside) {
        glow(c,512,148,501,254,'#fb922d55');
        glow(c,512,137,330,51,'#ff943676');
      }
      // Rough damp highlights break up the reflected light along the lanes.
      for(j=0;j<1100;j++) {
        x=inside?512+(r()+r()-1)*467:r()*stride;
        y=inside?143+(r()+r()-1)*59:208+(r()+r()-1)*142;
        box(c,night?'#8faeee28':inside?'#ffb95148':'#ffbc9433',x,y,r()*4+1,r()*9+1);
      }
      c.restore();
    }
    box(c,'#322434',0,376,stride,16);
    box(c,night?'#cb8239':'#ec953e',0,378,stride,12);
    for(j=0;j<1800;j++)box(c,'#2c253842',r()*stride,377+r()*14,1+r()*3,1);
    for(x=40;x<stride;x+=256)box(c,'#ffdc8d',x,380,10,7);
    grit(c,r,10);
    return texels(c);
  }
  // Colour and branch structure are deterministic, never re-randomised between frames.
  function grove(index) {
    var c=plate(220,300,true),r=random(index+162),warm=index<4;
    function leaves(x,y,size) {
      var colors=warm?['#151f32','#273140','#2c4940','#526341','#8e7c43','#deb95e']:
        ['#081326','#0d1d33','#152641','#1d3a56','#2f5272','#617e98'];
      for(var j=0;j<95;j++) {
        var a=r()*2*pi,m=r()*size,u=cos(a)*m,v=sin(a)*m*.77;
        var i=min(5,max(0,Math.floor(1.6+r()*1.8-(u+v)/size*2.7)));
        box(c,colors[i],x+u,y+v,r()*5+1,r()*3+1);
      }
    }
    box(c,'#111b2a',103,88,10,212);
    for(var j=0;j<360;j++) {
      var y=232-j*.56, width=min(82,(y-18)*(.33+.24*(index%4))),x=109+(r()*2-1)*width;
      leaves(x,y+abs(110-x)*.23,8+r()*18);
    }
    return c.canvas;
  }
  function stone(night) {
    var c=plate(896,480,true),r=random(147),x,y,i,j;
    box(c,gradient(c,480,night?['#35536c','#243951','#1a2a42','#111b32']:['#835e58','#67535d','#554555','#352d40']),0,0,896,480);
    for(i=0;i<2400;i++) {
      x=r()*896;y=r()*480;
      box(c,i%2?'#14182e10':'#edbd8710',x,y,1+r()*15,4+r()*108);
    }
    for(y=0;y<480;y+=80) {
      box(c,'#0a112577',0,y,896,2);box(c,'#f6d3b32a',0,y+2,896,1);
      for(x=y%160?0:-64;x<896;x+=128) {
        box(c,'#1b142884',x,y,2,80);box(c,'#111528',x+47,y+38,6,6);
        box(c,'#f5b27a52',x+47,y+44,6,1);
      }
    }
    for(i=0;i<300;i++) {
      x=r()*896;
      var len=(1+sin(x*.028)*.48+cos(x*.063)*.21)*(r()*100+8);
      for(j=0;j<len;j+=2) {
        var q=x+sin(j*.15)*2+j*.08;
        box(c,night?'#0a1729':'#1e262e',q,j,4,8);
        box(c,night?'#233954':r()>.8?'#9c8444':'#414637',q+r()*8-5,j,4+r()*4,3);
      }
    }
    grit(c,r,34);
    return c.canvas;
  }
  function cliff(trees) {
    var c=plate(1400,960,true),r=random(113);
    c.beginPath();c.moveTo(0,960);
    for(var x=0;x<1400;x+=4) {
      var y=max(160+sin(x*.026)*26,835-Math.sqrt(x)*27)+sin(x*.08)*12+r()*19;
      c.lineTo(x,y);
    }
    c.lineTo(1400,960);c.closePath();c.clip();
    box(c,gradient(c,960,['#1f3536','#243240','#453753','#2f2841']),0,0,1400,960);
    for(var j=0;j<7800;j++) {
      x=r()*1400;y=r()*960;
      var size=r()*64+9;
      c.fillStyle=['#d59b744f','#16213475','#613e4e9b','#1d303b7d'][j%4];
      c.beginPath();c.moveTo(x,y);c.lineTo(x+size*.35,y-18);c.lineTo(x+size,y-20);
      c.lineTo(x+size*.8,y+size*.7);c.lineTo(x-9,y+size*.6);c.fill();
    }
    for(j=0;j<460;j++) {
      x=r()*1400;y=r()*836;
      if(y>552 && sin(x*.016)+.3<r())continue;
      size=15+r()*97;
      c.drawImage(trees[j%4],x,y,size,size*1.3);
    }
    grit(c,r,19);
    return c.canvas;
  }
  function face() {
    var c=plate(1408,880,true),r=random(69),x,y,i;
    box(c,gradient(c,880,['#514559','#745966','#403747']),0,0,1408,880);
    for(i=0;i<690;i++) {
      x=r()*1408;y=r()*880;
      box(c,i%3?'#18152526':'#eeb37622',x,y,r()*16,20+r()*142);
    }
    for(x=0;x<1408;x+=88) {
      box(c,'#221d2d6e',x,0,2,880);
      for(y=0;y<880;y+=88) {
        box(c,'#20162770',x,y,88,1);
        box(c,'#31212f',x+9,y+10,3,3);
        box(c,'#f7bc9740',x+8,y+13,5,1);
      }
    }
    box(c,'#211e2e',0,19,1408,18);box(c,'#efb785',0,12,1408,6);
    var a=radius*96,base=880-eye*96;
    for(i=0;i<5;i++) {
      var q=a+[68,60,46,28,3][i];
      c.fillStyle=['#3d3544','#af8275','#624858','#412f3a','#1d1723'][i];
      c.beginPath(); c.arc(704,base,q,pi,2*pi);
      c.lineTo(704+q,880);c.lineTo(704-q,880);c.fill();
    }
    box(c,'#2a2536',534,69,340,73);box(c,'#c09879',538,70,332,2);
    c.font='600 41px "Microsoft YaHei", sans-serif';c.textAlign='center';c.fillStyle='#ffe4b8';
    c.fillText('汐  见  隧  道',704,121);
    for(var d=-1;d<=1;d+=2) {
      x=704+d*562;
      box(c,'#281d2d',x-30,588,60,292);
      for(y=597;y<850;y+=68) {
        c.fillStyle='#e7a449';c.beginPath();c.moveTo(x-29,y);c.lineTo(x+29,y+29);
        c.lineTo(x+29,y+59);c.lineTo(x-29,y+30);c.fill();
      }
      glow(c,x,541,108,95,'#ffd2729c'); box(c,'#fff1af',x-24,534,48,12);
    }
    for(i=0;i<2400;i++) {
      x=r()*1408;
      var spread=abs(704-x)/704;
      y=r()*r()*(38+spread*spread*235+sin(x*.057)*30);
      box(c,['#24312d','#3c472f','#495436','#7c7241','#c28654'][i%5],x,y,r()*13,r()*10);
    }
    grit(c,r,29);
    return c.canvas;
  }

  // A level camera ends its approach on the tunnel axis before entering.
  // Both bends meet the straight with the same position and heading.
  function bend(z) {
    if(z<40)return .0036*(z-40)*(z-40);
    var a=max(0,z-exit-6);
    return 56*(cos(min(a,99)/74)-1)-max(0,a-99)*.736;
  }
  function slope(z) {
    return z<40?.0072*(z-40):-56/74*sin(min(99,max(0,z-exit-6))/74);
  }
  var materials;
  function prepare() {
    if(!materials) {
      var trees=[0,1,2,3,4,5,6,7].map(grove);
      materials={
        road:[asphalt(0),asphalt(1),asphalt(2)],wall:lining(),gate:face(),
        stone:[stone(false),stone(true)],cliff:cliff(trees),trees:trees
      };
    }
    return materials;
  }
  window.afPassage=function (canvas,dusk,lake) {
    var c=canvas.getContext('2d'),m=prepare(),w,h,cx,level,focal;
    var layer,img,pixels,offset,depth,glass,ready,dirty,sw,sh;
    var z,axis,sn,cs,angle,painted;
    function resize() {
      var cw=canvas.clientWidth,ch=canvas.clientHeight;
      if(!cw||!ch)return false;
      if(cw===sw&&ch===sh)return true;
      sw=cw;sh=ch;painted=null;
      var density=min(1.6,Math.sqrt(810000/(cw*ch)),1600/cw,1120/ch);
      w=canvas.width=Math.round(cw*density);h=canvas.height=Math.round(ch*density);
      focal=min(w*.88,h*.89);level=h*.468;cx=w/2;
      layer=plate(w,h,true);img=layer.createImageData(w,h);pixels=new Uint32Array(img.data.buffer);
      offset=new Uint32Array(w*h);depth=new Float32Array(w*h);ready=0;dirty=null;
      glass=window.afDashboard(w,h);
      return true;
    }
    function project(x,y,s) {
      var dx=x-axis,dz=s-z;
      var dist=dx*sn+dz*cs,k=focal/max(.05,dist);
      return {x:cx+(dx*cs-dz*sn)*k,y:level+(eye-y)*k,k:k,dist:dist};
    }
    function landscape(picture,night) {
      var waterline=night?.625:.552;
      var width=max(w*1.32,(.89*h-level)/(1-waterline)*picture.width/picture.height,h*1.024*picture.width/picture.height);
      var height=width*picture.height/picture.width;
      var x=min(0,max(w-width,(w-width)*(night?.58:.46)-angle*focal*.83));
      var y=level-height*waterline;
      box(c,night?'#112452':'#243461',0,h*.88,w,h*.12);
      c.drawImage(picture,x,y,width,height);
    }
    // Intersect each ray with the floor, vertical skirt or half-cylinder.
    // In the straight these intersections move only along z, so cache their UVs.
    function trace(x0,x1,y0,y1,origin,sine,cosine) {
      var rr=radius*radius-origin*origin;
      for(var y=y0;y<y1;y++) {
        var v=(level-y-.5)/focal,ground=v<0?-eye/v:0;
        for(var x=x0;x<x1;x++) {
          var u=(x+.5-cx)/focal, ux=u*cosine+sine, uz=cosine-u*sine;
          var i=y*w+x,d,col;
          if(v>0) {
            d=(Math.sqrt(radius*radius*ux*ux+rr*v*v)-origin*ux)/(ux*ux+v*v);
            var arc=Math.atan2(d*v,abs(origin+d*ux));
            col=rows+min(rows-1,((eye+radius*arc)*rows/half)|0);
          } else {
            d=((ux>=0?radius:-radius)-origin)/ux;
            if(d<ground) col=rows+max(0,((eye+d*v)*rows/half)|0);
            else {d=ground;col=min(rows-1,((.5+(origin+d*ux)/(radius*2))*rows)|0);}
          }
          depth[i]=d*uz;
          offset[i]=col*stride+((d*uz*step)&1023);
        }
      }
    }
    function flush(y0,y1) {
      layer.putImageData(img,0,0,0,y0,w,y1-y0);
      c.drawImage(layer.canvas,0,y0,w,y1-y0,0,y0,w,y1-y0);
    }
    function mix(a,b,f) {
      var t=(f*256)|0;
      var rb=((a&0xff00ff)*(256-t)+(b&0xff00ff)*t)>>>8;
      var g=((a&0xff00)*(256-t)+(b&0xff00)*t)>>>8;
      return 0xff000000|(rb&0xff00ff)|(g&0xff00);
    }
    function tunnel() {
      if(z>=exit)return;
      var x0=0,y0=0,x1=w,y1=h;
      if(z<40) {
        // Amortise the outer rows of the straight projection while the entrance
        // is small. Only its central band needs retracing at the end of the bend.
        var next=min(h,ready+Math.ceil(h/24));
        if(ready<next)trace(0,w,ready,next,lane,0,1);
        ready=next;
        var left=project(-radius,0,entry), right=project(radius,0,entry),scale=max(left.k,right.k);
        x0=max(0,Math.floor(left.x)-2);x1=min(w,Math.ceil(right.x)+2);
        y0=max(0,Math.floor(level-radius*scale)-2);y1=min(h,Math.ceil(level+eye*scale)+2);
        dirty=dirty?[min(x0,dirty[0]),max(x1,dirty[1]),min(y0,dirty[2]),max(y1,dirty[3])]:[x0,x1,y0,y1];
        trace(x0,x1,y0,y1,axis,sn,cs);
      } else if(ready<h || dirty) {
        if(ready<h)trace(0,w,ready,h,lane,0,1);
        if(dirty)trace(dirty[0],dirty[1],dirty[2],min(ready,dirty[3]),lane,0,1);
        ready=h;dirty=null;
      }
      var base=rows*stride,road=m.road[1],wall=m.wall;
      var shift=Math.floor((z-entry)*step), limit=exit-z;
      pixels.fill(0,y0*w,y1*w);
      for(var y=y0;y<y1;y++) for(var i=y*w+x0,last=y*w+x1;i<last;i++) {
        if(depth[i]>=limit)continue;
        var addr=offset[i],tex=(addr&~1023)|((addr+shift)&1023);
        var material=addr<base?road:wall;
        if(addr>=base)tex-=base;
        var mip=depth[i]>12?1:0;
        if(mip)tex>>=3;
        var color=material[mip][tex], station=depth[i]+z;
        if(addr<base && station<entry+6)color=mix(m.road[0][mip][tex],color,clamp((station-entry)/6));
        if(addr<base && station>exit-6)color=mix(m.road[2][mip][tex],color,clamp((exit-station)/6));
        pixels[i]=color;
      }
      flush(y0,y1);
      // The bulb, halo, wall wash and road highlights use the same lamp station.
      for(var s=entry+period/2;s<exit;s+=period) {
        if(s<=z+1)continue;
        var a=(lightAt-eye)/radius;
        for(var side=-1;side<=1;side+=2) {
          var p=project(side*radius*cos(a),eye+radius*sin(a),s);
          if(p.dist<=0 || p.y<-p.k*1.9)continue;
          glow(c,p.x,p.y,p.k*1.89,p.k*1.52,'#ff922b79');
          glow(c,p.x,p.y,.9*p.k,.55*p.k,'#ffbd477a');
          glow(c,p.x,p.y,1.32*p.k,.068*p.k,'#ffe49b7a');
        }
      }
      var out=project(0,2,exit);
      if(out.dist>1) {
        c.save();c.globalAlpha=.5*clamp((out.dist-1)/13);
        glow(c,out.x,out.y,out.k*7,out.k*6,'#899efe9e');c.restore();
      }
    }
    // Inverse project the outdoor asphalt. This shares the camera and lane markings
    // with the cylindrical interior, including at the exact planes of both portals.
    function road(from,to,mode) {
      if(to<=from)return;
      var tex=m.road[mode],first=Math.ceil(level),last=min(h,Math.ceil(.88*h));
      pixels.fill(0,w*first,w*last);
      for(var y=first;y<last;y++) {
        var d=eye*focal/(y+.5-level),s=z+cs*d,dx=d/focal;
        if(s-abs(sn)*cx*dx>to || s+abs(sn)*cx*dx<from)continue;
        var at=axis+sn*d;
        for(var x=0;x<w;x++) {
          var off=(x+.5-cx)*dx,zz=s-off*sn;
          if(zz<from || zz>to)continue;
          var lateral=at+off*cs-bend(zz);
          if(abs(lateral)>=radius)continue;
          var row=((lateral/radius*.5+.5)*rows)|0;
          var texel=row*stride+(((zz-entry)*step)&1023);
          pixels[y*w+x]=d>13?tex[1][texel>>3]:tex[0][texel];
        }
      }
      flush(first,last);
    }
    function segment(a,b,l,u,r,v,color) {
      var pts=[[l+bend(a),u,a],[l+bend(b),u,b],[r+bend(b),v,b],[r+bend(a),v,a]];
      // Clip in camera space before dividing. In a bend the two sides cross the near
      // plane at different times, even though their road station is identical.
      var drawn=0;
      c.beginPath();
      function add(p) {
        if(!drawn++) c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y);
      }
      var prev=pts[3],q=project(prev[0],prev[1],prev[2]);
      for(var j=0;j<4;j++) {
        var next=pts[j],p=project(next[0],next[1],next[2]);
        if((q.dist>.15)!==(p.dist>.15)) {
          var f=(.15-q.dist)/(p.dist-q.dist);
          add(project(prev[0]+(next[0]-prev[0])*f,prev[1]+(next[1]-prev[1])*f,prev[2]+(next[2]-prev[2])*f));
        }
        if(p.dist>.15)add(p);
        q=p;prev=next;
      }
      if(drawn>2) {c.closePath();c.fillStyle=color;c.fill();}
    }
    function pole(x,s,ht,width,color) {
      var foot=project(bend(s)+x,0,s);
      if(foot.dist>.18)box(c,color,foot.x-width*foot.k/2,foot.y-ht*foot.k,max(1,width*foot.k),ht*foot.k);
      return foot;
    }
    function warning(side,s) {
      var p=pole(side*4.65,s,2.41,.077,'#303342');
      if(p.dist<.2)return;
      c.save();c.translate(p.x,p.y-2.12*p.k);c.scale(-side*p.k,p.k);
      box(c,'#212238',-.36,-.43,.72,.86);box(c,'#ffb957',-.34,-.41,.68,.82);
      c.fillStyle='#482b39';c.beginPath();
      c.moveTo(-.25,-.36);c.lineTo(-.05,-.36);c.lineTo(.25,0);c.lineTo(-.05,.36);
      c.lineTo(-.25,.36);c.lineTo(.05,0);c.fill();c.restore();
    }
    function retainingWall(side,s,night) {
      // Constant-x courses join the exact ends of the shoulder. Divide strips
      // in world space as they get closer so the stonework follows perspective.
      var tile=m.stone[night?1:0],width=side*4.85;
      var a=project(bend(s-2)+width,0,s-2),b=project(bend(s)+width,0,s);
      if((a.dist<.1 && b.dist<.1) || (a.x<0 && b.x<0) || (a.x>w && b.x>w))return;
      var cuts=min(256,Math.ceil(abs(b.x-a.x)/3)+1);
      var src=(s%8)*112||896;
      for(var j=1;j<=cuts;j++) {
        var t=s-2+j*2/cuts;
        b=project(bend(t)+width,0,t);
        var scale=(a.k+b.k)*.5,top=level-(3.87-eye)*scale;
        if(b.dist>.1)c.drawImage(tile,src-224+(j-1)*224/cuts,0,224/cuts,480,
          min(a.x,b.x)-.6,top-.8,abs(a.x-b.x)+1.2,3.87*scale+1.6);
        a=b;
      }
    }
    function verge(from,to,night) {
      var side=night?-1:1;
      for(var s=to;s>from;s-=2) {
        var a=max(from,s-2),b=s;
        // Slope and trees stay beyond the road shoulder. The last joint meets
        // the side of the entrance, leaving clearance for the inner arch.
        segment(a,b,4.78*side,0,4.86*side,0,night?'#111a32':'#534054');
        segment(a,b,4.83*side,3.8,10.5*side,7.2,night?'#0e1831':'#253141');
        for(var j=0;j<2;j++) {
          var t=s-j,tree=project(bend(t)+side*(7.6+sin(t)*.7),3.8,t);
          if(tree.dist<.6||tree.x<-4*tree.k||tree.x>w+4*tree.k)continue;
          var span=tree.k*(3.8+sin(t*.75)*1.26+sin(t*7.5)*1.31);
          c.drawImage(m.trees[(night?4:0)+(t&3)],tree.x-span*.5,tree.y-span*1.32,span,1.44*span);
        }
        retainingWall(side,s,night);
        segment(a,b,4.85*side,3.84,4.85*side,3.91,night?'#344466':'#ed9a72');
        if(!night) {
          if(s%16===0) {
            var power=pole(4.56,s,7.8,.16,'#31273d');
            if(power.dist>.2)box(c,'#212136',power.x-.56*power.k,power.y-7.36*power.k,1.12*power.k,.1*power.k);
          }
          for(j=0;j<2;j++) {
            var high=7.34-j*.34;
            segment(a,b,4.56,high,4.56,high+.025,'#202337');
          }
        }
        var rail=-side*4.35;
        if((night?s%20===0&&s>exit+6&&s<235:s%16===0&&s<entry-6))warning(-side,s);
        var post=pole(rail,s,.91,.11,'#1c253c');
        if(post.dist>.18) {
          box(c,'#ecab66',post.x-.051*post.k,post.y-.9*post.k,max(1,.102*post.k),.093*post.k);
          if(night)glow(c,post.x,post.y-.85*post.k,.24*post.k,.24*post.k,'#ffae5487');
        }
        segment(a,b,rail,.1,rail,.18,'#1c2337');
        segment(a,b,rail,.54,rail,.76,night?'#334261':'#3f384d');
        segment(a,b,rail,.59,rail,.65,'#162038');
        segment(a,b,rail,.76,rail,.81,night?'#7f99b9':'#eda57e');
      }
    }

    function portal() {
      var a=project(-704/96,0,entry),b=project(704/96,0,entry),i;
      var edge=project(-18,0,entry);
      c.drawImage(m.cliff,edge.x,edge.y-edge.k*15,edge.k*31,edge.k*18);
      for(i=-10;i<14;i++) {
        var tree=project(i,i<-8?3:7.6+.23*i,entry);
        var span=(3.65+sin(i*2.71)+sin(i*.62)*1.28)*tree.k;
        if(tree.x+span>0 && tree.x-span<w)
          c.drawImage(m.trees[i&3],tree.x-span/2,tree.y-span*1.35,span,span*1.47);
      }
      // Perspective-correct vertical strips on the approach, a single front
      // projection once the car has straightened up.
      if(!sn)c.drawImage(m.gate,a.x,a.y-880*a.k/96,b.x-a.x,880*a.k/96);
      else {
        var n=32;
        for(i=0;i<n;i++) {
          var p=project((i/n*1408-704)/96,0,entry);
          var next=project(((i+1)/n*1408-704)/96,0,entry);
          c.drawImage(m.gate,i*1408/n,0,1408/n,880,p.x,p.y-880*p.k/96,next.x-p.x+.6,880*p.k/96);
        }
      }
    }
    function opening() {
      c.beginPath();
      var p=project(-radius,0,entry);
      c.moveTo(p.x,p.y);
      for(var j=0;j<=64;j++) {
        p=project(-radius*cos(j*pi/64),eye+radius*sin(j*pi/64),entry);
        c.lineTo(p.x,p.y);
      }
      p=project(radius,0,entry); c.lineTo(p.x,p.y);
      c.closePath();c.clip();
    }
    return function draw(progress) {
      if(!resize() || progress===painted)return;
      z=clamp(progress)*end;
      axis=bend(z)+lane;angle=Math.atan(slope(z));cs=cos(angle);sn=sin(angle);
      // Once even the corner rays fit through the mouth, avoid projecting
      // a facade that is entirely behind the field of view.
      var approach=z<entry && (entry-z)*max(cx,level,h-level)>focal*eye;
      if(approach) {
        landscape(dusk,false);
        portal();
        c.save();opening();
      }
      landscape(lake,true);
      road(max(exit,z),322,2);
      verge(max(exit,z-4),322,true);
      tunnel();
      if(approach) {
        c.restore();road(z,entry,0);verge(z-4,entry,false);
      }
      var warm=clamp((z-entry+6)/10)*clamp((exit-z+6)/10);
      var pulse=.5-.5*cos(2*pi*(z-entry)/period);
      glass(c,warm,pulse,progress);
      painted=progress;
    };
  };
}());
