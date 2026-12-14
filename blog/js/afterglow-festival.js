/* Fireworks over the harbor and reflected in the apartment windows. */
(function () {
  'use strict';
  var pi=Math.PI,sin=Math.sin,cos=Math.cos;
  var palette=['#ffc06b','#ff8864','#97dcff','#efb6fb'];
  function sat(n) {return Math.max(0,Math.min(1,n));}
  function bloom(c,x,y,r,color,strength) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.globalAlpha=strength;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function shell(c,t,x,y,r,id) {
    var color=palette[id%4],span=2.05+id*.13;
    if(t<-.8 || t>=span)return;
    if(t<0) {
      var h=y+t*t*r*2;
      bloom(c,x,h,r*.095,color,.95);
      c.globalAlpha=.7;c.fillStyle=color;c.fillRect(x,h,r*.015,r*.22);return;
    }
    var a=t/span,force=1-Math.exp(-4.25*a);
    var after=1-Math.exp(-4.25*Math.max(0,a-.056));
    bloom(c,x,y,r*.86,color,.24*sat((1-a)*1.8));
    bloom(c,x,y,r*.19,color,.85*Math.exp(-a*16));
    for(var j=0;j<92;j++) {
      var angle=2.39996*j+id*.33,len=r*(.48+.51*Math.sqrt(1-j/92))*(.89+.11*sin(j*23));
      var dx=cos(angle)*len,dy=sin(angle)*len,gravity=r*.47*a*a;
      var u=x+dx*force,v=y+dy*force+gravity;
      var br=sat((.94-a)*2.2)*(.72+.28*sin(t*12+j*33));
      c.lineWidth=r*.009;c.globalAlpha=br;
      c.strokeStyle=j%5?color:'#fcefc7';
      c.beginPath();c.moveTo(x+dx*after,y+dy*after+gravity*.84);c.lineTo(u,v);c.stroke();
      if(j%3===0||a<.34) {
        c.fillStyle='#fff4c8';c.fillRect(u,v,r*.014,r*.02);
        bloom(c,u,v,r*.047,color,br*.63);
      }
    }
  }
  window.afFireworks=function (c,t,w,h) {
    c.save();c.globalCompositeOperation='screen';
    var times=[.7,1.64,2.35,3.15,4.63];
    var positions=[[.26,.175,.144],[.67,.151,.114],[.455,.2,.156],[.18,.13,.105],[.77,.16,.165]];
    times.forEach(function (delay,i) {
      var pos=positions[i];shell(c,t-delay,w*pos[0],h*pos[1],h*pos[2],i);
    });
    c.restore();
  };
}());
