/* Lanterns above the bay. Every effect uses the same panorama coordinates
   as the docks and the water, separate from the moving cabin window. */
(function () {
  'use strict';
  var colors=[
    ['#ffab53','#fff0aa'],['#ec629a','#ffdbc1'],['#40ccf6','#ddfcff'],
    ['#967aff','#f7d3ff'],['#44ffd4','#dcffe3']
  ];
  // Cue time, position, span, colour, and the shape seen from the wheel.
  var cues=[
    [6.18,1325,285,104,0],[6.5,930,303,88,1],[6.62,1615,208,144,3,1],
    [7.32,1082,228,158,2,1],[7.53,1824,251,128,0,2],[7.76,526,218,120,1],
    [8.32,717,195,160,4],[8.43,1526,183,164,3,1],[8.45,1947,221,94,2],
    [8.64,1162,203,193,0,2],[8.87,1710,287,107,2],[8.97,900,269,79,1,1],
    [9.07,1162,203,96,1],[9.88,1417,266,107,1],[10.09,586,248,87,3,1],
    [10.24,831,199,155,0,2],[10.44,1762,184,133,4,1],[10.69,1140,236,116,2],
    [11.43,1443,190,171,0,2],[11.58,2092,247,106,1],[11.82,537,202,131,2],
    [12.06,1062,209,162,3,1],[12.21,931,297,84,4],[12.46,1259,296,86,1],
    [12.83,1837,258,104,3,1],[13.32,1150,210,174,0,2],[13.44,1150,209,91,1]
  ];
  function spark(fx,lights,s,index) {
    var x=s[1],y=s[2],radius=s[3],color=colors[s[4]],shine=lights[s[4]];
    var ring=s[5]===1,willow=s[5]===2,total=ring?74:willow?134:83,life=willow?2.36:1.8;
    var rays=[],water=[];
    // Stable directions remove frame-to-frame shimmer, including after a seek.
    for(var i=0;i<total;i++) {
      var seed=index*213+i+19,q=fx.rand(seed);
      var a=(i+.78*q)*fx.tau/total;
      var r=radius*(ring?.94+.09*q:.12+.92*Math.pow(q,.32));
      rays.push({x:r*Math.cos(a),y:r*Math.sin(a),z:fx.rand(seed+151),s:q});
    }
    for(i=1;i<=75;i++) {
      var d=fx.rand(i*4+index),w=fx.rand(i+102);
      water.push({x:(w-.5)*(48+113*d),y:539+157*d,w:2+14*fx.rand(i*6),d:d});
    }
    function shimmer(c,t,b) {
      var glints=new Path2D();
      for(var j=0;j<water.length;j++) {
        var p=water[j],u=Math.sin(t*4.6+j*2.4);
        var px=x+p.x+u*(4+6*p.d),py=p.y+1.7*Math.sin(j+t*4);
        if(px<360 || (px<1030 && py<652-px*.074) || (px>1810 && py>682) || u<-.65)continue;
        glints.rect(px,py,p.w*(.7+u*.28),1+p.d);
      }
      c.globalAlpha=b*.55;c.fillStyle=color[0];c.fill(glints);
      c.save();c.translate(x,607);c.scale(1,1.6);
      shine(c,0,0,64,b*.4);c.restore();
    }
    return function paint(c,t,strength) {
      var u=t-s[0];
      if(u<-.84 || u>life)return;
      var b=strength*fx.ease((life-u)/(.62*life));
      if(u<0) {
        if(s[3]<100)return;
        var progress=1+u/.84,h=y+(473-y)*Math.pow(1-progress,1.48);
        var px=x+Math.sin(progress*3.14)*15;
        c.globalAlpha=b*fx.ease(progress*6);
        c.strokeStyle=color[1];c.lineWidth=1.55;
        c.beginPath();c.moveTo(px,h);c.lineTo(px+3,h+48-24*progress);c.stroke();
        shine(c,px,h,24,.9);fx.star(c,px,h,4.7,'#fff1ce');return;
      }
      var v=1-Math.exp(-2.36*u),drag=willow?33:23;
      var lines=new Path2D(),tips=new Path2D(),trail=new Path2D(),stars=new Path2D();
      for(var i=0;i<rays.length;i++) {
        var r=rays[i],a=Math.max(0,u-(willow?.46:.22)*(.46+r.z));
        var z=1-Math.exp(-2.36*a),drift=drag*(.76+.57*r.z);
        var tx=x+r.x*v+6*u,ty=y+r.y*v+drift*u*u;
        var ax=x+r.x*z+6*a,ay=y+r.y*z+drift*a*a;
        // Reconstruct the curved trail from three samples of the same arc.
        var m=.5*(u+a),w=1-Math.exp(-2.36*m);
        var cx=2*(x+r.x*w+6*m)-.5*(tx+ax),cy=2*(y+r.y*w+drift*m*m)-.5*(ty+ay);
        var path=i%4?lines:trail;
        path.moveTo(ax,ay);path.quadraticCurveTo(cx,cy,tx,ty);
        if((r.z*3+u*3.25)%1<.76 || u<.46) {
          tips.moveTo(tx,ty);tips.lineTo(tx+.03*(ax-tx)+.08,ty+.03*(ay-ty));
        }
        var n=willow?8:4;
        for(var j=0;j<n;j++) {
          var k=(j+r.z)/n,q=1-k,offset=1.6*(j%3-1);
          if((r.s*79+j*.711+u*2.8)%1<.27)continue;
          var xx=q*q*ax+2*k*q*cx+k*k*tx+offset,yy=q*q*ay+2*k*q*cy+k*k*ty+offset;
          stars.rect(xx,yy,1+r.z,1+r.z);
        }
      }
      c.globalAlpha=b;c.lineCap='round';
      shine(c,x+5*u,y+14*u*u,radius*1.28,.41);
      shine(c,x,y,radius*.94,.94*fx.ease(1-u/.5));
      c.strokeStyle=color[0];c.lineWidth=6.4;c.globalAlpha=b*.13;c.stroke(lines);
      c.lineWidth=1.15;c.globalAlpha=b*(ring?.34:.66);c.stroke(lines);
      c.lineWidth=1.25;c.globalAlpha=b*.75;c.stroke(trail);
      c.lineWidth=14;c.globalAlpha=b*.075;c.stroke(tips);
      c.lineWidth=6;c.globalAlpha=b*.3;c.stroke(tips);
      c.strokeStyle=color[1];c.lineWidth=ring?2.8:2.1;c.globalAlpha=b;c.stroke(tips);
      c.fillStyle=color[1];c.globalAlpha=b*.87;c.fill(stars);
      shimmer(c,t,b);
    };
  }
  function vessel(fx,light) {
    var boat=fx.buffer(160,62);
    boat.fillStyle='#0d1934';boat.fill(new Path2D('M8 42 L135 36 153 32 128 54 29 54 Z'));
    boat.fillStyle='#bf8a67';boat.fillRect(19,30,109,13);boat.fillRect(32,18,80,13);boat.fillRect(43,10,31,8);
    boat.fillStyle='#f7d091';boat.fillRect(14,27,117,3);boat.fillRect(28,16,86,2);
    boat.fillStyle='#3b263c';boat.fillRect(20,31,108,9);boat.fillRect(33,19,79,7);
    for(var i=0;i<13;i++) {
      boat.fillStyle=i%4?'#ffe691':'#ffae70';boat.fillRect(23+i*8,32,5,6);
      if(i<10)boat.fillRect(35+i*7.6,20,5,5);
    }
    boat.strokeStyle='#ffb574';boat.lineWidth=1.6;
    boat.stroke(new Path2D('M11 42 L135 37 151 33 M38 19 V9 H99 V16 M85 16 V1'));
    light(boat,85,3,10,.88);light(boat,41,34,31,.44);light(boat,103,25,29,.45);
    return function move(c,t) {
      var x=893+t*25,y=612+2.2*Math.sin(1.5*t);
      c.save();c.translate(x,y);
      c.strokeStyle='#9fddff99';c.lineWidth=1.2;c.beginPath();
      for(var i=0;i<15;i++) {
        var p=(i*.618+t*.51)%1;
        c.moveTo(24-176*p,(i%5)*p*3);c.lineTo(33-167*p,(i%5)*p*3);
      }
      c.stroke();
      c.fillStyle='#ffbc627e';c.beginPath();
      for(i=0;i<38;i++) {
        var d=fx.rand(2*i+1);
        c.rect(fx.rand(i+47)*75-46+Math.sin(t*3+i)*4,5+d*51,2+fx.rand(i*4+7)*9,1.7);
      }
      c.fill();c.rotate(.011*Math.sin(t*2));c.drawImage(boat.canvas,-60,-38,114,44);light(c,-13,-18,53,.21);c.restore();
    };
  }
  window.afFestivalSky=function (f,fx) {
    var c=f.c,lights=colors.map(function (v) {return fx.halo(v[0]);});
    var paint=cues.map(function (s,i) {return spark(fx,lights,s,i);});
    var ship=vessel(fx,lights[0]),swim=window.afOrrery && window.afOrrery.whale(fx);
    f.picture('nightbay');
    return function midnight(t,magic) {
      var dark=fx.ease((t-3.4)/3.15)*fx.ease((17.8-t)/2.72),night=f.picture('nightbay');
      if(!dark)return;
      c.save();c.globalAlpha=dark;
      if(night) {
        c.drawImage(night,0,0,2449,1000);
        ship(c,t);
      } else {c.fillStyle='#08133e9e';c.fillRect(0,0,2449,1000);}
      c.save();c.globalCompositeOperation='lighter';
      for(var i=0;i<paint.length;i++)paint[i](c,t,dark);
      c.restore();
      if(magic && swim) {
        c.globalAlpha=magic*.93;
        var x=998-(t-9.52)*162,y=366+23*Math.sin((t-9.5)*2);
        for(i=1;i<=36;i++) {
          var u=(i*.618+t*.34)%1;
          lights[i%4?2:0](c,x+257+u*310,y+Math.sin(i)*u*65-27*u,5+fx.rand(i)*7,1-u);
        }
        swim(c,t,x,y,.72);
      }
      c.restore();
    };
  };
})();
