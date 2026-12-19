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
  function sea(c,w,h,small,portrait,zone) {
    var city=zone!=='coast', night=zone==='nightshift'||zone==='trails', far=zone==='far', echo=zone==='echo'||zone==='nightline';
    var g = c.createLinearGradient(0,0,w*.55,h);
    g.addColorStop(0,night?'#132538':city?'#201938':'#17142f');
    g.addColorStop(.53,night?'#131e3b':city?'#1a2447':'#18284b');
    g.addColorStop(1,'#0c1733');
    c.fillStyle = g; c.fillRect(0,0,w,h);
    glow(c,w*.21,h*.77,w*.57,echo?'#a550774a':far?'#ac525646':night?'#247c7c56':city?'#61376754':'#10597468');
    glow(c,w*.72,h*.20,w*.45,echo?'#367ab772':far?'#22949955':night?'#80516d4f':city?'#3a668763':'#573c965a');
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
    // 竖屏罗盘在首两列之间，位置不随探索进度变化。
    var size=portrait ? Math.min(22,w*.052,h*.052) : Math.min(34,w*.038,h*.085);
    compass(c,portrait ? w*(city ? .5 : .335) : w-1.6*size,1.65*size,size);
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
    function disc(x,y,r,color) {
      for (var row=-r;row<=r;row++) {
        var half=Math.floor(Math.sqrt((r+.35)*(r+.35)-row*row));
        box(x-half,y+row,half*2+1,1,color);
      }
    }
    var coast = id==='coast', house=id==='room', flat=id==='flat';
    var pier=id==='pier', tide=id==='tide', road=id==='road', beacon=id==='beacon', summit=id==='summit';
    var surface = {roof:'#726283',room:'#485776',flat:'#604e87',coast:'#36717a',
      pier:'#296587',tide:'#258fa9',road:'#347e93',beacon:'#286582',summit:'#294872',
      street:'#434478',lane:'#7b5d79',shrine:'#667790',vista:'#293369',
      records:'#45527a',garage:'#414766',fuel:'#485071',duty:'#494871',
      orbital:'#327a83',narvik:'#285784',
      school:'#8c5164',platform:'#326992',park:'#377494',dome:'#313e82',
      grove:'#267a76',hall:'#97624d',temple:'#65486b',mailroom:'#29889b',
      tokyo:'#355686',liyue:'#1e7580',lyco:'#805a65',akiba:'#3d437c'}[id];
    for (var i=-36; i<=36; i++) {
      var d=Math.abs(i), top=-5+Math.round(d/3), h=25-2*Math.round(d/3);
      var face=i<0 ? '#4b496e' : '#242249';
      box(i,top,1,h+6,dark);
      box(i,top+h,1,4,i%6 ? face : shade);
      box(i,top+h-1,1,2,i<0 ? edge : '#454274');
      box(i,top,1,h,surface);
      box(i,top,1,1,'#9aa5db');
      if (d<32 && i%6===0) {
        box(i,top+h+2,2,1,cream);
        box(i,top+h+6,2,1,'#e6ad8580');
      }
    }
    if (pier || tide || road || beacon || id==='tokyo' || id==='liyue') {
      // 海水切面和浪花。近岸水域共用波纹，在水面上单独布置地标。
      for (i=0;i<35;i++) {
        var waveX=(i*17)%61-31, waterline=Math.abs(waveX)/3;
        var waveY=waterline-4+(i*29%107)/107*(22-waterline*2);
        box(waveX,waveY,2+i%4,1,i%3 ? '#79d9d78f' : '#c7fbf589');
      }
    }
    if (pier) {
      // 防波堤上的螃蟹食堂。青瓦山墙、木质立面和窗下的石台。
      wall(-31,6,22,4,-1/3,dark);
      wall(-31,5,22,2,-1/3,'#cb97a0');
      wall(-10,-2,13,4,1/3,'#655a84');
      wall(-10,-2,13,1,1/3,cream);
      for (i=-28;i<-10;i+=4) box(i,8-(i+31)/3,2,1,'#857086');
      box(-29,-2,33,6,dark); box(-28,0,31,3,'#7c657d');
      box(-29,-1,33,1,'#d6a18a'); box(-18,1,11,2,'#a48587');
      box(-28,-21,31,20,dark); box(-27,-20,29,18,'#7f4844');
      for (i=0;i<19;i++) {
        box(-13-i,-38+i,1+2*i,1,'#733f43');
        box(-19-i,-39+i,8,2,i%3 ? '#31617b' : '#6192a3');
        box(-13+i,-39+i,4,2,'#38708a');
        box(-13-i,-38+i,2,2,'#b2d2ce');
        box(-12+i,-38+i,2,2,'#85b3bf');
      }
      // 红蟹招牌。左右成对的钳子和步足围住蟹壳。
      for (i=-1;i<=1;i+=2) {
        var claw=-12+8*i;
        line(-12+3*i,-24,claw,-28,'#ff633d');
        box(claw-2,-29,5,2,'#f14735'); box(claw-1,-27,3,1,'#ff8053');
        box(claw-2,-31,2,2,'#ff9060'); box(claw+1,-31,2,2,'#ff9060');
        for (var leg=0;leg<2;leg++) {
          line(-12+4*i,-24+leg*2,claw+i,-25+leg*2,'#ff8554');
          line(claw+i,-25+leg*2,claw+3*i,-23+leg*2,'#fa4434');
        }
        box(-13+2*i,-29,2,2,cream); box(-12+2*i,-28,1,1,dark);
      }
      box(-17,-25,11,3,'#b83531'); box(-16,-26,9,4,'#f44a31');
      box(-15,-22,7,1,'#ff7543'); box(-15,-27,7,2,'#ff9151');
      box(-15,-26,3,1,cream);
      // 木格窗、分片红布帘和门边的暖灯。
      box(-31,-20,37,4,dark); box(-30,-20,35,2,'#37718a');
      box(-30,-20,35,1,'#7cabb2'); box(-29,-17,33,1,'#edac72');
      for (i=-26;i<=-5;i+=21) {
        box(i,-15,7,10,dark); box(i+1,-14,5,8,'#ff994a');
        box(i+1,-13,5,4,cream); box(i+3,-14,1,8,'#aa5442');
        box(i,-10,7,1,'#aa5442'); glow(c,i+3,-10,8,'#ff993e80');
      }
      box(-18,-15,12,14,dark); box(-17,-12,10,8,'#fda24f');
      box(-16,-10,8,3,cream); box(-17,-6,10,1,'#7a3e38');
      box(-15,-4,2,3,'#ba6544'); box(-10,-4,2,3,'#ba6544');
      for (i=-18;i<-6;i+=3) {
        box(i,-16,3,6,'#a43142'); box(i,-16,2,7,'#ed4242'); box(i,-16,2,1,'#ff8762');
      }
      box(-29,-16,1,4,dark); box(-31,-13,5,6,'#ff9e36'); box(-30,-14,3,8,'#ffcb59');
      box(-30,-12,3,4,cream); glow(c,-29,-10,8,'#ffb1409c');
      for (i=0;i<4;i++) box(-13+i%2,5+i*2,5-i,1,'#ffcb86');
      // 靠岸的小渔船。桅杆、桁索、舷窗与水下倒影。
      box(14,-21,1,21,dark); box(13,-21,1,19,'#d79a8c');
      box(15,-20,6,1,'#ff9572'); box(15,-19,4,1,'#e15e6f');
      line(13,-15,2,2,'#ebc9b1'); line(15,-13,26,4,'#9b92b2');
      box(9,-7,10,10,shade); box(9,-7,10,8,'#ffdaa2');
      box(7,-8,13,2,'#ad4452');
      box(10,-5,3,4,shade); box(15,-5,3,4,shade);
      box(10,-5,2,2,'#63c3cd'); box(15,-5,2,2,'#63c3cd');
      wall(2,1,16,5,1/3,dark); wall(2,1,16,2,1/3,cream);
      wall(4,5,14,2,1/3,'#dc5864');
      wall(18,6,11,4,-1/3,shade); wall(18,6,11,1,-1/3,'#ffa373');
      wall(16,11,11,1,-1/3,'#a8e4d6'); box(6,11,7,1,'#66dbdf');
      box(9,13,7,1,'#fac582'); box(8,15,4,1,'#78c2cc');
    } else if (tide) {
      // 教学楼底层淹在潮面下。蓝白瓷砖、成排长窗和屋顶方形水塔。
      var surf=function (k) { return 6+Math.round(k*.18)+Math.round(Math.sin(k*.52)); };
      c.save(); c.beginPath(); c.moveTo(-27,-44);
      for (i=-27;i<28;i++) c.lineTo(i,surf(i));
      c.lineTo(27,-44); c.closePath(); c.clip();
      wall(-25,-19,38,28,1/3,'#b3d4dc');
      wall(13,-6,13,27,-1/3,'#637fa3');
      for (i=0;i<3;i++) {
        var rowY=-16+i*9;
        for (var bay=0;bay<5;bay++) {
          var bx=-23+bay*7, by=rowY+Math.round((bx+25)/3);
          wall(bx,by,6,6,1/3,'#365c86');
          wall(bx+1,by+1,5,3,1/3,bay===2&&i===1 ? '#f6c27b' : '#6aaaba');
          box(bx+3,by+1,1,5,'#456385');
        }
        wall(-25,rowY+6,38,2,1/3,'#f3ebd5');
        wall(13,rowY+19,13,2,-1/3,'#9eb6ca');
        wall(16,rowY+12,6,5,-1/3,'#365c86');
      }
      wall(-26,-20,14,4,-1/3,'#d7edf2');
      wall(-12,-25,38,6,1/3,'#99b5c6'); wall(-12,-25,38,1,1/3,cream);
      wall(-26,-21,39,3,1/3,'#f8ebd6'); wall(13,-8,14,3,-1/3,'#9eb9ca');
      for (i=0;i<3;i++) box(1+8*i,-24,2,9+3*i,'#4d7091');
      line(2,-24,9,-14,'#5b6587'); line(2,-17,9,-23,'#5b6587');
      wall(-1,-37,13,14,1/3,'#f7edd5'); wall(12,-33,8,14,-1/3,'#91b4ca');
      wall(-1,-37,8,3,-1/3,'#fdf2db'); wall(7,-40,13,6,1/3,'#becdd8');
      wall(3,-37,10,2,1/3,'#edf3ea'); wall(13,-34,6,2,-1/3,'#b4d2df');
      wall(-1,-37,13,1,1/3,'#8faec2'); wall(-1,-31,13,1,1/3,'#8faec2');
      wall(12,-27,8,1,-1/3,'#5482a3'); box(5,-35,1,13,'#a6bdcd');
      box(-17,-32,1,10,shade); box(-21,-30,9,1,'#95c5ce');
      c.restore();
      // 一条水平波纹截断底层。画倒影时收进菱形海岸线。
      for (i=-25;i<26;i++) {
        var lineY=surf(i);
        var depth=19-Math.round(Math.abs(i)/3)-lineY;
        box(i,lineY,1,depth,'#2489a5');
        box(i,lineY,1,1,i%8?'#aaf5ee':'#48b8c8');
        if (depth>3) box(i,lineY+2,1,Math.min(5,depth-2),i%4?'#83c8cf':'#4ca8b9');
      }
      box(-19,9,10,1,'#258ba5'); box(-13,12,8,1,'#57cfd2'); box(-15,14,3,1,'#90dfe2');
      box(7,13,9,1,'#a9f3ec'); box(4,16,6,1,'#62d4d4');
    } else if (road) {
      // 隧道藏进山崖，弯道从洞口转向海边的护栏。
      glow(c,-14,-10,34,'#fd9e5638');
      tree(-15,-12,26); tree(-7,-10,24); tree(-24,-9,19);
      for (i=-31;i<2;i++) {
        var ridge=-29+Math.round(Math.abs(i+18)*.76)+Math.floor(Math.sin(i*1.2)*2);
        box(i,ridge,1,6-ridge,i<-14?'#5e6081':'#393c61');
        box(i,ridge,1,4,i<-14?'#478778':'#246569');
        if (i%4===0) box(i,ridge+6,2,5,'#736989');
      }
      for (i=-13;i<=13;i++) {
        var arch=Math.round(Math.sqrt(169-i*i));
        box(-17+i,-7-arch,1,10+arch,'#91879d');
        box(-17+i,-7-arch,1,1,'#edc3a3');
        if (Math.abs(i)<=10) {
          var bore=Math.round(Math.sqrt(100-i*i));
          box(-17+i,-7-bore,1,9+bore,dark);
          box(-17+i,-7-bore,1,2,'#714658');
        }
      }
      box(-21,-22,8,3,'#2d746b'); box(-20,-21,6,1,'#c1eaae');
      for (i=0;i<3;i++) {
        box(-25+i*3,-10+i*3,2,1,cream);
        box(-11-i*3,-10+i*3,2,1,cream);
      }
      // 弯道外的远海与帆影。
      for (i=2;i<=29;i++) {
        var horizon=-11+Math.round((i-2)*.25);
        box(i,horizon,1,5-horizon,'#367f9a');
        box(i,horizon,1,1,'#8eddda');
        if (i%4===0) box(i,horizon+3,3,1,'#67c5ca');
      }
      for (i=0;i<7;i++) box(14-Math.floor(i/2),-16+i,1+Math.floor(i/2),1,'#ffdbb5');
      box(10,-9,8,1,cream); box(11,-8,6,1,'#e98961');
      line(4,-26,7,-24,'#f5cead'); line(7,-24,10,-26,'#f5cead');
      line(14,-31,16,-30,'#ffdda9'); line(16,-30,18,-31,'#ffdda9');
      glow(c,-18,-3,13,'#ff9a4b88');
      for (i=-6;i<=5;i++) {
        var lane=Math.round(3+(i+6)*.65);
        box(-17-lane,i,2*lane,1,'#695e7c');
        box(-17-lane,i,1,1,'#edc6b6');
        if (i%4!==0) box(-17,i,1,1,'#ffc15c');
      }
      for (i=-27;i<=28;i++) {
        var curve=Math.round(4+Math.cos(i*.19)-Math.max(0,i-6)*.18);
        var width=Math.min(10,16-Math.round(Math.abs(i)/3)-curve);
        box(i,curve,1,width+1,dark);
        box(i,curve,1,width,'#686284');
        box(i,curve,1,1,'#ffdeab');
        box(i,curve+width-1,1,1,'#b6aec0');
        if (Math.abs(i)%7<4) box(i,curve+width/2,1,1,'#ffbe67');
      }
      for (i=4;i<=28;i+=6) box(i,1-i*.16,1,5,'#6d657e');
      wall(2,0,28,2,-.16,'#936d7a'); wall(2,0,28,1,-.16,cream);
      lamp(23,-10);
      // 旧款旅行车。车顶绑着皮箱，侧窗映出海面，车头朝右。
      box(-20,7,38,3,dark);
      box(-18,-3,29,11,dark); box(-16,-6,24,3,dark);
      box(-17,-3,27,9,'#d8654b'); box(-16,-5,24,3,'#ffc989');
      box(-16,-2,26,6,'#522f4e');
      for (i=0;i<3;i++) {
        box(-15+i*8,-2,7,5,'#266281');
        box(-15+i*8,-2,7,2,'#8ad6d6');
        line(-14+i*8,1,-12+i*8,-1,'#c0e8df');
      }
      line(8,-4,12,2,'#ffe7ad');
      box(-19,3,37,6,'#d64e40'); box(-18,3,35,2,'#ff9555');
      box(-18,6,35,1,'#ffcb83'); box(-19,5,2,2,'#ff6256');
      box(15,4,3,3,cream); box(16,8,4,2,'#a8baca');
      glow(c,17,5,8,'#ffd3759e');
      for (i=-12;i<=11;i+=23) {
        box(i-3,8,7,4,dark); box(i-2,7,5,6,dark);
        box(i-1,9,3,2,'#c9bbc3'); box(i,9,1,1,cream);
      }
      box(-14,-8,18,2,shade); box(-13,-12,13,5,'#8e4841');
      box(-12,-12,11,2,'#ffb26e'); box(-10,-12,1,5,cream); box(-4,-12,1,5,cream);
    } else if (beacon) {
      // 岬角高处的白色灯塔。石阶和守塔人的小屋朝向背风面。
      glow(c,0,-23,39,'#7099e850');
      for (i=-26;i<=26;i++) {
        var rock=Math.round(Math.abs(i)/4);
        box(i,-5+rock,1,18-2*rock,i%7<3?'#4b4d73':'#353e61');
        box(i,-6+rock,1,6,i<4?'#629081':'#387076');
        box(i,-6+rock,1,1,'#9ac4a6');
        if (i%5===0) box(i,12-rock,4,1,'#9ce3d8');
      }
      tree(21,4,25); tree(25,5,16);
      box(7,-8,13,12,'#ded1c6'); box(8,-5,3,5,shade);
      box(14,-6,4,4,'#ef915f'); box(15,-5,2,2,cream);
      for (i=0;i<5;i++) box(5+i,-8-i,16-i*2,1,i===0?dark:'#b74c5a');
      glow(c,15,-5,8,'#ffa54a66');
      for (i=0;i<30;i++) {
        var taper=Math.floor(i/8), stripe=i>=11 && i<18;
        box(-8-taper,-26+i,14+taper*2,1,dark);
        box(-7-taper,-26+i,12+taper*2,1,stripe?'#a9384f':'#999fc5');
        box(-7-taper,-26+i,9+taper,1,stripe?'#f4524b':'#edebdd');
        box(-6-taper,-26+i,2,1,stripe?'#ff9273':'#fff5ca');
      }
      box(-3,-22,2,4,'#435678'); box(-3,-20,2,1,cream);
      box(-3,-6,2,3,'#435678'); box(-5,-1,6,5,shade);
      box(-4,0,4,4,'#be6b50'); box(-3,0,2,2,cream);
      for (i=0;i<4;i++) box(-6-i,4+i*2,9+i*2,2,i%2?'#847997':'#b9a5ad');
      box(-12,-28,22,3,dark); box(-11,-28,20,1,'#aabae2');
      box(-9,-38,16,10,'#413d61');
      box(-8,-37,14,9,'#ff9837'); box(-6,-36,10,7,'#ffdd74');
      for (i=-8;i<=6;i+=7) box(i,-37,1,9,'#a56250');
      for (i=0;i<7;i++) {
        var dome=Math.round(Math.sqrt(36-i*i)*1.4);
        box(-1-dome,-38-i,dome*2+1,1,'#345274');
        box(-1-dome,-38-i,dome+1,1,'#509598');
        box(-1-dome,-38-i,2,1,'#e7c084');
        box(-1+dome,-38-i,1,1,'#699ab6');
      }
      box(-11,-38,20,2,dark); box(-10,-38,18,1,'#95b1c6');
      for (i=-11;i<=9;i+=4) box(i,-31,1,4,dark);
      box(-12,-31,22,1,'#e6cca7');
      for (i=0;i<32;i++) {
        box(-6-i,-36-i/6,1,5+Math.round(i*.46),'rgba(255,228,145,'+(.64-i*.02)+')');
      }
      glow(c,-2,-33,19,'#ffae46bd'); glow(c,-3,-33,10,'#ffdc63cc');
      box(-6,-35,8,4,'#fff5be'); box(-4,-36,4,6,'#fff9e1');
      for (i=0;i<3;i++) box(-5+i,13+2*i,7-i*2,1,'#fbd088');
    } else if (summit) {
      // 山脊环抱湖面，向下折入水面的光带与彗星同色。
      glow(c,0,-17,39,'#786bf687');
      for (i=-31;i<=31;i++) {
        var flank=Math.abs(i), peak=i<0?-20:17;
        var high=-28+Math.round(Math.abs(i-peak)*.92+1.35*Math.sin(i*1.3))+(i>0?5:0);
        var bank=Math.round(-6-flank*.15+Math.sin(i*.38));
        box(i,high,1,9-high,i<peak?'#6b67a0':'#424679');
        box(i,high,1,flank>13?3:1,i<peak?'#e2c9e8':'#989dda');
        box(i,bank-4,1,6,'#245070');
        var lake=13-Math.round(flank*.2);
        box(i,bank,1,lake-bank,'#407cb3');
        box(i,bank,1,4,'#5aa6c6');
        box(i,bank,1,1,i%3?'#b7dffc':'#9194e3');
        if (i%5===0) box(i,bank+3,4,1,'#7ebada');
      }
      tree(-27,8,20); tree(-21,8,16); tree(29,7,25); tree(22,8,17);
      for (i=0;i<4;i++) {
        box(-8+i%2,-5+i*2,9-i,1,'#83e2fc');
        box(2-i,-4+i*2,7-i,1,'#cca4ff');
      }
      for (i=0;i<33;i++) {
        var t=i/32, trail=-22-i*.67;
        box(-8+i,trail,1,1+Math.round(4*(1-t)),'rgba(78,176,255,'+(.98-.76*t)+')');
        box(-8+i,trail+2,1,1,'#c1f7ff');
        box(-8+i,-20-i*.4,1,1+Math.round(2*(1-t)),'rgba(207,127,255,'+(.96-.75*t)+')');
      }
      glow(c,-8,-20,12,'#8fcaffdb'); glow(c,-8,-20,7,'#dbd9ffdf');
      box(-11,-20,7,1,'#e9fbfc'); box(-8,-23,1,7,'#e9fbfc');
      box(1,-39,1,3,cream); box(0,-38,3,1,cream);
      box(28,-27,2,1,'#ace7f4'); box(-21,-32,2,1,'#91cee8');
      // 观景台的木板、围栏与两端的小灯。
      for (i=0;i<7;i++) box(-14-i,9+i,28+2*i,1,i%2?'#925c59':'#c98965');
      box(-20,16,40,2,'#603e50');
      box(-17,17,3,3,dark); box(14,17,3,3,dark);
      for (i=-14;i<=14;i+=7) box(i,3,1,9,'#4a384e');
      box(-14,3,29,2,'#744649'); box(-14,3,29,1,'#e8ac79');
      line(-14,3,-21,10,'#dfab80'); line(14,3,21,10,'#dfab80');
      lamp(-21,7); lamp(21,7);
    } else if (flat) {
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
    } else if (id==='street') {
      // 雨夜巷口，两侧楼顶共架一面映着月亮和电波的霓虹屏。
      glow(c,-6,-21,33,'#d346bc57');
      box(-6,-25,17,28,'#25264d');
      box(-1,-12,8,15,'#343258'); box(1,-6,4,8,'#765285');
      box(1,-6,4,2,'#68cdda'); box(3,-6,1,8,shade);
      box(-1,2,9,1,'#a57499');
      wall(-28,-31,22,34,1/3,'#535084');
      wall(-28,-31,22,2,1/3,'#968ac0');
      wall(10,-25,17,34,-1/3,'#303861');
      wall(10,-25,17,2,-1/3,'#7885ba');
      for (i=0;i<4;i++) {
        box(-26,-26+6*i,6,3,'#9974bd'); box(-26,-26+6*i,3,3,'#85d4ec');
        box(20,-24+6*i,5,3,i%2?'#d98dc1':'#64cee5');
        box(22,-24+6*i,1,3,shade);
      }
      box(-19,-39,2,20,shade); box(16,-39,2,20,shade);
      box(-21,-38,41,18,dark); box(-20,-37,39,16,'#9e478b');
      box(-19,-36,37,14,'#332d6a'); box(-19,-37,37,1,'#ff9cc3');
      disc(-10,-30,5,'#ffa1bd'); disc(-8,-32,4,'#332d6a');
      for (i=0;i<5;i++) {
        var level=[5,9,6,3,7][i];
        box(i*4-2,-25-level,2,level,i%2?'#ff84d1':'#65edeb');
      }
      glow(c,3,-30,13,'#7e65e47a');
      box(-17,-23,35,1,'#f88ed8');
      // 街角咖啡店。暖色落地窗、铜色雨篷和外挑杯形灯箱。
      box(-28,-16,27,21,dark); box(-26,-10,23,14,'#97505f');
      for (i=0;i<3;i++) {
        box(-25+i*8,-9,6,11,'#ff9347'); box(-25+i*8,-9,6,6,cream);
        box(-25+i*8,-5,6,1,'#ad5960'); box(-23+i*8,-9,1,11,'#b26555');
      }
      for (i=0;i<7;i++) box(-29+i*4,-15,4,5,i%2?'#af4158':'#ffb97b');
      box(-29,-16,29,1,'#ffab8a'); box(-27,-11,26,1,'#cc6d57');
      glow(c,-14,-4,15,'#ff9b4659');
      box(-5,-21,13,13,dark); box(-4,-20,11,11,'#5d3868');
      box(-2,-16,6,3,cream); box(-1,-13,4,1,cream); box(4,-16,2,3,cream); box(4,-15,1,1,shade);
      box(-3,-11,9,1,'#ff967c'); box(-1,-19,1,2,'#e2a5ae'); box(2,-19,1,2,'#ffdbc3');
      box(12,-18,6,18,'#a2438b'); box(13,-17,4,16,'#ef70bf');
      for (i=0;i<3;i++) box(14,-15+5*i,2,3,'#ffe2ec');
      glow(c,15,-9,11,'#ec51ae64');
      lamp(23,-3);
      for (i=0;i<5;i++) {
        wall(-18+i*6,6+i,4,4,.24,i%2?'#b5889d':'#caa4ac');
        box(11+i%2,4+2*i,5-i,1,i%2?'#61cede':'#ff86c8');
      }
      for (i=0;i<4;i++) {
        box(-25+i%2,6+i*2,6-i,1,'#ffad75');
        box(-12+i,8+i*2,3,1,'#e38aae');
      }
      for (i=0;i<30;i++) {
        var rainX=i*17%65-32, rainY=(i*19+i*i*3)%47-39;
        line(rainX,rainY,rainX-1,rainY+3,'#bcdaf55e');
      }
    } else if (id==='lane') {
      // 夕照穿过电线，台阶沿居民区之间的斜坡向上收窄。
      glow(c,1,-17,35,'#ff8a68b0');
      disc(0,-20,12,'#f5896f'); disc(0,-20,10,'#ffbd6c'); disc(0,-21,8,'#ffedb6');
      box(-16,-19,13,1,'#f7a578'); box(3,-24,16,1,'#ffd694');
      box(-10,-15,23,1,'#fb915f');
      for (i=-1;i<=1;i+=2) {
        var hx=i<0?-30:12, floor=i<0?-13:-9;
        box(hx,floor,18,19,i<0?'#ad6873':'#c87769');
        for (var tile=0;tile<8;tile++) {
          box(hx-1+tile,floor-tile,20-2*tile,1,tile%2?'#55446d':'#78567b');
          box(hx-1+tile,floor-tile,2,1,'#e39582');
        }
        for (var pane=0;pane<2;pane++) {
          box(hx+2+pane*8,floor+2,6,6,shade);
          box(hx+3+pane*8,floor+3,4,4,'#ffb96b');
          box(hx+5+pane*8,floor+3,1,4,'#944d58');
        }
        box(hx,floor+10,18,1,'#ffb574'); tree(i*25,9,13);
      }
      for (i=0;i<10;i++) {
        var stair=6+i, stepY=-12+i*3;
        box(-stair,stepY,stair*2+1,3,i%2?'#615371':'#534568');
        box(-stair,stepY,stair*2+1,1,i<3?'#ffd496':'#df98a1');
        if (i%3===0) {
          box(-stair,stepY-6,1,6,'#bd404b'); box(stair,stepY-6,1,6,'#bd404b');
        }
      }
      // 两道台阶中间也有一列扶手，随坡度向近处增宽。
      for (i=0;i<10;i+=3) box(0,-18+i*3,1,7,'#ad3445');
      box(0,-18,1,29,'#f04c3d'); box(1,-5,1,16,'#ff9164');
      for (i=-1;i<=1;i+=2) {
        line(6*i,-18,15*i,10,'#ff5442'); line(7*i,-18,16*i,10,'#e6453e');
        line(8*i,-18,17*i,10,'#ff9660');
        box(18*i,-39,2,42,dark); box(18*i,-38,1,41,'#93778f');
        box(18*i-5,-36,12,2,shade); box(18*i-5,-36,12,1,'#f0b394');
        box(18*i-3,-31,8,1,dark);
      }
      for (i=0;i<3;i++) {
        for (var wire=-32;wire<=32;wire++) {
          var dip=Math.max(0,1-wire*wire/324)*(4+i*1.2);
          box(wire,-36+i*3+dip,1,1,i===1?'#765367':dark);
        }
      }
      line(-18,-28,-31,-19,dark); line(18,-29,31,-18,dark);
      box(-16,-21,5,2,cream); glow(c,-13,-20,6,'#ffbe4b9e');
    } else if (id==='shrine') {
      // 废楼最上层的破损围栏、水泥屋顶和藏在门后的光柱。
      wall(-29,-4,33,10,1/3,'#75809a');
      wall(4,7,24,10,-1/3,'#41496c');
      for (i=0;i<5;i++) {
        wall(-27+i*6,-1+i*2,4,4,1/3,i===1?'#ffc48e':'#303959');
        wall(5+i*4,9-i*4/3,3,5,-1/3,'#292d4e');
      }
      wall(-30,-5,34,3,1/3,'#d3d1c4'); wall(4,6,25,3,-1/3,'#8c9bb6');
      for (i=-27;i<28;i++) {
        var slope=Math.round(Math.abs(i)/3);
        box(i,-12+slope,1,17-2*slope,'#878da1');
      }
      for (i=-26;i<=26;i+=4) box(i,-17+Math.abs(i)/3,1,6,shade);
      wall(-26,-8,22,1,-1/3,'#bbcccd'); wall(8,-14,20,1,1/3,'#bbcccd');
      tree(21,0,24); tree(-23,2,21);
      for (i=0;i<43;i++) {
        var alpha=(1-i/43)*.8;
        box(-9,-i,17,1,'rgba(87,211,244,'+(alpha*.4)+')');
        box(-4,-i,8,1,'rgba(156,237,247,'+alpha+')');
        box(-1,-i,2,1,'rgba(248,255,225,'+alpha+')');
      }
      glow(c,0,-27,22,'#65e4ee82');
      for (i=0;i<17;i++) box(i*11%27-13,-9-i*13%34,1,2,i%2?'#ccedee':'#f9c782');
      for (i=-1;i<=1;i+=2) {
        var post=i*12;
        box(post-2,-26,5,29,'#79334f'); box(post-2,-25,3,27,'#ee473c');
        box(post-2,-24,1,25,'#ff8a52'); box(post-3,0,7,4,dark);
        box(post-3,0,7,1,'#e5c895'); lamp(post+i*6,-7);
      }
      box(-17,-21,35,3,'#ba383f'); box(-17,-21,35,1,'#ff8056');
      for (i=-22;i<=22;i++) {
        var eave=-29-Math.round(Math.max(0,Math.abs(i)-13)*.3);
        box(i,eave,1,4,dark); box(i,eave+3,1,2,'#ed533d'); box(i,eave,1,1,'#9b95aa');
      }
      box(-3,-25,7,7,'#773141'); box(-2,-24,5,5,dark); box(0,-23,1,3,cream);
      line(-10,-16,0,-13,'#ffd388'); line(0,-13,10,-16,'#ffd388');
      for (i=-6;i<=6;i+=4) box(i,-13-Math.abs(i)/3,2,3,'#ffedd0');
      glow(c,0,0,11,'#bbfaf68d');
    } else if (id==='vista') {
      // 环城高架的光带从密集的夜楼之间穿过。车厢悬在近处缆线上。
      glow(c,-12,-16,34,'#8250c178');
      disc(-20,-37,6,'#ecc8f1'); disc(-17,-39,5,'#624e94');
      for (i=0;i<9;i++) {
        var block=i*7-31, base=6-Math.round(4*Math.sin(i*.4));
        var height=[17,25,18,31,22,14,20,26,15][i];
        box(block,base-height,8,height,i%2?'#45478d':'#63539b');
        box(block+5,base-height,3,height,'#303466');
        box(block,base-height,7,1,i%3?'#899bef':'#f47ebc');
        for (var win=3;win<height-1;win+=4) {
          box(block+1,base-height+win,2,2,(win+i)%3?'#8ad9ef':'#ffc685');
          box(block+4,base-height+win,1,2,(win+i)%2?'#b08ce1':'#7184e0');
        }
      }
      for (i=-30;i<=30;i++) {
        var bridge=Math.round(3+2.5*Math.sin(i*.13));
        if (i%12===0) box(i,bridge+5,2,6,dark);
        box(i,bridge,1,7,dark); box(i,bridge,1,4,'#393163');
        box(i,bridge,1,1,'#f377bd'); box(i,bridge+3,1,1,'#76dff2');
        if (Math.abs(i)%8<5) box(i,bridge+1,1,1,cream);
      }
      box(24,-43,3,46,dark); box(24,-42,1,44,'#84a9db');
      box(20,-41,12,2,'#a1a1dc'); box(24,-44,2,2,'#f67ea2');
      line(-32,-26,28,-41,'#96a5d2'); line(-32,-23,28,-38,dark);
      box(8,-36,6,3,shade); box(10,-33,2,6,'#b9c9df');
      line(11,-30,5,-24,'#a4b0d9'); line(11,-30,17,-24,'#a4b0d9');
      box(1,-24,20,18,dark); box(2,-23,18,16,'#d34b69');
      box(2,-24,18,2,'#ffac83'); box(1,-21,20,10,dark);
      for (i=0;i<3;i++) {
        box(3+i*6,-20,4,8,'#ffaf65'); box(3+i*6,-20,4,4,cream);
      }
      box(3,-11,16,1,'#ffdf9e'); box(5,-7,12,2,'#992f60');
      glow(c,10,-16,13,'#ffad5e48');
    } else if (id==='records') {
      // 木框唱片行，窗里的封套分三排，门口还有一箱旧碟。
      glow(c,2,-14,36,'#45e1cf67');
      box(-24,-26,48,34,dark); box(-23,-25,46,32,'#834760');
      wall(24,-26,6,34,-1/3,'#4c3351');
      box(-25,-28,50,3,'#ab685f'); box(-25,-28,50,1,'#edad79');
      wall(25,-28,6,3,-1/3,'#614360');
      box(-21,-17,25,22,dark); box(-20,-16,23,18,'#f7ad61');
      var sleeves=['#ff7186','#5ebcc3','#ffd495','#94659b','#f27d55'];
      for (i=0;i<3;i++) {
        var shelfY=-15+i*6;
        for (var album=0;album<5;album++) {
          var sx=-19+album*4;
          box(sx,shelfY,4,4,sleeves[(album+i*3)%5]);
          box(sx+1,shelfY+1,2,2,(album+i)%2?cream:shade);
        }
        box(-20,shelfY+4,23,1,'#a65441');
      }
      box(-9,-16,1,19,'#844347'); box(-21,3,26,1,'#ffbd72');
      box(7,-17,13,24,dark); box(8,-16,11,23,'#885056');
      box(9,-15,9,13,'#f98b45'); box(9,-15,9,8,cream);
      box(13,-15,1,13,'#ac5b4c'); box(9,-10,9,1,'#ac5b4c');
      box(9,-1,1,3,cream); box(9,3,9,2,'#653343');
      for (i=0;i<10;i++) {
        box(-26+i*5,-23,5,6,i%2?'#d7f8cf':'#2e9794');
        box(-26+i*5,-19,5,3,i%2?'#e4af75':'#16666d');
      }
      box(-26,-23,50,1,'#8df7db');
      // 屋顶黑胶灯牌和薄荷色圆标。
      disc(-4,-31,13,'#195866'); disc(-4,-31,12,'#86fbed');
      disc(-4,-31,11,dark); disc(-4,-31,9,'#484575'); disc(-4,-31,8,dark);
      line(-12,-37,-9,-35,'#8880af'); line(-11,-38,-8,-35,'#a2a1d3');
      line(0,-27,3,-24,'#a2a1d3'); line(1,-28,4,-25,'#8880af');
      disc(-4,-31,4,'#32b9b0'); disc(-4,-31,3,'#87ffdc'); box(-4,-31,1,1,dark);
      for (i=0;i<6;i++) {
        var levelY=[4,8,5,2,6,3][i];
        box(10+i*2,-24-levelY,1,levelY,'#80f6df');
      }
      glow(c,-9,-8,20,'#ffad484f'); glow(c,13,-8,12,'#ff844877');
      box(-22,1,13,9,dark); box(-21,-2,10,9,'#a8647d'); box(-19,-1,9,8,'#8bcae0');
      disc(-15,3,3,'#345073'); box(-15,3,1,1,cream);
      box(-22,4,13,5,'#945254'); box(-22,4,13,1,'#ffbd7c'); box(-18,6,5,1,cream);
      lamp(-28,-4);
      for (i=0;i<4;i++) {
        box(8+i%2,8+i*2,8-i,1,i%2?'#de8881':'#ffbd75');
        box(-6-i%2,10+i*2,5-i,1,'#65cfcf');
      }
    } else if (id==='garage') {
      // 停车楼的开口、顶层围栏、斜坡内的小车。
      glow(c,1,-14,38,'#578eea7d');
      box(-20,-33,46,40,dark); box(-18,-30,43,36,'#272949');
      for (i=0;i<4;i++) {
        box(-19+13*i,-33,3,38,'#596692'); box(-19+13*i,-31,1,33,'#818bd2');
        box(-19+13*i,-38,1,5,'#9999bf');
        if (i<3) {
          box(-15+13*i,-29,8,1,'#a8f2fa');
          box(-15+13*i,-25,8,3,'#33446c');
          box(-13+13*i,-25,4,1,'#648bcc');
        }
      }
      box(-19,-38,40,1,'#9999bf');
      for (i=0;i<2;i++) {
        box(-21,-34+12*i,48,5,'#6b749e'); box(-21,-34+12*i,48,1,'#b1bdde');
        box(-21,-30+12*i,48,1,shade);
      }
      box(-14,-17,33,22,dark); box(-12,-16,29,2,'#526097');
      box(-8,-16,21,1,'#b4eeeb'); glow(c,2,-16,17,'#71dbff69');
      box(-9,-9,23,11,'#526788'); box(-6,-12,18,10,'#87a9c2');
      box(-5,-11,16,5,'#293655'); line(-4,-7,-1,-10,'#536b8a');
      box(-10,-6,25,7,'#8294b0'); box(-9,-5,23,4,'#323b58');
      box(-8,-4,4,2,cream); box(9,-4,4,2,cream);
      box(-1,-3,7,2,'#6c7890'); box(0,-2,5,1,'#c2e5eb');
      glow(c,-6,-3,7,'#febe5487'); glow(c,11,-3,7,'#febe5487');
      // 入口 P 字灯牌、出口缴费机、平放的红白道闸。
      box(-25,-29,3,35,shade); box(-24,-27,1,33,'#aabbd7');
      box(-33,-32,19,22,dark); box(-32,-31,17,20,'#b9f2fc');
      box(-31,-30,15,18,'#2954c6');
      box(-28,-28,3,14,'#dbf9fa'); box(-25,-28,5,3,'#dbf9fa');
      box(-21,-27,3,7,'#dbf9fa'); box(-25,-22,5,3,'#dbf9fa');
      glow(c,-23,-21,12,'#67bdff55');
      box(14,-11,15,20,dark); box(15,-10,13,18,'#e7803b');
      box(15,-10,11,17,'#ffc04b'); box(14,-11,14,1,cream);
      box(15,-8,13,7,dark);
      for (i=0;i<3;i++) {
        var digit=16+i*4;
        box(digit,-7,1,i===1?5:3,'#ff7b69'); box(digit+2,-7,1,5,'#ff7b69');
        if (i===1) { box(digit+1,-7,1,1,'#ff7b69'); box(digit+1,-3,1,1,'#ff7b69'); }
        else box(digit+1,-5,1,1,'#ff7b69');
      }
      box(17,1,5,2,shade); box(22,4,3,1,cream);
      box(-21,-5,7,14,dark); box(-20,-4,5,12,'#bd564f'); box(-20,-4,2,12,'#ff996d');
      box(-20,-1,33,5,dark); box(-19,0,32,3,'#f6ddb6');
      for (i=-19;i<11;i+=6) {
        for (var stripe=0;stripe<3;stripe++) box(i+stripe,2-stripe,3,1,'#dd4148');
      }
      wall(-16,7,11,2,1/3,'#adb2d1'); wall(1,12,11,2,-1/3,'#adb2d1');
    } else if (id==='fuel') {
      // 远端便利店，雨棚下并排的两台油泵和路边价牌。
      glow(c,6,-17,39,'#ff83506b');
      box(2,-19,28,21,dark); box(3,-18,26,18,'#a05950');
      box(3,-18,26,4,'#fa995b'); box(3,-17,26,1,cream);
      for (i=0;i<5;i++) {
        box(4+i*5,-12,4,10,'#fe963f'); box(4+i*5,-12,4,6,cream);
        box(4+i*5,-10,4,1,'#f6c188'); box(5+i*5,-4,2,2,'#ae555a');
      }
      glow(c,22,-9,15,'#ffad4866');
      for (i=-1;i<=1;i+=2) {
        var pumpX=11*i;
        box(pumpX-3,-25,7,33,'#636c89'); box(pumpX-3,-25,4,30,'#bfc5c8');
        box(pumpX-2,-23,1,14,'#ffedc7'); box(pumpX-9,8,19,2,'#252f4b');
        box(pumpX-8,7,17,2,'#a9a9b0'); box(pumpX-7,7,14,1,'#e6ded0');
        line(pumpX-6,-8,pumpX-8,-6,dark); box(pumpX-8,-6,1,10,dark);
        box(pumpX-7,4,3,1,dark); box(pumpX-5,-11,11,19,dark);
        box(pumpX-4,-10,9,17,'#d65549'); box(pumpX-4,-10,9,8,'#f1e8cc');
        box(pumpX-3,-9,7,4,'#343761'); box(pumpX-2,-8,4,1,'#90f5dc');
        box(pumpX-4,-1,9,1,'#f48753'); box(pumpX-4,-2,1,9,'#ffa271');
        box(pumpX-1,1,3,4,cream); box(pumpX,0,1,1,cream);
        box(pumpX-3,10,8,1,'#ee7666'); box(pumpX-2,12,4,1,'#fc9d71');
      }
      // 顶棚边缘的灯带从前檐转至侧檐，荧光灯藏在顶棚下。
      for (i=0;i<8;i++) box(-24+i,-31-Math.round(i/2),46,6,'#685366');
      box(-24,-32,46,9,'#bb3445'); box(-24,-31,46,3,'#fa6547');
      box(-24,-32,46,1,'#ffce8d'); box(-24,-27,46,2,cream);
      wall(22,-32,9,9,-.5,'#903447'); wall(22,-32,9,1,-.5,'#f98859');
      wall(22,-27,9,2,-.5,'#f29256');
      box(-22,-23,43,2,'#735961');
      for (i=0;i<3;i++) {
        box(-19+15*i,-23,10,2,'#dcfcfe'); glow(c,-15+15*i,-22,11,'#c9f5fa6b');
      }
      box(-29,-32,4,38,dark); box(-28,-32,1,38,'#a6a4be');
      box(-34,-38,14,24,dark); box(-33,-37,12,10,'#ee523b');
      for (i=0;i<4;i++) box(-27-i,-36+i,i*2+1,1,cream);
      disc(-27,-32,3,cream); box(-26,-32,1,2,'#ff9564');
      for (i=0;i<3;i++) {
        box(-32,-25+i*4,2,2,cream); box(-28,-25+i*4,6,2,i%2?'#82d5ce':'#fc8266');
      }
      glow(c,-28,-33,8,'#ff69386e');
      for (i=0;i<6;i++) box(-5+i%3,8+2*i,9-i,1,i%2?'#b6d7dc':'#7e9bb5');
      for (i=0;i<24;i++) {
        var dropX=i*17%65-32, dropY=(i*23+i*i*5)%48-37;
        line(dropX,dropY,dropX-1,dropY+3,'#c4e3ff66');
      }
    } else if (id==='duty') {
      // LSPD 的砖墙、午夜时钟和最后一间亮着灯的休息室。
      glow(c,-2,-15,36,'#ee965a4d');
      box(-23,-29,46,36,dark); box(-22,-27,44,32,'#8d5056');
      wall(23,-29,6,37,-1/3,'#5b3b55');
      box(-24,-30,47,3,'#bd8181'); box(-24,-30,47,1,'#efb488');
      wall(23,-30,7,3,-1/3,'#846079');
      for (i=0;i<26;i++) box(-21+(i*17)%40,-26+(i*9)%29,3,1,i%2?'#b36459':'#734652');
      for (i=0;i<2;i++) {
        var office=-19+i*27;
        box(office,-24,12,10,dark); box(office+1,-23,10,8,'#45527c');
        box(office+1,-23,9,4,'#7177a1'); box(office+5,-23,1,8,shade);
        box(office,-20,12,1,shade); box(office-1,-14,14,1,'#ca867b');
      }
      box(-21,-11,41,15,dark); box(-20,-10,39,12,'#694054');
      for (i=0;i<3;i++) {
        box(-19+i*13,-9,11,10,i?'#fb9e47':'#4e6091');
        box(-19+i*13,-9,11,6,i?cream:'#7893b1');
        for (var blind=0;blind<3;blind++) box(-19+i*13,-9+blind*2,11,1,i?'#e4844b':'#474568');
        box(-14+i*13,-9,1,10,'#915256');
      }
      box(-22,2,43,2,'#cf8674'); glow(c,7,-4,18,'#f9a33e68');
      // 桌上的白瓷咖啡杯，窗边一摞交班日志。
      box(0,-3,4,4,'#f5f2d9'); box(3,-2,3,1,'#f5f2d9'); box(5,-2,1,2,'#f5f2d9');
      box(11,-2,6,3,'#435675'); box(10,-3,5,1,cream);
      box(-7,-35,14,23,'#5f374c');
      for (i=0;i<8;i++) {
        box(-i-1,-41+i,i*2+2,1,'#a76355'); box(-i-2,-41+i,2,1,'#f6b98e');
        box(i,-41+i,2,1,'#ce836d');
      }
      disc(0,-25,9,dark); disc(0,-25,8,'#e4a866'); disc(0,-25,7,'#3e3351');
      disc(0,-25,6,cream);
      for (i=-1;i<=1;i+=2) {
        box(i*5,-25,1,1,'#855451'); box(0,-25+i*5,1,1,'#855451');
      }
      line(0,-25,0,-29,shade); line(0,-25,3,-23,shade); box(0,-25,1,1,'#ca5341');
      box(-9,-15,18,3,'#714254'); box(-9,-15,18,1,'#d79570');
      for (i=0;i<3;i++) {
        box(-9-i,6+i*2,18+i*2,2,'#735672'); box(-9-i,6+i*2,18+i*2,1,'#ba9593');
      }
      tree(-26,9,26); tree(-20,11,10); lamp(24,-2);
      for (i=0;i<3;i++) box(-6+i*2,13+i*2,10-i*2,1,i%2?'#ffb36f':'#b97871');
    } else if (id==='tokyo') {
      // 夕照从箱形大楼之间漏下来。山脚的列车栈桥和左下角的松林围住湖面。
      glow(c,-12,-27,31,'#ff8147ba');
      disc(-12,-27,12,'#ff9167'); disc(-12,-29,10,'#ffce88');
      for (i=0;i<3;i++) box(-30+i*3,-28+i*4,23-i,1,'#ffb18b');
      for (i=-32;i<=32;i++) {
        var hill=-9-Math.round(Math.max(0,17-Math.abs(i+24)*1.38,19-Math.abs(i-21)*1.3))+Math.round(Math.sin(i*.92));
        var bankY=2+Math.round(Math.abs(i)*.12);
        box(i,hill,1,bankY-hill,i<0?'#53426b':'#424569');
        box(i,hill,1,2,i<0?'#c67d91':'#8d6794');
        box(i,hill+6,1,bankY-hill-5,i<0?'#343454':'#283b57');
        box(i,bankY,1,2,'#191e3b');
      }
      [[-19,21,7],[-9,28,5],[11,33,9],[21,19,6],[-15,14,9],[-3,38,11],[10,17,6]].forEach(function (tower) {
        var x=tower[0], y=-tower[1], w=tower[2];
        box(x,y,w,3-y,dark); box(x+1,y+1,w-3,1-y,'#4e6089');
        box(x,y,2,1-y,'#e79977'); box(x+1,y+1,w-2,2,'#a0b5c0');
        box(x+w-3,y,2,2-y,'#242f4b'); box(x+1,y-3,1,3,'#b07688');
        box(x+1,y-3,1,1,'#ff6951');
        for (var floor=y+5;floor<1;floor+=4) {
          box(x+2,floor,w-4,2,'#22304d');
          box(x+2,floor,2,1,(floor+x)%3?'#88d5e2':'#fed79b');
        }
      });
      box(2,-44,1,8,'#958394'); box(2,-44,1,2,'#ff8d67'); glow(c,2,-43,5,'#ff6a4ad1');
      for (i=-20;i<23;i+=8) box(i,0,2,6,'#27203d');
      box(-24,0,49,2,dark); box(-24,0,49,1,'#efa18c');
      box(-13,-4,24,4,'#e6b9a8'); box(-13,-1,24,1,'#cb625d');
      for (i=0;i<6;i++) box(-12+4*i,-3,3,2,i%3?'#3e5564':'#ffe792');
      tree(-30,7,17); tree(-25,8,12); tree(28,8,15); tree(23,9,10);
      for (i=0;i<5;i++) {
        box(i%2-6,6+i*2,9-i,1,i%2?'#ffc689':'#de8279');
        box(9+i%2,7+i,5-i,1,'#78a5d6');
      }
    } else if (id==='liyue') {
      // 灯市的重檐、沿水而建的回廊和一艘驶进港口的帆船。
      var jade='#236774', tile='#174254', gold='#ffbd63';
      disc(18,-31,8,'#ffdea2'); glow(c,18,-31,23,'#ffae6773');
      for (i=0;i<12;i++) {
        box(-31+i,-18-Math.min(11,i*2)+i%3,1,24+Math.min(11,i*2)-i%3,i%4?'#366b83':'#5a8a9f');
        box(16+i,-14-Math.min(10,(11-i)*2)+i%3,1,19+Math.min(10,(11-i)*2)-i%3,'#295974');
      }
      box(-30,2,59,3,'#5e3843'); box(-30,1,59,1,gold);
      for (i=-27;i<28;i+=6) box(i,5,2,3,dark);
      [[-17,1,10],[17,1,9],[0,2,15],[0,-10,11],[0,-21,8]].forEach(function (p) {
        var mid=p[0], base=p[1], half=p[2];
        box(mid-half+2,base-10,half*2-3,10,'#963f3e');
        for (var j=mid-half+4;j<mid+half-2;j+=4) {
          box(j,base-8,3,6,'#f07631'); box(j,base-7,2,4,cream);
        }
        box(mid-half+1,base-1,half*2-1,1,'#ff9552');
        for (j=-half;j<=half;j++) {
          var r=Math.abs(j)/half, eave=base-10-Math.floor(4*Math.pow(r,6));
          var peak=eave-2-Math.round((1-r)*5);
          box(mid+j,peak,1,eave-peak+1,j<0?jade:tile);
          box(mid+j,peak,1,1,j%3?'#53a19a':'#a7ba98');
          box(mid+j,eave,1,1,j%2?gold:'#fb9d57');
        }
        box(mid-half+1,base-10,2,3,'#ff823e'); box(mid+half-2,base-10,2,3,'#ff823e');
      });
      box(0,-43,1,6,gold); box(-1,-39,3,1,gold); box(0,-43,1,2,cream);
      glow(c,-6,-4,19,'#fc7d325e'); glow(c,12,-4,14,'#ff78324c');
      [[-30,-37],[-16,-24],[-11,-41],[29,-26],[12,-17]].forEach(function (p) {
        box(p[0]-1,p[1],3,4,'#ff8a31'); box(p[0],p[1]+1,1,3,cream);
        glow(c,p[0],p[1]+1,6,'#ff9a439a');
      });
      for (i=0;i<6;i++) box(-4+i%2,6+i*2,9-i,1,i%2?gold:'#fd934a');
      box(-23,9,15,2,dark); box(-20,11,10,1,'#9c5748'); box(-16,-7,1,16,dark);
      for (i=0;i<5;i++) {
        box(-21,-4+i*2,5+i,2,i%2?'#d54d32':'#ff873e');
        box(-22+i%2,-4+i*2,1,2,gold);
      }
      box(-16,-7,4,1,cream); box(-16,-6,2,1,gold);
    } else if (id==='lyco') {
      // 木格窗与深红门帘。门外的茶杯灯箱比店招高半层。
      glow(c,-6,-9,32,'#f18c526d');
      wall(-26,7,32,3,.24,'#a57772'); wall(5,14,23,3,-.33,'#69465d');
      box(-24,-22,47,31,dark); box(-22,-20,43,27,'#8a474c');
      wall(23,-22,6,31,-1/3,'#493144');
      for (i=0;i<4;i++) {
        var left=-21+i*10;
        box(left,-14,9,18,'#503444'); box(left+1,-13,7,16,'#ec8040');
        box(left+1,-12,7,10,'#ffdc8d'); box(left+4,-13,1,17,'#884336');
        box(left+1,-7,7,1,'#864533'); box(left+1,0,7,1,'#a04839');
      }
      box(-23,4,44,1,'#ffae6e'); glow(c,-10,-6,16,'#ffb04d5e');
      for (i=0;i<10;i++) {
        wall(-27+i,-18-i,55-i,2,0,i%3?'#3f4053':'#655566');
        box(-27+i,-18-i,2,2,'#a08480');
      }
      box(-17,-29,44,2,'#ac8a7e'); box(-27,-18,56,2,dark);
      for (i=0;i<14;i++) box(-27+i*4,-18,2,1,'#95808a');
      box(4,-16,16,25,dark); box(5,-10,14,17,'#7f4947'); box(7,-8,10,10,'#ffba69');
      for (i=0;i<3;i++) {
        box(5+i*5,-15,4,8,i===1?'#d9554f':'#b93c4b');
        box(6+i*5,-13,2,2,'#ffd8a0');
      }
      box(11,-10,1,13,'#824048'); box(3,8,17,2,'#ca946e');
      // 陶瓷杯与杯托，背后两缕蒸汽。
      disc(-6,-28,14,'#612d40'); disc(-6,-28,13,'#ec9b5f'); disc(-6,-28,12,'#933447');
      box(-14,-30,13,5,cream); box(-13,-25,11,2,cream); box(-12,-23,9,1,cream);
      box(-1,-29,4,5,cream); box(-1,-28,3,3,'#92334a');
      box(-13,-29,11,2,'#713c43'); box(-15,-21,16,1,'#ffc278');
      box(-13,-25,2,1,'#f8b16f'); box(-12,-24,2,1,'#f8b16f');
      for (i=0;i<6;i++) {
        box(-10+Math.round(Math.sin(i)),-37+i,1,1,cream);
        box(-5+Math.round(Math.sin(i)),-38+i,1,1,'#fac699');
      }
      lamp(23,-6);
      box(-17,2,8,8,'#d59663'); box(-16,3,6,6,'#254953');
      box(-15,4,4,1,cream); box(-15,6,3,1,'#97b3a8');
      [-25,27].forEach(function (x) {
        box(x-2,4,5,5,'#bd6160'); disc(x,2,4,'#254953');
        disc(x-1,1,3,'#458372'); disc(x+2,1,2,'#78a57b');
        box(x,0,2,2,'#ff957e'); box(x-3,2,2,2,'#f35659');
      });
    } else if (id==='akiba') {
      // 电器街的楼群、像素街机灯箱和越过路口的黄色列车。
      glow(c,-12,-23,26,'#b63b9f8c'); glow(c,20,-20,23,'#3d92ed8a');
      [[-28,-29,11,'#6475b5'],[-17,-39,15,'#a53773'],[-1,-31,13,'#456391'],[11,-35,16,'#455597']].forEach(function (p) {
        var x=p[0],y=p[1],w=p[2];
        box(x+2,y-3,w-6,3,shade); box(x+w-2,y,w/3,4-y,dark);
        box(x,y,w,6-y,p[3]); box(x,y,w,1,'#9ddbf7');
        for (var j=y+3;j<0;j+=6) {
          box(x+1,j,w-2,4,dark);
          for (var k=2;k<w-2;k+=4) box(x+k,j+1,2,2,(x+j+k)%3?'#6bcde0':'#ffba74');
        }
      });
      box(-19,-35,30,19,dark); box(-18,-34,28,17,'#fa79b0'); box(-17,-33,26,15,'#462765');
      var sprite=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'];
      for (i=0;i<sprite.length;i++) {
        for (var bit=0;bit<11;bit++) {
          if (sprite[i][bit]==='1') box(-15+bit*2,-32+i*1.7,2,2,i<4?'#65ece6':'#a2d5fd');
        }
      }
      glow(c,-5,-26,19,'#9271ed65');
      box(17,-30,10,23,dark); box(18,-29,8,21,'#c62a65');
      for (i=0;i<3;i++) {
        box(20,-27+i*6,4,4,'#ffd37e'); box(21,-26+i*6,2,2,'#c62a65');
      }
      box(-27,-21,6,18,'#49c9c0'); box(-26,-19,4,13,'#27407e');
      for (i=0;i<4;i++) box(-25,-18+i*3,2,2,'#a2ffeb');
      wall(-29,-1,58,4,.14,dark); wall(-29,-1,58,1,.14,'#ac94c7');
      box(-21,2,4,6,'#33315a'); box(12,6,4,7,'#33315a');
      wall(-25,-13,42,12,.14,'#d2cae3');
      wall(-25,-11,42,6,.14,'#26304e'); wall(-25,-5,42,3,.14,'#f8ad24');
      for (i=0;i<7;i++) box(-24+i*6,-10+i*.85,4,4,i%3?'#ffdd96':'#6abdcf');
      box(16,-7,12,12,'#e9dce6'); box(17,-6,10,7,'#29234b');
      box(16,1,12,3,'#efaa2d'); box(18,1,2,2,cream); box(24,1,2,2,cream);
      glow(c,19,2,6,'#ffdd8797'); glow(c,25,2,6,'#ffdd8797');
      for (i=0;i<5;i++) wall(-14+i*4,7+i,2,4,-.33,'#b7a4d0');
      box(7,9,3,1,'#83dee6'); box(5,14,5,1,'#ff8ea9');
    } else if (id==='school') {
      tree(-24,7,17);tree(24,6,20);
      box(-18,-29,36,33,dark);wall(18,-29,5,33,.4,shade);
      box(-16,-26,32,19,'#a86953');box(-14,-24,28,13,'#f09754');
      for(i=0;i<5;i++) {box(-14+6*i,-23,4,10,'#ffde94');box(-13+6*i,-23,2,5,'#ffeebe');}
      box(-20,-12,40,3,'#342445');box(-20,-12,40,1,'#db8c68');
      box(-17,-8,33,7,cream);
      for(i=0;i<16;i++)box(-16+i*2,-8,1,i%4?5:3,dark);
      box(-9,3,19,3,'#674168');box(-9,6,2,5,dark);box(7,6,2,5,dark);
      box(0,-19,1,9,'#aa7154');box(-7,-19,7,8,'#fff0c9');box(1,-19,7,8,'#fff1c8');
      for(i=0;i<3;i++) {box(-6,-17+2*i,5,1,shade);box(2,-17+2*i,5,1,shade);}
      line(-19,-29,18,-29,'#e9b285');lamp(-23,0);lamp(23,-1);
    } else if (id==='platform') {
      for(i=0;i<13;i++)line(-29+i*3,6+i*.6,-15+i*3,-1+i*.6,shade);
      line(-24,1,14,10,cream);line(-28,5,9,14,edge);
      box(-15,-21,2,22,dark);box(7,-21,2,26,dark);box(-18,-22,30,13,'#aa7868');
      box(-17,-21,28,10,'#f5dcaa');box(-17,-15,28,1,'#45789a');
      box(-8,-20,4,4,dark);box(-2,-20,4,4,dark);
      box(14,-28,2,31,dark);line(15,-28,1,-28,edge);lamp(1,-27);
      box(-24,-17,3,17,shade);disc(-23,-18,4,dark);disc(-23,-18,2,'#45f4ce');
      glow(c,-23,-18,9,'#50ffd690');box(17,-3,8,6,'#ae574a');box(19,-4,4,1,cream);
    } else if (id==='dome') {
      disc(0,-10,19,shade);disc(-2,-12,16,'#5178b1');disc(-5,-14,12,'#6699c6');
      box(-21,-10,42,15,dark);box(-22,-11,44,2,'#a8dafa');box(-4,-7,8,12,'#ffb876');
      for(i=-4;i<=4;i++)if(Math.abs(i)>1)box(i*4-1,-7,2,6,cream);
      for(i=-2;i<=2;i++)line(0,-29,i*7,-12,'#bdddf0');
      for(i=0;i<4;i++)box(-5-i,5+i*2,10+2*i,1,edge);
      tree(22,8,15);lamp(-23,-2);glow(c,0,-29,9,'#a5efffc0');
      box(-2,-30,5,1,cream);box(0,-32,1,5,cream);
    } else if (id==='park') {
      disc(0,-13,18,'#4e4773');disc(0,-13,16,'#382e64');
      for(i=0;i<18;i++) {
        var ax=Math.round(18*Math.cos(tau*i/18)),ay=-13+Math.round(18*Math.sin(tau*i/18));
        line(0,-13,ax,ay,i%2?'#df93ba':'#769ee8');
        box(ax-1,ay,3,4,i%3?'#f4819e':'#65c3f8');box(ax-1,ay+1,3,1,cream);
      }
      line(0,-13,-11,8,cream);line(0,-13,11,8,cream);
      disc(0,-13,4,shade);disc(0,-13,2,'#ffd592');glow(c,0,-13,11,'#fe9a7868');
      box(-13,7,26,3,dark);lamp(-22,-1);lamp(22,-1);
    } else if (id==='grove') {
      tree(-13,5,31);tree(16,4,21);tree(22,7,14);
      box(-9,-26,20,32,'#835949');box(-7,-24,16,30,'#96c6c0');box(-6,-23,14,28,'#427c93');
      for(i=0;i<4;i++)box(-5+i%2*6,-21+Math.floor(i/2)*13,5,11,'#63a9bd');
      box(5,-9,3,2,cream);box(-6,5,14,1,cream);glow(c,1,6,11,'#ffe7a58a');
      box(-22,1,13,8,'#894638');box(-21,-2,11,5,'#b76b33');box(-22,2,13,1,cream);box(-17,2,3,3,cream);
    } else if (id==='temple') {
      tree(-20,6,23);tree(23,7,26);
      for(i=0;i<4;i++)box(-14+i,7-i*2,28-2*i,2,i%2?'#706388':'#c09aa3');
      [-1,1].forEach(function (sign) {
        box(13*sign-2,-21,4,25,'#bb3e40');box(13*sign,-21,1,24,'#fc884b');lamp(sign*20,-1);
      });
      box(-20,-22,40,4,'#c14745');box(-17,-15,34,2,'#ef6d44');box(-3,-20,6,8,'#844145');
      for(i=-24;i<=24;i++)box(i,-25-Math.max(0,Math.abs(i)-13)*.32,1,3,dark);
      box(0,-12,1,11,cream);disc(0,-9,3,'#ffb353');glow(c,0,-10,9,'#ffd27587');
    } else if (id==='mailroom') {
      wall(-14,-15,29,18,0,'#da8b67');wall(15,-15,6,18,-.6,'#824155');
      for(i=0;i<13;i++)box(-18+i,-16-i,36-2*i,2,i%3?'#498998':'#76b6ae');
      box(-4,-9,8,13,dark);box(-12,-10,6,7,cream);box(6,-10,6,7,cream);
      box(-7,-21,14,8,'#fff2ce');line(-7,-21,0,-16,'#cd624d');line(0,-16,7,-21,'#cd624d');
      box(-21,-6,6,14,'#ea4741');box(-23,-6,10,2,'#ec6863');box(-20,-2,4,1,dark);
      tree(22,7,14);lamp(16,-1);
    } else if (id==='hall') {
      for(i=0;i<6;i++) {
        wall(-20+i*4,-27+i*3,4,34-i*4,.5,i%2?'#dea85d':'#efc471');
        wall(16-i*4,-25+i*3,4,34-i*4,-.5,i%2?'#9b6648':'#b7814a');
      }
      box(-7,-20,14,25,shade);box(-5,-19,11,24,'#77a99a');box(-4,-16,9,7,'#27476a');
      for(i=0;i<3;i++)box(-4,-15+i*2,9,1,'#85bad9');
      box(2,-6,3,1,cream);box(-10,-29,20,3,cream);glow(c,0,-27,20,'#ffdf7e83');
      line(-6,5,-14,12,cream);line(6,5,14,12,cream);
    } else if (id==='orbital') {
      // 日落时的热带海岸，林线后面依次是水塔、移动厂房和发射塔。
      glow(c,-4,-20,43,'#ff894792');
      disc(-10,-18,17,'#ef7463'); disc(-10,-18,15,'#ffa555'); disc(-10,-19,13,'#ffcf79');
      box(-32,-23,20,1,cream); box(-22,-21,11,1,'#ff9670');
      box(-21,-13,23,1,'#ff9660'); box(-26,-10,17,1,'#f57a6e');
      for (i=0;i<18;i++) {
        var palmX=-26+i*3;
        disc(palmX,-1-i%3,4,i%2?'#1d6363':'#1b4757');
      }
      box(-20,-25,6,26,'#8592ae'); box(-20,-25,3,25,'#f5d7be');
      box(-21,-26,8,3,'#646986'); box(-21,-26,8,1,cream);
      box(-12,-21,16,22,'#9297a6'); box(-12,-21,11,20,'#f0c099');
      box(-13,-22,17,2,'#6e6a8a'); box(-13,-22,12,1,cream);
      box(-14,-10,14,11,'#b67068'); box(-13,-9,12,8,'#4b496e');
      for (i=0;i<4;i++) box(-11,-19+i*2,9,1,'#d2927c');
      box(-19,0,40,5,shade); box(-19,0,40,1,'#f8c789');
      box(14,-36,10,37,'#583652');
      for (i=0;i<5;i++) {
        var girder=-36+i*7;
        line(15,girder,22,girder+7,'#f9764d'); line(22,girder,15,girder+7,'#f9764d');
        box(13,girder,12,2,'#c9473b'); box(13,girder,12,1,'#ffb767');
      }
      box(14,-37,1,37,cream); box(23,-37,1,37,'#ff856a');
      box(17,-44,1,9,'#bbc7d9'); box(16,-44,3,2,'#ff7763'); glow(c,17,-43,5,'#ff5c499f');
      box(7,-28,8,2,'#ff995e'); box(9,-15,6,2,'#ffa466');
      // 一束光刚刚离开发射台，蒸汽向两边铺开。
      for (i=0;i<10;i++) {
        var steamX=-13+i*3, steamY=4-i%3;
        disc(steamX,steamY,3+i%3,i%2?'#cf93a1':'#edb794');
        disc(steamX-1,steamY-2,2+i%3,i%3?'#ffe0ae':'#feeace');
      }
      glow(c,4,-6,17,'#ff8d24ed');
      box(1,-14,7,13,'#ff672f'); box(2,-14,5,15,'#ffbb3c'); box(3,-14,3,19,'#fff8bf');
      box(0,-34,9,21,dark); box(1,-35,7,20,'#e4edec'); box(6,-34,2,19,'#94a5c6');
      for (i=0;i<4;i++) box(1+i,-36-i*2,7-2*i,2,'#f8e8df');
      box(1,-34,7,2,'#e65f3f'); box(1,-23,7,2,'#c05749');
      for (i=-1;i<=1;i+=2) {
        box(3+6*i,-25,3,11,'#ffc787'); box(4+6*i,-27,1,12,'#f5f8ed');
        box(3+6*i,-16,3,2,'#6d6073');
      }
      // 椰树与浅滩，日光的倒影在水面延伸。
      for (i=-1;i<=1;i+=2) {
        var px=26*i, py=i===1?-9:-15;
        line(px,7,px+2,py,dark); line(px+1,7,px+3,py,'#945a52');
        for (var frond=-2;frond<=2;frond++) {
          for (var tip=0;tip<6;tip++) {
            var leafX=px+2+frond*tip, leafY=py-3+tip*tip*.22-Math.abs(frond)*.75;
            box(leafX,leafY,3,3,'#154655'); box(leafX,leafY,2,1,'#6cb590');
          }
        }
        box(px,py-4,3,6,'#245756'); box(px+2,py-5,1,4,'#5fb382');
      }
      for (i=0;i<5;i++) {
        box(2+i%2,9+i*2,8-i,1,i%2?'#fc9671':'#ffd17b');
        box(-15+i,8+i,4,1,i%2?'#56b3b3':'#8ad5ca');
      }
    } else if (id==='narvik') {
      // 极光在尖峰后面拐了个弯。下缘亮，远离山脊的地方淡入夜色。
      var snow='#dff8f6', ice='#a0c8ec';
      glow(c,-7,-21,36,'#4fdcd469');
      for (i=-30;i<=27;i++) {
        var ray=-31+Math.round(6*Math.sin(i*.105)+3*Math.sin(i*.22));
        var lift=3+Math.round((1-Math.abs(i)/32)*(9+3*Math.sin(i*.4)));
        box(i,ray-lift,1,lift,'#70dbf139');
        box(i,ray-Math.round(lift/2),1,Math.round(lift/2),i%3?'#43e5ba67':'#5fe9bea3');
        box(i,ray,1,1,i<0?'#b5f490':'#78edec');
      }
      // 远处冰蓝色的山影，峡湾两岸朝向相反的积雪岩面。
      for (i=0;i<3;i++) {
        var peak=[-20,6,19][i], ridge=[18,37,22][i];
        for (var j=0;j<ridge;j++) {
          var span=Math.round(j*(i===1 ? .65 : .76)), y=j-ridge;
          var side=peak-Math.round(j*.19);
          box(side-span,y,span+1,1,i===1?'#6786c5':'#5279af');
          box(side+1,y,span,1,i===1?'#314b87':'#273f75');
          if (j<ridge*.47) {
            box(side-span,y,span+1,1,snow);
            box(side,y,span+1,1,ice);
            if (j>5) box(side-1,y,Math.round((j-4)*.6),1,'#4d6b9f');
            if (j>9) box(side-span+2,y,Math.round((j-8)*.7),1,'#7794b7');
          } else {
            box(side-span,y,2,1,ice);
            if (j%6<3) box(side+span/2,y,2,1,'#708bb6');
          }
        }
      }
      box(-26,-2,53,4,'#a2dbe3'); box(-23,2,44,2,'#65afc4');
      for (i=-30;i<30;i++) {
        var shoreY=Math.round(5+4*Math.sin(i*.085+1));
        if (i>6 && i<18) continue;
        box(i,0,1,shoreY,ice); box(i,shoreY,1,2,'#476397'); box(i,shoreY,1,1,snow);
      }
      // 临水的红木屋，一排亮窗、一盏街灯和断续的橙色倒影。
      for (i=0;i<3;i++) {
        var cabin=[-25,-9,18][i], baseY=[4,7,3][i];
        box(cabin,baseY-11,14,12,dark); box(cabin+1,baseY-10,12,10,i===1?'#e15846':'#a54453');
        box(cabin+9,baseY-18,3,7,'#453953'); box(cabin+8,baseY-18,5,2,snow);
        for (j=0;j<=7;j++) {
          var roofY=baseY-17+j;
          box(cabin+6-j,roofY,j*2+1,1,'#9e3d48');
          box(cabin+5-j,roofY-1,3,2,snow); box(cabin+6+j,roofY-1,3,2,ice);
        }
        box(cabin+5,baseY-13,3,2,cream);
        for (var pane=0;pane<2;pane++) {
          var cx=cabin+2+pane*6;
          box(cx,baseY-8,4,6,'#642f47'); box(cx,baseY-8,4,5,'#ffac4d');
          box(cx,baseY-8,4,2,cream); box(cx,baseY-6,4,1,'#b65640');
          glow(c,cx+2,baseY-5,7,'#ffa33363');
        }
        box(cabin,baseY,14,1,snow);
        for (j=0;j<3;j++) box(cabin+4+j%2,baseY+3+2*j,6-j,1,j%2?'#da7f6f':'#ffbc6b');
      }
      tree(-12,6,19); tree(-28,7,13); lamp(9,-3);
      box(-14,-7,5,1,snow); box(-15,-3,6,1,ice); box(-30,-2,5,1,snow);
      box(5,11,7,1,ice); box(11,9,3,1,snow); box(-10,12,4,1,ice);
      box(-5,16,8,1,'#65afc4'); box(4,15,3,1,snow);
      for (i=0;i<19;i++) box(i*17%60-29,-9-i*11%31,1,1,snow);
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
    var portrait=w<390 || (small && h>w*.78);
    // 把已知航线列清，禁止在缺站时将相邻地点直接连起来。
    var stops=Object.create(null);
    points.forEach(function (p) { stops[p.id]=p; });
    var night=!!(stops.records || stops.garage || stops.fuel || stops.duty);
    var far=!!(stops.orbital || stops.narvik);
    var echo=!!(stops.tokyo || stops.liyue || stops.lyco || stops.akiba);
    var city=!!(stops.street || stops.lane || stops.shrine || stops.vista);
    var line=!!(stops.school||stops.platform||stops.dome||stops.park);
    var trails=!!(stops.grove||stops.temple||stops.hall||stops.mailroom);
    var zone=line?'nightline':trails?'trails':echo?'echo':far?'far':night?'nightshift':city?'city':'coast';
    sea(c,w,h,small,portrait,zone);
    // 海岸三列，其他页两列。地名与点击区域使用相同的缩放比例。
    var compact=zone!=='coast';
    var scale=compact ? Math.min(2,h/290,w/235) : Math.min(1.55,h/350,w/315);
    var routes=line ? [['school','platform'],['platform','dome'],['dome','park']] :
      trails ? [['hall','grove'],['grove','temple']] :
      echo ? [['liyue','tokyo'],['tokyo','lyco'],['lyco','akiba']] :
      far ? [['orbital','narvik']] :
      night ? [['records','garage'],['garage','fuel'],['fuel','duty']] :
      city ? [['street','lane'],['lane','shrine'],['shrine','vista']] :
      [['room','roof'],['room','flat'],['room','coast'],['coast','pier'],['coast','tide'],
        ['pier','beacon'],['pier','road'],['road','summit']];
    routes.forEach(function (pair) {
      var from=stops[pair[0]], to=stops[pair[1]];
      if (!from || !to) return;
      var ax=from.x*w, ay=from.y*h, bx=to.x*w, by=to.y*h;
      c.beginPath(); c.moveTo(ax,ay);
      if (far) {
        // 跨越两个纬度的弧线从北侧接近峡湾，绕过地名。
        c.bezierCurveTo(ax+w*.05,by-h*.06,bx-w*.22,by-h*.08,bx,by);
      } else if (Math.abs(to.y-from.y)>.2) {
        // 竖向路线绕开岛下的地名，最右一列向海图外沿弯曲。
        var bow=(from.x<.5 ? -1 : 1)*Math.min(w*(compact ? .25 : .196),h*(compact ? .29 : .24));
        c.bezierCurveTo(ax+bow,ay,bx+bow,by,bx,by);
      } else {
        c.quadraticCurveTo((ax+bx)/2,ay-Math.min(w*.13,h*.105),bx,by);
      }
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
