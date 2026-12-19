/* Side B. The space bar is just the right length for two front paws. */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,round=Math.round;
  var ink='#150e25',coat='#242039',fur='#383053',warm='#be7160',sun='#ffc173';
  function ease(x) {
    x=Math.max(0,Math.min(1,x));
    return x*x*(3-2*x);
  }
  function oval(c,f,x,y,w,h) {
    c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h||w,0,0,Math.PI*2);c.fill();
  }
  function line(c,f,x,y,u,v,w) {
    c.strokeStyle=f;c.lineWidth=w||1;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function shade(c,x,y,u,v,colors) {
    var g=c.createLinearGradient(x,y,u,v);
    colors.forEach(function(f,i){g.addColorStop(i/(colors.length-1),f);});
    return g;
  }
  function tail(c,t,lift,awake) {
    // A fixed length, with a bend that runs down to the apricot tip.
    var x=46,y=-18-lift*26,points=[];
    for(var i=0;i<=26;i++) {
      var p=i/26,a=.42+sin(p*5)*.73+sin(t*2-4*p)*p*p*(.18+.53*awake);
      points.push([x,y]);
      a-=lift*(1.43+.48*sin(p*4.9)+1.6*ease((p-.64)*3));
      x+=2.62*cos(a);y+=2.62*sin(a);
    }
    function trace(f,w,dy,start,end) {
      c.beginPath();
      for(var j=start;j<=end;j++)c.lineTo(points[j][0],points[j][1]+dy);
      c.strokeStyle=f;c.lineWidth=w;c.stroke();
    }
    trace(ink,12,1,0,26);trace('#503553',10,-1,0,25);
    trace(coat,8,0,0,25);trace('#292039',5,1,0,25);
    trace('#ce8e76',8,0,23,26);trace('#ffd589',3,-2,23,26);
  }
  function body(c,t,lift) {
    var hip=-48-22*lift+sin(t*2.2),chest=-39+9*lift;
    var fill=shade(c,22,hip,26,6,['#775069','#403254',coat,'#221932',ink]);
    c.beginPath();c.moveTo(-39,-6);
    c.quadraticCurveTo(-37,chest-4,-18,chest);
    c.bezierCurveTo(3,chest+1,5,hip,30,hip);
    c.bezierCurveTo(58,hip,64,-12,51,0);
    c.quadraticCurveTo(44,6,21,4);
    c.quadraticCurveTo(19,3,20,-5-19*lift);
    c.bezierCurveTo(8,-2-17*lift,-11,8,-39,-6);
    c.strokeStyle=ink;c.lineWidth=2;c.stroke();
    c.fillStyle=fill;c.fill();
    // Warm light on the back and a cool rim towards the rain window.
    c.beginPath();c.moveTo(-21,chest);
    c.bezierCurveTo(3,chest+1,5,hip,30,hip);
    c.bezierCurveTo(46,hip,53,hip+14,56,hip+26);
    c.strokeStyle=shade(c,0,0,56,0,[sun,'#f39e66','#d0767c','#a5629a']);c.lineWidth=1.6;c.stroke();
    for(var i=1;i<=11;i++) {
      var x=21+i*2,y=hip+1+(i-5)*(i-5)*.13;
      line(c,i%2?'#ed977c88':'#ffb26946',x,y,x-3,y+2);
    }
    var knee=-18-16*lift;
    c.fillStyle=shade(c,25,knee-16,34,2,['#59415d','#302640',coat,ink]);
    c.beginPath();c.moveTo(20,knee+9);
    c.bezierCurveTo(4,knee-17,40,knee-27,49,knee);
    c.quadraticCurveTo(49,knee+6,51,-3);
    c.quadraticCurveTo(47,7,26,4);
    c.bezierCurveTo(16,3,21,-4,31,-4);c.fill();
    c.beginPath();c.moveTo(16,knee-2);
    c.quadraticCurveTo(17,knee-13,32,knee-14);
    c.strokeStyle='#906279';c.lineWidth=1.2;c.stroke();
    oval(c,coat,33,0,14,5);oval(c,'#4c365b',27,-1,7,4);
    line(c,'#dfa592',22,2,25,2);line(c,'#dfa592',27,2,29,2);
  }
  function paw(c,x,y,u,v) {
    line(c,'#19132b',x,y,u,v,15);line(c,'#302643',x,y,u,v,13);
    line(c,'#76506a',x-4,y-3,u-4,v-4,1.5);
    oval(c,ink,u,v+1,10,5);oval(c,fur,u,v,9,5);
    oval(c,'#ad827e',u-3,v+2,6,2.5);
    for(var i=-6;i<=0;i+=3)line(c,'#583746',u+i,v+1,u+i+1,v+4);
    line(c,sun,u-8,v-2,u-5,v-4);
  }
  function ear(c,side,bend) {
    c.save();c.scale(side,1);c.translate(13,-10);c.rotate(bend);
    c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(-4,-10,7,-16);
    c.quadraticCurveTo(10,-16,7,7);c.closePath();
    c.fillStyle=coat;c.fill();
    c.strokeStyle=side<0?sun:'#ec907f';c.lineWidth=1.3;c.stroke();
    c.beginPath();c.moveTo(-4,0);c.lineTo(5,-11);c.lineTo(5,3);
    c.fillStyle='#c4757b';c.fill();
    line(c,'#ffb799',4,-7,3,-4);line(c,'#753851',4,-2,2,-1);
    c.restore();
  }
  function face(c,t,open,yawn,twitch) {
    ear(c,-1,.14+twitch);ear(c,1,.12+.07*sin(t*2.2));
    c.fillStyle=shade(c,-14,-17,4,13,['#935966','#403250',coat,'#1c192f']);
    c.beginPath();c.moveTo(-21,-1);
    c.bezierCurveTo(-20,-21,17,-22,21,-3);
    c.lineTo(23,4);c.lineTo(20,4);c.lineTo(22,7);
    c.bezierCurveTo(12,18,-13,18,-22,6);
    c.lineTo(-20,5);c.lineTo(-23,4);c.closePath();c.fill();
    c.beginPath();c.moveTo(-20,-5);c.quadraticCurveTo(-12,-19,6,-15);
    c.strokeStyle=warm;c.lineWidth=1.5;c.stroke();
    for(var i=-1;i<=1;i+=2) {
      var x=i*10-.8;
      if(open>.13) {
        oval(c,ink,x,1,5.5,6.5*open);
        oval(c,'#ffb658',x,1,4.8,5*open);
        oval(c,'#ffe199',x,1+2*open,4,2.3*open);
        oval(c,ink,x,1,2.1,4.8*open);
        oval(c,'#fff3ca',x-2,1-2*open,1.4,1.4*open);
      } else {
        c.beginPath();c.moveTo(x-4,1);c.quadraticCurveTo(x,4.5,x+4,1);
        c.strokeStyle='#c59692';c.lineWidth=1.4;c.stroke();
      }
      line(c,'#a9717a9c',i*13,6,i*16,6);
      line(c,'#e9bcabbd',i*16,7,i*27,4);
      line(c,'#e9bcabbd',i*15,9,i*26,10);
    }
    oval(c,'#d98685',-.5,5,2.4,1.4);
    if(yawn>.12) {
      oval(c,ink,0,9,3.4,4.3*yawn);
      oval(c,'#ed9192',0,9+2*yawn,2.5,1.6*yawn);
    } else {
      line(c,'#caa5a3',-.5,7,-3,8);line(c,'#caa5a3',-.5,7,2,8);
    }
  }
  function collar(c,x,y,swing) {
    c.beginPath();c.moveTo(x-10,y-3);c.quadraticCurveTo(x-3,y+3,x+20,y-6);
    c.lineWidth=8;c.strokeStyle=ink;c.stroke();
    c.lineWidth=6;c.strokeStyle='#ad233b';c.stroke();
    c.lineWidth=2;c.strokeStyle='#ff624c';c.stroke();
    x+=12+swing;y+=2;
    oval(c,'#683434',x,y,5.5);oval(c,'#cb6f2d',x,y,4.7);
    oval(c,'#ffbf44',x,y-1,4);
    line(c,'#753437',x-4,y,x+4,y);oval(c,'#732f29',x,y+1,1.3);
    oval(c,'#fff4ac',x-1.5,y-2,1.6);
  }
  // The same cat, sitting at the kerb or turning away up the alley. Its feet,
  // tail, bell and head follow different phases of the step.
  window.afStreetcat=function (c,t,p,pet) {
    var up=ease(p),turn=ease(p*7),stride=p*34,step=sin(stride),run=p>.105;
    var x=697+30*ease(p*3),y=363-118*up,scale=.71-.48*p;
    var blink=Math.max(0,1-Math.abs(t%4.23-3.91)*9);
    var breath=.85*sin(t*2.47),bob=run?Math.abs(step)*4:0;
    c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
    oval(c,'#15132968',-5,.4,42,5.8);oval(c,'#1b152abe',-2,.2,24,4.8);
    // Rainwater picks up broken amber highlights just below its paws.
    c.save();c.globalAlpha=.32*(1-turn);
    for(var j=0;j<7;j++) {
      var u=j/7;
      oval(c,j%3?'#1a102b':'#e88846',-3+4*sin(t*2+j*5),5+j*3.6,13-u*8,1.22);
    }
    c.restore();
    c.translate(0,-bob);c.rotate(.037*step*turn);
    for(var d=-1;d<=1;d+=2) {
      var toe=turn*step*d;
      line(c,ink,10*d,-15,8*d,-5+6*toe,10);
      oval(c,coat,14*d,-11,8+2*(1-turn),9);
      oval(c,'#644762',8*d,-3+5*toe,5,3);
    }
    var tilt=.13*sin(t*1.7)+turn*.08;
    c.fillStyle=shade(c,-19,-28,20,-14,['#be6d58','#573452',coat,'#19132b','#444474']);
    c.beginPath();c.moveTo(-12,-36);
    c.bezierCurveTo(-17,-29,-25,-10,-15,-6);
    c.quadraticCurveTo(0,1,17,-8);c.quadraticCurveTo(22,-23,12,-36);
    c.closePath();c.fill();
    if(!run) {
      for(d=-1;d<=1;d+=2) {
        line(c,ink,8*d,-20,7*d,-4,10);
        line(c,'#40324e',8*d,-21,7*d,-5,7);
        oval(c,coat,8*d,-3,7,4);oval(c,'#eac6ae',8*d,-1,5.2,1.65);
        line(c,'#805663',8*d,-2,8*d,0,.75);
      }
    }
    // Continuous arc length along the tail, with the tip lagging behind.
    var tx=run?0:-14,ty=-9,trace=new Path2D();
    trace.moveTo(tx,ty);
    for(var i=0;i<25;i++) {
      var s=i/24,a=run ? 1.52+.53*sin(s*6-stride*.22) : 2.1+cos(s*3.55-1)+.57*s*sin(t*2.4-s*2);
      var xx=tx+cos(a)*2.09,yy=ty-sin(a)*2.09;
      trace.lineTo(xx,yy);tx=xx;ty=yy;
    }
    function drawTail() {
      c.strokeStyle='#cf866b';c.lineWidth=7.7;c.stroke(trace);
      c.strokeStyle=coat;c.lineWidth=6.5;c.stroke(trace);
      oval(c,'#ecad82',tx,ty,3.6,3.5);
    }
    if(!run)drawTail();
    c.save();c.translate((run?3*step:0)+4*sin(turn*Math.PI),-44+breath+turn*6);
    c.scale(1-.38*sin(turn*Math.PI),1);c.rotate(tilt+(pet?-.26:0));
    if(run) {
      line(c,'#ba3c45',-12,13,12,14,5);
      ear(c,-1,.21);ear(c,1,.15);
      oval(c,coat,0,0,21,16);oval(c,'#393057',-3,-6,14,7);
    } else {
      collar(c,-4,14,1.1*sin(t*4));face(c,t,pet ? .04 : 1-blink,0,.23*Math.pow(Math.max(0,sin(t*2.3)),18));
      oval(c,'#fff2ad',7.5,14,1.2);
    }
    c.restore();
    if(run)drawTail();
    if(!run) {
      var tick=sin(3.3*t);
      c.save();c.translate(26,-65+2.4*tick);c.rotate(.18);
      if(pet) {
        c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-18,-2,-5,-11,0,-4);
        c.bezierCurveTo(6,-12,17,-1,0,8);c.fillStyle='#ff898a';c.fill();
        oval(c,'#ffe6bd',-4,-3,1.7);
      } else {
        // Two little sound strokes lead the eye down to the actual collar bell.
        c.globalAlpha=.72+.24*tick;
        for(j=0;j<2;j++) {
          c.strokeStyle=j?'#ffbd56':'#fff4ad';c.lineWidth=2.6;
          c.beginPath();c.arc(0,0,8+7*j,-1.26,.006);c.stroke();
        }
      }
      c.restore();
    }
    c.restore();
  };
  window.afHousecat=function(c,t,age,still) {
    if(age==null)age=Infinity;
    var awake=ease(age/.37)*ease((5.6-age)/.64);
    var stretch=ease((age-.85)/1.03)*ease((3.2-age)/.84);
    var yawn=ease((age-1.37)/.42)*ease((2.66-age)/.56);
    var blink=ease((age-3.8)/.09)*ease((4.07-age)/.13);
    if(still) {
      t=0;awake=age<5.6?1:0;stretch=yawn=blink=0;
    }
    var reach=round(17*stretch),chin=round(20*awake-16*stretch);
    var headX=-32-round(11*stretch),headY=-15-chin+.55*sin(t*2.2);
    var twitch=.24*Math.pow(Math.max(0,sin(t*1.3)),26);
    c.save();c.translate(699,298);c.lineCap='round';c.lineJoin='round';
    oval(c,'#270f3c70',4,-3,75,15);
    oval(c,'#220e27ae',8,0,61,10);
    tail(c,t,stretch,awake);
    paw(c,-27,-12,-47-reach,-1);
    body(c,t,stretch);
    paw(c,-9,-14,-25-reach,3);
    collar(c,headX,headY+14+2*awake,awake*sin(t*4)*1.6);
    c.translate(headX,headY);c.rotate(-.14+.18*awake+.04*awake*sin(t*2));
    face(c,t,awake*(1-yawn)*(1-blink),yawn,twitch);
    c.restore();
  };
}());
