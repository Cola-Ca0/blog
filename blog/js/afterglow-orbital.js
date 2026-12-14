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
  // The body and the luminous wake share one projected point at the base.
  function spacecraft(c,age) {
    var u=Math.pow(unit((age-3)/5),2);
    if(u>=1)return;
    var scale=1/(1+u*3.9);
    c.save();c.translate(flightX(u),flightY(u));c.rotate(Math.atan2(196*u,padY+8));
    c.scale(scale,scale);
    var shell=c.createLinearGradient(-7,0,7,0);
    shell.addColorStop(0,'#ffd886');shell.addColorStop(.14,'#fff1d3');
    shell.addColorStop(.41,'#edd8bc');shell.addColorStop(.7,'#9b99ac');shell.addColorStop(1,'#504966');
    c.fillStyle=shell;c.strokeStyle='#4a3242';c.lineWidth=.7;
    c.beginPath();c.moveTo(-5.6,-2);c.lineTo(-5.6,-93);c.lineTo(-7,-98);c.lineTo(-7,-117);
    c.quadraticCurveTo(-7,-129,0,-137);c.quadraticCurveTo(7,-129,7,-117);c.lineTo(7,-98);
    c.lineTo(5.6,-93);c.lineTo(5.6,-2);c.closePath();c.fill();c.stroke();
    c.fillStyle='#473e50';c.fillRect(-5.6,-86,11.2,4);c.fillRect(-5.6,-67,11.2,1.4);c.fillRect(-5.6,-7,11.2,6);
    c.fillStyle='#c46038';c.fillRect(-5.6,-80,11.2,2);
    c.fillStyle='#2c5886';c.fillRect(-3.5,-113,5,5);
    c.fillStyle='#fde6ac';c.fillRect(-3,-110,3,1);
    c.restore();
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
    return function(t,age,stormy,still,departed) {
      c.save();
      if(still)t=0;
      if(!departed)spacecraft(c,age);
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
