/* The sky beyond the apartment. Drawn in depth order, from moon to window seat. */
(function () {
  'use strict';
  var W=640,H=300,tau=Math.PI*2,cos=Math.cos,sin=Math.sin,round=Math.round;
  var ink='#110f29',honey='#ffae62',cream='#ffefbc',ice='#a4ecf7',lace='#f9ebec';
  function layer(w,h) {
    var el=document.createElement('canvas');
    el.width=w||W;el.height=h||H;return el.getContext('2d');
  }
  function random(seed) {
    return function () {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function box(c,f,x,y,w,h) {
    c.fillStyle=f;c.fillRect(round(x),round(y),round(w||1),round(h||1));
  }
  function oval(c,f,x,y,w,h) {
    c.beginPath();c.ellipse(x,y,w,h||w,0,0,tau);c.fillStyle=f;c.fill();
  }
  function glow(c,f,x,y,r) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,f);g.addColorStop(1,'transparent');box(c,g,x-r,y-r,2*r,2*r);
  }
  function tint(c,x,y,u,v,colors) {
    var g=c.createLinearGradient(x,y,u,v);
    colors.forEach(function (col,i) {g.addColorStop(i/(colors.length-1),col);});return g;
  }
  function path(c,f,points,w) {
    c.beginPath();c.moveTo(points[0],points[1]);
    for(var i=2;i<points.length;i+=6)c.bezierCurveTo(points[i],points[i+1],points[i+2],points[i+3],points[i+4],points[i+5]);
    if(w) {c.lineWidth=w;c.strokeStyle=f;c.stroke();}
    else {c.closePath();c.fillStyle=f;c.fill();}
  }
  function star(c,f,x,y,n) {
    box(c,f,x-n,y,2*n+1);box(c,f,x,y-n,1,2*n+1);
  }
  function sky() {
    var c=layer(),r=random(354);
    box(c,tint(c,0,0,0,211,['#0c163a','#273e86','#9260a2','#f59599','#ffcb91']),0,0,W,H);
    for(var i=0;i<740;i++) {
      var x=r()*W,y=r()*146;
      if(i%59===0)star(c,'#e9f1ff9a',x,y,2);
      else box(c,i%3?'#f2edfe66':'#f4e2ffaa',x,y);
    }
    glow(c,'#98ebffd1',221,46,85);glow(c,'#caeeff9a',221,46,40);
    oval(c,'#d8f6fd',221,46,18);
    for(i=0;i<65;i++) {
      var a=r()*tau,d=r()*16;
      oval(c,'#829aea16',221+d*cos(a),46+d*sin(a),r()*2);
    }
    for(i=0;i<225;i++) {
      y=52+102*r();x=W*r();
      box(c,i%3?'#ffacc734':'#ffe9da44',x,y,r()*73,1+r()*1.5);
    }
    return c.canvas;
  }
  function clouds(near) {
    var c=layer(W+132,180),r=random(near?38:23);
    var tones=near?['#ffa79f','#cc7ba1','#895295','#48417e']:['#e0aeef','#ab90db','#6862b2','#5d4795'];
    var banks=near?[[63,96,84],[217,131,38],[335,139,36],[524,148,35],[706,108,73]] :
      [[55,74,57],[146,90,47],[302,116,60],[458,55,45],[550,90,74],[699,84,56]];
    banks.forEach(function (p) {
      var g=tint(c,0,p[1]-p[2],0,p[1]+16,tones);
      for(var i=0;i<55;i++) {
        var x=(r()-.5)*3.15,w=p[2]*(.09+r()*.45),y=p[1]-(1-.51*x*x)*r()*p[2]*.63;
        oval(c,g,p[0]+x*p[2],y,w,w*.51);
        if(i%3===0)box(c,'#fad8e34a',p[0]+x*p[2]-w,y,2*w);
      }
      for(i=0;i<30;i++)box(c,i%4?tones[2]:tones[1],p[0]+r()*p[2]*4-p[2]*2,p[1]+r()*15,r()*24);
    });
    return c.canvas;
  }
  function city(c,r) {
    for(var i=0;i<3;i++) {
      for(var x=0;x<W;x+=w+1) {
        var w=8+round(r()*20),h=19+r()*52-i*9+Math.abs(320-x)*.09,y=243-h;
        box(c,['#815184','#432e67','#1a204b'][i],x,y,w,h+8);
        box(c,'#ffc4967f',x,y,w);box(c,'#ff7d9863',x,y,2,h);
        if(r()<.6)box(c,'#43234e',x+4,y-8,1,8);
        for(var j=2;j<h;j+=5)for(var k=3;k<w-2;k+=4) {
          if(r()>.4)box(c,[ice,'#ff8a56','#f3bf81','#a583dd'][round(3*r())],x+k,y+j,r()>.7?3:1,2);
        }
      }
      if(i===0) {
        // The same striped orange tower seen through the window at dinner.
        box(c,honey,454,130,1,27);box(c,'#f65c69',454,130,1,6);
        for(var n=0;n<76;n++) {
          var b=1+round(n*n*.0025);
          box(c,'#8a3455',454-b,150+n,2*b+1);
          box(c,n%10>4?honey:cream,454-b,150+n,2);box(c,honey,454+b,150+n);
          box(c,honey,454+sin(n*.51)*b,150+n);
        }
        box(c,cream,450,151,9,3);box(c,ink,446,177,17,6);box(c,honey,446,178,17,3);
        glow(c,'#ff9642cc',454,178,29);glow(c,'#ff4258bd',454,130,8);
      }
    }
    for(i=0;i<37;i++)glow(c,'#ff99794b',W*r(),211+29*r(),6+r()*15);
  }
  function frame() {
    var c=layer(),r=random(88),i,x,y;
    city(c,r);
    // Cool reflected streaks on the glass, behind both mullions and curtains.
    for(i=0;i<200;i++) {
      x=r()*W;y=r()*238;
      box(c,'#c4cfff39',x,y,1,3+r()*19);box(c,'#e9eaff67',x,y,1,2);
    }
    [94,541].forEach(function (x) {
      box(c,ink,x,0,11,244);box(c,'#754457',x+1,0,2,244);
      box(c,'#433563',x+7,0,3,244);box(c,'#af654b',x+6,0,1,244);
    });
    for(var d=-1;d<=1;d+=2) {
      c.save();
      if(d>0){c.translate(W,0);c.scale(-1,1);}
      box(c,ink,0,0,30,H);
      for(y=0;y<260;y++) {
        var half=33+.0019*(y-148)*(y-148);
        for(i=0;i<7;i++) {
          x=8+i*half/7;
          var g=tint(c,x,0,x+half/7,0,['#352144','#a75d66','#efa579','#693451']);
          box(c,g,x,y,2+half/7);
        }
      }
      box(c,ink,4,142,43,14);box(c,'#bb5736',5,144,41,10);box(c,honey,5,145,41);
      box(c,cream,5,151,41);
      c.restore();
    }
    box(c,ink,0,240,W,60);
    box(c,tint(c,0,240,0,260,['#eca378','#6a435a','#32182d']),0,242,W,17);
    for(i=0;i<420;i++)box(c,'#fca4705e',r()*W,242+r()*12,r()*40);
    box(c,'#c07458',0,257,W,2);box(c,'#543047',0,274,W,2);
    // A loose string of bulbs and a trailing pothos.
    for(x=0;x<W;x++) {
      y=13+8*cos(x*.014);
      box(c,ink,x,y,1,2);
      if(x%47===6) {
        box(c,ink,x-2,y,5,7);oval(c,'#ff8b4d',x,y+10,5,6);oval(c,cream,x,y+9,3,5);
        glow(c,'#ff9c4b9e',x,y+11,23);
      }
    }
    for(i=0;i<34;i++) {
      y=i*5;x=607+11*sin(y*.05);
      box(c,'#46432e',x,y,2,6);
      if(i%2===0) {
        var q=i%4?1:-1;
        path(c,i%3?'#365045':'#1d302e',[x,y,x+15*q,y-4,x+14*q,y+8,x+16*q,y+14,x+5*q,y+12,x+q,y+11,x,y]);
        path(c,'#c09a46',[x,y,x+8*q,y,x+9*q,y+6,x+14*q,y+10],1);
      }
    }
    // The orange lamp, a tiny reflection in its glass, and a stack of books.
    for(i=0;i<3;i++) {
      x=452+i*7;y=233-i*9;
      box(c,ink,x,y,76,10);box(c,i?'#964458':'#345278',x+1,y,71,8);
      box(c,'#f1b178',x+9,y+1,58,5);box(c,'#7b4354',x+9,y+3,57);
    }
    box(c,ink,541,235,36,9);box(c,'#a3492c',543,236,32,4);
    box(c,ink,545,201,28,34);box(c,honey,548,202,22,32);
    box(c,cream,553,206,12,25);box(c,'#b05830',558,203,2,32);
    for(i=0;i<10;i++)box(c,ink,541+i,201-i,36-2*i);
    glow(c,'#ff8537b0',559,219,52);
    return c.canvas;
  }
  // The whale's mouth curves down ahead of the little eye. The dorsal fin is
  // far aft. Only the peduncle and its flukes carry the full vertical stroke.
  function whale(c,t,nose) {
    var wave=sin(t*1.52),beat=sin(t*1.52-.87),y=98-8*wave;
    var bend=12*wave,tip=13+25*beat,fin=sin(t*1.52-1.3);
    c.save();c.translate(nose,y);c.rotate(.035+.043*cos(t*1.52));
    // Far pectoral fin and the far side of the flukes.
    path(c,'#254978',[124,13,128,25,149,29,178,35+fin*3,148,39+fin*4,129,28,118,22]);
    c.save();c.translate(351,tip);c.rotate(.23*wave);
    path(c,'#426ea0',[-8,0,8,-5,21,-18,47,-21+fin*6,30,-10,35,-6,26,1,16,4,2,6,-8,0]);
    path(c,'#95cfe1',[2,-4,11,-6,24,-17,47,-21+fin*6],1.7);c.restore();
    var hull=[1,-2,6,-7,41,-14,59,-22,63,-24,66,-20,77,-23,
      141,-35,192,-41,286,-24+bend,290,-24+bend,294,-27+bend,299,-26+bend,
      294,-22+bend,297,-21+bend,301,-19+bend,327,-9+bend,347,tip-11,365,tip,
      353,tip+10,328,tip+3,306,16+bend,260,13+bend,217,26,155,24,100,24,48,12,14,8,2,7,-3,2,1,-2];
    path(c,tint(c,0,-35,0,25,['#8ae0ee','#498acf','#265397','#173965','#13375c','#6184ad']),hull);
    c.save();c.clip();
    // Scattered pale and indigo mottling fixed to the animal's skin.
    var r=random(194);
    for(var i=0;i<730;i++) {
      var x=49+r()*301,k=Math.max(0,(x-211)/144);
      var b=-39+55*r()+k*(bend+(tip-bend)*k*k);
      box(c,i%3?'#9edff538':'#0e325533',x,b,1+3*r(),1+r());
    }
    path(c,'#acedff69',[5,-4,88,-30,213,-35,284,-19+bend,306,-17+bend,341,tip-11,365,tip],2);
    // A reflected peach edge across the throat and long ventral pleats.
    path(c,tint(c,0,-1,0,30,['#679cb8','#8aaecb','#ecbfd1']),[0,0,67,-8,68,12,189,19,218,23,255,12+bend,296,14+bend,328,16+bend,355,tip,364,tip+4,229,61,90,36,0,7]);
    for(i=0;i<8;i++) {
      path(c,'#29456e',[9,1.2+i*.8,46,-7+i*2.4,93+3*i,14+i*1.7,174+6*i,18+i*1.3],.9);
    }
    c.restore();
    path(c,ice,[2,-3,20,-9,39,-14,59,-22,63,-24,66,-20,77,-23,141,-35,192,-41,286,-24+bend],1.6);
    path(c,'#ccf6f3',[285,-24+bend,292,-24+bend,294,-27+bend,299,-26+bend],1.1);
    path(c,'#0e2443',[1,-1,28,-7,51,-12,64,-12,77,-12,76,-7,83,-5],2.2);
    path(c,'#7ac1d8',[4,1,32,-5,63,-15,74,-9],1);
    oval(c,'#174771',87,-4,5,3);oval(c,ink,87,-4,2.5,2);box(c,cream,86,-5,2);
    // The near fluke banks a little later than the tail stock.
    c.save();c.translate(351,tip);c.rotate(.23*wave);
    path(c,tint(c,6,5,36,34,['#255182','#457cb1','#8fd3de']),[-14,-3,9,-4,25,2,42,27+6*fin,45,32+6*fin,48,34+6*fin,51,35+6*fin,24,32+6*fin,8,7,-14,-3]);
    path(c,ice,[-7,0,12,10,21,28+6*fin,50,35+6*fin],1.5);c.restore();
    c.save();c.translate(117,12);c.rotate(-.12*fin);
    path(c,'#1c395b85',[0,0,18,0,26,18,55,22,26,23,12,14,0,0]);
    path(c,tint(c,12,1,7,20,['#1c4475','#4286b6','#c5edf0']),[-1,1,15,-3,24,11,56,24,39,24,12,19,-1,1]);
    path(c,'#d0f9ee',[0,2,14,20,41,25,55,24],1.8);c.restore();
    // Pinpricks of moonlight carried along by the wake.
    for(i=0;i<60;i++) {
      var age=(t*.34+i*.31)%1;
      x=274+111*age+i%9*3;
      b=28+12*sin(i*2+age*4)+bend+age*(tip-12);
      c.globalAlpha=.88*sin(age*Math.PI);
      if(i%13===0)star(c,ice,x,b,2);else box(c,ice,x,b);
    }
    c.restore();
  }
  function observer(c,t) {
    var gaze=smooth((t-.1)/1.1)*(1-smooth((t-9)/1.5)),lift=smooth((t-9.35)/1.35);
    var navy='#13204c',blue='#2851a0',aqua='#469bd2';
    c.save();c.translate(134,229);
    // The same blue room-mate, seen in profile. Her shoulder stays on the
    // sill as her chin tips up and the blue curls settle under gravity.
    path(c,ink,[-36,66,-39,38,-20,5,-5,4,14,2,35,22,40,73,-4,83,-28,76,-36,66]);
    path(c,navy,[-30,66,-34,42,-19,8,0,5,16,5,31,19,37,71,2,79,-29,72,-30,66]);
    path(c,'#d3d2ee',[-4,9,13,15,16,40,22,72,29,72,32,72,35,71,34,27,18,9,-4,9]);
    for(var i=-3;i<=3;i++) {
      var b=sin(t*1.4+i)*2;
      var x=i*5-10,end=59-Math.abs(i)*6;
      path(c,tint(c,0,0,0,60,[navy,blue,aqua]),[x,-24,x-7,-1,x+6,9,x-3+b,24,x-11,30,x-15,end,x-3,end-1,x-14,end-12,x+12,27,x+8,-12]);
    }
    // A separate hand lifts the empty bowl at the end of the crossing.
    c.save();c.translate(59,29-13*lift);
    oval(c,ink,0,0,24,7);oval(c,lace,0,1,23,6);
    path(c,'#b9c3e4',[-24,0,-18,22,16,24,24,0,6,7,-8,7,-24,0]);
    oval(c,'#f7deb5',0,0,16,3);oval(c,blue,0,10,5,3);box(c,blue,4,7,4,2);
    if(lift>.1)oval(c,'#fff3cb',4,-1,5*lift,2*lift);
    box(c,'#7f8eba',-10,15,20,3);
    c.restore();
    path(c,ink,[-1,22,0,38,21,58-7*lift,43,47-13*lift,47,39-13*lift,38,30-13*lift,28,28-13*lift,23,24,-1,11,-1,22]);
    path(c,blue,[0,22,4,38,25,55-7*lift,41,45-13*lift,41,38-13*lift,34,30-13*lift,30,31-13*lift,25,27,-1,12,0,22]);
    oval(c,'#ffcbaf',45,36-13*lift,10,7);
    oval(c,'#ffded0',44,31-13*lift,6,3);box(c,'#e59086',51,37-13*lift,4);
    for(i=0;i<4;i++)oval(c,lace,29+3*i,30+4*i-13*lift,5,5);
    c.rotate(-.40*gaze);c.translate(0,-18);
    var hair=tint(c,0,-31,0,25,['#457bc7','#153a82',navy]);
    oval(c,ink,-1,0,35,32);oval(c,hair,-1,0,34,31);
    oval(c,'#bb605b',10,5,24,23);oval(c,'#ffddbe',11,4,23,23);
    oval(c,'#ff9d95',20,13,5,2);
    if(t>1.9 && t<2.04 || t>8.03 && t<8.17)path(c,ink,[18,5,22,7,26,8,30,4],2);
    else {
      oval(c,ink,24,4,4.7,7.2);oval(c,blue,25,5,3.7,5);
      box(c,aqua,23,6,5,2);box(c,lace,24,-1,3,3);box(c,lace,23,6,2);
      path(c,ink,[17,-2,19,-4,27,-6,31,-5],2);
    }
    path(c,'#ad5160',[29,15,30,14,31,14,32,14],1.5);
    path(c,hair,[-22,-21,-8,-39,26,-31,33,-4,26,-6,19,-11,17,-18,17,-8,10,2,5,6,6,19,12,28,16,30,7,30,-1,24,-4,16,-12,27,-22,31,-30,29,-19,19,-29,-2,-22,-21]);
    path(c,ice,[-16,-26,6,-36,27,-23,32,-7],1.6);
    path(c,'#608eda',[-16,-6,-11,-9,-6,-16,-5,-20],2);
    path(c,aqua,[1,-29,-8,-57,-34,-33,-19,-29],4);
    path(c,navy,[0,-28,-8,-52,-33,-33,-18,-28],2);
    for(i=0;i<9;i++) {
      x=-27+i*2.3;b=-5-4.4*i+.19*i*i;
      oval(c,'#8ca3d1',x,b,5,5);oval(c,lace,x,b-2,4,4);
    }
    for(i=-1;i<=1;i+=2) {
      oval(c,navy,-23+6*i,-2,7,7);oval(c,aqua,-23+6*i,-3,5,5);
      box(c,ice,-24+6*i,-6,3);
    }
    oval(c,blue,-23,-3,4);star(c,ice,-23,-4,2);
    c.restore();
  }
  function smooth(x) {
    x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);
  }
  window.afWhale=function (canvas) {
    canvas.width=W;canvas.height=H;
    var c=canvas.getContext('2d'),back=sky(),far=clouds(false),near=clouds(true),glass=frame();
    c.imageSmoothingEnabled=false;
    return function (age,still,page) {
      var t=still ? [4.75,8.7,12][page||0] : Math.min(age,12);
      var nose=356-48*t-3.3*Math.pow(Math.max(0,t-5),2);
      c.drawImage(back,0,0);c.drawImage(far,-120+round(t*1.6),15);
      whale(c,t,nose);
      c.drawImage(near,-86+round(t*5),65);
      c.drawImage(glass,0,0);
      for(var i=0;i<54;i++) {
        var x=63+(i*191)%513,y=(i*71+t*(18+i%5*9))%225;
        box(c,'#d6e6ff45',x,y,1,2+i%4);
      }
      observer(c,t);
      return !still && age>=12;
    };
  };
}());
