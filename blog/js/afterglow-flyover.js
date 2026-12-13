/* A miniature night scene. All coordinates are in the painted window's
   2001 × 786 space. The cabin supplies the clock and clips all eight panes. */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,pi=Math.PI;
  function unit(x) { return Math.max(0,Math.min(x,1)); }

  // Loft elliptical cross-sections along the long, vertical or lateral axis.
  // Each small mesh is shared by every pass of that type of aircraft.
  function airframe(large) {
    var points=[],faces=[],spinners=[];
    function loft(axis,rows,paint) {
      var sides=axis===0 ? 18 : 12;
      rows.forEach(function (row,j) {
        var start=points.length;
        for (var i=0;i<sides;i++) {
          var a=i*2*pi/sides, u=row[1]+row[3]*cos(a),v=row[2]+row[4]*sin(a);
          points.push(axis===0 ? [row[0],u,v] : axis===1 ? [v,row[0],u] : [u,v,row[0]]);
          if (!j) continue;
          var k=start+i,h=start+(i+1)%sides, col=row[5] || paint;
          faces.push([k-sides,h-sides,k,col],[h-sides,h,k,col]);
        }
      });
    }
    var hull=[70,84,98], panel=[94,106,115], shade=[46,57,66], glass=[84,134,165];
    var stripe=large ? [132,122,98] : [142,66,44];
    if (large) {
      loft(0,[[-53,1,0,0,0],[-51,1,0,4,4,glass],[-45,0,0,7,6],[-36,-1,0,8,7],
        [-30,-1,0,8,7,panel],[-8,0,0,8,7],[8,0,0,7,6],[30,-2,0,4,3],
        [34,-2,0,3.6,3,stripe],[49,-3,0,2,2],[54,-3,0,0,0]],hull);
      loft(0,[[-38,-5,0,0,0],[-32,-8,0,4,5],[-29,-8,0,4,5,panel],
        [-24,-8,0,4,5],[-14,-6,0,0,0,panel]],glass);
    } else {
      spinners.push(points.length);
      loft(0,[[-51,1,0,0,0],[-44,0,0,7,7,stripe],[-42,0,0,8,8,shade],[-24,0,0,9,8],
        [-2,0,0,9,7],[18,-1,0,6,5],[24,-2,0,5,4,panel],[44,-3,0,3,2],[53,-3,0,0,0]],hull);
      loft(0,[[-18,-6,0,0,0],[-10,-10,0,5,6],[-8,-10,0,5,6,hull],
        [0,-10,0,5,5],[3,-10,0,5,5,hull],[12,-6,0,0,0]],glass);
      loft(1,[[-24,0,45,0,0],[-22,0,44,1,6],[-16,0,44,1.6,7,stripe],[-3,0,39,2,12]],hull);
    }
    [-1,1].forEach(function (side) {
      function wing(rows) {
        var sections=rows.map(function (a) { return [a[0]*side].concat(a.slice(1)); });
        loft(2,side<0 ? sections.reverse() : sections,hull);
      }
      wing(large ? [[0,-8,0,17,2.8],[26,-9,-1,14,2.2],[51,-7,-3,10,1.6],
        [62,-6,-4,8,1.3],[65,-5,-4,7,1.2,panel],[76,-4,-5,5,.95],[80,-3,-5,0,0]] :
        [[0,-8,3,19,3],[29,-9,1,16,2],[32,-9,.5,15,2,panel],[39,-9,0,14,1.8],
        [42,-8,-1,13,1.7,panel],[47,-8,-2,12,1.45],[56,-6,-3,8,1],[61,-5,-4,0,0]]);
      wing([[0,39,-3,10,1.75],[18,42,-4,7,1],[24,44,-4,0,0]]);
      if (large) {
        var z=side*19;
        loft(1,[[-17,z,45,0,0],[-14,z,44,1.5,6],[-10,z,44,1.7,7,stripe],
          [-3,z,43,2,9],[3,z,44,1.5,6],[5,z,45,0,0]],hull);
        [21,47].forEach(function (offset) {
          var x=offset===21 ? -34 : -27,y=offset===21 ? 1 : -1;
          spinners.push(points.length);
          loft(0,[[x-5,y,side*offset,0,0],[x,y,side*offset,4.7,4.7,shade],
            [x+3,y,side*offset,5,5,panel],[x+16,y,side*offset,5,5],
            [x+29,y,side*offset,0,0]],hull);
        });
      }
    });
    return {points:points,faces:faces,spinners:spinners,view:points.map(function () { return [0,0,0]; })};
  }

  // Tiny local depth buffer: a bank can expose either side of the wings.
  // Render at twice the display resolution, then sample down into the panorama.
  var fighter=airframe(false),bomber=airframe(true);
  var sheet=document.createElement('canvas'),side=sheet.width=sheet.height=256;
  var pen=sheet.getContext('2d'), pixels=pen.createImageData(side,side);
  var depth=new Float32Array(side*side);
  function triangle(a,b,c,tint) {
    var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
    var vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    var nz=ux*vy-uy*vx;
    if (nz<=.001) return;
    var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz;
    var inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
    var moon=unit((nx*.36-ny*.88+nz*.29)*inv);
    var edge=unit((-nx*.65+ny*.76)*inv)*Math.pow(1-nz*inv,2);
    var spec=90*Math.pow(unit((nx*.225-ny*.555+nz*.8)*inv),22);
    spec+=28*Math.pow(1-nz*inv,4);
    var r=tint[0]*(.115+.62*moon)+edge*100+spec;
    var g=tint[1]*(.15+.72*moon)+edge*58+spec;
    var blue=tint[2]*(.21+.85*moon)+edge*22+spec;
    var x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))), x1=Math.min(side-1,Math.max(a[0],b[0],c[0]));
    var y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))), y1=Math.min(side-1,Math.max(a[1],b[1],c[1]));
    for (var y=y0;y<=y1;y++) {
      for (var x=x0;x<=x1;x++) {
        var u=((x-a[0])*vy-(y-a[1])*vx)/nz,v=(ux*(y-a[1])-uy*(x-a[0]))/nz;
        if (u<0 || v<0 || u+v>1) continue;
        var z=a[2]+uz*u+vz*v,k=y*side+x;
        if (z<=depth[k]) continue;
        depth[k]=z;
        var data=pixels.data;
        data[k*4]=r;data[k*4+1]=g;data[k*4+2]=blue;data[k*4+3]=255;
      }
    }
  }
  function aircraft(c,model,x,y,s,yaw,bank,pitch,t) {
    if (x<470 || x>1680) return;
    var a=sin(bank),b=cos(bank),d=sin(yaw),e=cos(yaw),f=sin(pitch),g=cos(pitch);
    var zoom=Math.min(2.6*Math.abs(s),1.57), view=model.view;
    for (var i=0;i<view.length;i++) {
      var p=model.points[i],v=view[i],up=p[1]*b+p[2]*a,z=p[2]*b-p[1]*a;
      var u=p[0]*e+z*d;
      v[0]=side/2+zoom*(u*g-up*f);
      v[1]=side/2+zoom*(up*g+u*f);
      v[2]=zoom*(z*e-p[0]*d);
    }
    pixels.data.fill(0);depth.fill(-Infinity);
    for (var j=0;j<model.faces.length;j++) {
      var face=model.faces[j];
      triangle(view[face[0]],view[face[1]],view[face[2]],face[3]);
    }
    pen.putImageData(pixels,0,0);
    c.save();c.translate(x,y);c.scale(s/zoom,Math.abs(s)/zoom);
    c.drawImage(sheet,-side/2,-side/2);
    model.spinners.forEach(function (index) {
      var hub=view[index],radius=zoom*(model===bomber ? 11 : 16);
      c.save();c.translate(hub[0]-side/2,hub[1]-side/2);
      c.rotate(pitch);c.scale(d,1);
      c.fillStyle='#0c162d53';c.strokeStyle='#aecbe15e';c.lineWidth=1.6;
      c.beginPath();c.arc(0,0,radius,0,pi*2);c.fill();
      c.rotate(index+12*t);
      for (var blade=0;blade<3;blade++) {
        c.rotate(pi*2/3);
        c.beginPath();c.moveTo(0,0);c.arc(0,0,radius,0,.63);c.fill();
        c.beginPath();c.arc(0,0,radius,0,.68);c.stroke();
      }
      c.restore();
    });
    c.restore();
  }
  function glow(c,x,y,r,rgb,alpha) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,rgb);g.addColorStop(.27,rgb+'8c');g.addColorStop(1,rgb+'00');
    c.globalAlpha=unit(alpha);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function streak(c,x,y,u,v,alpha) {
    var light=c.createLinearGradient(x,y,u,v);
    light.addColorStop(0,'#ff733000');light.addColorStop(.8,'#ffab65');light.addColorStop(1,'#ffe6b4');
    c.globalAlpha=alpha;c.strokeStyle=light;c.lineWidth=1.2;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
    glow(c,u,v,4,'#ff913c',alpha*.6);
  }
  // Soft, irregular smoke billows. Each cloud expands from the light and
  // drifts right with the same wind as the small fires on the opposite shore.
  function cloud(color) {
    var puff=document.createElement('canvas');
    puff.width=puff.height=64;
    var p=puff.getContext('2d');
    for (var i=0;i<28;i++) {
      var r=18*sin(i*12);
      glow(p,32+r*cos(i*4),32+r*sin(i*4),6+i%9,color,.46);
    }
    return puff;
  }
  var soot=cloud('#1b202c'),steam=cloud('#a7b4ca');
  function burst(c,x,y,size,age) {
    if (age<0 || age>3.5) return;
    c.save();
    var fire=unit(1-age*1.95);
    for (var i=0;i<13;i++) {
      var u=x+size*(.53*sin(23*i)*Math.min(1,age*4)+age*age*.16);
      var v=y-size*age*(.28+.54*(i%6)/5);
      var w=size*(.44+age*.62);
      c.globalAlpha=.62*unit(age*5)*unit(1-age*.3);
      c.drawImage(soot,u-w,v-w,w*2,w*2);
    }
    if (fire>0) {
      c.globalCompositeOperation='screen';
      glow(c,x,y,size*3.1,'#ff7025',fire*.96);
      for (var j=0;j<17;j++) {
        var d=size*(.25+age*3)*(.42+.55*sin(j*1.73));
        var dx=d*cos(j*7),dy=-Math.abs(d*sin(j*7));
        glow(c,x+dx,y+dy,size*fire*.53,'#ff7820',fire);
        streak(c,x+dx*1.5,y+dy*1.5,x+dx*1.9,y+dy*1.9,fire*.83);
      }
      glow(c,x,y-size*.15,size*.67,'#ffeabe',fire);
    }
    c.restore();
  }
  var drift=new Path2D('M1384 446l10 -2 10 2 8 -1 17 4 13 -1 10 3 -21 1 -28 -4Z');
  function snowbank(c,t,armor) {
    if (!armor) return;
    // Keep the silhouette between the right jamb and the fir, behind the
    // snow piled on the sill. Local light fades before the smoke clears.
    var age=(t+6.15)%7.4, flash=unit(1-age/.24);
    c.save();
    c.fillStyle='#0c1930ac';c.beginPath();c.ellipse(1427,448,40,4,.07,0,2*pi);c.fill();
    c.drawImage(armor,1380,407,86,43);
    c.fillStyle='#537099b0';
    c.fill(drift);
    if (age<2.4) {
      c.globalCompositeOperation='screen';
      if (age<.57) {
        var k=age/.57,u=1381-175*k,v=411-103*k-18*sin(pi*k);
        streak(c,u+22,v+12,u,v,.86);
      }
      if (flash) {
        glow(c,1383,412,49,'#ffab48',flash);
        glow(c,1394,442,27,'#ffb360',flash*.68);
        for (var i=0;i<14;i++) {
          glow(c,1381-i*1.1,411-i*.39+sin(i*12)*i*.48,6+i*.36,'#ff942a',flash*.9);
        }
        glow(c,1377,410,10,'#fff4cb',flash);
      }
      for (var j=0;j<12;j++) {
        var r=6+age*13;
        c.globalAlpha=.48*unit(1-age/2.4);
        c.drawImage(steam,1374+sin(j*4)*8+age*12-r,409-age*(9+j*1.05)-r,r*2,r*2);
      }
    }
    c.restore();
    burst(c,1206,308,10,age-.57);
  }

  function crossing(c,t) {
    // A high and a low pass trade short flashes, then bank apart.
    var a=(t+2.4)%13.2-2.4;
    var x=680+118*a, y=104+25*sin(1.2*a)-33*sin(.54*a);
    var u=1490-100*a, v=208-86*sin(.51*a);
    var roll=sin(a*.94);
    aircraft(c,fighter,x,y,-.64-.09*roll,.42+.14*cos(a),.26+.8*roll,
      -.24*cos(1.2*a)+.15*cos(.54*a),a);
    aircraft(c,fighter,u,v,.56+.09*roll,.37+.22*sin(a),-.54+.6*cos(a*1.26),.39*cos(.51*a),a);
    c.save();
    c.globalCompositeOperation='screen';
    for (var i=0;i<4;i++) {
      var back=i%2,age=a-[.29,.98,1.66,2.32][i];
      if (age<0 || age>1) continue;
      var x0=back ? u-27 : x+30, y0=back ? v-6 : y+2;
      var dx=(back ? x : u)-x0,dy=(back ? y : v)-y0;
      for (var j=0;j<3;j++) {
        var phase=(age-j*.125)*1.58;
        if (phase<0 || phase>1.08) continue;
        var px=x0+dx*phase,py=y0+(dy+10*sin(i*8+j*3))*phase;
        if (phase<.21) glow(c,x0,y0,6,'#ffb867',.9);
        streak(c,px-dx*.065,py-dy*.065,px,py,.96);
      }
    }
    c.restore();
  }
  function overflight(c,t) {
    var a=(t+9)%23.5-9;
    var x=1214-a*54,y=102+8*sin(.62*a);
    for (var i=0;i<3;i++) {
      var start=2.16+i*.48,age=a-start;
      if (age<0 || age>5.4) continue;
      var k=unit(age/1.82), endX=[1002,936,895][i],endY=[344,352,342][i];
      if (k<1) {
        var dx=1214-start*54,dy=102+8*sin(.62*start);
        c.save();
        c.translate(dx+(endX-dx)*k,dy+(endY-dy)*k*k);
        c.rotate(-1.25*k-.17);
        c.fillStyle='#101926';c.strokeStyle='#98b7cd';c.lineWidth=.7;
        c.beginPath();c.ellipse(0,0,4.8-k,1.8,0,0,2*pi);c.fill();
        c.beginPath();c.moveTo(-3,-1);c.lineTo(3,-1.5);c.stroke();
        c.fillRect(4,-2,2,4);c.restore();
      } else burst(c,endX,endY,18-i*1.5,age-1.82);
    }
    aircraft(c,bomber,x,y,1.18,.5+.12*sin(a*.48),.31+.16*sin(a*.7),-.085*cos(.62*a),a);
  }
  window.afFlyover=function (c,t,armor) {
    overflight(c,t);
    crossing(c,t);
    snowbank(c,t,armor);
  };
}());
