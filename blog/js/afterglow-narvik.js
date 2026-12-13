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
  function leg(c,phase,hip,color) {
    // A planted boot travels backwards one half-stride relative to the moving body.
    var u=phase*2, swing=Math.max(0,u-1);
    var ankle=u<=1 ? 9-18*u : -9*cos(pi*swing);
    var foot=-3-6*sin(pi*swing), dy=foot-hip;
    var d=Math.hypot(ankle,dy);
    var bend=Math.sqrt(Math.max(0,14.6*14.6-d*d/4))/d;
    var knee=ankle/2+dy*bend, y=hip+dy/2-ankle*bend;
    limb(c,color,6,0,hip,knee,y);
    limb(c,color,4.6,knee,y,ankle,foot);
    limb(c,'#0e1520',4,ankle,foot,ankle+4,foot+1);
  }
  var coat=new Path2D('M-5 -21L1 -23Q6 -23 7 -18L6 -6L8 5L-8 6L-5 -5Z');
  var cap=new Path2D('M-2 -26Q-2 -34 4 -34Q10 -34 10 -27L12 -25L-3 -25Z');
  function walker(c,x,y,scale,phase) {
    var stride=cos(phase*pi*2), hip=-29.8+1.45*cos(phase*pi*4);
    c.save();c.translate(x,y);c.scale(scale,scale);
    oval(c,'#10192973',-5,0,17,1.7);
    c.lineCap='round';
    leg(c,(phase+.5)%1,hip,'#0e1725');
    leg(c,phase,hip,'#25313b');
    c.translate(0,hip);c.rotate(.14+.025*stride);
    limb(c,'#121924',4,3,-18,5+5*stride,-9);
    limb(c,'#161e29',3.6,5+5*stride,-9,10+6*stride,-6);
    c.fillStyle='#162230';c.fill(coat);
    limb(c,'#4b5151',1,6,-17,6,-6);
    limb(c,'#0d1421',2,-5,-6,5,-6);
    oval(c,'#131b29',4,-24,4.6,5.6);
    c.fillStyle='#0c1623';c.fill(cap);
    limb(c,'#a58268',.95,4,-33,8,-31);
    limb(c,'#181f29',8,-8,-17,-9,-8);
    limb(c,'#39404a',2,-11,-17,-12,-11);
    limb(c,'#27323c',5,-2,-18,-3-6*stride,-10);
    limb(c,'#19232f',4,-3-6*stride,-10,3-7*stride,-5);
    c.restore();
  }
  var vehicle=new Path2D('M-20 -6L-17 -9L-8 -10L-6 -14L3 -15L9 -12L24 -13L24 -11L9 -10L15 -8L19 -5L16 -1L-15 -1Z');
  function silhouette(c,x,y,k) {
    c.save();c.translate(x,y);c.scale(k,k);
    oval(c,'#0e1724a6',0,0,22,2);
    c.fillStyle='#0f1926';c.fill(vehicle);
    limb(c,'#ba8967',.85,-6,-14,3,-15);
    limb(c,'#687586',.8,-16,-8,11,-8);
    limb(c,'#314050',1.4,-13,-3,14,-3);
    c.restore();
  }
  var starts=[12,40,83,109,131,212,239,314,331];
  function quay(c,t) {
    // The quayside runs under the crane and vanishes behind the middle mullion.
    // Fade each figure out before it reaches open water.
    c.save();
    c.globalAlpha=.9;
    silhouette(c,854,383,.70);
    silhouette(c,1035,370,.89);
    for (var j=0;j<starts.length;j++) {
      var size=.194+(j%3)*.021, speed=6.8;
      var d=(starts[j]+speed*t)%370, x=772+d;
      var y=390-d*.076+(j%3);
      var phase=(t*speed/(36*size)+j*.37)%1;
      c.globalAlpha=.93*Math.min(1,d/14,(370-d)/14);
      walker(c,x,y,size,phase);
    }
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
  window.afNarvikWindow=function (picture) {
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
      if (window.afFlyover) {
        c.save();c.translate(334,17);c.scale(1.04,.83);
        window.afFlyover(c,t);
        c.restore();
      }
      fires.forEach(function (fire) { fire(c,t); });
      quay(c,t);
      c.restore();
    };
  };
}());
