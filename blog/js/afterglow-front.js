/* The radio retunes the observation deck. The calm picture stays untouched.
   Drawing coordinates are the same 1200 x 471 frame as the launch animation. */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,pi=Math.PI;
  function box(c,x,y,w,h,f) { c.fillStyle=f;c.fillRect(x,y,w,h); }
  function line(c,x,y,u,v,w,f) {
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=f;c.stroke();
  }
  function fill(c,outline,col) { c.fillStyle=col;c.fill(new Path2D(outline)); }
  function metal(c,y,h,a,b,d) {
    var g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,a);g.addColorStop(.32,b);g.addColorStop(1,d);return g;
  }
  function radio(c,on,t,air) {
    c.save();c.translate(866,398);c.rotate(-.047);
    line(c,-36,-43,-40,-97,1.6,'#081420');line(c,-40,-96,-40,-103,2.3,'#465457');
    line(c,-35.4,-43,-39.6,-96,.52,on?'#718695':'#d9bd85');
    box(c,-38,-65,3,2,'#495351');
    box(c,-39,-53,6,11,'#253539');
    fill(c,'M-25 -49L-23 -58H25L29 -47H25L22 -55H-20L-22 -48Z','#172529');
    box(c,-21,-58,45,.85,on?'#889ca1':'#ecb975');
    box(c,-49,-9,98,14,metal(c,-9,14,'#584532','#293336','#141d25'));
    box(c,-32,4,5,22,'#213138');box(c,28,4,5,18,'#152227');
    fill(c,'M-45 -4L-44 -46L-37 -50H37L45 -44V-5Z','#172427');
    box(c,-44,-46,87,41,metal(c,-46,41,'#909277','#4d5d4e','#2e3933'));
    box(c,-42,-43,84,35,'#253132');box(c,-40,-41,79,32,'#132023');
    box(c,-20,-39,41,21,'#0c151a');
    box(c,-19,-38,39,19,on?metal(c,-38,19,'#2d4842','#347465','#122228'):
      metal(c,-38,19,'#59402d','#875630','#402a22'));
    box(c,-19,-38,39,1,on?'#6b9090':'#c9905c');
    c.font='bold 12px monospace';c.textAlign='center';c.fillStyle=on?'#a6f3d9':'#ffd18b';
    c.fillText('20.42',.5,-24);
    for(var k=-1;k<=1;k+=2) {
      var x=k*30;
      box(c,x-5,-48,9,4,'#202e2e');
      for(var i=0;i<6;i++)box(c,x-5,-37+i*3,10,1,'#657269');
      c.beginPath();c.arc(x,-15,4,0,pi*2);c.fillStyle='#758073';c.fill();
      line(c,x,-15,x+k*(on?-3:3),-18,1.2,'#d6d4a8');
      line(c,k*42,-41,k*42,-10,2,'#172829');
      for(i=0;i<2;i++) {
        box(c,k*40-1,-45+37*i,2,2,'#c4af84');
        box(c,k*40-1,-44+37*i,2,1,'#1b2527');
      }
    }
    for(i=0;i<7;i++) {
      var level=on && i<4.5+1.4*sin(14*t)+.6*cos(t*29);
      box(c,-18+i*5.4,-15,3.6,2.8,i===6?'#ff855f':level?'#a6e4dc':'#6b746a');
    }
    air.glow(c,16,-14,6,4,'#ff8631',on?.61:.29+.23*sin(t*4));
    box(c,-39,-46,78,1,on?'#91b7bf':'#f4b66c');
    air.glow(c,0,-28,41,23,on?'#5be4cf':'#ffb053',.18+.08*sin(t*3));
    c.restore();
  }
  // One-off film grade retains the original fine foliage, shoreline and gantry.
  function plate(pic,a) {
    var w=pic.naturalWidth,h=pic.naturalHeight,c=a.sheet(w,h);
    c.drawImage(pic,0,0);
    var im=c.getImageData(0,0,w,h),p=im.data;
    var leaves=a.sheet(w,h),matte=leaves.createImageData(w,h),m=matte.data;
    for(var y=0;y<h;y++) {
      var v=y/h,sky=1-a.ramp((v-.39)*6),near=a.ramp((v-.63)*3);
      for(var x=0;x<w;x++) {
        var i=(y*w+x)*4,u=x/w;
        var r=p[i],g=p[i+1],b=p[i+2],l=.27*r+.49*g+.24*b;
        var back=.59+.27*sky-.11*near;
        var horizon=sky*a.ramp((l-35)/150)*(.49+.51*u);
        var tungsten=a.ramp((r-173)/81)*a.ramp((v-.32)*12)*(1-near);
        p[i]=6+back*(l*.93+r*.12)-13*sky+37*horizon+79*tungsten;
        p[i+1]=13+back*(l*.96+g*.19)+50*horizon+14*tungsten;
        p[i+2]=19+back*(l*.94+b*.18)+63*horizon-22*tungsten;
        // Let the wind and the aircraft pass behind individual fronds.
        if(v<.345&&(u<.26||u>.83)) {
          m[i]=p[i];m[i+1]=p[i+1];m[i+2]=p[i+2];
          m[i+3]=255*a.ramp((g-b+17)/32)*a.ramp((.345-v)*32)*a.ramp((Math.abs(u-.55)-.29)*35);
        }
      }
    }
    c.putImageData(im,0,0);
    leaves.putImageData(matte,0,0);
    return {terrain:c.canvas,leaves:leaves.canvas};
  }
  function vortex(a) {
    var w=248,h=237,c=a.sheet(w,h),im=c.createImageData(w,h);
    var data=im.data,noise=a.noise,ramp=a.ramp,unit=a.unit;
    var angles=new Float32Array(2049);
    for(var n=0;n<angles.length;n++)angles[n]=Math.asin(n/1024-1);
    return function (out,t,cx,foot,power) {
      data.fill(0);
      var i,j,bend=29+13*sin(.47*t),waist=power*15;
      for(j=0;j<h;j++) {
        var v=j/h,q=1-v;
        var center=w*.5-q*bend+sin(6*v-t*.8)*7*sin(pi*v);
        var radius=7+q*(14+waist)+q*q*q*56+noise(t*.38,v*6)*11+v*waist*.4;
        var start=Math.max(0,Math.floor(center-1.32*radius)),end=Math.min(w,center+1.32*radius);
        var alpha=ramp(v*5)*ramp(q*17),phase=13*v+t*1.7;
        for(i=start;i<end;i++) {
          var u=(i-center)/radius;
          var az=angles[Math.round(unit(u*.5+.5)*2048)];
          var thread=noise(az*1.64+phase,14*v+t*.84);
          var fold=noise(az*3.4+phase*2,26*v+t*2.25);
          var grain=noise(i*.133+t*.92,v*54+t*3.84);
          var d=1.09-Math.abs(u)+.45*(thread-.5)+.22*(fold-.5)+.11*(grain-.5);
          var lum=unit(.05-.23*u+.13*cos(az*2.3+phase*1.85)+.49*thread+.19*fold+.13*grain);
          var k=(j*w+i)*4;
          data[k]=27+139*lum;data[k+1]=47+146*lum;data[k+2]=62+142*lum;
          data[k+3]=alpha*248*ramp(d*2.85);
        }
      }
      c.putImageData(im,0,0);
      out.drawImage(c.canvas,cx-w*.5,foot-h,w,h);
    };
  }
  function clouds(a) {
    var dark=a.cloud([12,26,38],[74,102,119],6);
    var spray=a.cloud([57,78,92],[202,219,223],14);
    var spin=vortex(a),f=a.field,part=a.part,puff=a.puff;
    return function (c,t) {
      var approach=a.ramp(t/13),retreat=a.ramp((t-16)/19);
      var x=195+329*approach-324*retreat+21*sin(t*.54);
      var y=259+45*approach-38*retreat,top=y-216,drift=1-retreat*.75;
      var i,r,l,k;
      c.save();
      for(i=0;i<32;i++) {
        var u=part(i*.618-t*.0032);
        puff(c,dark,u*1460-112,33+32*f[i],82+112*f[i+2],44+32*f[i+8],.41);
      }
      a.glow(c,x+27,y*.72,189,142,'#bedaea',.22);
      c.globalAlpha=1;spin(c,t,x,y,drift);
      // The shelf cloud rotates over the funnel. The lowest ring becomes sea spray.
      for(i=0;i<56;i++) {
        k=t*(.38+f[i+12]*.4)+i*2.41;r=36+f[i+7]*96;
        puff(c,dark,x-32+cos(k)*r,top+sin(k)*18+16*f[i+19],r*.87,27+16*f[i],.39+.29*f[i]);
      }
      for(i=0;i<148;i++) {
        u=part(f[i]+t*(.08+f[i+11]*.12));
        r=13+u*u*56+44*f[i+48];k=t*(2.5-u)+i*7.13;
        l=x+cos(k)*r-u*29;
        var height=y-196*u+7*sin(k);
        if(sin(k)<0&&Math.abs(l-x)<r*.48)continue;
        c.save();c.translate(l,height);c.rotate(k*3);c.globalAlpha=(1-u)*.82;
        if(i%42===1) {
          box(c,-6,-2,12,4,'#17272e');box(c,-3,-4,6,2,'#40525b');
          box(c,-4,1,2,2,'#14202c');box(c,3,1,2,2,'#14202c');
        } else box(c,-2,-.8,.8+f[i]*4.2,.6+f[i+2]*1.55,i%4?'#13232d':'#a6b2ad');
        c.restore();
      }
      for(i=0;i<67;i++) {
        k=t*(1.7+f[i])+i*2.3;r=15+f[i+35]*43;
        var d=6+f[i+16]*18;
        puff(c,i%3?spray:dark,x+r*cos(k),y+6*sin(k)-13*f[i],d*1.46,d*.9,.56);
      }
      for(i=0;i<74;i++) {
        var v=i/74;
        box(c,x+(f[i]-0.5)*121+3*cos(t*3+i),y+1+v*18,f[i+62]*8,.7,'#c6dce04d');
      }
      c.restore();
    };
  }
  // Split the upper structure from the painted shoreline at the lower joint.
  // Reconstruct the narrow gap it leaves with adjoining clouds and hills.
  // Keep the patch behind the aircraft.
  function breakaway(terrain,a) {
    var left=695,top=106,w=75,h=120;
    var back=a.sheet(w*2,h*2),piece=a.sheet(w*2,h*2);
    var cut=new Path2D('M699 226L704 119L714 117L716 108L719 116L730 120L731 151L763 151L763 160L743 164L731 164L732 187L763 187L763 194L744 199L732 199L734 223L762 223L762 226Z');
    var sx=terrain.width/1200,sy=terrain.height/471;
    piece.scale(2,2);piece.translate(-left,-top);
    piece.clip(cut);piece.drawImage(terrain,0,0,1200,471);
    // Keep the full-sized cloud grain. Blend the patch edge into the sky
    // instead of stretching strips of the horizon into a visible seam.
    back.drawImage(terrain,(left+76)*sx,(top-3)*sy,w*sx,h*sy,0,0,2*w,2*h);
    var im=back.getImageData(0,0,w*2,h*2);
    for(var y=0;y<h*2;y++) {
      var arm=(y>73&&y<132)||(y>145&&y<200)||y>212;
      var side=arm?149:123;
      for(var i=0;i<w*2;i++) {
        var sideFade=a.ramp(i/(y>206?10:18))*a.ramp((side-i)/(arm?14:41));
        im.data[(y*w*2+i)*4+3]=Math.round(255*sideFade*a.ramp(y/17));
      }
    }
    back.putImageData(im,0,0);
    piece.globalCompositeOperation='source-atop';
    box(piece,left,top,w,h,'#1621275c');
    function clear(c) {
      c.drawImage(back.canvas,left,top,w,h);
    }
    function fall(c,dt) {
      // Hinge, buckle and settle. Never pivot the painted hills with the tower.
      var u=a.unit((dt-.21)/2.5),k=u*u*(1.57-.57*u);
      var bounce=dt>2.71?Math.exp(-7*(dt-2.71))*Math.sin((dt-2.71)*16):0;
      c.save();c.translate(716-13*k,226+32*k-3*bounce);c.rotate(-1.55*k+.066*bounce);
      c.drawImage(piece.canvas,left-716,top-226,w,h);
      c.restore();
    }
    return {clear:clear,fall:fall};
  }
  function damage(a,terrain) {
    var soot=a.cloud([12,19,27],[69,79,82],6),dust=a.cloud([60,52,47],[201,193,164],3);
    var f=a.field,glow=a.glow,puff=a.puff,ramp=a.ramp,part=a.part;
    function fire(c,t,x,y,size) {
      if(size<=0)return;
      var i,l,r;
      c.save();c.translate(x,y);c.scale(size,size);
      for(i=0;i<49;i++) {
        l=part(t*(.17+f[i]*.057)+f[i+7]);r=9+l*28;
        var wind=51*l*l+16*l*sin(l*7+t*.6);
        puff(c,soot,wind+r*(f[i+17]-.5),-l*94,r*1.28,r,.87*(1-l*l));
      }
      c.globalCompositeOperation='screen';
      glow(c,0,-2,37,28,'#fa5826',.62+.18*sin(7*t));
      for(i=0;i<40;i++) {
        l=part(t*(.89+f[i]*.83)+f[i+11]);
        var hot=i%3!==0,w=(1-l)*(2.8+f[i]*4),u=(f[i+19]-.5)*19+l*l*(5+3*sin(t*11+i));
        glow(c,u,-l*(9+12*f[i]),w,w*1.94,hot?'#ff6921':'#ffbe4c',.84-.4*l);
        if(i%3===0)box(c,u+l*16,-l*34,1.1,.72,'#ffbd708f');
      }
      c.restore();
      for(i=0;i<43;i++) {
        l=f[i+163];r=5+16*l;var q=sin(t*5+7*i);
        c.globalAlpha=.18*(1-l)*Math.min(1,size);
        box(c,x+(f[i+188]-.5)*r+3*q,302+l*76,2+4*f[i],1.15,'#ff8d49');
      }
      c.globalAlpha=1;
    }
    function blow(c,t,x,y,size) {
      if(t<=0||t>4.5)return;
      c.save();c.translate(x,y);c.scale(size,size);
      var i,p;
      for(i=0;i<48;i++) {
        p=t-f[i]*.32;
        if(p<0)continue;
        var r=(7+24*f[i+7])*ramp(p*3)+p*6;
        puff(c,i%5?dust:soot,(1-Math.exp(-p*1.8))*94*(f[i+3]-.5)+5*p,-p*(7+13*f[i+4]),r*1.36,r,.76*ramp((4-p)/2.87));
      }
      var flash=ramp((1.2-t)/.96)*ramp(t*12);
      glow(c,0,-8,110,73,'#fe5021',flash);glow(c,0,-10,53,54,'#ffc564',flash);
      for(i=0;i<30;i++) {
        p=t-f[i+39]*.39;
        if(p<0||p>1.45)continue;
        var xx=(f[i]-.48)*147*p,yy=85*p*p-(87+f[i+4]*56)*p;
        if(yy>4)continue;
        var rad=2.1*(1.5-p);
        glow(c,xx,yy,rad*3,rad*3,'#ff6e29',.68*(1-p/1.45));
        box(c,xx,yy,rad,rad*.56,i%3?'#ffc75b':'#253236');
      }
      c.restore();
    }
    function warehouse(c,t) {
      var dt=t-8.3;
      if(dt<=0)return;
      var fall=ramp(dt/2.8),i;
      c.save();
      c.beginPath();c.rect(444,228,110,46);c.clip();
      // Expose the back wall, then drop the original cladding one bay at a time.
      fill(c,'M446 238L477 233L551 238V273H446Z','#182933');
      for(i=0;i<10;i++) {
        var x=447+10.5*i;
        box(c,x,238,1.2,35,'#48616a');
        line(c,x,239,x+10,268,1.15,'#34434a');
        if(i%3)box(c,x+1,262,7,9,'#905032');
      }
      for(i=0;i<10;i++) {
        var p=ramp((dt-.09*i)/1.73),u=445.1+i*10.68;
        c.save();c.translate(u,232+p*29);c.rotate(.31*sin(i*18)*p);
        c.drawImage(terrain,u/1200*terrain.width,232/471*terrain.height,10.9/1200*terrain.width,42/471*terrain.height,0,0,10.9,42);
        c.restore();
      }
      c.restore();
      for(i=0;i<18;i++) {
        p=ramp((dt-f[i]*.56)/3);
        if(p<=0||p>=1)continue;
        c.save();c.translate(445+103*f[i+33]+(f[i+5]-.8)*95*p,238-p*(46+112*f[i]));
        c.rotate(10*p+i);box(c,-4,-2,9,3.6,'#677776');box(c,-3.8,-1,8,1,'#324754');c.restore();
      }
      fire(c,t,517,268,.68*fall);fire(c,t,476,267,.96*fall);blow(c,dt,473,263,.84);
    }
    return function (c,t,loss) {
      fire(c,t,346,267,.72);fire(c,t,919,274,.43);
      warehouse(c,t);
      blow(c,t-3.2,626,275,.5);fire(c,t,626,277,.58*ramp(t-3.4));
      var dt=t-14;
      if(loss&&dt>0) {
        var scorch=ramp(dt*1.8);
        c.save();c.globalAlpha=scorch;
        fill(c,'M686 272L698 222L718 238L735 225L737 273Z','#192a33bd');
        for(var i=0;i<6;i++) {
          line(c,697,226+i*8,733,232+i*7,2.8,'#29353a');
          line(c,702+i*5,221+7*sin(i*4),691+i*7,273,1.4,'#182731');
        }
        c.restore();
        blow(c,dt-2.64,618,263,.82);
        fire(c,t,643,257,.64*ramp(dt-2.44));
        fire(c,t,709,231,.89*scorch);fire(c,t,744,269,1.58*scorch);
        fire(c,t,779,272,1.22*scorch);blow(c,dt,768,259,1.67);blow(c,dt-.36,738,221,1.12);
      }
    };
  }
  function rain(c,t,still,a) {
    c.save();
    var f=a.field,i,x,y;
    for(var layer=0;layer<2;layer++) {
      c.beginPath();
      for(i=0;i<424;i++) {
        y=a.part(f[i]+t*(.54+layer*.43+f[i+19]*.54))*479;
        x=a.part(f[i+106]-(y/1200)*.42-t*.06)*1200;
        c.moveTo(x,y);c.lineTo(x-2-layer*3,y+5+layer*7);
      }
      c.strokeStyle=layer?'#c1deea45':'#dae6f03d';c.lineWidth=layer ? .78 : .53;c.stroke();
    }
    if(!still) {
      var time=t%12.5;
      var lightning=Math.exp(-Math.pow((time-4.36)*5,2))*.59;
      if(lightning>.01) {
        a.glow(c,810,31,580,298,'#ceeafb',lightning);
        c.globalAlpha=lightning;
        x=829;y=15;
        for(i=1;i<=21;i++) {
          var nx=x-13+29*f[i+16],ny=y+5+6*f[i+20];
          line(c,x,y,nx,ny,1.6,'#e1f5fe');x=nx;y=ny;
        }
      }
    }
    c.restore();
  }
  window.afFront=function (pic,paint) {
    var a=window.afOrbital.air,base,storm,ruins,leaves,upper;
    var close=new Path2D('M0 272L16 295L47 300L89 295L100 332L147 367L224 357L267 324L317 376L463 409L787 385L939 362L988 370L997 377L1000 340L984 306L999 281L1071 277L1125 294L1123 330L1111 362L1136 344L1153 308L1200 270V471H0Z');
    function render(c,t,loss,still) {
      if(!base) {
        var scene=plate(pic,a);base=scene.terrain;leaves=scene.leaves;
        storm=clouds(a);ruins=damage(a,base);
      }
      var age=t-11;
      c.save();
      c.drawImage(base,0,0,1200,471);
      // The launch and the blackout share the existing rocket and its timing.
      if(!loss || t<14)paint(t,age,false,false,age>=8);
      else {
        if(!upper)upper=breakaway(base,a);
        upper.clear(c);upper.fall(c,t-14);
      }
      window.afSquadron.sky(c,t,a);
      ruins(c,t,loss);
      storm(c,t);
      window.afSquadron.bank(c,t,a);
      c.save();c.clip(close);c.drawImage(base,0,0,1200,471);c.restore();
      c.drawImage(leaves,0,0,1200,471);
      rain(c,t,still,a);
      if(!still&&t<.43) {
        c.globalAlpha=(1-t/.43)*.21;
        for(var i=0;i<43;i++)box(c,0,a.part(a.field[i]+t*7)*471,1200,1+i%6,i%3?'#91cbd6':'#15202a');
      }
      c.restore();
    }
    return function (c,on,t,loss,still) {
      if(on)render(c,t,loss,still);
      radio(c,on,t,a);
    };
  };
}());
