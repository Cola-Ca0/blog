/* Drawn at the photograph's aspect ratio. Sound starts only on a deliberate interaction. */
(function () {
  'use strict';
  var tau=Math.PI*2;
  function unit(x) { return Math.min(1,Math.max(0,x)); }
  function ease(x) { x=unit(x);return x*x*(3-2*x); }
  function rand(i) { var v=Math.sin(i*39.671+7.13)*3516.53;return v-Math.floor(v); }
  function glow(c,x,y,r,color) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function star(c,x,y,r,color) {
    c.beginPath();
    for(var i=0;i<8;i++) {
      var a=i*tau/8,s=i%2?r*.21:r;
      c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);
    }
    c.closePath();c.fillStyle=color;c.fill();
  }
  function dust(c,t,x,y,w,h,color,n) {
    c.save();c.fillStyle=color;
    for(var i=1;i<=n;i++) {
      var r=.5+rand(i)*1.8,dy=(rand(i+3)+1-(t*(1+r)*.014)%1)%1;
      c.globalAlpha=Math.sin(Math.PI*dy)*(.42+.3*Math.sin(i+t*.9));
      c.fillRect(x+w*rand(3*i+2)+Math.cos(i+t*.4)*10,y+h*dy,r,r);
    }
    c.restore();
  }
  // Keep each shower in its actual pane. Group strokes by depth so rain
  // density and length can change without setting paint state per drop.
  function shower(x,y,w,h,n,len,slope) {
    var sets=[[],[],[],[]],pad=len*1.65;
    for(var i=1;i<=n;i++) {
      var lane=i%sets.length,speed=.55+lane*.25+.21*rand(i*29),l=speed*len;
      sets[lane].push([x+(w+h*slope)*rand(i*3),rand(i+17)*(h+pad),speed*513,l*slope,l]);
    }
    return function (c,t,alpha) {
      c.save();c.strokeStyle='#dbf1ff';
      for(var j=0;j<sets.length;j++) {
        c.lineWidth=.65+j*.24;c.globalAlpha=(alpha==null?1:alpha)*(.10+.062*j);c.beginPath();
        var drops=sets[j];
        for(var k=0;k<drops.length;k++) {
          var drop=drops[k],dy=(t*drop[2]+drop[1])%(h+pad)-pad;
          var sx=drop[0]-dy*slope,sy=y+dy;
          c.moveTo(sx,sy);c.lineTo(sx-drop[3],sy+drop[4]);
        }
        c.stroke();
      }
      c.restore();
    };
  }
  function buffer(w,h) {
    var el=document.createElement('canvas');el.width=w;el.height=h;
    return el.getContext('2d');
  }
  // A soft highlight has a compact core and a long, faint scattering tail.
  function halo(color) {
    var c=buffer(112,112),g=c.createRadialGradient(56,56,0,56,56,56);
    g.addColorStop(0,color);g.addColorStop(.085,color+'b8');g.addColorStop(.27,color+'58');
    g.addColorStop(.6,color+'17');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(0,0,112,112);
    return function (target,x,y,r,opacity) {
      if(r<=0 || opacity<=0)return;
      var old=target.globalAlpha;
      target.globalAlpha=old*unit(opacity==null?1:opacity);
      target.drawImage(c.canvas,x-r,y-r,2*r,2*r);
      target.globalAlpha=old;
    };
  }
  function rings(c,t,x,y,w,h,n) {
    c.save();c.strokeStyle='#c7e9ff';c.lineWidth=1.5;
    for(var i=1;i<=n;i++) {
      var d=(t*1.2+rand(i))%1,r=2+d*(11+rand(i+32)*19);
      c.globalAlpha=.43*(1-d);
      c.beginPath();c.ellipse(x+rand(i+1)*w,y+rand(i+9)*h,r,.18*r,0,0,tau);c.stroke();
    }
    c.restore();
  }
  function sound() {
    var ctx,bus;
    function silence() {
      if (!ctx) return;
      var old=ctx;
      if(old.state==='running') {
        bus.gain.setTargetAtTime(0,old.currentTime,.01);
        setTimeout(function () { old.close().catch(function () {}); },65);
      } else old.close().catch(function () {});
      ctx=bus=null;
    }
    function tone(hz,len,volume,delay,kind,end) {
      var gain=document.getElementById('af-volume'),lvl=gain?Number(gain.value)/100:.35;
      var Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio || !lvl || document.hidden)return;
      try {
        if(!ctx) {
          ctx=new Audio();bus=ctx.createGain();bus.connect(ctx.destination);
        }
        if(ctx.state==='suspended')ctx.resume().catch(function () {});
        var at=ctx.currentTime+(delay||0),o=ctx.createOscillator(),env=ctx.createGain();
        o.type=kind||'sine';o.frequency.setValueAtTime(hz,at);
        if(end)o.frequency.exponentialRampToValueAtTime(end,at+len*.7);
        env.gain.setValueAtTime(.0001,at);
        env.gain.exponentialRampToValueAtTime(Math.max(.0002,lvl*volume),at+Math.min(.009,len*.1));
        env.gain.exponentialRampToValueAtTime(.0001,at+len);
        o.connect(env);env.connect(bus);o.start(at);o.stop(at+len+.02);
      } catch (_) { silence(); }
    }
    function key(n,delay,soft) {
      var f=261.625565*Math.pow(2,n/12),v=soft ? .11 : .24;
      tone(f,1.55,v,delay);tone(f*2.002,.82,v*.49,delay);tone(f*3.006,.51,v*.19,delay);
      tone(f*4.018,.2,v*.065,delay,'triangle');
    }
    function bell(f) {
      [1,2.04,2.76,4.13,5.19].forEach(function (m,i) {tone(f*m,4.4-i*.78,.23/(1+i),0);});
    }
    return {tone:tone,key:key,bell:bell,silence:silence};
  }
  // Model dry ink as holes in the stamp, so the grain of the letter or
  // receipt underneath comes through even after it is laid into perspective.
  function stamp(post) {
    var c=buffer(544,252);
    c.translate(410,126);c.fillStyle=c.strokeStyle=post?'#992f28':'#a6331f';
    c.lineWidth=6;c.beginPath();c.arc(0,0,107,0,tau);c.stroke();
    c.lineWidth=2.5;c.beginPath();c.arc(0,0,95,0,tau);c.stroke();
    if(post) {
      c.textAlign='center';c.font='bold 27px Georgia,serif';c.fillText('WEST PIER',0,42,133);
      c.lineWidth=4;
      for(var i=0;i<4;i++) {
        c.beginPath();
        for(var x=-402;x<=-89;x+=3)c.lineTo(x,-46+i*28+8*Math.sin(x*.042));
        c.stroke();
      }
      c.beginPath();c.moveTo(-64,12);c.lineTo(64,12);c.moveTo(-53,55);c.lineTo(53,55);
      c.moveTo(-38,67);c.lineTo(38,67);c.stroke();
      c.beginPath();c.moveTo(-16,7);c.lineTo(-9,-41);c.lineTo(9,-41);c.lineTo(16,7);c.fill();
      c.fillRect(-17,-47,34,6);c.strokeRect(-9,-64,18,17);
      c.beginPath();c.moveTo(-15,-64);c.lineTo(0,-73);c.lineTo(15,-64);c.fill();
      for(var d=-1;d<=1;d+=2) {
        c.beginPath();c.moveTo(d*16,-53);c.lineTo(d*58,-34);c.lineTo(d*19,-43);c.fill();
        star(c,d*57,-11,11,'#992f28');
      }
    } else {
      c.font='bold 72px KaiTi,SimSun,serif';c.textAlign='center';c.fillText('茶讫',0,24,151);
      for(var j=-1;j<=1;j+=2) {
        c.save();c.scale(1,j);c.translate(0,-59);
        for(i=0;i<5;i++) {c.rotate(tau/5);c.beginPath();c.ellipse(0,-9,5,7,0,0,tau);c.fill();}
        c.restore();
      }
    }
    c.globalCompositeOperation='destination-out';c.fillStyle='#18131e';
    for(i=1;i<3000;i++) {
      c.globalAlpha=.24+.76*rand(i+21);
      c.fillRect((post?540:218)*rand(i+5)-(post?410:109),218*rand(i)-109,1+rand(i+10)*3.6,1.5+rand(i+8)*1.8);
    }
    return c.canvas;
  }
  function artwork(api,name,active) {
    return api.scenery(name+'Avif').catch(function () {
      if(!active || active())return api.scenery(name+'Webp');
    });
  }
  function gallery(api) {
    // Optional artwork belongs to this visit, never to the next visitor to
    // the shared canvas. E.g. leaving the station while AVIF is decoding.
    var art=Object.create(null);
    function picture(name) {
      if(!art)return null;
      if(!(name in art)) {
        art[name]=null;
        artwork(api,name,function () {return !!art;}).then(function (img) {
          if(!art || !img)return;
          art[name]=img;
          if(api.still())api.draw();
        },function () { /* The procedural scene remains usable without the image. */ });
      }
      return art[name];
    }
    return {picture:picture,dispose:function () {art=null;}};
  }
  function frame(canvas,api) {
    var w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),music=sound(),art=gallery(api);
    canvas.width=1960;canvas.height=800;
    return {
      c:c,api:api,music:music,start:api.clock(),picture:art.picture,
      draw:function (t) {
        c.clearRect(0,0,1960,800);
        c.save();this.paint(t-this.start);c.restore();
      },
      silence:music.silence,
      dispose:function () { art.dispose();music.silence();canvas.width=w;canvas.height=h; }
    };
  }
  window.afScenery={tau:tau,schoolTune:[1,3,5,2,1],unit:unit,ease:ease,rand:rand,glow:glow,star:star,
    dust:dust,shower:shower,rings:rings,sound:sound,frame:frame,stamp:stamp,gallery:gallery,artwork:artwork,buffer:buffer,halo:halo};
})();
