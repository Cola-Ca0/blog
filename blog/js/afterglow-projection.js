/* The projector. Camera framing and moving layers share coordinates with the plates.
   Every effect is a function of score time, including when seeking backwards. */
(function () {
  'use strict';
  var W=1672,H=941,tau=2*Math.PI,sin=Math.sin,cos=Math.cos,exp=Math.exp;
  function unit(n) {return n-Math.floor(n);}
  function seed(n) {return unit(sin(n*7.143+17.11)*34263.18);}
  function limit(x,a,b) {return Math.min(b,Math.max(x,a));}
  function ease(x) {x=limit(x,0,1);return x*x*(3-2*x);}
  function stroke(c,a,b,x,y,col,size) {
    c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.lineWidth=size;c.strokeStyle=col;c.stroke();
  }
  function light(c,x,y,r,color,alpha) {
    if(alpha<.008||r<=0)return;
    var g=c.createRadialGradient(x,y,0,x,y,r),a=c.globalAlpha;
    g.addColorStop(0,color);g.addColorStop(.24,color+'92');g.addColorStop(1,color+'00');
    c.globalAlpha=a*Math.min(alpha,1);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=a;
  }
  function star(c,x,y,size,col) {
    if(size<.8)return;
    c.beginPath();c.moveTo(x,y-size);c.lineTo(x+.16*size,y-.16*size);
    c.lineTo(x+.87*size,y);c.lineTo(x+.16*size,y+.16*size);
    c.lineTo(x,y+size);c.lineTo(x-.16*size,y+.16*size);
    c.lineTo(x-.87*size,y);c.lineTo(x-.16*size,y-.16*size);
    c.closePath();c.fillStyle=col;c.fill();
  }
  function water(c,t,x,y,w,h,gold) {
    var a=c.globalAlpha;
    for(var i=1;i<=84;i++) {
      var v=seed(i+174),r=seed(i+832),u=unit(t*(.34+.71*r)+r*17);
      var xx=x+w*(.34+v*.66)*((seed(i)-.5)+.09*sin(t*1.62+i)),yy=y+h*v;
      c.globalAlpha=a*(.3+.64*r)*sin(u*Math.PI);
      c.fillStyle=gold?'#fff8c9':'#bcf3fe';c.fillRect(xx,yy,(.6+4*u+5*r)*(.5+v),.9+v*r);
      if(i%8===0)star(c,xx,yy,5.8*sin(u*Math.PI),gold?'#fff8cf':'#defbfa');
    }
    c.globalAlpha=a;
  }
  function sky(c,t,width,height) {
    for(var i=1;i<=93;i++) {
      var m=Math.pow(.5+.5*cos(t*(.73+seed(i*9))+i*1.37),7);
      if(m<.04)continue;
      var x=width*seed(3*i+9),y=height*seed(i+11),r=seed(i)*m;
      if(i%5===0)light(c,x,y,12,'#99c8fe',r*.48);
      star(c,x,y,1+r*4.5,i%3?'#d4eaff':'#ffecbf');
    }
  }
  function meteor(c,t,time,dx,dy,duration) {
    var z=(t-time)/duration;
    if(z<0||z>1)return;
    var x=dx-454*z,y=dy+168*z,a=c.globalAlpha;
    c.globalAlpha=a*Math.pow(sin(Math.PI*z),.76);
    var tail=c.createLinearGradient(x,y,x+236,y-87);
    tail.addColorStop(0,'#fcf7d3');tail.addColorStop(.24,'#a1dcffa0');tail.addColorStop(1,'#5ba0e000');
    stroke(c,x,y,x+236,y-87,tail,2);light(c,x,y,24,'#b9e8fc',.56);star(c,x,y,6,'#fff6db');
    c.globalAlpha=a;
  }

  // Real notes from the current bar sit on the curved third staff.
  function paper(c,t,pulse) {
    var notes=pulse.notes,bars=pulse.bars;
    if(!notes.length||!bars)return;
    var bar=0;
    while(bar<7 && t>=bars[bar+1])bar++;
    var group=notes.filter(function (n) {return n[0]>=bars[bar]&&n[0]<bars[bar+1];});
    var steps=[0,0,1,1,2,3,3,4,4,5,5,6];
    c.save();
    group.forEach(function (note,i) {
      var m=note[1]-60,r=i/Math.max(1,group.length-1);
      var step=7*Math.floor(m/12)+steps[(m+12)%12],height=(step-2)*2.24;
      var x=260+81*r-.31*height,y=424-6*r+9*r*r-height;
      var hit=t>=note[0]?exp((note[0]-t)*4.7):0;
      var col=hit>.41?'#fff3ba':'#713e3c';
      light(c,x,y,25,'#ffcb62',hit*.95);
      c.save();c.translate(x,y);c.transform(1,0,.31,1,0,0);
      if(step<=0)stroke(c,-5,step*2.24,5,step*2.24,col,1.12);
      if(m===8) {
        c.fillStyle=col;c.font='10px serif';c.fillText('♯',-10,3);
      }
      c.beginPath();c.ellipse(0,0,3.5,2.37,-.32,0,tau);c.fillStyle=col;c.fill();
      var side=step>=6?-1:1;
      stroke(c,3*side,0,3*side,-15*side,col,1.1);c.restore();
      if(hit>.1)star(c,x-5,y-13-14*(1-hit),4*hit,'#fff2ad');
    });
    c.restore();
    // The five opening notes leave through the window and become light on the sea.
    var alpha=c.globalAlpha;
    for(var j=0;j<5;j++) {
      var u=limit((t-notes[j][0]-2.51)/5.43,0,1);
      if(!u||u===1)continue;
      var sx=260+j*20,sy=423-(notes[j][1]-60)*1.35;
      var turn=sin(Math.PI*u),x=sx+(785-sx)*u+9*sin(13*u+j)*turn;
      var y=sy-(sy-397)*u-turn*(129+j*25+41*cos(u*7+j*.13));
      c.globalAlpha=alpha*ease(u*5)*ease((1-u)*4);
      light(c,x,y,27,'#ffcb68',.63);star(c,x,y,5,'#fff4c3');
      for(var k=1;k<11;k++) {
        c.globalAlpha*=.832;
        var a=limit(u-k*.005,0,1),s=sin(Math.PI*a);
        c.fillStyle='#ffedb4';
        c.fillRect(sx+(785-sx)*a+9*sin(13*a+j)*s,sy-(sy-397)*a-s*(129+j*25+41*cos(a*7+j*.13)),2,2);
      }
    }
    c.globalAlpha=alpha;
  }
  function room(c,t,p) {
    var a=c.globalAlpha;
    light(c,787,368,163,'#ffe9b5',.18+.055*sin(t*.69));
    water(c,t,787,385,98,63,true);
    // Fine suspended dust catches the slanted light from the windows.
    for(var i=1;i<=117;i++) {
      var z=seed(i+153),u=unit(t*(.009+.038*z)+seed(71+i));
      var x=76+791*seed(15+i)+28*sin(t*(.39+z*.3)+i)-58*u;
      var y=89+657*u+18*cos(i+t*.51);
      c.globalAlpha=a*sin(Math.PI*u)*(.46+.44*sin(t*(.66+z*.9)+i*7));
      if(z>.88)light(c,x,y,7*z,'#ffe9ac',.74);
      c.fillStyle='#fff0bd';c.beginPath();c.arc(x,y,.48+z*1.52,0,tau);c.fill();
    }
    c.globalAlpha=a;
    light(c,486+110*sin(t*.35),205,195,'#ffbd59',.063+.032*sin(t));
    light(c,1208,99,54,'#ffc269',.12+p.heat*.16);
    paper(c,t,p);
    // A reflected highlight travels across the polished fallboard at each attack.
    light(c,295+limit(p.midi-55,0,28)*12,709-(p.midi-55)*3.1,48,'#ffcf7c',.22*p.heat);
  }
  var glass=new Path2D('M38 90Q40 19 111 25L1189 173Q1242 180 1230 246L1204 310L1226 353L1224 422L1203 466L1206 499Q1143 521 1152 572L1122 624L99 670Q37 672 38 595Z');
  function compartment(c,t,p) {
    var a=c.globalAlpha;
    c.save();c.clip(glass);
    sky(c,t,963,384);
    water(c,t,305,498,214,149,false);
    meteor(c,t,3.65,869,63,1.45);meteor(c,t,15.24,727,92,1.7);
    // Shore lights, bridge posts and the glass are at different depths.
    for(var i=0;i<34;i++) {
      var x=1420*unit(seed(i*3)-t*(.016+seed(i)*.011));
      var y=491+seed(142+i)*16-.016*x;
      if(x>1000)continue;
      c.globalAlpha=a*(.18+.61*seed(i))*ease(x/180)*ease((1000-x)/236);
      light(c,x,y,7,'#ffb358',.75);
      c.fillStyle='#ffe5ac';c.fillRect(x,y,4,1.7);
      c.globalAlpha*=.45;c.fillRect(x+sin(t*3+i),y+10+seed(i)*14,2,9+10*sin(i+t*4));
    }
    for(i=0;i<2;i++) {
      var u=unit((t+.14*i)/4.71),post=1800-2340*u;
      var k=.95+post*.00015;
      c.globalAlpha=a*(i?.24:.4);
      stroke(c,post-21,-21,post+28,741,'#061326',i?6:19*k);
      if(!i) {
        stroke(c,post-46,394,post+51,382,'#091735',8);
        c.globalAlpha=.69*a;
        light(c,post+27,395,83,'#ffb65d',.49);
        light(c,post+27,395,20,'#ffcb80',.92);c.fillStyle='#ffedb4';c.fillRect(post+19,392,16,6);
      }
    }
    c.globalAlpha=a;
    // Water runs along glass, with short pauses at beads and a thin wake above.
    for(i=1;i<=68;i++) {
      var v=unit(t*(.021+.078*seed(2*i+154))+seed(9*i));
      var drop=seed(i+466),d=Math.pow(v-.013*(sin(v*62+i)-sin(i)),2);
      x=68+1091*seed(i)-d*26+1.4*sin(i+12*v);
      y=80+357*seed(i*7)+d*345;
      c.globalAlpha=a*(.08+.58*drop)*sin(Math.PI*v);
      stroke(c,x,y,x+2.1*drop,y-4-24*drop,'#b6e8fe67',.7+drop);
      c.fillStyle='#103b67';c.beginPath();c.ellipse(x,y,.9+drop,1.6+drop*1.1,.1,0,tau);c.fill();
      c.fillStyle='#d4f3fe';c.fillRect(x-1,y+1,1.3,1.28);
    }
    c.restore();
    var lamp=exp(-Math.pow((unit(t/4.71)-.186)*16,2));
    light(c,1462,161,118,'#ffcb6e',.18+.08*cos(t*1.3));
    light(c,1030,222,72,'#ffdca6',.14+.057*sin(t*1.61));
    light(c,1288,427,282,'#ffa868',lamp*.19);
    light(c,1329,525,36,'#ffdf92',p.heat*.29);
    star(c,1329,525,p.heat*6.6,'#ffe3a1');
  }

  var map=[[756,664],[785,634],[821,644],[861,622],[855,653],[911,675],[985,694],[1036,668],[1098,659],[1070,691],[1162,703]];
  var river=[[143,169],[217,123],[290,197],[384,131],[429,170],[505,155],[610,176],[659,119],[731,77],[711,141],[853,85]];
  function connect(c,line,progress) {
    var a=c.globalAlpha;
    for(var i=0;i<line.length;i++) {
      var m=ease(progress-i),pt=line[i];
      if(m===0)break;
      var x=pt[0],y=pt[1];
      if(i) {
        var last=line[i-1];
        x=last[0]+m*(x-last[0]);y=last[1]+m*(y-last[1]);
        stroke(c,last[0],last[1],x,y,'#d5edf799',1.32);
      }
      var fresh=ease((i-progress+2.71)/1.8);
      light(c,x,y,12+16*fresh,'#87d7fe',m*(.48+.42*fresh));
      star(c,x,y,3+7*fresh,'#f5feff');
    }
    c.globalAlpha=a;
  }
  function chart(c,t,p) {
    sky(c,t,951,258);meteor(c,t,1,836,11,1.42);
    meteor(c,t,18.83,603,7,1.13);meteor(c,t,19.15,890,6,1.32);
    var a=c.globalAlpha;
    c.globalAlpha=a*ease((26.7-t)/2.46);
    connect(c,map,p.phase/1.19+.48);
    connect(c,river,(p.phase-11)/1.52);
    c.globalAlpha=a;
    water(c,t,180,418,171,94,true);
    light(c,526,433,126+7*sin(t*3.8),'#ffae5e',.13+.06*sin(t*4)+.034*sin(t*13));
    light(c,1227,214,51,'#80d8fc',.17+.29*p.heat);star(c,1228,216,5+p.heat*8,'#c0f5fd');
    // A last pair of tail lights winds up the real bend toward the tunnel.
    var uCar=limit((t-7.64)/9.36,0,1);
    if(uCar>0&&uCar<1) {
      var z=Math.pow(1-uCar,1.63),v=1-z;
      var rx=1654*z*z*z+3*1602*z*z*v+3*1535*z*v*v+1607*v*v*v;
      var ry=486*z*z*z+3*438*z*z*v+3*409*z*v*v+394*v*v*v,size=2.45+4.68*z;
      c.globalAlpha=a*ease(uCar*7)*ease(z*9);
      c.fillStyle='#1c233d';c.beginPath();c.roundRect(rx-size,ry-size*1.06,2*size,size*1.3,1);c.fill();
      for(var side=-1;side<=1;side+=2) {
        var tail=rx+side*size*.7;
        light(c,tail,ry,2*size,'#ff9b56',.63);
        c.fillStyle='#ffbc86';c.fillRect(tail-1,ry-1,1.85,1.33);
        stroke(c,tail,ry+3,tail+1,ry+size*1.7,'#e58e684a',1.4);
      }
      c.globalAlpha=a;
    }
    // Embers over the grass, below the map. Distinct from the cold, fixed stars.
    for(var i=1;i<32;i++) {
      var u=unit(t*(.055+.05*seed(i))+seed(i+77));
      var x=37+307*seed(i)+25*sin(8*u+i),y=675-205*u+16*cos(t+i);
      var glow=Math.pow(.5+.5*sin(t*2.58+i*1.13),2);
      c.globalAlpha=a*glow*sin(Math.PI*u);
      light(c,x,y,12,'#ffd568',.7);star(c,x,y,3.5,'#ffeb98');
    }
    c.globalAlpha=a;
  }
  var volume=new Path2D('M84 54Q166 143 267 93Q253 125 163 156C272 276 310 137 504 124Q618 103 714 146L909 150Q975 156 961 181Q874 280 668 299Q523 384 418 363L551 283C288 262 191 253 162 151Q93 119 84 54Z');
  function shoal(c,x,y,sz,t) {
    var swish=sin(t*6+x*.003);
    c.save();c.translate(x,y);c.scale(sz,sz);c.rotate(.09*swish-.21);
    c.fillStyle='#d3f9fc';c.beginPath();c.moveTo(11,0);
    c.bezierCurveTo(8,-5,-1,-2,-6,0);
    c.lineTo(-12,-3+swish*3);c.lineTo(-11,3+swish*3);c.lineTo(-6,1);
    c.quadraticCurveTo(6,4,11,0);c.fill();c.restore();
  }
  function sunrise(c,t,p) {
    var a=c.globalAlpha;
    water(c,t,533,588,185,116,true);
    light(c,531,574,162,'#ffb66e',.19+.16*ease(t/13));
    light(c,1257,497,63+18*p.heat,'#9ed8ff',.31+.29*p.heat);
    star(c,1257,497,10+12*p.heat,'#e1fdfe');
    light(c,1486,434,36,'#92dffa',.16+.17*sin(t*1.7));star(c,1485,434,4+p.heat*5,'#d9faff');
    // The lantern sends one long arpeggio towards the whale.
    for(var i=0;i<36;i++) {
      var u=limit((t-1.9-.049*i)/3.76,0,1);
      if(!u||u>=1)continue;
      var x=1258-304*u+36*sin(u*15+i)*u*(1-u);
      var y=495-330*u-99*sin(Math.PI*u)+29*sin(i+u*18)*u*(1-u);
      c.globalAlpha=a*sin(u*Math.PI)*(.3+.62*seed(i));
      light(c,x,y,19,'#b7f6fa',.56);
      star(c,x,y,2+3.2*seed(3*i),'#f6fdfc');
    }
    c.globalAlpha=a;
    c.save();c.clip(volume);
    for(i=0;i<103;i++) {
      x=70+895*seed(i+88);y=75+287*seed(i+64);
      var shine=Math.pow(.5+.5*sin(t*2.3+i),6);
      c.globalAlpha=a*(.12+shine*.8);
      star(c,x,y,1.65+6*shine,'#ecfcfe');
    }
    for(i=0;i<2;i++) {
      u=unit((t-5.33)/7.32+i*.5);
      var wave=c.createLinearGradient(0,0,178,64);
      wave.addColorStop(0,'#8efaff00');wave.addColorStop(.5,'#b6faff6b');wave.addColorStop(1,'#e0fcff00');
      c.globalAlpha=a*sin(u*Math.PI);c.save();c.translate(1003-1260*u,0);
      c.fillStyle=wave;c.fillRect(-161,0,451,405);c.restore();
    }
    c.restore();
    // Followers swim in groups, each tail flexing on its own beat.
    for(i=0;i<18;i++) {
      var j=i%6;
      u=(t-4.2-4.1*Math.floor(i/6)-.25*j)/10.9;
      if(u<=0||u>=1)continue;
      x=1071*u-63;
      y=356-139*u+117*sin(Math.PI*u)+49*(seed(53+i)-.5)+5*cos(t*2+i);
      c.globalAlpha=a*ease(u*4)*ease((1-u)*6)*(.41+.4*seed(i));
      shoal(c,x,y,.29+.38*seed(i+77),t+i);
    }
    c.globalAlpha=a;
    for(i=0;i<53;i++) {
      u=unit(.051*t+seed(i));
      x=41+696*u+21*sin(t*.63+i);y=953-268*seed(i+295)-128*u+25*sin(14*u+i);
      c.globalAlpha=a*ease((t-13)/5)*sin(u*Math.PI)*(.31+.6*seed(8*i));
      c.save();c.translate(x,y);c.rotate(u*12+i);c.fillStyle='#fff4db';
      c.beginPath();c.ellipse(0,0,2+3*seed(i),.64+2*Math.abs(sin(u*14+i)),0,0,tau);
      c.fill();c.restore();
    }
    c.globalAlpha=a;
    light(c,530,575,624,'#ffdeb4',.19*ease((t-20)/7));
  }

  var plates=[room,compartment,chart,sunrise];
  var centers=[.537,.68,.566,.568];
  // Portrait pairs a performance close-up with a smaller simultaneous detail.
  // Each pair uses two windows on the same live plate, with no geometry distortion.
  var details=[
    [.523,.433, .18,.422,.34],
    [.763,.457, .256,.349,.61],
    [.638,.41,  .267,.142,.54],
    [.744,.56,  .293,.183,.586]
  ];
  function fullFrame(frame,img,id,time,track,still) {
    var c=frame.getContext('2d',{alpha:false});
    var t=still?[.24,6.4,16.5,16][id]:Math.max(0,time-track.starts[id]);
    var local=track.starts[id]+t,hits=track.notes,idx=-1;
    while(idx<hits.length-1 && hits[idx+1][0]<=local)idx++;
    var pos=idx<0?0:local-hits[idx][0],gap=idx>=0&&idx<hits.length-1?hits[idx+1][0]-hits[idx][0]:1.1;
    var pulse={heat:idx<0?0:exp(-pos*3.62),midi:idx<0?60:hits[idx][1],
      notes:hits,bars:track.bars,phase:Math.max(0,idx-track.first[id]+limit(pos/gap,0,1))};
    c.drawImage(img,0,0,W,H);c.save();plates[id](c,t,pulse);c.restore();
  }
  function windowOn(c,frame,x,y,w,h,cx,cy,zoom) {
    var scale=Math.max(w/W,h/H)*zoom,ww=W*scale,hh=H*scale;
    var left=limit(w*.5-ww*cx,w-ww,0),top=limit(h*.5-hh*cy,h-hh,0);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    c.drawImage(frame,x+left,y+top,ww,hh);c.restore();
  }
  window.afProjection=function (screen) {
    var frame=document.createElement('canvas'),pen=screen.getContext('2d',{alpha:false});
    frame.width=W;frame.height=H;
    function draw(id,time,track,photos,fit,still) {
      var w=screen.width,h=screen.height,aspect=w/h;
      pen.fillStyle='#071323';pen.fillRect(0,0,w,h);
      function paint(i,opacity) {
        if(!photos[i])return;
        fullFrame(frame,photos[i],i,time,track,still);
        pen.globalAlpha=opacity;
        if(fit || aspect>2.32) {
          var sc=Math.min(w/W,h/H);
          pen.drawImage(frame,(w-W*sc)/2,(h-H*sc)/2,W*sc,H*sc);
        } else if(aspect<1.05) {
          var focus=details[i],gap=Math.max(2,Math.round(w/216));
          var top=h-gap-Math.round(Math.min(h*.315,w*.393));
          var main=Math.max(w/W,top/H);
          var close=i===3?Math.max(w/(W*.5),Math.min(top/(H*.747),w/(W*.37)),main):main;
          var centerY=i===3?.252+top/(H*close)*.5:focus[1];
          windowOn(pen,frame,0,0,w,top,focus[0],centerY,close/main);
          var bottom=h-top-gap;
          var zoom=Math.max(1,Math.min(w/(W*focus[4]),h*(i===3?3:1.1)/H)/Math.max(w/W,bottom/H));
          windowOn(pen,frame,0,top+gap,w,bottom,focus[2],focus[3],zoom);
        } else {
          windowOn(pen,frame,0,0,w,h,centers[i],i===3?.31:.435,1);
        }
        pen.globalAlpha=1;
      }
      paint(id,1);
      var next=track.starts[id+1];
      if(!still && next && next-time<1.17 && photos[id+1])paint(id+1,ease(1-(next-time)/1.17));
    }
    function souvenir(id,time,track,photos,still,save) {
      fullFrame(frame,photos[id],id,time,track,still);
      frame.toBlob(save,'image/png');
    }
    function size() {
      var w=screen.clientWidth,h=screen.clientHeight;
      var scale=Math.min(devicePixelRatio||1,2,2240/Math.max(w,h),Math.sqrt(2550000/Math.max(1,w*h)));
      screen.width=Math.max(1,Math.round(w*scale));screen.height=Math.max(1,Math.round(h*scale));
    }
    return {draw:draw,size:size,souvenir:souvenir,dispose:function () {screen.width=frame.width=1;}};
  };
}());
