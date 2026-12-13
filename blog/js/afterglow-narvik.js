/* The original 2001 × 786 illustration stays in place, even in the 1940 broadcast.
   All scenery here is transparent and clipped to the eight individual panes. */
(function () {
  'use strict';
  var sin=Math.sin, cos=Math.cos, pi=Math.PI;
  var glass=new Path2D(
    'M600 52L713 46V165L592 170Q600 98 600 52Z '+
    'M729 45L950 36V157L729 164Z M979 35L1338 22V145L979 156Z '+
    'M1356 22L1564 16Q1564 83 1570 140L1356 145Z '+
    'M591 181L713 177V449L571 446Q568 381 559 316Q579 246 591 181Z '+
    'M729 177L950 169V455L729 448Z M979 169L1338 158V462L979 454Z '+
    'M1356 158L1573 153Q1583 259 1570 440Q1507 440 1460 462L1356 462Z'
  );
  function limb(c,color,width,x,y,u,v) {
    c.strokeStyle=color;c.lineWidth=width;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function oval(c,color,x,y,w,h,angle) {
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle||0,0,pi*2);c.fill();
  }

  // A full running stride covers 74 model units. The boot stays planted
  // through contact, then the heel lifts as the other knee comes through.
  var stride=74;
  function leg(c,phase,hip,near) {
    var swing=unit((phase-.14)/.72), lift=sin(pi*swing);
    var x=stride*(phase<.5 ? -phase : 1-phase);
    if (swing>0 && swing<1) x=stride*.14*(2*swing*swing*(3-2*swing)-1)-9*sin(2*pi*swing);
    var y=-3-(15+4*cos(pi*swing))*lift, dy=y-hip;
    var d=Math.hypot(x,dy), bend=Math.sqrt(Math.max(0,15.3*15.3-d*d/4))/d;
    var knee=x/2+dy*bend, kneeY=hip+dy/2-x*bend;
    limb(c,near?'#27303b':'#101823',7,0,hip,knee,kneeY);
    limb(c,near?'#192432':'#101823',5.4,knee,kneeY,x,y);
    if (near) limb(c,'#66615b',1.2,2,hip-1,knee+2,kneeY-1);
    var tilt=lift*(1+.6*cos(pi*swing));
    limb(c,'#090f1b',4.8,x-1,y,x+5*cos(tilt),y+5*sin(tilt)+.6);
  }

  function arm(c,swing,near) {
    var angle=swing*.91-.14, x=11*sin(angle),y=-18+11*cos(angle);
    var wrist=x+10*cos(angle),hand=y-10*sin(angle);
    limb(c,near?'#303b44':'#0d1824',6,0,-18,x,y);
    limb(c,near?'#202b38':'#0f1a29',5,x,y,wrist,hand);
    oval(c,'#0c1420',wrist,hand,2.8,3);
    if (near) limb(c,'#96775b',1.2,x,y-2,wrist,hand-2);
  }
  var coat=new Path2D('M-7 -17Q-6 -25 6 -21L9 -14L6 -6L9 5L-10 6L-7 -5Z');
  var cap=new Path2D('M-4 -27Q-4 -35 3 -35Q10 -35 10 -29L12 -27L5 -27L3 -24L-5 -24Z');
  function runner(c,x,y,scale,phase,dir,lean) {
    var swing=sin(2*pi*phase), hip=-28.8+2.45*cos(4*pi*phase);
    c.save();c.translate(x,y);c.scale(dir*scale,scale);
    oval(c,'#0b1126a6',-3,0,19,2);
    c.lineCap='round';
    leg(c,(phase+.5)%1,hip,false);
    leg(c,phase,hip,true);
    c.translate(0,hip);c.rotate(lean+.035*swing);
    arm(c,-swing,false);
    c.fillStyle='#172332';c.fill(coat);
    limb(c,'#925e44',1.4,6,-19,8,-14);
    limb(c,'#0c1524',2.5,-6,-5,6,-5);
    limb(c,'#111c29',9,-9,-17,-10,-8);
    limb(c,'#536173',1.7,-12,-19,-13,-10);
    oval(c,'#805949',5,-26,4.8,5.3);
    limb(c,'#111c27',5,0,-22,7,-21);
    c.fillStyle='#0d1724';c.fill(cap);
    limb(c,'#ce9c70',1.8,1,-34,6,-33);
    arm(c,swing,true);
    c.restore();
  }

  // Uneven arrivals on two separate piers. The trees, cranes and central
  // window post hide the ends of each route. Use travelled distance for gait.
  var distant=[1.31,2.18,5.02,8.59,11.6], close=[1.58,2.24,4.98,8.45,11.34,11.96];
  function crossing(c,t,times,far) {
    var length=far ? 191 : 211,dir=far ? -1 : 1;
    for (var i=0;i<times.length;i++) {
      var age=(t+times[i])%(far ? 13.62 : 14.34);
      var speed=(far ? 27 : 34)+1.6*sin(i*4.1), d=age*speed;
      if (d>=length) continue;
      var x=(far ? 1151 : 754)+dir*d;
      var y=far ? 358.5+d*.065 : 384-d*.016;
      var depth=sin(i*8.3), scale=(far ? .221 : .28)+depth*.018;
      c.globalAlpha=(far ? .88 : .97)*Math.min(1,d/17,(length-d)/11);
      runner(c,x,y+depth*1.5,scale,(d/(stride*scale)+i*.31)%1,dir,.25+.06*depth);
    }
  }
  function quay(c,t) {
    c.save();
    crossing(c,t,distant,true);
    crossing(c,t,close,false);
    c.restore();
  }

  // Heights along the actual ridges in the cabin painting. Nothing on the near
  // side of an eave can burn. Only reflected light reaches the snow and windows.
  var roofs=[
    {x:645,y:301,size:11,edge:[626,300,634,298,641,302,651,300,657,303,663,301]},
    {x:772,y:355,size:23,edge:[733,357,748,355,757,349,766,356,776,357,780,353,798,355,806,360]},
    {x:1015,y:341,size:17,water:true,edge:[981,346,995,342,1005,343,1018,339,1036,340,1042,344,1055,343]}
  ];
  function ridge(points,x) {
    if (x<=points[0]) return points[1];
    for (var i=2;i<points.length;i+=2) {
      if (x<=points[i]) return points[i-1]+(x-points[i-2])*(points[i+1]-points[i-1])/(points[i]-points[i-2]);
    }
    return points[points.length-1];
  }
  function unit(v) { return Math.max(0,Math.min(1,v)); }

  // Periodic turbulence shared by the three updrafts. Interpolate in space so
  // that the same eddy can be followed from the eaves up into the cold smoke.
  var field=new Float32Array(256*256);
  var seed=1940;
  for (var k=0;k<field.length;k++) {
    seed=(1664525*seed+1013904223)>>>0;
    field[k]=seed/2147483648-1;
  }
  function noise(x,y) {
    var u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v;
    a*=a*(3-2*a);b*=b*(3-2*b);
    var l=u&255,r=(u+1)&255,top=(v&255)*256,bot=((v+1)&255)*256;
    return (field[top+l]*(1-a)+field[top+r]*a)*(1-b)+(field[bot+l]*(1-a)+field[bot+r]*a)*b;
  }

  function hearth(f,picture) {
    var size=f.size, left=f.x-2*size, top=f.y-5*size;
    var sheet=document.createElement('canvas'), w=sheet.width=6*size, h=sheet.height=6*size;
    var pen=sheet.getContext('2d',{willReadFrequently:true});
    pen.drawImage(picture,left,top,w,h,0,0,w,h);
    var base=pen.getImageData(0,0,w,h).data, frame=pen.createImageData(w,h), out=frame.data;
    var heights=Array.from({length:w},function (_,i) { return ridge(f.edge,left+i)-top; });
    return function (c,t) {
      var clock=t*(.75+size*.013)+f.x, wind=sin(t*.84)*.09;
      var pulse=.91+.24*noise(clock*1.45,9)+.13*noise(clock*4,45)+.07*sin(clock*11);
      for (var j=0;j<h;j++) {
        var z=(f.y-top-j)/size, a=Math.max(0,z);
        var drift=a*(.17+wind+.083*a)+.19*noise(clock*.58,a*1.8)*a;
        var radius=.63+a*.37, flow=a*2.4-clock*1.51;
        for (var i=0;i<w;i++) {
          var p=4*(j*w+i),x=i/size-2, dx=x-drift;
          var spread=1-(dx*dx+z*z*.92)*.245;
          var above=unit(heights[i]-j+.35);
          var density=0, heat=0, ember=0;
          if (above && Math.abs(dx)<radius*1.6) {
            var u=dx*2.9/(1+a*.32);
            var eddy=noise(u,flow), v=flow+eddy*.43;
            u+=.51*noise(u+.5,flow+17);
            var curl=.55*eddy+.33*noise(u*2.5,v*2)+.19*noise(u*5,v*4)+.1*noise(u*11,v*8);
            var core=1-Math.abs(dx)/radius;
            var fade=unit((4.75-a)*.55)*unit(x+2)*unit(4-x);
            density=above*unit((core+.73*curl)*1.42)*fade*.88;
            ember=unit(1.35-a*.91+curl*.72);
            heat=above*unit(pulse-.98*a-Math.abs(dx)*1.33+.93*curl);
          }
          // Dark smoke absorbs the background. The low, hot part scatters
          // firelight. Brightness on the near side follows the painted surfaces.
          var light=unit(spread)*unit(spread)*pulse*(above ? .5 : .16+base[p+2]*.004)*unit(z+1);
          var alpha=Math.max(density,unit(heat*5),light*.65);
          out[p+3]=alpha*255;
          if (!alpha) continue;
          var red=density*(16+112*ember*ember)+light*201+heat*490;
          var green=density*(21+18*ember)+light*68+heat*heat*325;
          var blue=density*(32-14*ember)+light*8+heat*heat*heat*156;
          out[p]=(red+(alpha-density)*base[p])/alpha;
          out[p+1]=(green+(alpha-density)*base[p+1])/alpha;
          out[p+2]=(blue+(alpha-density)*base[p+2])/alpha;
        }
      }
      pen.putImageData(frame,0,0);
      c.drawImage(sheet,left,top);
      for (var n=0;n<13;n++) {
        var age=(t*(.39+n%4*.093)+n*.618+f.x*.037)%1;
        var sparkX=f.x+size*(.37*sin(n*26)+age*age*.69+.1*sin(age*15+n));
        c.globalAlpha=unit(1-age)*.94;
        c.fillStyle=n%3?'#ff952f':'#ffd083';
        c.fillRect(sparkX,f.y-size*(.39+age*1.75),.9,1.45);
      }
      c.globalAlpha=1;
      if (f.water) reflections(c,t,pulse);
    };
  }

  function reflections(c,t,light) {
    c.save();
    c.globalCompositeOperation='screen';
    c.fillStyle='#ff8b32';
    for (var k=0;k<51;k++) {
      var phase=t*(1.6+k%5*.25)+k*27.11;
      var depth=k%45;
      c.globalAlpha=light*(.26+.19*sin(phase))*(1-depth/53);
      c.fillRect(1011+sin(k*43)*11+sin(phase)*3,374+depth,2+k%7,1);
    }
    c.restore();
  }
  window.afNarvikWindow=function (picture,armor) {
    // Sample the decoded illustration once on entry, outside the radio click.
    var fires;
    try {
      fires=roofs.map(function (f) { return hearth(f,picture); });
    } catch (_) {
      // Keep the radio usable even if the browser denies canvas readback.
      return null;
    }
    return function (c,t) {
      c.save();
      c.scale(1200/2001,471/786);
      c.clip(glass);
      fires.forEach(function (fire) { fire(c,t); });
      quay(c,t);
      if (window.afFlyover) window.afFlyover(c,t,armor);
      c.restore();
    };
  };
}());
