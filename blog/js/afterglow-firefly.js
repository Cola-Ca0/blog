/* Two views of the same pastry box. Keep a high resolution patch only where
   the gift lives, so the lake and its reflections can keep their smaller canvas. */
(function () {
  'use strict';
  var x=839,y=403,left=695,top=270,width=252,height=201,scale=4;
  // Trace the lid, including the loose bow and the enamel pendant, on its own
  // plane. The base remains registered to the same floorboards throughout.
  var lidPath='M0 0 H1536 V373 L1506 392 1351 657 511 607 479 633 491 657 '+
    'Q551 673 536 740 L499 728 490 761 463 744 438 777 426 742 397 746 394 710 '+
    'Q333 711 371 665 L414 641 442 622 437 600 238 588 Q128 687 188 824 L97 740 '+
    'Q69 716 115 580 L0 577 Z';
  function shade(c,x,y,r,h,a) {
    c.save();c.translate(x,y);c.scale(r,h);
    var g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#080e28');g.addColorStop(.45,'#081026bf');g.addColorStop(1,'#10132900');
    c.fillStyle=g;c.globalAlpha=a;c.fillRect(-1,-1,2,2);c.restore();
  }
  function lid(fx,box) {
    var top=fx.buffer(576,384);top.scale(576/1536,576/1536);
    top.clip(new Path2D(lidPath));top.drawImage(box,0,0,1536,1024);
    return top.canvas;
  }
  function decorate(fx,source) {
    var face=fx.buffer(576,384);
    face.imageSmoothingQuality='high';face.drawImage(source,0,0,576,384);
    // Blue night in the paper's shadow, the amber lantern just to the right.
    var g=face.createLinearGradient(23,265,543,90);
    g.addColorStop(0,'#2530634b');g.addColorStop(.66,'#28224a2c');g.addColorStop(1,'#ffbf680d');
    face.globalCompositeOperation='source-atop';face.fillStyle=g;face.fillRect(0,0,576,384);
    return face.canvas;
  }
  // A cut-paper miniature for a slow connection or a missing sheet. Keep
  // both states and the seam aligned, including in a very early photograph.
  function miniature(fx,inside) {
    var c=fx.buffer(352,235),gold='#e6b876';
    c.scale(4,4);c.translate(44,26.5);c.lineJoin=c.lineCap='round';
    function band(a,b,d,e) {
      var g=c.createLinearGradient(-38,a,33,b);
      g.addColorStop(0,d);g.addColorStop(1,e);return g;
    }
    function paper(path,color,edge,size) {
      var shape=new Path2D(path);
      if(color) {c.fillStyle=color;c.fill(shape);}
      if(edge) {c.strokeStyle=edge;c.lineWidth=size||.35;c.stroke(shape);}
    }
    paper('M-38 7L-25 -9L40 -6L31 10Z',band(7,-3,'#a18171','#ffe3b1'),gold);
    if(inside) {
      paper('M-33 8Q-34 -13 -18 -15L-4 -23Q14 -25 14 -9L1 9Z',band(-19,8,'#492335','#aa5426'));
      c.fillStyle='#b3562c';c.beginPath();c.arc(-17,2,13,0,fx.tau);c.fill();
      paper('M-17 1C-11 4 -12 -5 -18 -3C-27 -1 -22 11 -13 7C1 1 -14 -19 -25 -6Q-33 3 -26 10',null,'#f2bc79',2.4);
      paper('M-18 -16Q-17 -23 -8 -20Q-9 -13 -18 -16','#8da345');
      fx.star(c,-18,-15,4,'#ffeabb');
      paper('M5 10L18 -7L37 -5L28 11Z','#a8b9a3');
      for(var i=0;i<2;i++) {
        c.save();c.translate(i*6.4,0);
        paper('M12 7L20 -1M20 -1L21 -4M20 -1L23 -4M20 -1L25 -4',null,'#90602a',1.5);
        paper('M12 7L20 -1M20 -1L21 -4M20 -1L23 -4M20 -1L25 -4',null,'#ffe3a4',.7);c.restore();
      }
    }
    paper('M-38 7L31 10V24L-38 21Z',band(23,0,'#1d273f','#1e465a'),gold);
    paper('M-36 8.5L29 11.5V22.5L-36 19.5Z',null,'#b18c5c');
    paper('M31 10L40 -6V10L31 24Z',band(-1,1,'#192034','#816642'),gold);
    fx.star(c,26,19,2,'#ffe091');
    if(!inside) {
      paper('M-39 1L32 4L41 -7V-3L32 9L-39 6Z','#ac8462','#ecce9d');
      paper('M-39 1L-27 -12L41 -7L32 4Z',band(8,-9,'#888499','#ffdda4'),gold);
      paper('M-22 13V1L-10 -11',null,'#376275',5);
      paper('M-21 -2C-41 -25 -42 1 -21 -2C-7 -23 2 -4 -21 -2L-9 5L-13 7Z',band(-16,2,'#41767b','#15203f'),'#9cbac2',.65);
      paper('M-21 -2Q-33 0 -33 11L-30 9L-28 12Q-28 2 -21 -2','#294b67','#8aa7b7');
      fx.star(c,-21,-2,3.4,'#fff1b5');
      for(i=0;i<5;i++)fx.star(c,14+i*3.4,1-Math.sin(i)*2-i,1.6,'#597396');
    }
    return c.canvas;
  }
  window.afFirefly=function (surf,api) {
    var fx=window.afScenery,fire=fx.halo('#ffe672'),teal=fx.halo('#70ffdc');
    var c=fx.buffer(width*scale,height*scale),layer=c.canvas;
    layer.setAttribute('aria-hidden','true');layer.className='aw-picnic';
    Object.assign(layer.style,{left:left/12+'%',top:top/4.71+'%',width:width/12+'%',height:height/4.71+'%'});
    surf.after(layer);c.scale(scale,scale);c.translate(x-left,y-top);
    var alive=true,wrapped,open,lidArt,last=0,target=0,changed=-9;
    function active() {return alive;}
    function load(name) {
      fx.artwork(api,name,active).then(function (img) {
        if(!alive)return;
        if(name==='firegift') {wrapped=decorate(fx,img);lidArt=lid(fx,wrapped);}
        else open=decorate(fx,img);
        if(api.still())api.draw();
      },function () { /* Keep the matching paper miniature. */ });
    }
    load('firegift');load('firecake');
    function progress(t) {
      if(api.still() || last===target)return target;
      var duration=.97*Math.abs(target-last);
      return last+(target-last)*fx.ease((t-changed)/duration);
    }
    function toggle(opened) {
      var now=api.clock();
      last=progress(now);target=opened?1:0;changed=now;
    }
    function glimmer(t,p) {
      for(var i=1;i<=17;i++) {
        var f=fx.rand(i+31),blink=.5+.5*Math.cos(i*1.2+t*(1.56+f));
        var dx=-95+175*fx.rand(i+71)+13*Math.sin(t*.71+i);
        var dy=-24-65*fx.rand(7*i)+12*Math.cos(i*1.3+.96*t);
        var glow=i%3?fire:teal;
        glow(c,dx,dy,5+10*f,.47+.47*blink);
        c.globalAlpha=.44+blink*.53;
        c.fillStyle=i%3?'#fff7a6':'#9ffff0';c.beginPath();c.arc(dx,dy,.46+.76*f,0,fx.tau);c.fill();
        c.globalAlpha=1;
      }
      if(p<=0)return;
      c.save();c.globalAlpha=p;
      for(var j=0;j<2;j++) {
        var v=fx.ease((p-.12*j)/.86),a=3+24*j;
        var px=a+v*(j?7:-13)+3*Math.cos(t*1.4+j);
        var py=20-v*(96+j*16)+4*Math.sin(t+j*1.8);
        (j?teal:fire)(c,px,py,21,.74);
        fx.star(c,px,py,3.7+1.3*Math.sin(t*2+j),'#fffbd4');
      }
      c.restore();
    }
    function paint(t,fixed) {
      var p=fixed?target:progress(t);
      if(fixed)t=3.7;
      c.clearRect(left-x,top-y,width,height);
      glimmer(t,p);
      shade(c,-23,23,75,13,.69);
      c.save();c.rotate(.05);shade(c,-5,23.5,54,6.5,.98);shade(c,-4,24,50,3,.88);c.restore();
      // Lift first, then set down the lid on the left behind the box.
      var lift=Math.sin(Math.PI*p),swing=fx.ease((p-.12)/.76);
      function cover() {
        c.save();c.translate(-58*swing,9*swing-49*lift);
        c.rotate(-.15*swing-.075*lift);c.scale(1-.1*swing,1-.1*swing);
        c.drawImage(lidArt,-44,-26.5,88,58.67);c.restore();
      }
      if(!wrapped) {wrapped=miniature(fx,false);lidArt=lid(fx,wrapped);}
      if(p>0) {
        if(!open)open=miniature(fx,true);
        shade(c,-62*swing,19,51,9,.82*swing);
        if(p>=.5)cover();
        c.drawImage(open,-44,-26.5,88,58.67);
        if(p<.5)cover();
        fire(c,21,-4,12,.38+.16*Math.sin(t*2.3));
      } else {
        c.drawImage(wrapped,-44,-26.5,88,58.67);
        teal(c,-18,15,9,.38+.28*Math.cos(t*2.5));
      }
      // Two glints on the gold print line up with the two fireflies above.
      fire(c,26,20,9,.39+.17*Math.sin(t*1.7));
      var twinkle=Math.pow(Math.max(0,Math.cos(2.55*t)),7);
      if(twinkle>.01)fx.star(c,26,20,twinkle*3.6,'#ffeab6');
    }
    return {
      draw:paint,toggle:toggle,
      moving:function () {return progress(api.clock())!==target;},
      print:function (pen,w,h) {pen.drawImage(layer,left*w/1200,top*h/471,width*w/1200,height*h/471);},
      dispose:function () {alive=false;layer.remove();}
    };
  };
})();
