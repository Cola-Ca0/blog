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
  function flight(c,t,x,y,k,heading,roll,pitch,type,glow) {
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
    // Tint the glazing with a narrow reflection from the bright horizon.
    var steel=['#83939c','#445864','#263946','#1d2c36','#1a2d39','#374a59','#627883','#c2cdc9'];
    var dark=['#526771','#283e49','#122631','#0b1c28','#11212e','#2d434f','#455761','#98a59f'];
    var glass=['#d8e0d4','#568499','#193347','#102737','#153443','#2f5768','#83b0ba','#c7e2dc'];
    c.save();c.translate(x,y);c.scale(k,k);
    var i,z,p;
    function segment(a,b,col,r) {
      var q=project(a),s=project(b);path(c,[q[0],q[1],s[0],s[1]],col,r);
    }
    function rotorcraft() {
      hull([[-45,-6,1.2,1.2],[-15,-3,2.9,2.6],[-9,-1,5.8,4.8],
        [1,-.3,6.9,5.1],[16,1,5,4.2],[22,2.3,3.2,3.2],[26,2.6,1.8,1.9]],dark);
      hull([[-1,-4,2,3],[4,-5,5.2,4.2],[9,-4.4,4.6,4],[15,-3,3.6,3.7],
        [20,-1,2.6,3.1],[22,.4,.6,2.7]],glass);
      plane('#263941',[-45,-5,0],[-49,-19,0],[-45,-18.8,0],[-38,-5,0]);
      plane('#718089',[-49,-19,0],[-45,-18.8,0],[-41,-11,0],[-46,-13,0]);
      plane('#182932',[-45,-4,-11],[-40,-5,-9],[-37,-5,9],[-43,-4,11]);
      for(i=-1;i<=1;i+=2) {
        z=i*5.1;
        plane('#162730',[-15,-2,z],[-12,-8,z],[-2,-8,z],[3,-5,z],[1,1,z]);
        plane('#697a7a',[-14,-5,z],[-12,-8,z],[-2,-8,z],[0,-6,z*1.4],[-11,-5,z*1.5]);
        plane('#182932',[-8,0,z],[2,-1,z],[-1,2,z*3.25],[-6,2,z*3.25]);
        plane('#5a6d76',[2,-1,z],[2,0,z],[-1,2.7,z*3.25],[-1,2,z*3.25]);
        plane('#263c46',[-12,-5,z*1.5],[-2,-6,z*1.5],[0,-2,z*1.4],[-11,-2,z*1.32]);
        plane('#0c1d28',[0,-6,z*1.4],[1,-5,z],[1,-3,z],[-1,-2,z*1.4]);
        plane('#40565b',[1,-3,z],[13,-1,z*.88],[21,1,z*.73],[12,4.5,z*.9],[0,4,z]);
      }
    }
    function rotorBlur() {
      segment([1,-5,4],[5,-10,1],'#223443',1.1);
      segment([9,-9,2],[12,-2,4],'#142535',1.35);
      segment([10,-8.7,2],[13,-2,4],'#97a4a6',.46);
      segment([16,-6,2],[19,0,3],'#22323b',.92);
      segment([4,-9,2],[15,-6.8,2],'#b0c2c4',.51);
      segment([-42,-7,1],[-16,-4.6,2],'#a9b4b2',.47);
      segment([-2,-6,0],[-2,-17,0],'#152630',1.8);
      p=project([-2,-17,0]);
      oval(c,p[0],p[1],3.72,1.95,'#0f212b');
      oval(c,p[0]-.1,p[1]-.7,3.48,1.12,'#52636b');
      for(i=0;i<20;i++) {
        var theta=t*22+Math.floor(i/5)*1.571-i%5*.11;
        segment([-2,-13,0],[-2+41*cos(theta),-13.3,41*sin(theta)],i%5?'#121e2821':'#102433ce',i%5?1.45:1.15);
        segment([-45,-13,2],[-45+7*cos(theta),-13+7*sin(theta),2],'#10253561',.85);
      }
      [[-41,-4,1],[11,4,-4],[10,4,4]].forEach(function (u) {
        var end=[u[0]-2,u[1]+5.7,u[2]*1.48];
        segment(u,end,'#182934',1.15);p=project(end);
        oval(c,p[0],p[1],1.62,1.92,'#0a1b27');oval(c,p[0],p[1],.77,.78,'#485866');
      });
      p=project([-46,-18,0]);glow(c,p[0],p[1],4,4,'#ff5134',.55+.45*sin(t*8));
      p=project([23,4,2]);glow(c,p[0],p[1],5,4,'#fff7b4',.85);
    }
    function jet(pale) {
      var skin=pale?steel:dark,tip=pale?44:37;
      hull([[-34,.4,2.6,4],[-24,.3,3.4,pale?8:5.7],[-4,0,pale?4.3:5.5,6.9],
        [11,0,4.55,4.9],[21,-.1,3.2,3],[tip-6,.23,1.4,1.6],[tip,.53,.09,.09]],skin);
      hull([[5,-4,.6,2],[12,-4.8,2.2,3.3],[18,-4.5,2.8,3.1],[22,-4,1.9,2.4],[27,-2,.3,.5]],glass);
      plane('#9cafb2',[tip,.53,0],[tip-10,-1.64,0],[tip-10,.2,2]);
      for(i=-1;i<=1;i+=2) {
        var lead=pale?17:12,span=i*(pale?33:29),end=pale?-23:-17;
        z=i*(pale?6:4);
        function panel(col,coords) {
          var vertices=[col];
          for(var j=0;j<coords.length;j+=2)vertices.push([coords[j],-1.24,coords[j+1]*i]);
          plane.apply(null,vertices);
        }
        plane(skin[2],[-28,0,z],[lead,-2,z],[end+9,-1,span],[end,-1,span],[-25,0,z*2]);
        plane(skin[1],[-16,-2,z],[lead,-2,z],[end+9,-1,span],[end,-1,span],[-22,0,z*2]);
        plane(skin[0],[-6,-2,z],[lead,-2,z],[end+9,-1,span]);
        plane(skin[7],[lead,-2,z],[lead-1,-2,z],[end+8,-1,span],[end+9,-1,span]);
        if(pale) {
          panel('#b7c7c9',[-22,31,-20,25,-16,25,-16,21,-13,21,-13,17,-10,17,-10,22,-6,22,-6,24,-10,24,-10,28,-14,31]);
          panel('#778e9b',[-19,26,-15,26,-15,21,-12,21,-12,27,-17,27,-17,30,-19,30]);
          panel('#b8cbd2',[-6,20,-6,16,-3,16,-3,13,3,13,3,15,0,15,0,19]);
          plane('#344a55',[-36,2,z],[-33,-2,z],[-9,-4,z],[5,-3,z],[12,2,z],[-11,3.4,z*1.4]);
          plane('#697e8b',[-35,-1,z],[-27,-3,z],[-8,-4,z],[-13,-1,z*1.51],[-33,0,z*1.3]);
        } else {
          panel('#405660',[-16,27,-16,12,-10,9,0,12,-12,27]);
          panel('#86999e',[-16,28,-16,25,-7,25,-8,28]);
          plane('#1a2936',[-23,2,z],[7,-2,z*1.7],[13,-.8,z],[11,3,z*1.4],[-9,5,z]);
          plane('#667b85',[6,-2,z*1.7],[13,-.8,z],[11,1,z*1.64]);
        }
        var base=pale?-23:-17,top=pale?-12:-16,h=i*(pale?12:10);
        plane(skin[2],[-21,-2,z],[-30,0,i*18],[-39,0,i*17],[-34,-2,z]);
        plane(skin[5],[-24,-2,z],[-31,-.4,i*17],[-37,-.4,i*16]);
        plane(skin[1],[base,-2,z],[base-7,top,h],[-35,top,h],[-32,0,z]);
        plane(skin[0],[base,-2,z],[base-7,top,h],[base-9,top,h],[-28,-2,z]);
        plane(skin[7],[base-7,top,h],[-35,top,h],[-34,top+1,h],[base-6,top+1,h]);
      }
    }
    if(type==='heli')rotorcraft();
    else jet(type==='pale');
    faces.sort(function (a,b) {return a[0]-b[0];});
    c.lineJoin='round';
    faces.forEach(function (f) {
      path(c,f[1],f[2]);
      // Cover hairlines between adjacent facets at a bank.
      c.closePath();c.strokeStyle=f[2];c.lineWidth=.34;c.stroke();
    });
    if(type==='heli')rotorBlur();
    else {
      var pale=type==='pale';
      for(i=pale?-1:0;i<2;i+=2) {
        p=project([-34,1,i*5.5]);
        glow(c,p[0],p[1],9,3,'#ff8642',.84);
        glow(c,p[0],p[1],4,1.5,'#fff1bc',.75);
      }
      p=project([19,-6.5,1]);glow(c,p[0],p[1],3.5,1.6,'#c3edf4',.56+.38*sin(6*t));
    }
    c.restore();
  }
  // Evaluate the same flyby both for the live shot and for its reflected flash.
  function flyby(t,pale) {
    var u=pale?(t+.85)/9.6:(t-.38)/9.15;
    u-=Math.floor(u);
    return pale?{x:1332-2323*u,y:159-69*sin(4.7*u),size:1.02+.47*sin(5.6*u),
      yaw:Math.PI-.28,roll:-.48-.45*sin(9*u),pitch:-.19*cos(5*u)}:
      {x:-162+1702*u,y:134+36*sin(6*u)-108*u,size:.83+.65*sin(3.65*u),
        yaw:.38,roll:-.3-.76*sin(5*u),pitch:.11*cos(6*u)-.07};
  }
  function traffic(c,t,air) {
    var a=flyby(t,true),b=flyby(t,false);
    flight(c,t,a.x+153,a.y-17,.68,a.yaw,-.22-.45*sin(t),a.pitch,'pale',air.glow);
    flight(c,t,a.x,a.y,a.size,a.yaw,a.roll,a.pitch,'pale',air.glow);
    flight(c,t,b.x,b.y,b.size,b.yaw,b.roll,b.pitch,'slate',air.glow);
    var s=air.part((t+8)/26);
    flight(c,t,1365-1520*air.part((t+7.4)/33),138+15*sin(t*.42),.78,Math.PI+.49,.27,-.09,'heli',air.glow);
    flight(c,t,-190+1480*s,179+12*sin(t*.83)-31*sin(s*6.28),1.19+.2*cos(.45*t),.32,.13*sin(t),.046+.072*cos(t),'heli',air.glow);
  }

  // Film seconds, then x on the unzoomed plate. Keep these on the same clock
  // as the stills: scrubbing back must retrace the footwork and airborne grit.
  var cues=[[1.65,300],[4.95,720],[7.25,408],[10.45,577],[12.25,524],[17.9,440],[20.65,848]];
  var dust;
  function distance(c,t,air) {
    c.save();
    for(var i=0;i<cues.length;i++) {
      var elapsed=t-cues[i][0],x=cues[i][1];
      if(elapsed<-.68 || elapsed>.82)continue;
      for(var j=0;j<5;j++) {
        var u=(elapsed+.68-j*.25)/.5;
        if(u<=0 || u>=1)continue;
        var side=(i+j)%2?1:-1,d=side*(169+56*air.field[i+j]);
        var h=x+(u-.47)*d,y=252+7*j+side*(u-.5)*31-6*sin(Math.PI*u);
        var tail=h-d*.12,ty=y-.12*(side*31-19*cos(Math.PI*u));
        var tint=side>0?'#ffc47c':'#b0e0f4',strength=sin(Math.PI*u);
        c.globalAlpha=.74*strength;
        path(c,[tail,ty,h,y],tint,1);
        path(c,[h-d*.043,y+.36*(ty-y),h,y],'#fff3ce',1.32);
        air.glow(c,h,y,10,3.2,tint,.6*strength);
      }
    }
    c.restore();
  }
  function spray(c,t,air) {
    var glow=air.glow,f=air.field;
    c.save();
    for(var i=0;i<cues.length;i++) {
      var age=t-cues[i][0],x=cues[i][1]-615;
      if(age<0 || age>=2.4)continue;
      if(!dust)dust=air.cloud([43,49,53],[164,170,161],71);
      var flare=Math.exp(-6*age),heat=Math.exp(-2.8*age);
      var size=air.ramp(age*4.5),fade=air.ramp((2.4-age)/1.9);
      for(var j=0;j<7;j++) {
        var n=i*37+j;
        var w=4+size*(6+f[n]*11)+age*8;
        air.puff(c,dust,x+(f[n+23]-.5)*42*size-age*(15+f[n]*13),
          -5-size*f[n+40]*22-age*12,w,w*.82,fade*.68);
      }
      glow(c,x,-9,48,34,'#ff7427',heat*.8);
      glow(c,x,-7,20,19,'#ffca64',flare);
      glow(c,x,-6,35,3,'#fff7ce',heat);
      glow(c,x,-7,6,9,'#fff8dc',heat);
      for(j=0;j<26;j++) {
        var p=age/(.32+.56*f[j+72]);
        if(p>=1)continue;
        var vx=(f[47*i+j]-.56)*74,h=5+22*f[j+165];
        var sx=x+p*vx,sy=-4-4*h*p*(1-p);
        c.globalAlpha=1-p*p;
        path(c,[sx-.052*vx,sy+.21*h*(1-2*p),sx,sy],j%3?'#ffe699':'#ff9c49',.9);
      }
      for(j=0;j<18;j++) {
        c.globalAlpha=.8*heat*(1-j/18);
        box(c,x-6+j*.72*sin(j*2.2+t*3),7+j*1.4,5+f[j]*14,.95,j%2?'#ffb966':'#ffe699');
      }
    }
    c.restore();
  }
  function runner(c,travel,x,y,k,dir,i,duck,rim) {
    var phase=travel*2*Math.PI/(8.4*k)+i*1.7,bob=-cos(phase*2),stride=cos(phase);
    var run=1-duck,hip=(7.1-bob*.34)*run+3.7*duck;
    c.save();c.translate(x,y);c.scale(k*dir,k);c.lineCap='round';c.lineJoin='round';
    oval(c,0,0,4.7,.6,'#101c24ad');
    c.translate(0,-hip);
    function leg(side,color) {
      var cycle=phase/(2*Math.PI)+(side<0?.5:0),u=cycle-Math.floor(cycle);
      // Keep the stance foot planted as the body moves past it. The other
      // heel lifts behind the runner before the knee swings forward.
      var swing=Math.max(0,(u-.43)/.57),rise=sin(Math.PI*swing);
      var ankle=u<.43?1.8-8.4*u:-1.81+3.61*swing-2.45*sin(2*Math.PI*swing);
      var a=side*stride,knee=(1.3+a*2.18+rise*.95)*run+(side>0?3.6:.32)*duck;
      var bend=(3.2-1.3*a)*run+(side>0?-.65:2.65)*duck;
      var sole=hip-rise*3.33*run;
      ankle=ankle*run+side*3.15*duck;
      path(c,[0,0,knee,bend,ankle,sole-.52,ankle+1,sole-.45],color,1.61);
      path(c,[ankle-.3,sole-.4,ankle+1,sole-.36],'#151e23',1.1);
    }
    leg(-1,'#101c24');leg(1,'#304245');
    c.rotate((i%3===1?.18:.43)*duck);
    var wave=i%3===1?duck:0;
    path(c,[2.6,-5,3.5+stride*run,-3.3-wave*4,4.32+wave,-3.8-wave*6.4],'#18272b',1.23);
    path(c,[-1.9,.5,-1,-5,2,-6,3,-3,1,.6],'#243337');
    path(c,[-2.6,-.9,-2.1,-5.8,-.4,-5.9,-.3,-1],'#13212a');
    path(c,[-2.2,-5.3,1.6,-6,2.3,-5.6],'#7b826d',.75);
    oval(c,2.2,-6.8,1.32,1.59,'#443f34');
    path(c,[.45,-6.6,.68,-8.38,2,-8.96,3.49,-8.3,3.88,-6.91],'#1a2730');
    path(c,[1,-8.25,2.35,-8.8,3.42,-8.1],'#80918b',.66);
    path(c,[.44,-4.6,-stride*2*run-.3+duck*2,-2.1-duck,2.9-stride*.65*run,-3.1-duck*3.9],'#57655a',1.39);
    box(c,-2.1,-4.5,1.6,.8,i%3?'#b26a37':'#76cec1');
    if(rim>.01) {
      c.globalAlpha=rim;
      path(c,[-2.4,-5.3,.35,-5.95,.97,-8.2,2,-8.9,3.48,-8.25],'#ffd18a',.97);
    }
    c.restore();
  }
  var starts=[65,226,371,530,675,815,984,1158];
  function walkers(c,t,air,far) {
    var dir=far?1:-1,speed=far?13:18.2;
    for(var group=far?1:0;group<starts.length;group+=far?3:1) {
      for(var j=0;j<(far?2:3);j++) {
        var i=group*3+j+(far?24:0),travel=speed*t,duck=0,rim=0;
        var gap=(j-1)*(22+air.field[i]*27),origin=starts[group];
        for(var n=0;n<cues.length;n++) {
          var age=t-cues[n][0];
          if(age<-.1)break;
          var dx=origin+dir*(travel-age*speed)-cues[n][1];
          if(Math.abs(dx)>101)continue;
          var u=age+.09-.155*air.field[i+64],hold=.83+.51*air.field[group+n];
          // Integrate the pause into distance, so getting up never snaps a
          // runner forward to make up for time spent hunkering down.
          travel-=speed*Math.max(0,Math.min(u,hold));
          duck=Math.max(duck,air.ramp(u*4.3)*air.ramp((hold+.1-u)*3.25));
          rim=Math.max(rim,air.unit(1-Math.abs(dx+gap)/94)*Math.exp(-3*Math.abs(age)));
        }
        var x=1280*air.part((origin+gap+40+dir*travel)/1280)-655;
        if(x < -626 || x > 596)continue;
        runner(c,travel,x,far?-5.1:.1,(far?.68:.94)+.16*air.field[i+21],dir,i,duck,rim);
      }
    }
  }
  function cart(t,i) {
    var p=(t*8.9+132+i*224)/1334;
    return -667+1334*(p-Math.floor(p));
  }
  function convoy(t) {
    var x=cart(t,2);
    return {x:615+x,y:317-.015*x-3.34-.83*17};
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
    spray(c,t,air);
    walkers(c,t,air,true);
    for(i=0;i<6;i++) {
      x=cart(t,i);
      var scale=i%2 ? .69 : .83;
      tank(c,t,x,-3.34,scale,1);
      var pulse=0;
      for(j=0;j<cues.length;j++) {
        var age=t-cues[j][0];
        if(age>0 && age<1.1 && Math.abs(x+615-cues[j][1])<151)
          pulse=air.ramp(age*7)*air.ramp((1.1-age)*2.2);
      }
      glow(c,x+19*scale,-3.34-8.3*scale,6,2.7,'#ffc981',.71);
      glow(c,x-22*scale,-3.34-8.54*scale,3+9*pulse,2+4*pulse,'#ff5530',.84);
      for(j=0;j<16;j++) {
        var drift=3*sin(t*3.6+j*4+i);
        box(c,x+drift-16,8+j*1.63,30+drift,.92,'#10232c76');
        box(c,x+15+drift,7+j*1.14,2.6+drift*.45,.87,'#ffd08960');
        if(pulse>.01)box(c,x-21*scale+drift,7+j*1.14,5*pulse,.84,'#ff643683');
      }
    }
    walkers(c,t,air,false);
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
  window.afSquadron={sky:traffic,distance:distance,bank:crossing,flyby:flyby,convoy:convoy};
}());
