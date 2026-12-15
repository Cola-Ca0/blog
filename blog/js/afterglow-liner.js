/* The front of the night express is one painted face. The flank, wheelbase,
   windows, splash and headlight reflections share the track's vanishing point. */
(function () {
  'use strict';
  var vx=452,vy=475,approach=4.4;
  function fallback(c) {
    // Leave a readable train behind the rain even if both formats fail.
    var g=c.createLinearGradient(0,0,600,0);
    g.addColorStop(0,'#215283');g.addColorStop(.44,'#132956');g.addColorStop(1,'#483856');
    c.fillStyle=g;c.beginPath();c.roundRect(18,22,564,677,78);c.fill();
    c.strokeStyle='#c09b65';c.lineWidth=6;c.stroke();
    c.fillStyle='#10213b';c.beginPath();c.roundRect(40,119,520,188,36);c.fill();
    c.fillStyle='#c4e5ff56';c.fillRect(61,133,21,152);c.fillRect(378,133,102,151);
    c.fillStyle='#e9c787';c.fillRect(22,351,556,15);
    for(var k=0;k<2;k++) {
      c.fillStyle='#ffdb85';c.beginPath();c.arc(93+414*k,426,36,0,7);c.fill();
      c.fillStyle='#232537';c.fillRect(124+320*k,684,34,48);
    }
    c.fillStyle='#162639';c.fillRect(108,540,384,110);
  }
  function face(fx,img,side) {
    var c=fx.buffer(702,780);
    c.drawImage(side,521,0);
    c.imageSmoothingQuality='high';
    if(img)c.drawImage(img,0,0,600,733);else fallback(c);
    c.textBaseline='middle';c.textAlign='center';
    c.font='bold 30px "Microsoft YaHei",sans-serif';
    c.shadowBlur=9;c.shadowColor='#71dbff';c.fillStyle='#dcf6fc';
    c.fillText('星 海',300,78);c.shadowBlur=0;
    return c.canvas;
  }
  function carSide(fx) {
    // The leading edge and all window sills converge on the same point.
    var c=fx.buffer(180,780);
    c.translate(178,404);
    function panel(a,b,top,foot,col) {
      c.fillStyle=col;c.beginPath();
      c.moveTo(-122*a,top*a);c.lineTo(-122*b,top*b);
      c.lineTo(-122*b,foot*b);c.lineTo(-122*a,foot*a);c.fill();
    }
    var g=c.createLinearGradient(-122,-351,-99,242);
    g.addColorStop(0,'#386797');g.addColorStop(.2,'#132e55');g.addColorStop(.72,'#142343');g.addColorStop(1,'#070f25');
    c.fillStyle=g;c.beginPath();c.moveTo(-160,-315);
    c.quadraticCurveTo(-139,-337,-118,-301);
    c.lineTo(-12,-29);c.lineTo(-12,28);c.lineTo(-126,284);c.closePath();c.fill();
    panel(.97,.10,-297,-290,'#6693bd');panel(.98,.10,-274,-268,'#08162c');
    panel(1,.10,-244,-238,'#a8d5f1');panel(1,.10,-8,-4,'#d89950');
    panel(1,.10,12,18,'#ba8644');panel(1,.10,39,41,'#d9ba76');
    panel(1,.10,172,194,'#111522');panel(1,.10,198,201,'#5294b7');
    for(var i=0;i<22;i++) {
      var near=1/(1+i*.29),far=1/(1.219+i*.29),mid=(near+far)/2;
      if(i%7===6) {
        panel(near,far,-254,248,'#060c1f');panel(mid,far,-249,219,'#1e3653');continue;
      }
      var g1=c.createLinearGradient(0,-219*mid,0,-28*mid);
      g1.addColorStop(0,'#362339');g1.addColorStop(.26,'#cc8648');
      g1.addColorStop(.48,'#ffdf94');g1.addColorStop(.85,'#b77851');g1.addColorStop(1,'#684947');
      panel(near,far,-219,-19,'#0b1024');
      panel(near*.991,far*1.01,-201,-31,g1);
      panel(near,far,-165,-159,'#4f393b');panel(near,mid,-79,-28,'#43293593');
      panel(near,near*.98,-232,218,'#7eabcf66');panel(near,far,239,293,'#111627');
      panel(near,far,74,154,'#3c79983a');
      if(!i)panel(near*.956,mid,-216,151,'#ffa95970');
    }
    return c.canvas;
  }
  window.afLiner=function (f,fx) {
    var c=f.c,side=carSide(fx),facePlate,current,parked;
    var light=fx.halo('#ffcf7c'),white=fx.halo('#ffefd3'),spray=fx.halo('#a7dafa');
    var strips=fx.buffer(256,200),beam=fx.buffer(480,280);
    // Preintegrate the headlight penumbra. Both lamps use the same cone.
    var haze=beam.createLinearGradient(0,0,0,280);
    haze.addColorStop(0,'#ffeba007');haze.addColorStop(.55,'#f9d68004');haze.addColorStop(1,'#f2b04e00');
    beam.fillStyle=haze;
    for(var step=1;step<=25;step++) {
      var width=step*7.4;
      beam.beginPath();beam.moveTo(344,0);beam.lineTo(355,0);
      beam.lineTo(187+width,280);beam.lineTo(187-width,280);beam.fill();
    }
    for(var i=0;i<180;i++) {
      strips.globalAlpha=.14+fx.rand(i+45)*.7;
      strips.fillStyle=i%5?'#ffc26b':'#fff3bf';
      var y=fx.rand(i+2)*199;
      strips.fillRect(128+(fx.rand(i+6)-.5)*(y*.48+18)-10,y,3+fx.rand(i+18)*28,1+fx.rand(i+8));
    }
    f.picture('liner');
    function lights(t,x,y,d) {
      // The rails are wet. Project the reflected highlights toward the viewer.
      c.save();c.globalCompositeOperation='screen';
      for(var k=-1;k<=1;k+=2) {
        var ax=x+k*d*.645,ay=y-d*.93;
        var tremor=.91+.06*Math.sin(17*t+k);
        c.drawImage(beam.canvas,ax-2.27*d,ay,3.12*d,1.82*d);
        light(c,ax,ay,18+d*.55,.85*tremor);white(c,ax,ay,7+d*.27,tremor);
        c.save();c.globalAlpha*=fx.ease(d/156);c.translate(ax,y);c.transform(.61,0,-1.17,1,0,0);
        light(c,0,40,146,.57);
        for(var j=0;j<9;j++) {
          var off=j*21;
          c.drawImage(strips.canvas,0,off,256,21,-128+6*Math.sin(t*5+j*2),off,256,21);
        }
        c.restore();
      }
      var stop=fx.ease(d/143);
      c.globalAlpha*=stop*.65;
      c.translate(390,661);c.scale(1.5,.56);light(c,15,0,163,1);
      c.restore();
    }
    function body(c,x,y,scale,tilt,s) {
      c.save();c.translate(x,y);c.rotate(tilt);
      c.scale(scale,scale);
      c.fillStyle='#091224ce';c.beginPath();c.ellipse(0,0,267,28,0,0,fx.tau);c.fill();
      c.drawImage(facePlate,-300,-723);
      c.globalCompositeOperation='screen';
      // Slender glints slip across the two windshield panes while braking.
      for(var n=0;n<2;n++) {
        var px=-251+302*n+120*(1-s*s);
        c.fillStyle='#c4edf927';c.fillRect(px,-585,3,140);
        c.fillStyle='#fff1ab24';c.fillRect(px+6,-585,10,140);
        white(c,px,-459,45,.25+.2*s);
      }
      c.restore();
    }
    return function (t,age) {
      var img=f.picture('liner');
      if(!facePlate || current!==img) {current=img;facePlate=face(fx,img,side);parked=null;}
      var p=fx.unit(age/approach),s=1-p;
      // Parabolic braking in world distance. Project the distance once.
      var d=154/(1+6.6*s*s),x=vx-1.25*d,y=vy+d;
      var scale=1.88*d/600,tilt=.006*s*Math.sin(age*8);
      c.save();c.globalAlpha=fx.ease(age/.55);
      // Rasterise at the final scale once, including the glass. Rain, lights
      // and reflections are still independent after the train comes to rest.
      if(s)body(c,x,y,scale,tilt,s);
      else {
        if(!parked) {
          parked=fx.buffer(396,401);
          body(parked,x-88,y-266,scale,0,0);
        }
        c.drawImage(parked.canvas,88,266);
      }
      lights(t,x,y,d);
      var opacity=fx.ease(p*4)*(1-fx.ease((age-approach+.56)/1.9));
      if(opacity>0) {
        c.globalCompositeOperation='screen';c.globalAlpha*=opacity;
        for(var i=0;i<22;i++) {
          var r=(t*.9+fx.rand(i+34))%1,sgn=i%2?1:-1;
          spray(c,x+sgn*d*(.62+r*.81),y-d*(r*.33+.04)+3*Math.sin(i),d*(.17+.43*r),.46*(1-r));
        }
      }
      c.restore();
    };
  };
}());
