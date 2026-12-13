/* 航海图只接收已发现的点。图标采用独立像素网格，地名和按钮由上层 HTML 负责。 */
(function () {
  'use strict';
  var tau = Math.PI*2;

  function glow(c,x,y,r,color) {
    var g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,'transparent');
    c.fillStyle = g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function stroke(c,color,weight) {
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.stroke();
  }
  function ring(c,x,y,rx,ry,color,weight) {
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,tau);
    stroke(c,color,weight);
  }
  function compass(c,x,y,r) {
    c.save();
    c.translate(x,y);
    c.rotate(.22);
    ring(c,0,0,r,r,'#9eb5f04d',.8);
    ring(c,0,0,r*.84,r*.84,'#bdcafe40',.65);
    for (var i=0; i<32; i++) {
      c.fillStyle = i%4 ? '#bad1f459' : '#f9cd93ab';
      c.fillRect(-.5,-r-1,1,i%4 ? 3 : 6);
      if (i%4===0) {
        var length = r*(i%8 ? .60 : 1.16);
        c.beginPath();
        c.moveTo(0,-length); c.lineTo(0,0); c.lineTo(-r*.12,-r*.18);
        c.fillStyle = i===0 ? '#ffb681ec' : '#c2cff0ad'; c.fill();
        c.lineTo(0,-length); c.lineTo(r*.12,-r*.18); c.lineTo(0,0);
        stroke(c,i===0 ? '#fbc695bb' : '#c5daf58f',.65);
      }
      c.rotate(tau/32);
    }
    c.restore();
  }
  function sea(c,w,h,small) {
    var g = c.createLinearGradient(0,0,w*.55,h);
    g.addColorStop(0,'#17142f'); g.addColorStop(.53,'#18284b'); g.addColorStop(1,'#0c1733');
    c.fillStyle = g; c.fillRect(0,0,w,h);
    glow(c,w*.21,h*.77,w*.57,'#10597468');
    glow(c,w*.72,h*.20,w*.45,'#573c965a');
    var step = small ? 39 : 57;
    c.fillStyle = '#879bec19';
    for (var i=step/2; i<w; i+=step) c.fillRect(i,0,.7,h);
    for (i=step/2; i<h; i+=step) c.fillRect(0,i,w,.7);
    // 从纸页边缘进入的海底等深线，不在未探索区域预留轮廓。
    for (var bank=0; bank<3; bank++) {
      c.save();
      if (bank===1) { c.translate(w,h); c.rotate(Math.PI); }
      if (bank===2) { c.translate(0,h); c.scale(1,-1); }
      for (var n=0; n<10; n++) {
        var r=.52+n*.069;
        c.beginPath();
        for (var a=-.1; a<1.7; a+=.018) {
          var bend = 1+.16*Math.sin(a*6+bank*2+r)+.038*Math.sin(a*17+bank-r)+.013*Math.cos(a*41+bank);
          c.lineTo(w*(bank===2 ? .21 : .43)*Math.cos(a)*r*bend,h*.38*Math.sin(a)*r*bend);
        }
        stroke(c,n%3 ? '#7cb6e021' : '#95ccef39',.8);
      }
      c.restore();
    }
    var seed = 71;
    function rand() {
      seed = seed*16807%2147483647;
      return seed/2147483647;
    }
    for (i=0; i<w*h/1060; i++) {
      var x=Math.floor(rand()*w), y=Math.floor(rand()*h);
      c.fillStyle = i%5 ? '#a5d8f371' : '#f6d4ad99';
      c.fillRect(x,y,1.4,1.4);
      if (i%17===0) {
        glow(c,x,y,8,'#a491ff66');
        c.fillStyle = i%2 ? '#ffdb9ec7' : '#cbddffdb';
        c.fillRect(x-2,y,5,1); c.fillRect(x,y-3,1,7);
      } else if (i%9===0) {
        c.fillStyle = '#74d0ed42';
        for (var j=0; j<3; j++) {
          c.fillRect(x+j*6,y,3,1); c.fillRect(x+3+j*6,y-1,3,1);
        }
      }
    }
    var size = small ? 23 : 34;
    compass(c,w-1.8*size,1.76*size,size);
  }

  // 逻辑像素绘制，每座岛正中为 (0,0)，正下方留给地名。
  function landmark(c,id) {
    var dark='#171631', shade='#30305a', edge='#8573ac', cream='#ffecb6';
    // 让相邻色块共用同一条物理像素边界，避免非整数缩放时墙面出现亮缝。
    var m=c.getTransform();
    function snap(x,offset) { return (Math.round(x*m.a+offset)-offset)/m.a; }
    function box(x,y,w,h,color) {
      x=Math.round(x); y=Math.round(y);
      var left=snap(x,m.e), top=snap(y,m.f);
      c.fillStyle=color;
      c.fillRect(left,top,snap(x+w,m.e)-left,snap(y+h,m.f)-top);
    }
    function line(x,y,u,v,color) {
      var n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
      for (var k=0; k<=n; k++) box(x+(u-x)*k/n,y+(v-y)*k/n,1,1,color);
    }
    // 等轴测立面：地基、窗户、火车车厢使用相同坡度。
    function wall(x,y,w,h,slope,color) {
      for (var i=0; i<w; i++) box(x+i,y+i*slope,1,h,color);
    }
    function tree(x,y,h) {
      box(x-1,y-h,2,h,dark);
      for (var k=0; k<h-1; k++) {
        var half=Math.floor(k*.22)+k%4;
        box(x-half,y-h+k,half*2+1,1,k%4 ? '#135364' : '#398590');
        box(x,y-h+k,half+1,1,k%4 ? '#173151' : '#285470');
      }
    }
    function lamp(x,y) {
      box(x,y,1,10,dark); box(x-1,y-1,3,1,dark);
      box(x-1,y,3,3,'#ff9f4e'); box(x,y,1,2,cream);
      glow(c,x,y+1,7,'#ffac428c');
    }
    var coast = id==='coast', house=id==='room', flat=id==='flat';
    for (var i=-36; i<=36; i++) {
      var d=Math.abs(i), top=-5+Math.round(d/3), h=25-2*Math.round(d/3);
      var face=i<0 ? '#4b496e' : '#242249';
      box(i,top,1,h+6,dark);
      box(i,top+h,1,4,i%6 ? face : shade);
      box(i,top+h-1,1,2,i<0 ? edge : '#454274');
      box(i,top,1,h,coast ? '#36717a' : house ? '#485776' : flat ? '#604e87' : '#726283');
      box(i,top,1,1,'#9aa5db');
      if (d<32 && i%6===0) {
        box(i,top+h+2,2,1,cream);
        box(i,top+h+6,2,1,'#e6ad8580');
      }
    }
    if (flat) {
      // 四户共享一座屋顶花园，四扇大窗有不同的灯色、绿植与家具。
      glow(c,2,-10,42,'#8b6cee77');
      tree(24,6,30); tree(-24,9,21);
      var left=-21, topY=-30, front=30;
      wall(left,topY,front,38,1/3,dark);
      wall(left+1,topY+2,front-2,34,1/3,'#996c93');
      wall(9,-20,14,38,-1/3,dark);
      wall(9,-19,12,35,-1/3,'#494378');
      wall(10,-18,2,34,-1/3,'#695991');
      for (i=0;i<4;i++) {
        var p=left+3+13*(i%2), q=topY+4+Math.floor(i/2)*12+Math.round((p-left)/3);
        var warm=['#57d4f6','#ffa36a','#f9d99d','#cda2ff'][i];
        wall(p-1,q-1,12,10,1/3,dark);
        wall(p,q,10,8,1/3,warm);
        wall(p,q,10,1,1/3,cream);
        box(p+4,q+2,1,7,'#653f67');
        box(p+7,q+7,2,3,'#60345e');
        box(p+6,q+6,4,1,cream);
        glow(c,p+7,q+6,8,warm+'7d');
        wall(p-1,q+8,12,2,1/3,'#2b2852');
        wall(p-1,q+8,12,1,1/3,'#ed9f9e');
        box(p+1,q+6,3,2,'#97505d');
        box(p,q+5,4,1,'#40aa9f');
        box(p+1,q+4,2,1,'#8cc4a2');
      }
      for (i=0;i<3;i++) {
        var level=-14+i*11;
        wall(14,level,6,6,-1/3,dark);
        wall(15,level+1,4,4,-1/3,i===1?'#ffba77':'#8a839f');
        line(10,level+8,21,level+4,'#a48cb3');
      }
      // 楼下灯箱、门厅与地面反光。
      wall(-18,topY+29,23,7,1/3,shade);
      wall(-17,topY+30,9,6,1/3,'#fac48c');
      wall(-6,topY+34,10,6,1/3,'#9c719d');
      box(-14,1,1,6,shade);
      for (i=0;i<5;i++) wall(-19+i*5,-3+i*5/3,5,2,1/3,i%2?'#ffc78c':'#df7180');
      wall(-20,7,14,1,1/3,'#f2a988');
      wall(-18,10,8,1,1/3,'#b68198');
      lamp(-25,-4); tree(21,12,16);
      // 平顶、猫耳水箱与屋顶天线。
      wall(-22,-31,15,3,-1/3,'#f5a4ae');
      wall(-8,-36,32,6,1/3,'#84749f');
      wall(-8,-36,32,1,1/3,'#fbc6bd');
      wall(-22,-31,32,2,1/3,'#e5bfd1');
      wall(10,-21,14,2,-1/3,'#a98cc0');
      box(-12,-39,12,9,dark);
      box(-11,-38,10,7,'#4f4985');
      box(-12,-41,2,3,'#f6a8ac'); box(-2,-41,2,3,'#f6a8ac');
      box(-10,-36,2,2,cream); box(-4,-36,2,2,cream);
      box(-7,-34,2,1,'#eea6a4');
      box(12,-40,1,14,edge); box(9,-38,7,1,'#f7bfa5');
      box(10,-35,5,1,'#c9abce');
      glow(c,12,-40,6,'#f574b888'); box(12,-40,1,1,cream);
      box(2,-31,4,4,'#247b7b'); box(3,-32,2,2,'#64bab0');
      box(1,-28,6,2,'#d07878');
    } else if (id==='roof') {
      // 暮色中的天台。天空电波、双色格构塔、天线和两侧的城市窗灯。
      glow(c,-8,-13,38,'#ff82408c');
      for (i=0; i<10; i++) {
        var x=i*6-29, y=4-Math.floor(4*Math.sin(i*.32)), bh=4+i*7%12;
        box(x,y-bh,6,bh,shade);
        box(x,y-bh,4,bh,'#614769');
        box(x,y-bh,5,1,'#feab80');
        for (var j=2; j<bh; j+=3) box(x+1,y-bh+j,2,1,j%2 ? '#fbb06b' : '#9278a1');
      }
      wall(-29,6,32,2,1/3,'#b57486');
      for (i=0; i<3; i++) {
        var ty=9-11*i, r=10-3*i;
        for (var s=-1; s<=1; s+=2) {
          line(-7+s*r,ty,-7+s*(r-3),ty-11,dark);
          line(-7+s*(r-1),ty,-7+s*(r-4),ty-11,i%2 ? cream : '#ff7863');
          line(-7+s*(r-2),ty,-7-s*(r-3),ty-11,'#ffc580');
        }
        box(-7-r,ty,2*r+1,2,dark); box(-7-r,ty,2*r+1,1,'#ee6557');
      }
      box(-11,-24,9,3,dark); box(-11,-24,9,1,cream);
      box(-7,-35,1,11,'#e7cada'); box(-8,-31,3,2,'#fb605f');
      glow(c,-7,-35,8,'#ff6757'); box(-8,-36,3,3,'#ff7362'); box(-7,-36,1,2,cream);
      for (i=0; i<2; i++) {
        c.beginPath();
        c.arc(-7,-35,6+i*4,-.68,.68);
        c.moveTo(-7-(6+i*4)*Math.cos(.68),-35+(6+i*4)*Math.sin(.68));
        c.arc(-7,-35,6+i*4,Math.PI-.68,Math.PI+.68);
        stroke(c,i ? '#ffa7838f' : '#ffe3afcd',.75);
      }
      box(8,-7,15,4,shade); box(9,-6,13,3,edge);
      line(23,-2,29,-17,'#c3cdef');
      box(4,-4,22,14,dark); box(4,-4,22,1,'#ffa869'); box(4,-3,20,11,'#865875');
      box(5,-2,18,3,shade); box(11,-2,6,2,'#ffa369'); box(12,-2,4,1,cream);
      box(11,2,6,5,dark); box(12,3,4,2,edge);
      for (i=5; i<=18; i+=13) {
        box(i,2,5,5,dark); box(i+1,3,3,3,shade); box(i+2,4,1,1,edge);
      }
      glow(c,14,-2,8,'#ff934d66');
      lamp(-24,-4);
    } else if (house) {
      glow(c,0,-10,36,'#cb65bd69');
      tree(-25,7,27); tree(24,5,27);
      box(-30,-25,1,32,shade); box(-33,-24,7,1,edge);
      line(-30,-24,-13,-19,dark);
      line(-30,-24,-34,-15,dark);
      box(-31,-24,1,1,cream);
      glow(c,-31,-24,4,'#fd958c7f');
      // 斜瓦、烟囱、凸窗、亮灯的工作间和台阶上的反光。
      box(-20,-11,21,19,'#cb776d'); box(1,-11,20,19,'#744667');
      box(-20,-9,41,1,'#422651'); box(-20,5,41,4,'#4b3256');
      for (i=0; i<=13; i++) {
        box(-10-i,-26+i,2*i+1,1,'#e2a078');
        box(-10+i,-26+i,22,1,i%3 ? '#633877' : '#db6383');
        box(-11-i,-26+i,2,1,'#ffba8c');
        box(-10+i,-26+i,2,1,'#f59184');
      }
      box(-10,-27,22,2,'#ed8581'); box(9,-29,4,10,'#54325f');
      box(9,-29,1,10,'#c66375'); box(8,-30,6,2,'#eea782');
      box(-13,-18,6,6,'#683659'); box(-12,-17,4,4,'#fcb478');
      box(-11,-17,1,4,'#9b5346'); box(-12,-16,4,1,'#9b5346');
      for (i=-17; i<18; i+=10) {
        box(i-1,-7,9,11,dark);
        box(i,-6,7,8,i>0 ? '#f89f64' : '#ffb464');
        box(i,-6,7,3,cream);
        box(i+3,-6,1,8,'#a65950'); box(i,-3,7,1,'#9b5346');
        glow(c,i+3,-3,10,'#ff943079');
        box(i-1,3,9,1,'#c08386');
      }
      box(-7,-8,10,15,dark); box(-6,-7,8,14,'#8e585e');
      box(-5,-6,6,6,'#ffa874'); box(-5,-6,6,2,cream);
      box(-3,-6,1,6,'#8e585e'); box(0,2,1,1,cream);
      line(-9,-8,-6,-10,dark); box(-6,-10,9,1,dark);
      for (i=0; i<3; i++) box(-8-i,7+i*2,14+2*i,1,'#cc8183');
      box(-4,13,9,1,'#fe9d80'); box(-3,15,5,1,'#d48588');
      tree(23,11,13); lamp(-23,0);
      for (i=0; i<29; i++) {
        var rx=i*13%60-30, ry=i*19%37-33;
        line(rx,ry,rx-1,ry+3,'#99bafa7d');
      }
    } else if (coast) {
      glow(c,2,-8,38,'#5ed4d762');
      tree(-12,3,36); tree(-2,4,33); tree(5,4,34);
      for (i=0; i<4; i++) {
        box(9,-26+i,9-i,1,'#ff866a');
      }
      box(8,-26,1,17,cream);
      // 海岸支线：架空线、双轨、奶油色车厢和青色车头。
      wall(-27,-1,56,5,.31,dark);
      wall(-27,-1,56,1,.31,'#9dbbce');
      wall(-27,2,56,1,.31,'#9dbbce');
      box(-27,-31,1,31,shade); box(-26,-31,1,31,edge);
      box(-30,-30,8,1,cream);
      line(-26,-29,-3,-22,'#c7c5df'); line(-3,-22,30,-20,'#c7c5df');
      line(-9,-17,-5,-22,shade); line(-5,-22,0,-15,shade);
      wall(-22,-20,12,6,-.33,'#c2cbe7');
      wall(-22,-20,12,1,-.33,'#f7d9ce');
      wall(-11,-24,40,5,.31,'#acb8ca'); wall(-11,-24,40,1,.31,'#ebdae0');
      wall(-17,-21,39,3,.31,'#adc3d9');
      wall(-22,-20,39,19,.31,dark);
      wall(-22,-20,39,16,.31,'#d7c6bf');
      wall(-22,-20,39,2,.31,'#829ab3'); wall(-22,-9,39,4,.31,'#24949a');
      for (i=0; i<6; i++) {
        var wx=i*6-20, wy=-16+Math.round(i*1.86);
        wall(wx,wy,5,6,.31,'#3e485d');
        wall(wx+1,wy+1,3,4,.31,i%3 ? '#ffc370' : '#f5d094');
      }
      box(17,-10,13,18,dark); box(17,-10,12,17,'#f4d3a5'); box(18,-6,10,7,'#2e405c');
      box(19,-9,8,2,'#312943'); box(20,-9,6,1,'#ffb878');
      box(23,-6,1,7,'#cfac93'); box(17,2,12,5,'#207e8d');
      box(18,3,2,2,cream); box(26,3,2,2,cream);
      glow(c,27,4,5,'#ffc957bf'); glow(c,19,4,5,'#ffc957bf'); lamp(-26,-1);
      tree(-16,12,11); tree(-9,15,8);
      box(-3,14,5,1,'#7bccca'); box(0,16,3,1,'#64adb4');
      box(4,13,6,1,'#5dabac');
    }
  }

  window.afChart = function (canvas,points) {
    var w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    var dpr=Math.min(window.devicePixelRatio || 1,2), small=w<520;
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    var c=canvas.getContext('2d');
    if (!c) return;
    c.scale(dpr,dpr);
    sea(c,w,h,small);
    var scale=Math.min(small ? 1.22 : 1.8,h/285,w/223);
    // 以 Side B 为换乘点。只有同时到过路线两端，才会在图上落笔。
    var room=points.find(function (p) { return p.id==='room'; });
    if (room) points.forEach(function (p) {
      if (p===room) return;
      var ax=room.x*w, ay=room.y*h, bx=p.x*w, by=p.y*h;
      var bend=p.id==='roof' ? -Math.min(w*.23,133) : 0;
      var rise=p.id==='flat' ? Math.min(96,h*.23) : Math.min(45,h*.12);
      c.beginPath(); c.moveTo(ax,ay);
      c.quadraticCurveTo((ax+bx)/2+bend,(ay+by)/2-rise,bx,by);
      stroke(c,'#13133466',4);
      c.setLineDash([5,6]); stroke(c,'#ffc98fbf',1.65); c.setLineDash([]);
    });
    points.forEach(function (p) {
      c.save(); c.translate(p.x*w,p.y*h); c.scale(scale,scale);
      glow(c,0,7,53,p.active ? '#eb885739' : '#2e8aca39');
      for (var i=0; i<3; i++) {
        ring(c,0,10,40+i*6,13+i*2,p.active ? '#ffd79587' : '#9edaf34f',i ? .48 : 1);
      }
      landmark(c,p.id);
      c.restore();
    });
  };
}());
