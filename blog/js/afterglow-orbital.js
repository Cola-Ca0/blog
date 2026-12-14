/* Tropical headland. The film clock drives every part of the sky, including replay and stills. */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,pi=Math.PI,round=Math.round;
  var padX=769,padY=273,water=304;
  var squallX=145,cloudY=149,seaY=257;
  function unit(x) { return Math.max(0,Math.min(1,x)); }
  function smooth(x) { x=unit(x);return x*x*(3-2*x); }
  function part(x) { return x-Math.floor(x); }
  function mix(a,b,p) { return a+(b-a)*p; }
  function sheet(w,h) {
    var el=document.createElement('canvas');
    el.width=w;el.height=h;
    return el.getContext('2d');
  }
  function glow(c,x,y,w,h,f,a) {
    if(a<=0)return;
    c.save();c.translate(x,y);c.scale(w,h);
    var g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,f);g.addColorStop(1,f+'00');
    c.globalAlpha=a;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  // Smooth, repeatable grain. No random frame-to-frame changes in the cloud contours.
  var field=new Float32Array(1024);
  for(var n=0,seed=174;n<field.length;n++) {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    field[n]=seed/4294967296;
  }
  function noise(x,y) {
    var i=Math.floor(x),j=Math.floor(y);
    var a=i&31,b=(i+1)&31,u=(j&31)*32,v=((j+1)&31)*32;
    x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
    return mix(mix(field[u+a],field[u+b],x),mix(field[v+a],field[v+b],x),y);
  }
  function cloud(lo,hi,seed) {
    var c=sheet(72,72),im=c.createImageData(72,72),p=0;
    for(var j=0;j<72;j++)for(var i=0;i<72;i++) {
      var x=i/36-1,y=j/36-1;
      var grain=noise(x*4+seed,y*4)*.58+noise(x*11,y*11+seed)*.29+noise(x*24,y*24)*.13-.5;
      var density=.81-Math.sqrt(x*x+y*y)+grain*.39;
      var sun=unit(.52-.46*y-.24*x+grain*.83);
      for(var k=0;k<3;k++)im.data[p++]=mix(lo[k],hi[k],sun);
      im.data[p++]=255*smooth(density*2.6);
    }
    c.putImageData(im,0,0);return c.canvas;
  }
  function puff(c,image,x,y,w,h,a) {
    if(a<=0 || w<=0 || h<=0)return;
    c.globalAlpha=a;c.drawImage(image,x-w,y-h,w*2,h*2);
  }
  function reflection(c,t,amount) {
    if(amount<=0)return;
    c.save();
    c.beginPath();c.rect(padX-53,water,106,85);c.clip();
    glow(c,padX,water+12,37,77,'#ff8745',amount*.62);
    for(var i=0;i<101;i++) {
      var u=part(.618*i),v=sin(t*2.2+i*5.1);
      var x=padX+(10+31*u)*(field[i]-.5)+3*v;
      var y=water+u*86+sin(t*1.52+i);
      c.globalAlpha=amount*(1-u*u)*(.73+.25*v);
      c.fillStyle=i%3?'#ffd07b':'#fff5bd';
      c.fillRect(round(x),round(y),2+i%8,1);
    }
    c.restore();
  }
  function flightX(u) { return padX+98*u*u; }
  function flightY(u) { return padY-(padY+8)*u; }
  // Paint the small curved panels once per sky, oversampled for the telescope.
  var hullPaint=[];
  function spacecraft(c,age,radio) {
    var u=Math.pow(unit((age-3)/5),2);
    if(u>=1)return;
    var scale=1/(1+u*3.9),key=radio?1:0;
    if(!hullPaint[key]) {
      var pen=sheet(120,700);
      pen.scale(5,5);pen.translate(12,138);
      var shade=radio?'#1b3443':'#462f49',light=radio?'#d8eff6':'#ffe7b3';
      var enamel=radio?
        ['#506375','#b9cdc9','#edfbfe','#d8e5e7','#9baeba','#516577','#394e61','#91b3c2']:
        ['#86554a','#ffd188','#fff2cb','#f1daba','#c4b0ac','#766e91','#454263','#fbb790'];
      var trim=['#192938','#51636b','#a5b2af','#445967','#233846','#172638','#172033','#788586'];
      function cylinder(w,colors) {
        var g=pen.createLinearGradient(-w,0,w,0);
        var stops=[0,.062,.21,.39,.58,.81,.942,1];
        for(var i=0;i<stops.length;i++)g.addColorStop(stops[i],colors[i]);
        return g;
      }
      function shape(d,color) {
        pen.fillStyle=color;pen.fill(new Path2D(d));
      }
      function stripe(x,y,w,h,color) {
        pen.fillStyle=color;pen.fillRect(x,y,w,h);
      }
      function ring(y,w,h,color) {
        var bow=w*.115;
        pen.fillStyle=color;
        pen.beginPath();pen.moveTo(-w,y);pen.quadraticCurveTo(0,y+bow,w,y);
        pen.lineTo(w,y+h);pen.quadraticCurveTo(0,y+h+bow,-w,y+h);pen.fill();
      }
      var steel=cylinder(6,trim),shell=cylinder(6,enamel);
      shape('M-5.8 -96H5.8V-9L6.2 -5V-2H-6.2V-5L-5.8 -9Z',shell);
      // The warm light off the apron reaches only the lower panels.
      var spill=pen.createLinearGradient(0,-58,0,-4);
      spill.addColorStop(0,'#ffc57400');spill.addColorStop(1,radio?'#ffc57436':'#ffb5459e');
      stripe(-5.8,-58,11.6,54,spill);
      stripe(2.9,-90,.57,84,'#26394765');stripe(2.65,-90,.22,84,'#faf1d58a');
      stripe(-4.7,-90,.3,84,'#fcf5d7aa');
      for(var j=0;j<6;j++) {
        var y=-86+j*13;
        ring(y,5.8,.36,'#1b314259');ring(y+.38,5.8,.27,'#f4f0d67d');
        stripe(3.8,y+3,.56,2.6,'#28394c7a');
        stripe(-4.2,y+2,.94,.55,'#32434d89');
        stripe(-4.2,y+2.64,.94,.25,'#fbf9e3c4');
      }
      ring(-86,5.95,3.6,steel);
      ring(-82.3,5.84,.87,'#bb5830ce');
      ring(-61,5.96,1.8,steel);ring(-59.1,5.8,.44,light);
      ring(-39.3,5.98,1.22,steel);ring(-37.9,5.94,.58,'#d67837cf');
      // Fine vertical blue pennant and a little rising sun on the fairing.
      shape('M-2.65 -77H.44V-67L-2.65 -63Z','#284b65');
      shape('M-2.2 -69L-.04 -73V-71.65L-2.2 -67.67Z','#9bd4df');
      stripe(-2.22,-76,1.74,.55,light);
      var nose=new Path2D('M-5.8 -92Q-7.16 -95 -7.16 -98V-118C-7.16 -128 -2.2 -137 0 -137C2.2 -137 7.16 -128 7.16 -118V-98Q7.16 -95 5.8 -92Z');
      pen.save();pen.clip(nose);
      stripe(-7.2,-137,14.4,46,cylinder(7.16,enamel));
      var crown=pen.createLinearGradient(0,-137,0,-118);
      crown.addColorStop(0,radio?'#f3faffd9':'#ffe8c5ee');crown.addColorStop(1,'#f8dbaa00');
      stripe(-7.2,-137,14.4,20,crown);
      shape('M0 -137Q-6 -130 -5.4 -115L-4.8 -121Q-4.33 -131 0 -137Z',light);
      shape('M0 -137Q3 -130 3 -120V-94H3.33V-120Q3.4 -130 0 -137Z','#34455e5a');
      ring(-120.1,7.16,.54,'#42505d67');ring(-119.45,7.16,.34,'#f7efcd94');
      ring(-100.6,7.16,.46,'#28425972');ring(-99.95,7.16,.46,'#f7efcd94');
      shape('M-6 -108Q-3 -112 2 -111Q.2 -109 -6 -108Z','#2d6892');
      shape('M-5.1 -107.26Q-1.5 -107.6 2 -109.4Q-1 -105.5 -5.1 -107.26Z','#21516d');
      pen.fillStyle='#e57638';pen.beginPath();pen.arc(-1.4,-112.8,1.46,0,2*pi);pen.fill();
      ring(-96,7.16,3.9,'#16263d4d');
      glow(pen,-5.94,-119,3,5,light,.82);
      pen.restore();
      pen.strokeStyle=shade+'8f';pen.lineWidth=.39;pen.stroke(nose);
      ring(-92.46,5.96,1.43,steel);ring(-91.06,5.9,.5,light);
      glow(pen,-4.36,-84,1.9,3.3,light,.75);
      glow(pen,-4.36,-47,2,3.4,light,.86);
      ring(-11.7,5.96,1.56,steel);ring(-8.4,6.12,6.6,steel);
      for(j=-4;j<=4;j++)stripe(j,-7.44,.32,4.2,'#9facc174');
      // Silver side pods start below the lowest walkway, with a shaded
      // inner edge. Their shared base stays on the same anchor in flight.
      for(var side=-1;side<=1;side+=2) {
        pen.save();pen.translate(side*7.52,0);
        var pod=new Path2D('M-2.31 -3V-27Q-2.31 -33 0 -36.4Q2.31 -33 2.31 -27V-3Z');
        pen.strokeStyle=shade;pen.lineWidth=.54;pen.stroke(pod);
        pen.fillStyle=cylinder(2.31,enamel);pen.fill(pod);
        stripe(-2.3,-27,4.6,23,spill);
        ring(-27.35,2.36,1.2,cylinder(2.36,trim));
        ring(-25.65,2.34,.71,'#d47534c2');
        ring(-13.8,2.36,.54,'#21394b89');
        ring(-7.25,2.44,4.71,cylinder(2.44,trim));
        stripe(-1.3,-24,.44,16,light+'b7');
        stripe(.58,-21,.63,3.24,'#303e5653');
        ring(-4.45,2.44,.38,'#f4b37697');
        glow(pen,-1.07,-8,1.48,5.39,'#ffd094',.7);
        pen.restore();
      }
      ring(-3,4.7,2.55,steel);
      hullPaint[key]=pen.canvas;
    }
    var contact=1-smooth((age-2.5)/.96);
    glow(c,padX,padY-.32,22,2.7,radio?'#101e2a':'#57303c',.87*contact);
    // The body and the luminous wake share one projected point at the base.
    c.save();c.translate(flightX(u),flightY(u));c.rotate(Math.atan2(196*u,padY+8));
    c.scale(scale,scale);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(hullPaint[key],-12,-138,24,140);
    c.restore();
    glow(c,padX-7,padY-2.4,10,5.7,'#ffad52',.4*contact);
    glow(c,padX+7,padY-2.4,10,5.7,'#ffad52',.4*contact);
  }
  function launch(c,t,age,smoke,sunlit) {
    var ignite=smooth((age-2.42)/.63),plume=ignite*smooth((13-age)/4.5);
    var fire=ignite*smooth((6.5-age)/3.2);
    var height=Math.pow(unit((age-3)/5),2);
    var x=flightX(height),y=flightY(height),i;
    // A long, thin trail. Each parcel starts at the passing light and then drifts on the wind.
    for(i=0;i<178;i++) {
      var u=i/178;
      if(u>height)break;
      var elapsed=age-3-5*Math.sqrt(u);
      var drift=elapsed*(1.68+1.07*sin(u*13)+.44*sin(u*42));
      var w=1.9+unit(elapsed)*.97+elapsed*(1.28+.57*sin(u*22))*(1-.64*u);
      var alpha=.76*smooth((12.9-age)/3.85)/(1+elapsed*.49+elapsed*elapsed*.08);
      var tx=flightX(u)+drift+w*(noise(i*.15,elapsed*.54)-.5)*.8;
      var ty=flightY(u),swirl=w*(.7+.55*field[i]);
      puff(c,sunlit,tx,ty,swirl,swirl*1.45,alpha);
      if(i%2) {
        var curl=sin(i*.71+elapsed*.6)*unit(elapsed);
        puff(c,sunlit,tx+w*curl,ty,w*.93,w,.58*alpha);
      }
    }
    // Low steam rolls out along the pad and loses its backlight before the trail disperses.
    for(i=0;i<64;i++) {
      var life=age-2.53-1.36*field[i],side=i%2?1:-1;
      if(life<=0)continue;
      var d=(18+44*field[i+100])*(1-Math.exp(-life*.58));
      var r=(6+14*field[i+200])*smooth(life*1.6)+life*1.68;
      var sx=padX+side*d+life*2,sy=padY+4-r*(.21+.37*field[i+300])-life*1.2;
      puff(c,i%4===1?sunlit:smoke,sx,sy,r*1.27,r,.56*plume/(1+life*.24));
    }
    glow(c,padX,padY,109,49,'#ff8535',.68*fire);
    glow(c,padX,padY,44,18,'#ffde7c',fire);
    reflection(c,t,fire);
    if(age>=8.05)return;
    var bright=ignite*smooth((8.05-age)/.35);
    glow(c,x,y,31,30,'#f96c3f',bright*.74);
    glow(c,x,y,13,14,'#ffad4b',bright);
    glow(c,x,y,8,9,'#fff19e',bright);
    glow(c,x,y,17,1.3,'#ffefad',bright*.44);
    c.save();c.translate(x,y);c.rotate(Math.atan2(196*height,padY+8));
    c.globalAlpha=bright;
    var len=3+Math.min(1,height*12)*(21-12*height);
    var flame=c.createLinearGradient(0,0,0,len);
    flame.addColorStop(0,'#fffbd2');flame.addColorStop(.44,'#ffdb86ce');flame.addColorStop(1,'#ff874800');
    c.beginPath();c.moveTo(-2,0);c.lineTo(0,len);c.lineTo(2,0);
    c.fillStyle=flame;c.fill();
    c.beginPath();c.arc(0,0,2.32-height*.83,0,2*pi);c.fillStyle='#fffad9';c.fill();
    c.restore();
  }
  // Wrapped noise on a tapering column. The far and near edges fade into the rain curtain.
  function funnel() {
    var w=146,h=seaY-cloudY,pen=sheet(w,h);
    var pixels=pen.createImageData(w,h),data=pixels.data;
    return function(c,t,x) {
      var lean=17+4*sin(t*.63);
      data.fill(0);
      for(var y=0;y<h;y++) {
        var v=y/h,q=1-v;
        var center=w/2+v*lean+5*sin(5*v-t*.73)*v;
        var width=5+10*q+40*q*q*q+noise(v*6,t*.43)*5;
        var phase=v*23-t*1.8;
        var fade=smooth(v*9)*smooth(q*15);
        var right=Math.min(w,Math.ceil(center+width*1.3));
        for(var j=Math.max(0,Math.floor(center-width*1.3));j<right;j++) {
          var u=(j-center)/width;
          var a=Math.asin(Math.max(-1,Math.min(1,u)));
          var swirl=noise(a*1.46+phase*.64,v*15+t*.86);
          var detail=noise(phase*2+a*3.8,v*40+t*2.1);
          var edge=1.12-Math.abs(u)+.37*(detail-.5)+.22*(swirl-.5);
          var l=unit(.16-.30*u+.35*swirl+.16*detail+.12*cos(phase+a*2));
          var k=4*(j+y*w);
          data[k]=23+115*l;data[k+1]=31+99*l;data[k+2]=65+106*l;
          data[k+3]=249*fade*smooth(edge*2.8);
        }
      }
      pen.putImageData(pixels,0,0);
      c.globalAlpha=1;c.drawImage(pen.canvas,round(x-w/2),cloudY);
      return x+lean+5*sin(5-t*.73);
    };
  }
  function storm(c,t,bank,mist,spin) {
    var x=squallX+19*sin(t*.18),y=cloudY,i;
    // Keep the overhanging leaves and the near strip of coast in front of the squall.
    c.beginPath();c.moveTo(0,145);c.lineTo(17,145);c.lineTo(26,124);
    c.lineTo(34,121);c.lineTo(46,135);c.lineTo(51,112);c.lineTo(89,112);
    c.lineTo(94,119);c.lineTo(104,115);c.lineTo(111,130);c.lineTo(121,123);
    c.lineTo(133,127);c.lineTo(137,112);c.lineTo(146,72);
    c.lineTo(554,72);c.lineTo(554,209);c.lineTo(314,239);c.lineTo(250,257);
    c.lineTo(223,264);c.lineTo(182,272);c.lineTo(0,272);c.closePath();c.clip();
    glow(c,x+47,y+21,237,74,'#273357',.65);
    glow(c,x,seaY-31,185,62,'#413a68',.52);
    // The rear deck of low clouds, and a lighter rim over the moving water.
    for(i=0;i<34;i++) {
      var cx=x+232*(field[i]-.28)+13*sin(i+t*.21);
      var margin=smooth((cx-120)/77);
      puff(c,bank,cx,y+2-27*field[i+40]*margin,55+63*field[i+90],19+19*margin,.18+.22*margin);
    }
    var foot=spin(c,t,x);
    for(i=0;i<37;i++) {
      var phase=t*(.38+field[i+11]*.34)+i*2.41;
      var r=29+field[i+88]*57;
      var at=x+cos(phase)*r;
      puff(c,bank,at,y+sin(phase)*9-9*field[i],r*.79,18+field[i+55]*16,.65*smooth((at-60)/62));
    }
    glow(c,foot,seaY+8,55,14,'#1d3447',.44);
    for(i=0;i<35;i++) {
      c.globalAlpha=.25+.13*sin(i+t*3);
      c.fillStyle=i%2?'#233055':'#c7cbdf';
      c.fillRect(round(foot+74*(field[i]-.5)+5*cos(i+t)),seaY+3+i%10,1+i%8,1);
    }
    for(i=0;i<38;i++) {
      var a=t*1.84+i*2.4;
      var scale=5+field[i]*11;
      var sx=foot+cos(a)*(6+field[i+26]*28),sy=seaY+sin(a)*4-4*field[i+80];
      puff(c,i%4?bank:mist,sx,sy,scale*1.4,scale*.66,.44);
    }
    // Front and back sheets of slanting rain cross the bay at different speeds.
    c.lineWidth=.74;c.strokeStyle='#c4deeb';
    for(var layer=0;layer<2;layer++) {
      c.beginPath();
      for(i=0;i<175;i++) {
        var ry=y+part(field[i]+t*(.71+.37*layer+field[i+29]*.35))*106;
        var rx=x+278*(field[i+321]-.5)-(ry-y)*.36+44;
        c.moveTo(rx,ry);c.lineTo(rx-2-2*layer,ry+5+4*layer);
      }
      c.globalAlpha=layer ? .15 : .09;c.stroke();
    }
  }
  window.afOrbital=function(c) {
    var bank,mist,spin,smoke,sunlit;
    return function(t,age,stormy,still,departed,radio) {
      c.save();
      if(still)t=0;
      if(!departed)spacecraft(c,age,radio);
      if(stormy) {
        if(!bank) {
          bank=cloud([21,29,62],[74,94,145],4);
          mist=cloud([91,116,135],[190,215,219],13);
          spin=funnel();
        }
        storm(c,t,bank,mist,spin);
      } else if(age>=2.42 && age<13) {
        if(!smoke) {
          smoke=cloud([78,69,98],[249,210,163],21);
          sunlit=cloud([172,133,135],[255,236,182],8);
        }
        launch(c,t,age,smoke,sunlit);
      }
      c.restore();
    };
  };
  // Shared with the radio's second timeline. Both use the same pad and coastline.
  window.afOrbital.air={glow:glow,puff:puff,cloud:cloud,noise:noise,field:field,
    sheet:sheet,ramp:smooth,unit:unit,mix:mix,part:part};
}());
