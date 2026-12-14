/* The travelling van. The windshield is transparent over the moving road. */
(function () {
  'use strict';
  var PI=Math.PI, sin=Math.sin, cos=Math.cos, min=Math.min, max=Math.max;
  var dark='#080f1c', rim='#89919b', cream='#ffda94', amber='#ec9249';
  function layer(w,h) {
    var canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    return canvas.getContext('2d');
  }
  function clamp(x) { return max(0,min(1,x)); }
  function smooth(x) { x=clamp(x);return x*x*(3-2*x); }
  function gradient(c,top,end,stops) {
    var g=c.createLinearGradient(0,top,0,end);
    stops.forEach(function (f,i) {g.addColorStop(i/(stops.length-1),f);});
    return g;
  }
  function line(c,color,d,x,y,x2,y2) {
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);
    c.lineWidth=d;c.strokeStyle=color;c.stroke();
  }
  function arc(c,f,d,x,y,r,a,b) {
    c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=f;c.lineWidth=d;c.stroke();
  }
  function disc(c,f,x,y,r) {
    c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=f;c.fill();
  }
  function rect(c,f,x,y,w,h) {
    c.fillStyle=f;c.fillRect(x,y,w,h);
  }
  function glint(c,x,y,r,color) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    rect(c,g,x-r,y-r,2*r,2*r);
  }
  function grain(c) {
    var tile=layer(96,96),seed=8712;
    function next() {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    for(var i=0;i<3100;i++) {
      var x=next()*96,y=next()*96;
      rect(tile,i%2?'#02081940':'#afbed513',x,y,next()*2+.7,1);
    }
    return c.createPattern(tile.canvas,'repeat');
  }
  function windscreen(c,w,h,r,deck,texture) {
    // Thin overhead trim, folded rubber seals, a little reflected cool light.
    var top=h*.017,edge=min(w*.071,h*.134);
    rect(c,gradient(c,0,h*.12,['#1220357d','#2c4f6700']),0,0,w,h*.12);
    c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,top*1.7);
    c.bezierCurveTo(w*.8,top*.62,w*.2,top*.62,0,top*1.7);
    c.fillStyle=dark;c.fill();
    for(var i=0;i<2;i++) {
      c.save();
      if(i){c.translate(w,0);c.scale(-1,1);}
      c.beginPath();c.moveTo(0,0);c.lineTo(edge*1.18,0);
      c.quadraticCurveTo(edge,top,edge*.91,h*.091);
      c.lineTo(0,h*.59);c.closePath();
      c.fillStyle='#101829';c.fill();c.fillStyle=texture;c.fill();
      line(c,dark,edge*.15,edge*.92,0,-edge*.04,h*.55);
      line(c,'#3d4b60',max(1,edge*.035),edge*.946,0,0,h*.545);
      line(c,'#976f63',max(1,edge*.015),edge*.96,h*.007,0,h*.54);
      line(c,'#bacee609',edge*.11,edge*1.21,h*.05,edge*.06,h*.63);
      // Parked wiper blade and arm follow the lower seal.
      var rest=w*.19;
      line(c,dark,r*.063,w*.068,deck-r*.095,w*.367,deck-r*.15);
      line(c,'#435068',r*.022,w*.068,deck-r*.123,w*.367,deck-r*.178);
      line(c,dark,r*.076,w*.32,deck,rest,deck-r*.15);
      line(c,'#253143',r*.04,w*.32,deck-r*.04,rest,deck-r*.18);
      rect(c,dark,rest-r*.16,deck-r*.19,r*.32,r*.104);
      c.restore();
    }
  }
  function dashboard(c,w,h,r,deck,texture) {
    rect(c,gradient(c,deck,deck+1.85*r,['#57657b','#303d58','#172640','#111b2f','#0c1424']),0,deck,w,h-deck);
    rect(c,texture,0,deck,w,h-deck);
    line(c,'#afafae',1,0,deck,w,deck);
    for(var i=0;i<2;i++) {
      c.save();
      if(i){c.translate(w,0);c.scale(-1,1);}
      var length=min(5*r,w*.2),left=w*.066;
      for(var j=0;j<4;j++) {
        var y=deck+r*(.135+j*.068);
        line(c,'#121e31',r*.045,left-j*r*.07,y,left+length,y);
        line(c,'#6c74887a',1,left-j*r*.07,y+.027*r,left+length,y+.027*r);
      }
      for(j=0;j<9;j++)line(c,'#44546b',.048*r,left+length*j/9,deck+r*.1,left+length*j/9-r*.12,deck+r*.38);
      c.restore();
    }
    var edge=deck+.88*r;
    rect(c,dark,0,edge,w,.19*r);
    rect(c,gradient(c,edge,edge+.09*r,['#3e414e','#938a81','#343348']),0,edge,w,.09*r);
    rect(c,'#4c2a2f',0,edge+.19*r,w,.072*r);
    c.setLineDash([r*.11,r*.067]);
    line(c,'#847875',max(1,r*.019),0,edge-.11*r,w,edge-.11*r);
    c.setLineDash([]);
  }
  // Coordinates inside the binnacle are expressed in dial radii.
  function hood(c) {
    c.beginPath();c.moveTo(-4.42,2.5);c.lineTo(-4.02,.08);
    c.bezierCurveTo(-3.85,-1.51,-2.9,-1.53,0,-1.53);
    c.bezierCurveTo(2.9,-1.53,3.85,-1.51,4.02,.08);
    c.lineTo(4.42,2.5);c.closePath();
    c.fillStyle=gradient(c,-1.53,1.6,['#46506a','#141c2d','#0a101e','#080d17']);c.fill();
    c.lineWidth=.058;c.strokeStyle=dark;c.stroke();
    c.beginPath();c.moveTo(-3.8,.9);c.lineTo(-3.7,-.66);
    c.quadraticCurveTo(-3.63,-1.24,-2.38,-1.24);
    c.lineTo(2.38,-1.24);c.quadraticCurveTo(3.63,-1.24,3.7,-.66);
    c.lineTo(3.8,.9);c.lineTo(3.32,1.33);c.lineTo(-3.32,1.33);c.closePath();
    c.fillStyle='#070c16';c.fill();c.strokeStyle='#3c4458';c.lineWidth=.044;c.stroke();
  }
  function label(c,str,x,y,size,color) {
    c.fillStyle=color;c.font='bold '+size+'px Consolas, monospace';c.textAlign='center';
    c.textBaseline='middle';c.fillText(str,x,y);
  }
  function angle(n) {return PI*(.775+1.45*n);}
  function dial(c,x,y,size,type) {
    c.save();c.translate(x,y);c.scale(size,size);
    var small=type>1,tach=type===1;
    disc(c,gradient(c,-1,1,['#ebd2b2',rim,'#2a2d3a','#586477','#ab9186']),0,0,1.035);
    disc(c,dark,0,0,.987);
    arc(c,'#6d625e',.013,0,0,.95,0,2*PI);
    disc(c,gradient(c,-.92,.92,['#1f293c','#121928','#090f1b']),0,0,.923);
    var total=small?12:tach?30:40;
    arc(c,'#815341',.014,0,0,.86,angle(0),angle(1));
    if(tach||small)arc(c,'#e55b42',.066,0,0,.86,angle(type===3?0:.847),angle(type===3?.14:1));
    for(var n=0;n<=total;n++) {
      var a=angle(n/total),tick=n%(small?3:5)===0;
      var len=tick?.675:.782;
      line(c,tick?cream:'#d8a269',tick?.035:.018,.881*cos(a),.881*sin(a),len*cos(a),len*sin(a));
      if(tick&&!small)label(c,String(tach?n/5:n*4),.565*cos(a),.565*sin(a),.167,cream);
    }
    if(small) {
      label(c,type===2?'C   H':'E   F',0,.3,.26,cream);
    } else {
      label(c,tach?'×1000':'km/h',0,-.22,.14,amber);
      if(!tach) {
        rect(c,'#040912',-.43,.495,.86,.185);
        for(n=0;n<6;n++) {
          rect(c,n===5?'#8d482d':'#26222b',-.40+n*.134,.503,.12,.16);
          label(c,'076042'[n],-.34+n*.134,.585,.163,cream);
        }
      } else {
        for(n=-1;n<=1;n++)rect(c,n===0?'#85d8be':'#543948',n*.18-.05,.36,.10,.056);
        glint(c,0,.39,.22,'#62f1be38');
      }
    }
    arc(c,'#a8c9f327',.055,0,0,.93,3.41,4.97);
    c.restore();
  }
  function needle(c,x,y,r,n) {
    var a=angle(n);
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    c.beginPath();c.moveTo(-.18,-.044);c.lineTo(.80,-.015);
    c.lineTo(.80,.015);c.lineTo(-.18,.044);c.closePath();
    c.fillStyle='#ff7544';c.fill();
    line(c,'#ffcc87',.015,.09,-.021,.8,-.013);
    disc(c,'#444659',0,0,.115);disc(c,'#11192a',0,0,.082);
    disc(c,'#d28c5a',0,0,.035);
    c.restore();
  }
  var R=4.3, hub=2.64;
  function steering(c) {
    var from=PI*.85,to=PI*2.15;
    for(var i=-1;i<=1;i+=2) {
      line(c,dark,.54,0,hub,i*4.3,hub-.75);
      line(c,'#394157',.11,0,hub-.19,i*4.25,hub-.94);
      line(c,'#b18a74',.023,0,hub-.24,i*4.24,hub-.99);
    }
    line(c,dark,.53,0,hub,0,hub+4.3);
    disc(c,dark,0,hub,.97);disc(c,'#6f7783',0,hub,.76);
    disc(c,gradient(c,hub-.7,hub+.7,['#374054','#151d30','#101727']),0,hub,.71);
    arc(c,'#bc9276',.018,0,hub,.55,0,2*PI);
    for(i=-1;i<=1;i++)line(c,'#a28c7f',.045,-.27+.08*Math.abs(i),hub+.1*i,.27-.08*Math.abs(i),hub+.1*i);
    arc(c,dark,.54,0,hub,R,from,to);
    arc(c,'#2b344b',.465,0,hub,R,from,to);
    arc(c,'#161e31',.364,0,hub,R+.028,from,to);
    arc(c,'#3d485b',.083,0,hub,R+.157,from,to);
    arc(c,'#857879',.025,0,hub,R+.2,from,to);
    arc(c,'#0b1020',.078,0,hub,R-.172,from,to);
    c.setLineDash([.064,.05]);
    arc(c,'#8f7668',.025,0,hub,R-.145,from,to);
    c.setLineDash([]);
    arc(c,'#ada9ac',.022,0,hub,R+.2,3.89,4.56);
    arc(c,'#b48873',.024,0,hub,R+.2,4.92,5.5);
    for(var j=0;j<180;j++) {
      var a=PI+.0174*j;
      var d=R+cos(41*j)*.13;
      line(c,j%3?'#77859422':'#02091873',.014,d*cos(a),hub+d*sin(a),
        (d+.044)*cos(a+.008),hub+(d+.044)*sin(a+.008));
    }
  }
  function reflection(c,w,h,r,deck,cx,cy) {
    var spread=min(w*.25,h*.5),i;
    for(i=0;i<2;i++) {
      c.save();if(i){c.translate(w,0);c.scale(-1,1);}
      c.translate(w*.178,deck+.13*r);c.scale(1,.25);
      glint(c,0,0,spread,'#ffa25a7d');
      c.restore();
      c.save();if(i){c.translate(w,0);c.scale(-1,1);}
      var p=min(w*.071,h*.134);
      line(c,'#ffbf7945',p*.064,p*.945,0,0,h*.545);
      line(c,'#ff9f4b12',p*.33,p*1.6,0,0,h*.76);
      glint(c,p*.67,h*.18,p*1.95,'#ff995130');
      c.restore();
    }
    c.save();c.translate(cx,cy);c.scale(r,r);
    for(i=-1;i<=1;i+=2) {
      glint(c,i*1.12,-.5,1.25,'#ffb96b37');
      arc(c,'#ffca7278',.05,i*1.10,0,1,3.72,5.13);
    }
    var reflected=c.createLinearGradient(-R,0,R,0);
    reflected.addColorStop(0,'#ffbf7200');reflected.addColorStop(.5,'#ffb466');
    reflected.addColorStop(1,'#ffbf7200');
    c.globalAlpha=.65;arc(c,reflected,.08,0,hub,R+.17,PI,2*PI);
    c.globalAlpha=.26;arc(c,reflected,.34,0,hub,R+.01,PI,2*PI);
    c.restore();
  }
  window.afDashboard=function (w,h) {
    var compact=clamp((1.18-w/h)/.61);
    var r=min(h*.073,w*.096),cx=w*.5,cy=h*(.9-.104*compact);
    var deck=h*(.835-.093*compact),base=layer(w,h),light=layer(w,h),texture=grain(base);
    windscreen(base,w,h,r,deck,texture);
    dashboard(base,w,h,r,deck,texture);
    base.save();base.translate(cx,cy);base.scale(r,r);
    hood(base);
    dial(base,-1.1,0,1,0);dial(base,1.1,0,1,1);
    dial(base,-2.84,.12,.54,2);dial(base,2.84,.12,.54,3);
    steering(base);base.restore();
    reflection(light,w,h,r,deck,cx,cy);
    return function draw(c,warm,pulse,travel) {
      var n=clamp(travel),heat=clamp(warm)*(.36+.64*clamp(pulse));
      var speed=.37+.045*sin(n*PI)+.027*sin(n*10)-.20*smooth((n-.89)/.11);
      c.save();c.setTransform(1,0,0,1,0,0);
      c.drawImage(base.canvas,0,0);
      c.save();c.translate(cx,cy);c.scale(r,r);
      needle(c,-1.10,0,1,speed);needle(c,1.10,0,1,speed+.048+.018*sin(n*38));
      needle(c,-2.84,.12,.54,.47+.015*n);needle(c,2.84,.12,.54,.73-.013*n);
      // The seam at twelve o'clock follows the two bends and straightens in the tunnel.
      var seam=PI*1.5+.19*(1-smooth((n-.20)/.11))-.17*smooth((n-.66)/.14);
      for(var j=-1;j<=1;j++) {
        var a=seam+.018*j;
        line(c,j?'#735f59':'#c4906a',.027,(R-.17)*cos(a),hub+(R-.17)*sin(a),
          (R+.2)*cos(a),hub+(R+.2)*sin(a));
      }
      c.restore();
      if(heat>0) {
        c.globalAlpha=heat;c.globalCompositeOperation='screen';c.drawImage(light.canvas,0,0);
      }
      c.restore();
    };
  };
}());
