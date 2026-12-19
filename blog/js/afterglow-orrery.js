/* The second half of the night programme, drawn on the inside of the dome. */
(function () {
  'use strict';
  var pi=Math.PI;
  function ramp(c,y,h,stops) {
    var g=c.createLinearGradient(0,y,0,y+h);
    stops.forEach(function (s) {g.addColorStop(s[0],s[1]);});
    return g;
  }
  // Two articulated fins, a travelling upstroke and trailing tail flukes.
  // Coordinates are local to the whale's snout. Keep the speckles fixed to the skin.
  function whale(fx) {
    var face=fx.buffer(306,143),blue=fx.halo('#8ceaff'),gold=fx.halo('#ffe098');
    var flank=new Path2D('M2 57 C4 37 33 21 77 16 Q158 -1 226 37 Q261 56 298 57 L298 79 C233 86 201 127 107 115 Q25 109 2 70 Z');
    var mouth=new Path2D('M2 64 Q37 60 86 67 Q154 80 249 81 Q196 120 132 116 Q3 114 2 64');
    var fin=new Path2D('M1 -9 Q26 -12 52 6 C81 24 88 37 130 43 Q138 52 104 54 C44 55 -13 15 1 -9');
    var fluke=new Path2D('M-17 1 C-16 -25 -4 -43 26 -56 Q44 -62 62 -83 C63 -47 39 -19 6 -7 Q48 -5 72 23 Q30 18 -1 13 Q-8 11 -17 1');
    face.save();face.clip(flank);
    face.fillStyle=ramp(face,8,109,[[0,'#d4f9ff'],[.06,'#53bde6'],[.26,'#2165a3'],[.57,'#122960'],[.85,'#4d90c2'],[1,'#bbecfa']]);
    face.fillRect(0,0,306,143);
    face.fillStyle=ramp(face,57,65,[[0,'#2e598f'],[.6,'#68bcea'],[1,'#e2fbff']]);
    face.fill(mouth);
    for(var i=0;i<10;i++) {
      face.beginPath();face.moveTo(8,68);
      face.bezierCurveTo(29,67+i*3,79+i*3,74+i*5,195-i*3,95+i*4);
      face.lineWidth=.85;face.strokeStyle='#245083ab';face.stroke();
    }
    for(i=0;i<260;i++) {
      var x=fx.rand(i+1)*277,y=fx.rand(i+75)*54+10,r=.6+fx.rand(i+91)*1.9;
      face.fillStyle=i%5?'#99dfff99':'#fff0b7';face.fillRect(x,y,r,r);
    }
    face.strokeStyle='#ddfcffad';face.lineWidth=1;
    face.stroke(new Path2D('M27 37 Q62 7 145 17 T246 51 M33 41 Q65 11 126 21 M155 27 L182 40 197 27 217 44 243 49'));
    [ [155,27],[182,40],[197,27],[217,44],[243,49] ].forEach(function (v) {
      gold(face,v[0],v[1],10,.8);fx.star(face,v[0],v[1],4,'#fff7cf');
    });
    face.strokeStyle='#14284e';face.lineWidth=2;
    face.stroke(new Path2D('M2 64 Q38 59 76 66 Q83 66 89 62'));
    face.fillStyle='#091731';face.beginPath();face.ellipse(93,58,6,4,-.2,0,2*pi);face.fill();
    gold(face,94,57,17,.48);fx.star(face,94,57,3.1,'#ffefab');face.restore();
    var blend=face.createLinearGradient(222,0,288,0);
    blend.addColorStop(0,'#d4e5ff');blend.addColorStop(1,'transparent');
    face.globalCompositeOperation='destination-in';face.fillStyle=blend;face.fillRect(0,0,306,143);
    function shape(c,path) {
      c.fill(path);c.strokeStyle='#c1f6ffde';c.lineWidth=1.55;c.stroke(path);
    }
    return function swim(c,t,x,y,size) {
      var a=t*1.53,heave=Math.sin(a-.85),tip=Math.sin(a-1.57)*36-4;
      c.save();c.translate(x,y+5*Math.sin(a));c.scale(size,size);c.rotate(.044*Math.cos(a));
      // Far fin and dorsal break the silhouette before the flank is drawn.
      c.save();c.translate(78,32);c.rotate(-1+.22*Math.sin(a));c.scale(.72,.68);
      c.fillStyle='#2b6eb6';shape(c,fin);c.restore();
      c.fillStyle='#2e75b4';
      shape(c,new Path2D('M196 -21 Q248 -14 262 -33 Q271 -23 253 -5'));
      c.save();c.translate(0,-63);c.beginPath();c.moveTo(221,35);
      c.bezierCurveTo(288,70,332,54+15*heave,371,61+tip);
      c.quadraticCurveTo(384,65+tip,378,73+tip);
      c.bezierCurveTo(314,66+14*heave,294,73,217,102);
      c.fillStyle=ramp(c,24,85,[[0,'#6acff8'],[.49,'#153874'],[.81,'#549dd6'],[1,'#afeeff']]);
      c.fill();c.strokeStyle='#b8ecff';c.lineWidth=1.6;c.stroke();c.restore();
      c.save();c.translate(377,tip);c.rotate(.42*Math.cos(a-1.4));
      c.fillStyle=ramp(c,-72,105,[[0,'#bbf9ff'],[.45,'#3c9bd4'],[.75,'#183e88'],[1,'#83e6ff']]);shape(c,fluke);c.restore();
      c.drawImage(face.canvas,0,-63);
      c.save();c.translate(122,12);c.rotate(.23+.35*Math.sin(a-.9));
      c.fillStyle=ramp(c,-10,68,[[0,'#1d4078'],[.6,'#3374ad'],[1,'#94e0ff']]);shape(c,fin);
      c.strokeStyle='#b7eeff88';c.stroke(new Path2D('M9 0 Q49 41 110 48 M18 3 Q49 34 85 40'));c.restore();
      blue(c,24,-21,38,.36);blue(c,220,-20,55,.32);gold(c,180,-23,12,.62+.26*heave);
      c.restore();
    };
  }
  // Each car rides on two bogies. Its angle follows their chord on the sky rail.
  function track(fx,blue,gold) {
    var step=86,bed=fx.buffer(1960,280),cars=[coach(0),coach(1),coach(2)];
    function height(x) {return 105+Math.pow((x-837)/79,2);}
    function coach(kind) {
      var c=fx.buffer(190,82);c.scale(2,2);c.translate(5,35);
      c.fillStyle='#091832';c.fillRect(-4,-8,90,5);
      [8,16,60,68].forEach(function (x) {
        c.beginPath();c.arc(x,-3,3.5,0,pi*2);c.fill();c.strokeStyle='#bed1e8';c.stroke();
      });
      c.beginPath();c.moveTo(0,-6);c.lineTo(0,-25);c.quadraticCurveTo(0,-31,6,-31);
      if(kind===2) {
        c.lineTo(62,-31);c.bezierCurveTo(73,-31,76,-18,84,-13);c.quadraticCurveTo(88,-6,81,-6);
      } else { c.lineTo(75,-31);c.quadraticCurveTo(80,-31,80,-26);c.lineTo(80,-6); }
      c.closePath();c.fillStyle=ramp(c,-32,27,[[0,'#fcf4d1'],[.14,'#315277'],[.38,'#152956'],[.72,'#234780'],[1,'#10244d']]);
      c.fill();c.strokeStyle='#bfe8ff';c.lineWidth=1.1;c.stroke();
      c.save();c.clip();
      c.fillStyle='#f4c17c';c.fillRect(0,-13,85,1.55);c.fillRect(0,-26,85,.8);
      var g=ramp(c,-24,10,[[0,'#ffb252'],[.32,'#fff3c8'],[.73,'#ffd68a'],[1,'#d47848']]);
      for(var i=0;i<8;i++) {
        var x=5+i*9;
        c.fillStyle=g;c.fillRect(x,-24,7,9);
        if(kind===2 && i===7) {c.fillRect(x,-23,13,8);continue;}
        if((i+kind)%3!==0) {
          c.fillStyle='#664056bb';c.beginPath();c.arc(x+3,-18,1.6,0,pi*2);c.fill();c.fillRect(x+1,-17,4,2);
        }
      }
      c.strokeStyle='#e8c091';c.lineWidth=.5;c.strokeRect(kind===2?57:3,-26,10,18);
      c.restore();return c.canvas;
    }
    function rail(y,color,width) {
      bed.strokeStyle=color;bed.lineWidth=width;bed.beginPath();
      for(var k=-5;k<=1980;k+=16)bed.lineTo(k,height(k)+y);
      bed.stroke();
    }
    rail(4,'#11245394',9);rail(0,'#e0f7ff',1.6);rail(6,'#9ddbff',1.2);
    bed.beginPath();
    for(var x=0;x<1960;x+=10) {
      var y=height(x),s=(x-837)/3100;
      bed.moveTo(x+s*3,y-2);bed.lineTo(x-s*7,y+9);
    }
    bed.strokeStyle='#ffe2a6b0';bed.lineWidth=1.4;bed.stroke();
    var fade=bed.createLinearGradient(0,0,1960,0);
    fade.addColorStop(0,'transparent');fade.addColorStop(.11,'#fce5ba');
    fade.addColorStop(.75,'#fce5ba');fade.addColorStop(.95,'transparent');
    bed.globalCompositeOperation='destination-in';bed.fillStyle=fade;bed.fillRect(0,0,1960,280);
    return function paint(c,t) {
      var u=(t+17)%17,front=(u-1.2)*181-218;
      c.save();c.globalAlpha*=.84*fx.ease((t-.66)/1.32);c.drawImage(bed.canvas,0,0);c.restore();
      if(front< -60 || front>2640)return;
      for(var j=6;j>=0;j--) {
        var x=front-j*step-41;
        if(x< -90 || x>1660)continue;
        var a=height(x-31),b=height(x+31),y=(a+b)*.5;
        c.save();c.globalAlpha*=fx.ease((1660-x)/225);c.translate(x,y);c.rotate(Math.atan2(b-a,62));
        c.drawImage(cars[j?j%2:2],-46,-35,95,41);
        gold(c,1,-19,41,.26);
        if(j===0) {
          c.fillStyle='#ffe59d44';c.beginPath();c.moveTo(40,-10);c.lineTo(159,-4);c.lineTo(159,20);c.fill();
          gold(c,46,-10,61,.86);fx.star(c,45,-10,9,'#fff2b7');
        }
        if(j===6)gold(c,-41,-13,14,.95);
        c.restore();
      }
      for(var i=0;i<32;i++) {
        var p=(i*.618+t*.64)%1,px=front-33-p*430;
        if(px<0 || px>1620)continue;
        var py=height(px)+9+p*p*(15+42*fx.rand(i));
        (i%4?gold:blue)(c,px,py,4+fx.rand(i+6)*5,(1-p)*fx.ease((1620-px)/180));
      }
    };
  }
  function heavens(fx,photo) {
    var c=fx.buffer(1960,446);
    if(photo) {
      c.drawImage(photo,0,-175,1960,1960*photo.height/photo.width);
      c.fillStyle='#08133127';c.fillRect(0,0,1960,446);
    }
    // Fine brass marks engraved around the edge of the celestial sphere.
    c.save();c.translate(841,-482);c.scale(1.7,1);
    [803,819,844].forEach(function (r,i) {
      c.strokeStyle=i===1?'#aee5ff70':'#ffe0a875';c.lineWidth=i===1?.7:1.1;
      c.beginPath();c.arc(0,0,r,0,2*pi);c.stroke();
    });
    c.beginPath();
    for(var i=-100;i<=100;i++) {
      var a=i*pi/360,s=Math.sin(a),v=Math.cos(a),r=i%10?i%5?836:829:820;
      c.moveTo(s*844,v*844);c.lineTo(s*r,v*r);
    }
    c.lineWidth=.95;c.strokeStyle='#ffebba96';c.stroke();c.restore();
    for(i=1;i<360;i++) {
      var x=1959*fx.rand(i),y=430*fx.rand(i+61);
      if(i%11===0)fx.star(c,x,y,2+fx.rand(i)*4,'#ebf7ffdf');
      else {c.fillStyle=i%4?'#e6f8ffab':'#fff3cea6';c.fillRect(x,y,1.5,1.5);}
    }
    // The lower edge fades into the real light of the projector.
    c.globalCompositeOperation='destination-in';
    c.fillStyle=ramp(c,0,446,[[0,'#f7efe6'],[.55,'#f7efe6'],[.86,'#f7efe67e'],[1,'transparent']]);
    c.fillRect(0,0,1960,446);
    var g=c.createLinearGradient(0,0,1960,0);
    g.addColorStop(0,'#dae3fa78');g.addColorStop(.18,'#dae3fa');
    g.addColorStop(.68,'#dae3fa');g.addColorStop(.97,'transparent');
    c.fillStyle=g;c.fillRect(0,0,1960,446);
    c.globalCompositeOperation='destination-out';
    [[1040,285,51],[870,375,50],[939,323,38],[1334,384,52],[1602,361,168],[1687,229,75]].forEach(function (p) {
      var x=p[0],y=p[1],r=p[2],fade=c.createRadialGradient(x,y,r,x,y,r+65);
      fade.addColorStop(0,'#d4effa');fade.addColorStop(1,'transparent');
      c.fillStyle=fade;c.fillRect(x-r-65,y-r-65,2*r+130,2*r+130);
    });
    return c.canvas;
  }
  window.afOrrery=function (f,fx) {
    var c=f.c,photo,plate,blue=fx.halo('#81d5ff'),gold=fx.halo('#ffe8a4');
    var swim=whale(fx),rail=track(fx,blue,gold);
    // Follow the ceiling, then step around the ornament, hand and projection heads.
    var ceiling=new Path2D('M0 0 H1960 V242 Q1888 291 1822 305 L1817 279 1788 277 1801 217 1749 222 1755 186 1739 178 1706 204 1659 133 1636 138 1647 198 Q1489 148 1433 334 L1453 402 1393 410 1362 351 1330 332 1307 341 1283 369 1284 418 1040 433 1021 363 1031 330 C1108 344 1119 213 1025 238 Q989 247 980 287 L962 299 943 276 909 290 904 322 875 333 C807 327 804 413 847 426 L843 433 Q247 412 0 260 Z');
    var diagrams=[
      [[67,167],[130,114],[211,137],[248,80],[194,50],[130,114]],
      [[509,253],[568,216],[595,249],[651,227],[700,270],[735,266]],
      [[1128,167],[1179,227],[1263,238],[1360,177],[1284,169],[1236,161],[1179,227]]
    ];
    function chart(group,j,t) {
      var n=(t-.48*j)/.48;
      c.lineWidth=1.35;c.strokeStyle='#ffeabaac';
      for(var k=0;k<group.length;k++) {
        var d=fx.ease(n-k+.72);
        if(!d)break;
        var x=group[k][0],y=group[k][1];
        if(k) {
          var v=group[k-1];
          c.beginPath();c.moveTo(v[0],v[1]);c.lineTo(v[0]+d*(x-v[0]),v[1]+d*(y-v[1]));c.stroke();
        }
        var b=1+.16*Math.cos(2.1*t+k+j);
        gold(c,x,y,29*b,d*.85);
        fx.star(c,x,y,d*(k%2?5:8)*b,'#fff5d8');
      }
    }
    function ray(x,y,a,b) {
      var g=c.createLinearGradient(x,y,x,0);g.addColorStop(0,'#a8e5ff9c');g.addColorStop(1,'#649bff05');
      c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(a,0);c.lineTo(b,0);c.fill();
    }
    f.picture('nebula');
    return function render(u,p) {
      var img=f.picture('nebula');
      if(!plate || img!==photo) {photo=img;plate=heavens(fx,img);}
      c.save();c.clip(ceiling);c.globalAlpha=p*.96;c.drawImage(plate,0,0);
      for(var i=1;i<=63;i++) {
        var b=.5+.5*Math.sin(u*(1.3+fx.rand(i))+i),x=1810*fx.rand(i*33),y=415*fx.rand(i+21);
        (i%4?blue:gold)(c,x,y,3+9*b,b);
        if(i%4===0)fx.star(c,x,y,2+b*4,'#eafcff');
      }
      diagrams.forEach(function (group,j) { chart(group,j,u); });
      var cycle=(u+.001)%17,wx=1770-139*cycle;
      c.save();c.globalAlpha*=.92*fx.ease((cycle-1)/1.7)*fx.ease((16-cycle)/1.8);
      if(wx> -560 && wx<1610)swim(c,u,wx,201+32*Math.cos(cycle*.74),.9);
      c.restore();rail(c,u);
      c.globalCompositeOperation='screen';c.globalAlpha=p*(.22+.03*Math.cos(4*u));
      var drift=104*Math.sin(u*.48);
      ray(870,364,244+drift,484+drift);ray(870,364,503+drift,545+drift);
      ray(1034,267,1200-drift,1442-drift);ray(1034,267,1170-drift,1189-drift);
      c.restore();
      c.save();c.globalAlpha=p;
      blue(c,1038,282,120,.87);blue(c,869,377,87,.77);
      fx.star(c,1038,282,12,'#c2f4ff');fx.star(c,869,377,10,'#d6efff');
      gold(c,1340,622,39,.76);fx.star(c,1340,622,9,'#f9edd0');
      c.restore();
    };
  };
  window.afOrrery.whale=whale;
})();
