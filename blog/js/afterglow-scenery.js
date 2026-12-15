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
  function rain(c,t,n,length) {
    c.save();c.strokeStyle='#ceeaff';c.lineWidth=1.3;
    for(var i=1;i<=n;i++) {
      var vel=.6+rand(i),y=((t*vel*.62+rand(i+10))%1)*900-70;
      var x=rand(i*2)*2130-.17*y;
      c.globalAlpha=.07+rand(i+3)*.31;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-length*.17*vel,y+length*vel);c.stroke();
    }
    c.restore();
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
  function frame(canvas,api) {
    var w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),music=sound();
    canvas.width=1960;canvas.height=800;
    return {
      c:c,api:api,music:music,start:api.clock(),
      draw:function (t) {
        c.clearRect(0,0,1960,800);
        c.save();this.paint(t-this.start);c.restore();
      },
      silence:music.silence,
      dispose:function () { music.silence();canvas.width=w;canvas.height=h; }
    };
  }
  window.afScenery={tau:tau,unit:unit,ease:ease,rand:rand,glow:glow,star:star,
    dust:dust,rain:rain,rings:rings,sound:sound,frame:frame};
})();
