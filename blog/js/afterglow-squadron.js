/* The highway, aircraft and runners are drawn at different depths in the bay.
   All motion is evaluated at film time, including the four accessible stills. */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos;
  function box(c,x,y,w,h,col) { c.fillStyle=col;c.fillRect(x,y,w,h); }
  function path(c,points,col,width) {
    c.beginPath();c.moveTo(points[0],points[1]);
    for(var i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(width) { c.lineWidth=width;c.strokeStyle=col;c.stroke(); }
    else { c.fillStyle=col;c.fill(); }
  }
  function oval(c,x,y,w,h,col) {
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill();
  }

  // Small faceted models. Roll around the fuselage, then pitch and yaw into the view.
  function flight(c,t,x,y,k,heading,roll,pitch,rotors,glow) {
    if(x < -145 || x > 1345)return;
    var faces=[],ca=cos(roll),sa=sin(roll),cb=cos(heading),sb=sin(heading),cp=cos(pitch),sp=sin(pitch);
    function project(v) {
      var h=v[1]*ca-v[2]*sa,w=v[1]*sa+v[2]*ca;
      var a=v[0]*cp-h*sp,b=v[0]*sp+h*cp,d=a*sb+w*cb;
      var s=320/(320-d);
      return [(a*cb-w*sb)*s,b*s,d];
    }
    function plane(col) {
      var depth=0,pts=[];
      for(var i=1;i<arguments.length;i++) {
        var p=project(arguments[i]);
        pts.push(p[0],p[1]);depth+=p[2];
      }
      faces.push([depth/(arguments.length-1),pts,col]);
    }
    function hull(sections,colors) {
      var prev;
      sections.forEach(function (s) {
        var ring=[];
        for(var i=0;i<8;i++) {
          var a=i*Math.PI/4;
          ring.push([s[0],s[1]-s[2]*cos(a),s[3]*sin(a)]);
        }
        if(prev)for(i=0;i<8;i++)plane(colors[i%colors.length],prev[i],prev[(i+1)%8],ring[(i+1)%8],ring[i]);
        prev=ring;
      });
    }
    var steel=['#82949b','#364b54','#1e3039','#11222c','#1d2e38','#374d56','#556971','#b0bab1'];
    var glass=['#b5d6d3','#44626d','#204052','#142e3b','#233c45','#345361','#6c939b','#9ac0ca'];
    c.save();c.translate(x,y);c.scale(k,k);
    var i,z,p;
    if(rotors) {
      hull([[-43,-8,1,1],[-14,-4,2.1,2.5],[-8,0,7,6],[9,0,7,6],[21,2,4,3],[24,3,1,.8]],steel);
      hull([[7,-4,1,5],[13,-3,4,6],[20,-1,3,4],[22,1,.5,2]],glass);
      plane('#263941',[-45,-8,0],[-47,-19,0],[-43,-18,0],[-37,-6,0]);
      for(i=-1;i<=1;i+=2) {
        z=i*5.6;
        plane('#182931',[-12,-4,z],[-8,-10,z],[6,-9,z],[9,-3,z]);
        plane('#657882',[-12,-4,z],[-8,-10,z],[4,-9,2*i],[0,-6,0]);
        plane('#182932',[-5,2,z],[5,2,z],[1,4,z*2.5],[-4,4,z*2.5]);
        if(i>0)plane('#3f555c',[-7,-3,z+1],[4,-3,z+1],[3,5,z+1],[-7,5,z+1]);
      }
    } else {
      hull([[-36,0,3,5],[-13,-1,5,6],[12,0,4.5,4],[26,.2,2.6,2.8],[42,1,.12,.12]],steel);
      hull([[4,-4,.5,2],[17,-4,3.1,3.3],[21,-4,2,2.5],[27,-2,.3,.5]],glass);
      for(i=-1;i<=1;i+=2) {
        z=i*4;
        plane('#24353e',[-28,0,z],[15,-2,z],[-13,0,z*7.6],[-21,.2,z*7.8]);
        plane('#506570',[-12,-2,z],[15,-2,z],[-13,0,z*7.6]);
        plane('#99a6a5',[13,-2,z],[15,-2,z],[-13,0,z*7.6],[-14,0,z*7.6]);
        plane('#233841',[-22,-2,z],[-30,0,z*3.9],[-38,0,z*4],[-34,-2,z]);
        plane('#293944',[-18,-2,z],[-28,-15,z*2.1],[-33,-15,z*2.1],[-32,0,z]);
        plane('#bec5ba',[-29,-14,z*2.1],[-28,-15,z*2.1],[-33,-15,z*2.1],[-33,-14,z*2.1]);
      }
    }
    faces.sort(function (a,b) {return a[0]-b[0];});
    faces.forEach(function (f) { path(c,f[1],f[2]); });
    if(rotors) {
      function segment(a,b,col,r) {
        var q=project(a),s=project(b);path(c,[q[0],q[1],s[0],s[1]],col,r);
      }
      segment([-1,-6,0],[-1,-14,0],'#101f2b',2.1);
      for(i=0;i<15;i++) {
        var theta=t*21+i*1.571-i%3*.17;
        segment([-1,-14,0],[-1+37*cos(theta),-14,37*sin(theta)],i%3?'#0a1d282e':'#0c2134ab',1.12);
        segment([-43,-9,2],[-43+6*cos(theta),-9+6*sin(theta),2],'#11283779',1);
      }
      [-9,10].forEach(function (u) {
        segment([u,5,4],[u-2,9,5],'#192c31',1.25);p=project([u-2,9,5]);oval(c,p[0],p[1],1.7,1.7,'#11202a');
      });
      p=project([-43,-17,0]);glow(c,p[0],p[1],4,4,'#ff5134',.55+.45*sin(t*8));
      p=project([21,4,2]);glow(c,p[0],p[1],5,4,'#fff7b4',.85);
    } else {
      p=project([-36,0,0]);
      glow(c,p[0],p[1],7,3,'#ff8042',.85);
      glow(c,p[0],p[1],4,1.6,'#ffe397',.78);
    }
    c.restore();
  }
  function traffic(c,t,air) {
    var u=air.part((t+1.55)/8.7),v=air.part((t+.85)/9.85);
    flight(c,t,1400-3120*u,124-64*sin(u*5),.76+.17*sin(7*u),Math.PI-.21,.46+.52*sin(10*u),-.13,false,air.glow);
    flight(c,t,1520-3120*u,144-63*sin(u*5),.55,Math.PI-.21,.18+.63*sin(10*u),-.1,false,air.glow);
    flight(c,t,-135+2035*v,165+49*sin(v*6.3)-v*110,.63+v*.54,.41,.42-.81*sin(7*v),-.16,false,air.glow);
    var s=air.part((t+10)/29);
    flight(c,t,-120+1450*s,185+19*sin(t*.83)-38*sin(s*6.28),.83+.18*cos(.45*t),.29,.12*sin(t),.075+.062*cos(t),true,air.glow);
    flight(c,t,1305-1410*air.part((t+5)/33),151+16*sin(t*.42),.65,Math.PI+.49,.27,-.09,true,air.glow);
  }

  function runner(c,t,x,y,k,dir,i) {
    var phase=t*11.9+i*1.7,bob=-Math.cos(phase*2),stride=cos(phase);
    c.save();c.translate(x,y);c.scale(k*dir,k);c.lineCap='round';c.lineJoin='round';
    oval(c,0,0,4.7,.6,'#101c24ad');
    c.translate(0,-7.1+bob*.34);
    function leg(side,color) {
      var cycle=phase/(2*Math.PI)+(side<0?.5:0),u=cycle-Math.floor(cycle);
      // Keep the stance foot planted as the body moves past it. The other
      // heel lifts behind the runner before the knee swings forward.
      var swing=Math.max(0,(u-.43)/.57),rise=sin(Math.PI*swing);
      var ankle=u<.43?1.8-8.4*u:-1.81+3.61*swing-2.45*sin(2*Math.PI*swing);
      var a=side*stride,knee=1.3+a*2.18+rise*.95;
      var sole=7.1-bob*.34-rise*3.33;
      path(c,[0,0,knee,3.2-1.3*a,ankle,sole-.52,ankle+1,sole-.45],color,1.61);
      path(c,[ankle-.3,sole-.4,ankle+1,sole-.36],'#151e23',1.1);
    }
    leg(-1,'#101c24');leg(1,'#304245');
    path(c,[-1.9,.5,-1,-5,2,-6,3,-3,1,.6],'#243337');
    path(c,[-2.6,-.9,-2.1,-5.8,-.4,-5.9,-.3,-1],'#13212a');
    path(c,[-2.2,-5.3,1.6,-6,2.3,-5.6],'#7b826d',.75);
    oval(c,2.2,-6.8,1.32,1.59,'#443f34');
    path(c,[.45,-6.6,.68,-8.38,2,-8.96,3.49,-8.3,3.88,-6.91],'#1a2730');
    path(c,[1,-8.25,2.35,-8.8,3.42,-8.1],'#80918b',.66);
    path(c,[.44,-4.6,-stride*2-.3,-2.1,2.9-stride*.65,-3.1],'#57655a',1.39);
    path(c,[2.6,-5,3.5+stride,-3.3,4.32,-3.8],'#18272b',1);
    box(c,-2.1,-4.5,1.6,.8,i%3?'#b26a37':'#76cec1');
    c.restore();
  }
  function tank(c,t,x,y,scale,dir) {
    c.save();c.translate(x,y);c.scale(dir*scale,scale);
    oval(c,-1,-1,27,2.9,'#0a191fe6');
    path(c,[-25,-8,-19,-1,15,0,23,-7,20,-9,-21,-9],'#142227');
    for(var i=0;i<8;i++) {
      var u=i*5.25-19;
      oval(c,u,-4.8,2.53,2.63,'#42504a');oval(c,u,-4.8,1.87,1.93,'#1f3031');
      oval(c,u+.65*cos(t*6),-4.8+.65*sin(t*6),.65,.65,'#727663');
    }
    for(i=0;i<18;i++)box(c,-19+i*2.1-2.1*((t*5)%1),-1.55,.9,1,'#354349');
    c.translate(0,.24*sin(t*16));
    path(c,[-25,-13,14,-13,24,-9,20,-6,-23,-6],'#263534');
    path(c,[-25,-12,-21,-14,14,-13,23,-9,9,-11],'#788177');
    for(i=0;i<7;i++) {
      box(c,-23+i*6,-10,5.42,4,i%2?'#364548':'#425151');
      box(c,-23+i*6,-10,5.42,.55,'#838b77');
    }
    path(c,[-17,-18,-6,-21,7,-20,14,-16,9,-13,-13,-13],'#273638');
    path(c,[-17,-18,-7,-21,8,-20,13,-17,4,-17,-5,-18],'#829087');
    path(c,[-14,-17,3,-17,-2,-14,-11,-14],'#465451');
    path(c,[7,-17,36,-19],'#1c2e30',2.3);path(c,[9,-17.7,36,-19.5],'#7f8b83',.5);
    path(c,[-10,-19,-12,-29],'#29333a',.65);box(c,-5,-23,5,3,'#263136');
    box(c,-3,-22.4,1.6,1,'#89beaf');box(c,-23,-9,2,.92,'#ea5a2e');
    box(c,18,-9,2,1.4,'#ffd691');
    c.restore();
  }
  // A temporary service trestle follows the far shore. Place the rail in
  // front of the figures and break the reflections between the piles.
  function crossing(c,t,air) {
    var i,x,y,glow=air.glow;
    c.save();
    c.translate(615,317);c.transform(1,-.015,0,1,0,0);
    for(i=-9;i<=9;i++) {
      x=i*67;
      box(c,x-4,1,8,17,'#132932');box(c,x+2,5,1.4,13,'#44565a');
      path(c,[x-14,4,x-4,10,x+4,10,x+14,4],'#102631');
      for(var j=0;j<16;j++) {
        var r=sin(j*3.2+t*3+i);
        box(c,x+r*4-5,18+j*1.3,11+4*r,.9,'#0c213672');
        box(c,x+8*r-2,9+j*1.45,2+3*air.field[j],.72,'#ffb06f61');
      }
    }
    path(c,[-635,-6,610,-6,610,4,-635,4],'#40505a');
    box(c,-635,-6,1245,.75,'#98a4a19c');
    box(c,-635,0,1250,5,'#1a2a31');box(c,-635,-.6,1250,.6,'#90a1a1');
    box(c,-635,4,1250,1.1,'#0b202a');
    for(i=0;i<114;i++)box(c,i*11-635,-2.5,4.6,.5,'#bcb49a');
    for(i=0;i<6;i++) {
      x=-667+1334*air.part((t*8.9+132+i*224)/1334);
      var scale=i%2 ? .69 : .83;
      tank(c,t,x,-3.34,scale,1);
      glow(c,x+17,-10,6,2.7,'#ffc981',.71);
      glow(c,x-18,-8,3,2,'#ff5530',.84);
      for(j=0;j<16;j++) {
        var drift=3*sin(t*3.6+j*4+i);
        box(c,x+drift-16,8+j*1.63,30+drift,.92,'#10232c76');
        box(c,x+15+drift,7+j*1.14,2.6+drift*.45,.87,'#ffd08960');
      }
    }
    for(i=0;i<22;i++) {
      var dir=i%4===0?1:-1;
      x=dir*(air.part((t*(14+3*air.field[i+25])+i*163+73)/1280)*1280-640);
      runner(c,t*(.86+.27*air.field[i]),x,.5,.85+.23*air.field[i+21],dir,i);
    }
    for(i=-45;i<=43;i++) {
      x=i*14;
      box(c,x,-3,.95,6,'#263943');box(c,x,-3,1,.8,'#b7bcac');
      if(i%5===0) {
        box(c,x,-4,1,2.2,'#fbb060');glow(c,x,-3,5,3.5,'#ff7a2a',.68);
      }
    }
    box(c,-635,-2.1,1250,.57,'#1b2934');
    c.restore();
  }
  window.afSquadron={sky:traffic,bank:crossing};
}());
