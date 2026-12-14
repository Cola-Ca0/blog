/* 海上列车 · 汐见往水镇。行程决定镜头位置，场景时钟只控制风、波光和车厢内的轻摆。 */
(function () {
  'use strict';
  var round=Math.round, floor=Math.floor, sin=Math.sin, cos=Math.cos, min=Math.min, max=Math.max;
  function plate(w,h) {
    var el=document.createElement('canvas');
    el.width=w; el.height=h;
    return el.getContext('2d');
  }
  function random(seed) {
    return function () {
      seed=Math.imul(1664525,seed)+1013904223>>>0;
      return seed/4294967296;
    };
  }
  function block(c,paint,x,y,w,h) {
    c.fillStyle=paint; c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(c,paint,x,y,x1,y1,size) {
    var steps=max(1,round(max(Math.abs(x1-x),Math.abs(y1-y))));
    for(var i=0;i<=steps;i++) block(c,paint,x+(x1-x)*i/steps,y+(y1-y)*i/steps,size||1,size||1);
  }
  function disc(c,paint,x,y,rx,ry) {
    ry=ry||rx;
    for(var dy=-ry;dy<=ry;dy++) {
      var r=round(rx*Math.sqrt(1-dy*dy/(ry*ry)));
      block(c,paint,x-r,y+dy,r*2+1,1);
    }
  }
  function band(c,y,h,colors) {
    var g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach(function (v,i) { g.addColorStop(i/(colors.length-1),v); });
    block(c,g,0,y,c.canvas.width,h);
  }
  function glow(c,x,y,r,tint) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tint); g.addColorStop(1,tint.slice(0,7)+'00');
    block(c,g,x-r,y-r,r*2,r*2);
  }
  function label(c,paint,s,x,y,size) {
    c.font='bold '+size+'px "Microsoft YaHei",monospace';
    c.textAlign='center'; c.fillStyle=paint; c.fillText(s,round(x),round(y));
  }
  function ease(v) { v=min(1,max(0,v)); return v*v*(3-2*v); }

  // 同一片云的晚霞与天光两版。只在尺寸变化时按噪声雕出云头和背光面。
  function skies(w,h) {
    var warm=plate(w,h), cool=plate(w,h), r=random(607), x,y,i;
    band(warm,0,h,['#3b548f','#9a7ca3','#f29591','#ffb773','#ffe69d']);
    band(cool,0,h,['#2258a6','#3486c6','#51b5df','#9fdbe6','#fff1c0']);
    var sun=round(w*.61);
    glow(warm,sun,h-35,164,'#ffb647bb'); glow(warm,sun,h-35,57,'#ffefafbb');
    disc(warm,'#fff2bc',sun,h-35,22);
    var seed=new Float32Array(16384);
    for(i=0;i<seed.length;i++) seed[i]=r()-.5;
    function noise(a,b) {
      var id=floor(a)+128*floor(b), u=a-floor(a), v=b-floor(b);
      return (seed[id&16383]*(1-u)+seed[(id+1)&16383]*u)*(1-v)+
        (seed[(id+128)&16383]*(1-u)+seed[(id+129)&16383]*u)*v;
    }
    var field=new Float32Array(w*h);
    for(x=0;x<w;x++) {
      var ridge=.21*cos(x*.018)+.09*sin(x*.053)-.46*Math.exp(-Math.pow((x-sun)/85,2));
      for(y=0;y<h;y++) {
        field[y*w+x]=.18+ridge+noise(x/60,y/42)*.7+noise(x/20,y/17)*.38+
          noise(x/7,y/5)*.17+noise(x/2,y/2)*.09-Math.pow((y-h*.57)/(h*.55),2);
      }
    }
    var dusk=['#ffe6a6','#ffc184','#ff9e79','#e17a77','#b06077','#80537e','#654977','#5b4679'];
    var day=['#fff7de','#fff2db','#f1edf0','#e2e3f4','#c8d4ed','#abbcd9','#88a5d0','#6990c6'];
    for(y=0;y<h;y++) for(x=0;x<w;x++) {
      i=y*w+x;
      if(field[i]<0) continue;
      var side=x<sun?1:-1;
      var under=field[max(0,i-6*w+5*side)];
      var index=min(7,max(0,floor(field[i]*7+under*5+2*y/h)));
      block(warm,dusk[index],x,y,1,1); block(cool,day[index],x,y,1,1);
    }
    for(i=0;i<w/4;i++) {
      x=r()*w; y=h*(.56+.42*r());
      var width=3+46*r();
      block(warm,'#ffd69a88',x,y,width,1); block(cool,'#fff6db88',x,y,width,1);
    }
    return {warm:warm.canvas,cool:cool.canvas,sun:sun};
  }

  function islands(w) {
    var c=plate(w,95), r=random(120);
    for(var layer=0;layer<3;layer++) {
      for(var x=0;x<w;x++) {
        var f=x+layer*670;
        var d=round(17+sin(f*.014)*15+cos(f*.045)*4+sin(f*.115)*1.6+r()*2-6*layer);
        if(d>0) block(c,['#687ba5','#455f85','#254f69'][layer],x,95-d,1,d);
      }
    }
    for(var j=0;j<w;j+=4+floor(7*r())) {
      if(sin(j*.015)<0) continue;
      var top=92-8*r();
      block(c,'#35576a',j,top,6,95-top); block(c,'#abc3c0',j,top,6,1);
      if(r()>.35) block(c,'#ffda89',j+1,top+2,2,1);
    }
    return c.canvas;
  }
  function mast(c,x,y,h) {
    block(c,'#343955',x,y-h,2,h);
    block(c,'#343955',x-8,y-h+4,18,2);
    for(var j=-6;j<=6;j+=6) block(c,'#304265',x+j,y-h+1,2,4);
  }
  // 水镇，钟楼两侧的教室底层、栏杆和游廊被潮水淹没。
  function town() {
    var c=plate(950,160), r=random(502), x,y,i;
    function roof(x,y,w) {
      for(var j=0;j<10;j++) block(c,j<2?'#8da5a1':'#35637c',x-j,y+j,w+2*j,1);
      block(c,'#21405e',x-9,y+10,w+18,3); block(c,'#9d8178',x-5,y+13,w+10,1);
    }
    function house(x,top,w) {
      block(c,'#f9dbb3',x,top,w,158-top); block(c,'#9caebe',x+w-9,top,9,158-top);
      for(var y=top+19;y<155;y+=17) {
        block(c,'#d6997d',x,y-3,w,1);
        for(var wx=x+5;wx<x+w-11;wx+=12) {
          block(c,'#345879',wx,y,8,11);
          block(c,r()>.78?'#ffd980':'#76a8ba',wx+1,y+2,6,7);
          block(c,'#3e6682',wx+4,y,1,10); block(c,'#fff0cc',wx+1,y+11,9,1);
        }
      }
      roof(x,top,w);
    }
    function grove(x,y) {
      block(c,'#315267',x-3,y,6,160-y);
      for(var k=0;k<15;k++) {
        var px=x+26*r()-13, py=y-13*r();
        disc(c,'#204960',px,py,9,9); disc(c,k%3?'#326975':'#417e79',px-1,py-4,8,6);
        disc(c,'#82a774',px-2,py-8,5,2);
      }
    }
    for(i=0;i<39;i++) {
      x=i*23+10; y=107+r()*26;
      if(i%3===0) grove(x,y); else house(x,y,24+floor(r()*24));
    }
    for(i=0;i<12;i++) grove(300+i*24,110+r()*26);
    // 水塔、平顶钟楼和教学楼上的藤花与到站景相接。
    block(c,'#385875',516,71,2,23); block(c,'#385875',533,71,2,23);
    block(c,'#88a1b3',515,58,22,16); block(c,'#efe8d5',520,58,15,15);
    disc(c,'#ced2c8',526,58,11,3); block(c,'#b9785c',514,72,24,2);
    block(c,'#9caeba',444,42,45,49); block(c,'#fff0d6',450,42,39,49);
    block(c,'#af7462',442,41,49,3); block(c,'#f9eed7',442,40,49,2);
    block(c,'#47627d',449,18,1,23); block(c,'#47627d',480,25,1,16);
    disc(c,'#446380',468,64,16); disc(c,'#253651',468,64,14); disc(c,'#fff6db',468,64,13);
    for(i=0;i<12;i++) block(c,'#414266',468+cos(i*Math.PI/6)*11,64+sin(i*Math.PI/6)*11,1,1);
    // The platform view and the stopped school clock both show three o'clock.
    line(c,'#26364e',468,64,475,64,2); line(c,'#26364e',468,64,468,54);
    for(i=0;i<3;i++) {
      y=84+i*26;
      block(c,'#e8ddc8',348,y,236,27); block(c,'#a37761',348,y,236,2);
      block(c,'#fff2d9',345,y+1,242,3);
      for(x=354;x<576;x+=23) {
        block(c,'#45627a',x,y+7,20,18); block(c,'#709faf',x+2,y+9,17,14);
        block(c,i===2?'#325467':'#a2c4c6',x+2,y+12,16,10);
        block(c,'#45627a',x,y+11,20,1); block(c,'#45627a',x+10,y+8,1,17);
        block(c,'#f9e8d0',x+11,y+9,1,14);
      }
    }
    for(i=0;i<30;i++) {
      var root=347+r()*222, length=r()*32;
      for(y=81;y<84+length;y+=2) {
        var vx=root+sin(y/5)*2+r()*4;
        disc(c,r()>.5?'#3b7756':'#83a340',vx,y,2);
        if(r()>.7) disc(c,r()>.5?'#ff9490':'#e75e8a',vx+1,y-1,1);
      }
    }
    grove(351,124); grove(579,119); grove(618,123);
    roof(530,133,191);
    for(x=523;x<728;x+=15) block(c,'#305372',x,145,3,15);
    block(c,'#4e6d7d',518,154,213,2); block(c,'#ffdfae',518,153,212,1);
    for(x=283;x<452;x+=9) block(c,'#34556c',x,151,2,9);
    block(c,'#34556c',282,152,172,2);
    for(x=112;x<950;x+=163) if(x<349||x>580) mast(c,x,160,62);
    for(i=0;i<650;i++) block(c,'#a9e0ed',r()*950,157+r()*3,r()*9,1);
    return c.canvas;
  }
  var dark='#121d30', copper='#c18b63', light='#f2d394';
  function cabin(w,h,top,bottom,edge) {
    var c=plate(w,h), r=random(41), x,y,i;
    function pane(color,offset) {
      var left=edge+offset, a=top+offset, b=bottom-offset, rad=15-offset;
      block(c,color,left,a+rad,w-2*left,b-a-2*rad);
      for(var j=0;j<rad;j++) {
        var d=rad-round(Math.sqrt(rad*rad-(rad-j)*(rad-j)));
        block(c,color,left+d,a+j,w-2*left-2*d,1);
        block(c,color,left+d,b-1-j,w-2*left-2*d,1);
      }
    }
    // 珐琅侧板、黄铜压条、胶边及窗台。静态内饰只绘制一次。
    band(c,0,h,['#202f36','#907357','#d8a871','#f0c58f','#c59165','#32413d']);
    band(c,0,top-8,['#102b33','#254640','#162d33','#153036']);
    band(c,bottom+6,h-bottom,['#244246','#376058','#13323a','#0e1c30']);
    for(i=0;i<2500;i++) block(c,i%2?'#13223f18':'#fcd19518',r()*w,r()*h,1+r()*5,1);
    block(c,dark,0,top-23,w,3); block(c,copper,0,top-20,w,3);
    block(c,light,0,top-17,w,1); block(c,'#ecba80',0,top-16,w,9);
    pane('#7c5044',-11); pane('#f3cb92',-9); pane('#936647',-8); pane('#293637',-6);
    pane('#947056',-4); pane('#e9bf82',-3); pane('#415051',-2); pane('#101e2c',0);
    c.globalCompositeOperation='destination-out'; pane(dark,3); c.globalCompositeOperation='source-over';
    for(i=0;i<2;i++) {
      x=i?w-edge+5:edge-6;
      for(y=top+26;y<bottom-18;y+=37) {
        disc(c,'#5e483c',x,y,2); block(c,'#fbe3aa',x-1,y-1,2,1);
      }
      x=i?w-7:0;
      block(c,'#0f1d2b',x,0,7,h); block(c,'#97735a',x+1,0,4,h); block(c,'#efd297',x+1,0,1,h);
    }
    block(c,dark,0,bottom+7,w,17); block(c,copper,0,bottom+9,w,7);
    block(c,'#ffd395',0,bottom+9,w,2); block(c,'#704d43',0,bottom+16,w,4);
    block(c,'#142433',0,bottom+20,w,4);
    // 玻璃上的斜光。座位与灯在各个画幅中都维持原来的像素比例。
    for(i=0;i<2;i++) {
      for(y=top+8;y<bottom-5;y++) {
        x=(i?.77:.26)*w-(y-top)*.48;
        if(x>edge+7 && x+33<w-edge-8) {
          block(c,'#fff4d111',x,y,23,1); block(c,'#fff4d10c',x+27,y,5,1);
        }
      }
    }
    var mid=round(w/2), span=min(124,round(w*.26));
    block(c,dark,0,32,w,9); block(c,'#89674e',0,33,w,5); block(c,'#e9c896',0,34,w,1);
    block(c,'#0a1624',mid-span-8,9,2*span+16,29);
    block(c,'#80634a',mid-span-5,11,2*span+10,22); block(c,light,mid-span-4,12,2*span+8,2);
    block(c,'#47362f',mid-span-3,14,2*span+6,17);
    block(c,'#fcad59',mid-span,15,2*span,15); block(c,'#fff0b5',mid-span+2,17,2*span-4,9);
    block(c,'#ffc977',mid-span,26,2*span,2);
    for(x=mid-span+12;x<mid+span;x+=24) glow(c,x,23,60,'#ffad473d');
    for(i=-1;i<=1;i+=2) block(c,'#69554b',mid+i*(span-3),13,2,18);
    var seat=bottom+42;
    block(c,'#121b2c',0,seat-5,w,h-seat+5);
    var n=max(2,round(w/145)), sw=Math.ceil(w/n);
    for(i=0;i<n;i++) {
      x=round(i*w/n);
      var fabric=c.createLinearGradient(0,seat,0,h);
      ['#bb7458','#8d4548','#6c3745','#3f293e','#291f36'].forEach(function (color,j) { fabric.addColorStop(j/4,color); });
      block(c,fabric,x+1,seat+5,sw-3,h-seat);
      block(c,'#965149',x+4,seat,sw-9,8);
      block(c,'#ed9c71',x+8,seat,sw-17,2);
      block(c,'#c8785e',x+6,seat+3,sw-13,6);
      block(c,'#b06b54',x+4,seat+7,2,h-seat);
      block(c,'#5a3540',x+sw-8,seat+7,4,h-seat);
      for(y=seat+10;y<h;y+=3) block(c,'#e4ad7914',x+10,y,sw-20,1);
      for(var k=1;k<=3;k++) {
        var bx=x+k*sw/4;
        disc(c,'#582e3f',bx,seat+21,4,3); block(c,'#d78263',bx-2,seat+23,4,1);
      }
    }
    // 行李架下夹的一张打孔旧票。
    c.save(); c.translate(round(w*.21),bottom+23); c.rotate(-.105);
    block(c,'#14223288',-39,-10,85,32); block(c,'#f6cf95',-42,-13,84,31);
    block(c,'#a64939',-42,-13,84,4); block(c,'#ad5740',-42,14,84,2);
    for(i=-9;i<15;i+=3) block(c,'#99684c',23,i,1,1);
    label(c,'#583044','雨停以后',-10,2,10); label(c,'#855042','23:59    07',-10,11,7);
    disc(c,'#84372e',32,2,6); disc(c,'#e7af78',32,2,5); label(c,'#75382c','A',32,5,8);
    disc(c,'#243d41',-41,3,3); c.restore();
    return c.canvas;
  }

  function handles(c,x,top,shift) {
    var y=top+36, tip=x+round(shift);
    block(c,'#0b1723',x-6,28,12,15); block(c,'#987259',x-4,29,8,13);
    block(c,'#dcb98e',x-3,29,3,11);
    line(c,dark,x-4,40,tip-4,y-5,8); line(c,'#785548',x-3,40,tip-3,y-6,5);
    line(c,'#c39a71',x-3,40,tip-3,y-6,1);
    // 只描环沿，中心保留窗景。
    for(var i=-16;i<=16;i++) {
      var outer=round(Math.sqrt(256-i*i)), inner=round(Math.sqrt(max(0,100-i*i)));
      for(var side=-1;side<=1;side+=2) {
        var xx=tip+(side<0?-outer:inner);
        block(c,dark,xx,y+12+i,outer-inner+1,1);
        block(c,i>10?'#b7926d':'#f6ddb2',xx+1,y+12+i,max(0,outer-inner-1),1);
      }
    }
    block(c,'#563e36',tip-5,y-6,11,7); block(c,copper,tip-4,y-5,9,3);
  }
  function passenger(c,x,y,t) {
    var fur='#14192d', rim='#443550', torch='#ffbb68', i;
    c.save(); c.translate(x,y);
    disc(c,'#19152c80',6,0,40,4);
    for(i=0;i<32;i++) {
      var q=i/31;
      disc(c,fur,11+q*17+15*sin(q*3.3),1+q*10+sin(q*5+t*2)*q*4,4,4);
    }
    disc(c,rim,5,-20,18,21); disc(c,fur,6,-19,17,21);
    disc(c,fur,-7,-27,13,21); disc(c,fur,13,-12,14,13);
    block(c,'#24263b',-17,-19,4,19); block(c,rim,-7,-17,3,17);
    disc(c,fur,-16,-1,6,3); disc(c,fur,-4,-1,6,3);
    block(c,'#c1493b',-20,-35,25,5); block(c,'#ed8260',-19,-34,21,1);
    disc(c,'#8c4629',-14,-28,4); disc(c,torch,-14,-29,3); block(c,light,-15,-31,2,2);
    c.translate(-6,round(-48+sin(t*2)*.8));
    for(i=0;i<17;i++) {
      block(c,fur,-19,-25+i,2+i,1); block(c,fur,16-i,-26+i,2+i,1);
      block(c,'#a95d64',-17,-21+i,round(.57*i),1); block(c,'#9f5363',15-.58*i,-22+i,round(.57*i),1);
    }
    disc(c,fur,0,0,22,16); disc(c,'#24233a',0,-10,15,5);
    block(c,'#6b4958',-16,-10,6,1); block(c,torch,-19,-25,1,13); block(c,torch,-21,-6,1,4);
    for(i=-1;i<=1;i+=2) {
      var eye=i*9-4;
      if((t+.55)%4>.14) {
        disc(c,torch,eye,-1,4,3); block(c,fur,eye-1+sin(t*1.2),-4,2,7); block(c,'#fff7cd',eye+1,-3,2,2);
      } else block(c,'#dd9d55',eye-3,-1,7,1);
      line(c,'#716174',i*15,6,i*27,4); line(c,'#716174',i*15,8,i*25,10);
    }
    block(c,'#e18c75',-6,5,3,2); c.restore();
  }
  function platform(w,h) {
    var c=plate(w,h), x,sign=round(w*.34);
    for(x=0;x<w;x+=39) block(c,'#2d3553',x,h-65,3,65);
    [65,44,27].forEach(function (y) { block(c,'#2d3553',0,h-y,w,3); block(c,'#d79c7a',0,h-y,w,1); });
    block(c,'#21243b',0,0,w,21); block(c,'#c5745c',0,18,w,2);
    block(c,'#141f36',0,21,w,8);
    for(x=sign-128;x<w;x+=279) {
      line(c,dark,x,72,x+51,21,6); line(c,dark,x,72,x-51,21,6);
      block(c,'#25304a',x-4,21,14,h-21); block(c,'#835365',x+6,24,2,h);
      block(c,'#171c34',x-8,h-24,21,24);
    }
    block(c,'#23273e',sign-60,h-149,6,149); block(c,'#23273e',sign+52,h-149,6,149);
    block(c,'#22283c',sign-78,h-173,156,78); block(c,'#f8d0a1',sign-75,h-170,150,72);
    block(c,'#9f4951',sign-75,h-123,150,13);
    label(c,'#382e48','汐  见',sign,h-140,23); label(c,'#382e48','S H I O M I',sign,h-127,9);
    label(c,light,'←  06              08  →',sign,h-113,9);
    x=max(sign+179,round(w*.72));
    block(c,dark,x-64,h-54,5,54); block(c,dark,x+64,h-54,5,54);
    for(var i=0;i<5;i++) {
      block(c,'#5e3041',x-76,h-55+i*9,152,8); block(c,'#c56857',x-76,h-55+i*9,152,5);
      block(c,'#f2ac76',x-76,h-55+i*9,152,1);
    }
    return c.canvas;
  }

  function breakwater(c,x) {
    var y=c.canvas.height;
    if(x<-60 || x>c.canvas.width+224) return;
    block(c,'#313c5d',x-219,y-6,265,6); block(c,'#edac78',x-219,y-6,265,1);
    for(var i=0;i<12;i++) block(c,'#48547b',x-212+i*21,y-5,19,4);
    for(i=0;i<49;i++) {
      var width=6+floor(i*.1);
      block(c,i<17||i>29?'#ffdfa7':'#c55d49',x-width,y-51+i,2*width,1);
      block(c,'#413454aa',x+3,y-51+i,width-3,1);
    }
    block(c,'#35304e',x-10,y-62,20,13); block(c,'#ffda88',x-7,y-59,14,7);
    block(c,'#24263e',x-12,y-52,24,3); block(c,'#24263e',x,y-72,1,10);
    for(i=0;i<7;i++) block(c,'#833846',x-i,y-69+i,1+2*i,1);
    glow(c,x,y-55,19,'#ffc75c88');
  }
  function marker(c,x,y,t) {
    if(x<-40 || x>c.canvas.width+40) return;
    // 被海水吞掉一半的旧路标，水线压过底边。
    c.save(); c.beginPath(); c.rect(round(x)-29,round(y)-32,57,32); c.clip();
    c.translate(round(x),round(y)); c.rotate(-.14);
    block(c,'#293e59',-21,-25,42,29); block(c,'#f8dd9a',-19,-23,38,26);
    block(c,'#386488',-17,-21,34,26); block(c,'#fff0be',-11,-12,21,4);
    for(var i=0;i<8;i++) block(c,'#fff0be',6+i,-17+i,1,15-2*i);
    c.restore();
    for(i=0;i<23;i++) {
      var px=x-21+cos(i*2+t)*(1+i*.27);
      block(c,'#29567a88',px,y+i,39,1);
      if(i>=8 && i<=11) block(c,'#ffe4b299',px+8,y+i,21,1);
      if(i%4===0) block(c,'#d2ece6bb',px+9*sin(i+t),y+i,32,1);
    }
  }
  function wire(w,h) {
    var c=plate(w,h), x;
    for(x=0;x<w;x++) {
      var sag=x*(w-x)/(w*w);
      block(c,dark,x,21+sag*110,1,2); block(c,dark,x,26+sag*120,1,1);
      block(c,'#382942',x,37+sag*78,1,1);
    }
    return c.canvas;
  }
  function post(c,x,y,signal) {
    block(c,dark,x-5,y,10,c.canvas.height-y); block(c,'#534356',x+2,y,2,c.canvas.height);
    block(c,dark,x-28,y+16,56,5); block(c,'#875965',x-28,y+16,56,1);
    for(var j=-21;j<27;j+=14) {
      block(c,dark,x+j,y+8,3,9); block(c,'#584760',x+j-1,y+8,6,3);
      block(c,'#eba17c',x+j-1,y+8,6,1);
    }
    line(c,dark,x+2,y+40,x+23,y+20,3); line(c,dark,x-2,y+40,x-23,y+20,3);
    if(signal) {
      block(c,dark,x-26,y+75,54,5); block(c,dark,x+9,y+55,18,47);
      for(j=0;j<3;j++) disc(c,j===0?'#74ffcb':'#624154',x+18,y+64+j*14,5);
      glow(c,x+18,y+64,17,'#82ffd7aa');
    } else {
      block(c,dark,x-10,y+98,20,28); block(c,'#f5b764',x-8,y+100,16,24);
      for(j=0;j<3;j++) line(c,'#453449',x-8,y+102+j*7,x+5,y+106+j*7,3);
    }
  }

  // 先把地平线以上各层合成，再按水深逐行采样倒影。近水波纹比远处更快。
  window.afCarriage=function (canvas,options) {
    var c=canvas.getContext('2d'), w,h,top,bottom,horizon,view,sky,hills,city=town(),frame,station,cables;
    var lastW=0,lastH=0, span=466;
    function resize() {
      var cw=canvas.clientWidth, ch=canvas.clientHeight;
      if(!cw || !ch) return false;
      if(lastW===cw && lastH===ch) return true;
      lastW=cw; lastH=ch;
      var aspect=cw/ch;
      h=round(min(690,max(464,258/aspect))); w=round(h*aspect);
      canvas.width=w; canvas.height=h; c.imageSmoothingEnabled=false;
      top=round(h*.16); bottom=round(h*.765); horizon=round(h*.49);
      view=plate(w,horizon-top); sky=skies(w+72,horizon-top);
      hills=islands(w+324); frame=cabin(w,h,top,bottom,min(40,round(w*.064)));
      station=platform(w+99,bottom-top); cables=wire(span,80);
      return true;
    }
    return function draw(progress,t,still) {
      if(!resize()) return;
      if(still) t=0;
      var p=max(0,min(1,progress)), a=.18;
      // 等加速、匀速、等减速，共用沿轨道的实际位移。
      var d=(p<a ? p*p/(2*a) : p>1-a ? 1-a-(1-p)*(1-p)/(2*a) : p-a/2)/(1-a);
      var blue=ease((p-.25)/.67), rise=still?0:round(sin(t*7.7)*sin(Math.PI*p)*.9);
      var sea=horizon+rise, vh=horizon-top, i,x,y;
      var offset=round(d*68), sun=sky.sun-offset;
      view.drawImage(sky.warm,-offset,0);
      view.globalAlpha=blue; view.drawImage(sky.cool,-offset,0); view.globalAlpha=1;
      view.drawImage(hills,-round(d*324),vh-95);
      breakwater(view,round(.51*w+(.248-d)*(w*.5+1300)));
      var cityX=round(w*.46-466+(1-d)*(w*.55+1540));
      if(cityX<w) view.drawImage(city,cityX,vh-160);
      for(i=0;i<4;i++) {
        x=round(w*.45-i*17-d*97+18*sin(.56*t)); y=vh-77+round(sin(i*2+t*.4)*8);
        var wing=round(3*sin(t*4+i));
        line(view,'#3e4162',x-5,y-wing,x,y+1); line(view,'#3e4162',x,y+1,x+5,y-wing);
      }
      c.drawImage(view.canvas,0,top+rise);
      band(c,sea,bottom-sea,['#f7cb9e','#be8dad','#6e7399','#354977']);
      c.globalAlpha=blue; band(c,sea,bottom-sea,['#aadcdf','#57b6cf','#3087ae','#225285']); c.globalAlpha=1;
      c.globalAlpha=.72-.25*blue;
      for(i=0;i<bottom-sea;) {
        var depth=i/(bottom-sea), strip=1+floor(3*depth);
        var ripple=round((.9+depth*6)*(sin(t*2+i*3.7)+.55*cos(t+i*.8)));
        var row=round(vh-2-i*.83+sin(t*1.4+i*.59)*depth*3);
        c.drawImage(view.canvas,0,row,w,strip,ripple,sea+i,w,strip);
        i+=strip;
      }
      c.globalAlpha=1;
      var haze=c.createLinearGradient(0,sea,0,bottom);
      haze.addColorStop(0,'#b5dfef10'); haze.addColorStop(1,'#29356773');
      block(c,haze,0,sea,w,bottom-sea);
      marker(c,.35*w+(.81-d)*(w+2080),sea+41,t);
      for(i=0;i<w*.95;i++) {
        var z=(i*.75487766)%1;
        x=((i*97.631-d*(160+1650*z))%w+w)%w; y=sea+z*z*(bottom-sea);
        var spark=sin(i*6.7+t*2.1);
        block(c,spark>.8?'#fff4cbab':i%2?'#364f8270':'#9eceee61',x,y,2+z*8+spark*2,1);
      }
      if(blue<1) {
        c.globalAlpha=1-blue;
        for(i=0;i<106;i++) {
          x=sun+cos(i*2.36+t*.34)*(10+i*.34);
          block(c,i%2?'#ffe7a1':'#fcbc6d',x,sea+(i*.618%1)*(bottom-sea),4+sin(i+t*2.5)*4,1);
        }
        c.globalAlpha=1;
      }
      // 水中电杆有各自的倒影。远处分立的杆列与贴近车窗的电线不同速。
      var gap=237, phase=round(w*.46-101+(1-d)*2180)%gap;
      for(x=phase-gap;x<w;x+=gap) {
        y=sea+35;
        mast(c,x,y,92);
        for(i=0;i<74;i+=2) block(c,'#364670b0',x+sin(i*3+t)*i*.04,y+i,i===68?14:3,2);
        block(c,'#f7f5ce',x-6,y,16,1);
        for(i=0;i<gap;i++) block(c,'#343955',x+i,y-89+59*i*(gap-i)/(gap*gap),1,1);
      }
      var travel=round(d*(w+3940));
      if(travel<station.width) c.drawImage(station,-travel,top+rise);
      var near=round((1-d)*(w+4860)+w*.09);
      for(x=near%span-span;x<w+29;x+=span) {
        var pole=(near-x)/span;
        if(pole<1 || pole>=10) continue;
        if(pole>1) c.drawImage(cables,x,top+rise);
        post(c,x,top+rise,pole%3===1);
      }
      c.drawImage(frame,0,0);
      var sway=still?0:sin(t*2.8)*2+sin(t*5)*.7+(p<.2?1:p>.8?-1:0)*sin(p*Math.PI*5)*4;
      handles(c,round(w*.15),top,sway);
      handles(c,round(w*.84),top,sway*.8);
      if(w>520) {
        handles(c,round(w*.23),top+3,sway*1.1);
        handles(c,round(w*.92),top+4,sway);
      }
      if(options && options.cat) passenger(c,round(w*.76),bottom+11,t);
    };
  };
}());
