/* The tidal shelf beneath the lantern room. All positions are local to the 640×300 view. */
(function () {
  'use strict';
  var W=640,H=300,sin=Math.sin,cos=Math.cos,round=Math.round;
  var night='#111832',metal='#252748',cream='#ffdd9a',foam='#c9faff';
  function layer() {
    var canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    return canvas.getContext('2d');
  }
  function random(seed) {
    return function () {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function rect(c,f,x,y,w,h) {
    c.fillStyle=f;c.fillRect(round(x),round(y),round(w||1),round(h||1));
  }
  function line(c,f,x,y,u,v,d) {
    var steps=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    for(var i=0;i<=steps;i++)rect(c,f,x+(u-x)*i/steps,y+(v-y)*i/steps,d,d);
  }
  function oval(c,f,x,y,w,h) {
    for(var j=-h;j<=h;j++) {
      var r=round(w*Math.sqrt(1-j*j/(h*h)));
      rect(c,f,x-r,y+j,r*2+1);
    }
  }
  function glow(c,x,y,r,f) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,f);g.addColorStop(1,'transparent');
    rect(c,g,x-r,y-r,r*2,r*2);
  }
  function glint(c,x,y,f,r) {
    rect(c,f,x-r,y,r*2+1);rect(c,f,x,y-r,1,2*r+1);
  }
  function gradient(c,y,h,palette) {
    var g=c.createLinearGradient(0,y,0,y+h);
    palette.forEach(function (color,i) {g.addColorStop(i/(palette.length-1),color);});
    rect(c,g,0,y,W,h);
  }
  function boat(c,x,y,red) {
    for(var j=0;j<6;j++) {
      rect(c,j===1?'#ffd6a1':j<4?'#767fa4':night,x-20+2*j,y+j,40-j*3);
      rect(c,'#2c265751',x-j*3-5,y+8+j*2,22);
    }
    rect(c,night,x-14,y-9,17,9);rect(c,'#5d6390',x-13,y-8,15,6);
    rect(c,cream,x-11,y-7,5,3);rect(c,'#ef9358',x-4,y-7,4,3);
    rect(c,night,x-16,y-11,20,2);rect(c,'#adbfd4',x-15,y-11,18);
    line(c,night,x+6,y-25,x+6,y);
    line(c,'#919acd',x+5,y-21,x-4,y-12);line(c,'#868ab6',x+7,y-18,x+16,y);
    rect(c,red?'#ff7876':'#7ce0fa',x+6,y-25,6,2);
    line(c,'#747fa7',x+18,y,x+23,y+4);
  }
  function harbour() {
    var c=layer(),r=random(2330),i,j,x,y,h;
    gradient(c,0,63,['#0e1032','#20265b','#534586','#aa719a']);
    glow(c,365,27,117,'#76bdff88');
    for(i=0;i<278;i++) {
      x=r()*W;y=r()*56;
      rect(c,i%6?'#b5b7fbad':foam,x,y);
      if(i%37===0)glint(c,x,y,'#b3d7ff99',1);
    }
    oval(c,'#d7f0fd',365,28,16,16);
    oval(c,'#fdf9e7',366,27,15,15);
    oval(c,'#e0edf0',358,28,4,5);oval(c,'#e7f2f8',369,36,5,2);
    glow(c,365,28,46,'#d5fcff80');
    for(i=0;i<62;i++) {
      x=r()*W;y=40+r()*17;
      rect(c,'#d69aab47',x,y,8+r()*43,1+r()*2);
    }
    gradient(c,62,238,['#645487','#305082','#114974','#113865','#132248','#0f183c']);
    for(i=0;i<6100;i++) {
      x=r()*W;y=62+r()*238;
      var bright=Math.abs(x-365)<r()*(12+(y-62)*.52);
      rect(c,bright?(r()<.3?'#cef4fcca':'#72dbff93'):(r()<.54?'#0a193853':'#8fa8e435'),x,y,1+r()*(4+(y-62)*.079));
    }
    for(x=0;x<W;x++) {
      var distance=Math.abs(x-359);
      if(distance<88)continue;
      var z=(distance-88)/262;
      h=Math.max(1,z*(37+16*sin(x*.04)+5*sin(x*.11))+r()*2);
      rect(c,'#343264',x,63-h,1,h);
      rect(c,'#24264f',x,63-h*.73,1,h*.73);
    }
    var sea=c.canvas;
    c=layer();
    // The island lantern and a ribbon of shop windows on the opposite shore.
    rect(c,metal,154,16,3,31);rect(c,night,151,19,9,6);
    rect(c,'#c697a2',153,25,2,20);rect(c,metal,150,43,10,5);
    rect(c,cream,152,19,7,2);glow(c,155,19,10,'#ffd08394');
    for(x=70;x<W;x+=3+Math.floor(r()*8)) {
      if(x>237&&x<464)continue;
      y=61-(3+r()*10);
      rect(c,i%2?metal:'#1a2045',x,y,10,64-y);
      rect(c,'#69547c',x-1,y,11);
      for(j=0;j<6;j++) {
        var lit=r()<.62?cream:'#ee7c61';
        if(y+4+j<63)rect(c,lit,x+2+(j%3)*2,y+2+Math.floor(j/3)*4,1,2);
        rect(c,j%2?'#fac48685':'#ee848a75',x-1+r()*6,64+r()*31,1+r()*4);
      }
      glow(c,x+3,58,9,'#fe926138');
      i++;
    }
    // The cut ends of the bridge are behind the two station buildings.
    [218,484].forEach(function (mid) {
      rect(c,'#1c2147',mid-11,45,23,20);
      rect(c,'#343560',mid-10,45,7,17);
      for(var k=0;k<6;k++)rect(c,metal,mid-2*k-2,39+k,5+k*4);
      line(c,'#a587a7',mid-13,44,mid,38);
      line(c,'#765d8d',mid,38,mid+13,44);
      rect(c,'#171939',mid-13,45,27);
      for(var n=0;n<5;n++) {
        rect(c,n===2?'#ed9878':cream,mid-9+n*4,48,2,3);
        rect(c,n%3?'#e89a62':'#807694',mid-9+n*4,55,2,4);
        rect(c,'#f6bc875c',mid-10+n*4,67+n%2*2,3);
      }
      glow(c,mid-4,56,11,'#f692462c');
    });
    rect(c,night,454,66,186,3);
    for(i=0;i<7;i++) {
      x=460+29*i;
      rect(c,night,x,53,1,14);rect(c,cream,x-1,53,3,2);
      glow(c,x,54,10,'#ffae62bb');
    }
    for(i=0;i<3;i++) {
      x=543+41*i;
      line(c,night,x,65,x-2,33,2);line(c,night,x,35,x-24,46,2);
      line(c,night,x-21,45,x-21,52);
      rect(c,'#ff867b',x-3,33,2,2);
    }
    boat(c,539,97,true);boat(c,601,115,false);boat(c,183,104,false);
    return {sea:sea,shore:c.canvas};
  }

  // A low trestle between the two shores. At full tide the feet of the piers
  // disappear and a single blue railcar crosses the path of the moon.
  function railway(c,level,t,phase) {
    var water=round(65+7*(1-level)),i,x,j;
    rect(c,'#261f41',215,58,270,4);
    rect(c,'#ca8781',215,58,270);
    rect(c,'#86405a',215,59,270,2);
    for(x=220;x<485;x+=7)rect(c,'#442341',x,59,1,2);
    for(x=230;x<483;x+=49) {
      rect(c,metal,x-2,62,5,water-62);
      rect(c,'#b57983',x-2,63,1,water-63);
      rect(c,night,x-3,62,7,1);
      rect(c,'#20224b93',x-4,water,9,1);
      rect(c,'#a2dcf387',x-4+sin(t+x),water+1,5,1);
    }
    for(i=0;i<56;i++) {
      x=225+i*4;
      rect(c,i%2?'#3929528f':'#bf728174',x,water+1+sin(t*2+x)*1.7,3+i%6);
    }

    // Phase wraps from 2 to 0 at high water, so the train keeps moving when
    // the tide turns or the player accelerates the last part of the rise.
    var delta=phase>1 ? phase-2 : phase;
    if (Math.abs(delta)>.29) return;
    x=round(323+delta*556);
    c.save();c.beginPath();c.rect(218,41,266,52);c.clip();
    rect(c,night,x-1,48,54,8);
    rect(c,'#2584c8',x,48,52,7);
    rect(c,'#9bd8e3',x+1,47,50);
    rect(c,'#514f75',x+9,46,9);rect(c,'#514f75',x+32,46,9);
    rect(c,metal,x,49,52,4);
    rect(c,'#f0a85d',x,55,52);
    rect(c,night,x+4,56,8,2);rect(c,night,x+40,56,8,2);
    rect(c,'#272e55',x+16,56,20);
    for(i=0;i<12;i++) {
      var pane=x+2+i*4+(i>5?1:0);
      rect(c,i===1||i===7?'#9caaca':'#ffe4a4',pane,50,3,2);
      if (i===4||i===9)rect(c,'#69516d',pane+1,51);
      for(j=0;j<3;j++) {
        var shimmer=sin(2*t+3*j+i*.43);
        rect(c,j?'#ffc48175':'#fdcd93c9',pane+shimmer*(j+1),water+3+j*3+shimmer,2+j);
      }
    }
    rect(c,'#f37860',x-1,53,2);
    glow(c,x+51,52,11,'#ffce829f');rect(c,'#ffefc5',x+51,52,3,2);
    glow(c,x+51,water+5,9,'#fca26670');
    c.restore();
  }

  // An irregular height field leaves high crags above the water even at high tide.
  // Each stone has a broad upper facet and a steeper skirt, with a shared tide line.
  function shelf() {
    var c=layer(),image=c.createImageData(W,H),rgba=image.data,r=random(17);
    var height=new Float32Array(W*H),noise=new Float32Array(W*H);
    var rock=new Uint32Array(W*H),phase=new Uint8Array(W*H),active=[];
    var tones=[0x0c132c,0x141d3c,0x20294a,0x32395c,0x414c6e,0x646989,0x9798b6,0xc3d6e7];
    var waves=new Float32Array(256),i,j,x,y;
    height.fill(-1);
    for(i=0;i<height.length;i++)noise[i]=r()-.5;
    function stone(cx,cy,w,h,peak) {
      var tilt=(r()-.5)*.52;
      for(var v=Math.max(72,Math.floor(cy-h*1.6));v<Math.min(H,cy+h*1.6);v++) {
        for(var u=Math.max(0,Math.floor(cx-w*1.6));u<Math.min(W,cx+w*1.6);u++) {
          var k=v*W+u,dx=(u-cx)/w,dy=(v-cy)/h+dx*tilt;
          var d=Math.max(.9*dx*dx+.82*dy*dy,.91*Math.abs(dx)+.35*Math.abs(dy),
            .86*Math.abs(dy)+.29*Math.abs(dx))+.028*sin(u*.64+v*.31)+.023*noise[k];
          var z=peak-.17*d-1.2*d*d;
          if(z>height[k])height[k]=z;
        }
      }
    }
    function cluster(cx,cy,w,h,n,z) {
      for(var j=0;j<n;j++) {
        var a=r()*6.283,d=Math.sqrt(r()),s=.6+1.6*r();
        stone(cx+w*d*cos(a),cy+h*d*sin(a),12*s,7*s,z*(1.18-d*.69)*r()+.2);
      }
    }
    cluster(126,207,89,42,54,1.7);
    cluster(241,262,112,68,66,.77);
    cluster(567,279,133,61,73,1.42);
    cluster(622,183,64,36,26,1.9);
    cluster(269,135,52,19,17,1.34);
    cluster(477,124,29,10,9,1.16);
    [[173,205,37,19],[116,175,26,17],[228,260,38,20],[567,262,39,19],
      [611,193,39,22],[283,129,19,11],[524,272,23,13],[468,119,14,7]].forEach(function (p) {
      stone(p[0],p[1],p[2],p[3],1.6);
    });
    // The old causeway winds down the slope, with its last few steps under water.
    var route=[[213,212],[235,215],[256,226],[275,239],[298,245],[323,238],[336,222],
      [342,204],[355,187],[374,177],[395,174],[414,177]];
    route.forEach(function (p,j) {
      for(var k=0;k<12;k++)stone(p[0]+r()*45-22,p[1]+r()*25-12,6+r()*11,4+r()*7,.18+r()*.36);
      stone(p[0],p[1],21,12,.93-j*.052);
    });
    for(j=1;j<route.length;j++) {
      stone((route[j][0]+route[j-1][0])*.5,(route[j][1]+route[j-1][1])*.5,19,14,.68-j*.041);
    }
    for(i=0;i<28;i++) {
      var angle=i*6.283/28;
      stone(430+44*cos(angle),195+26*sin(angle),11+r()*13,7+r()*7,.23+.32*r());
    }
    for(y=73;y<H;y++)for(x=1;x<W-1;x++) {
      i=y*W+x;
      var pool=Math.pow((x-430)/38,2)+Math.pow((y-195)/20,2);
      if(pool<1.25)height[i]=Math.min(height[i],pool*.5-.23);
      if(height[i]<-.44)continue;
      var dy=height[y===H-1?i:i+W]-height[i-W],dx=height[i+1]-height[i-1];
      var light=dy*7+(x-365)*.009*dx+noise[i]*.77;
      var shade=Math.max(0,Math.min(7,Math.floor(3.7+light)));
      rock[i]=tones[shade];phase[i]=(x*.9+y*3+noise[i]*9)&255;
      active.push(i);
    }
    return function (target,level,t) {
      for(var p=0;p<256;p++)waves[p]=sin(p*.049-t*1.6)*.034+sin(p*.123+t)*.018;
      for(var q=0;q<active.length;q++) {
        var k=active[q],value=height[k]-level+waves[phase[k]],a=k*4;
        if(value<-.36) {rgba[a+3]=0;continue;}
        var col=rock[k],alpha=255;
        if(value<.041) {
          if(value>-.066)col=noise[k]>.13?0xd0f4fe:0x6cd2d9;
          else {
            col=value>-.12?0x3798ba:value>-.21?0x227c9a:0x176c92;
            alpha=Math.min(232,Math.floor((.36+value)*1040));
          }
        }
        rgba[a]=col>>>16;rgba[a+1]=col>>>8&255;rgba[a+2]=col&255;rgba[a+3]=alpha;
      }
      c.putImageData(image,0,0);target.drawImage(c.canvas,0,0);
      // The worn treads dry from the seawall down towards the pool.
      for(var n=1;n<route.length;n++) {
        var px=route[n][0],py=route[n][1],rise=.92-n*.066-level;
        if(rise<=0)continue;
        target.globalAlpha=Math.min(1,rise*8);
        var width=9+n%3;
        for(var row=-5;row<=5;row++) {
          var extent=width-Math.max(0,Math.abs(row)-2)*2;
          var from=px-extent+round(row*(n%3-1)*.5);
          rect(target,'#161c39',from,py+row+3,extent*2);
          rect(target,row===-5?'#d3c7bb':row>2?'#68617a':'#877f91',from,py+row,extent*2);
        }
        rect(target,'#b2a5a0',px-7,py-3,5);rect(target,'#595973',px+1,py+1,4);
        rect(target,'#656279',px+6,py-1,2);
        if(n%3===0)glint(target,px-8,py+8,'#e28a62',2);
      }
      target.globalAlpha=1;
    };
  }

  function breakwater() {
    var c=layer(),r=random(742),x,y,j;
    // Faceted concrete seawall with descending steps at the far end.
    for(y=184;y<H;y++) {
      var d=y-184;
      x=round(178-d*.96);
      var w=Math.min(70,round(2.7*d+1));
      rect(c,'#172344',x,y+14,w);
      rect(c,'#354566',x,y+6,w);
      rect(c,'#636a86',x,y,w);
      rect(c,'#8f94ac',x,y,2);
      if(w>54)rect(c,'#b2b3c5',x+w-3,y,3);
      if(w>12)for(j=0;j<4;j++)rect(c,r()<.5?'#515e7b':'#797f97',x+r()*(w-3),y,2);
    }
    for(j=0;j<7;j++) {
      line(c,'#414b68',161-j*15,202+j*16,209-j*16,220+j*16,2);
      line(c,'#8b94ad',162-j*15,204+j*16,208-j*16,221+j*16);
    }
    for(j=0;j<5;j++) {
      x=204+5*j;y=203+3*j;
      line(c,'#232c4d',x-18,y+12,x,y,5);line(c,'#a3adc2',x-18,y+11,x,y,2);
    }
    for(j=0;j<4;j++) {
      x=173-27*j;y=193+28*j;
      rect(c,night,x,y-20,3,23);rect(c,'#7d7e95',x+1,y-19,1,18);
      if(j)line(c,metal,x+1,y-18,x+28,y-46,2);
      if(!j) {
        rect(c,night,x-3,y-27,9,10);rect(c,cream,x-2,y-25,7,6);
        rect(c,night,x-4,y-29,11,3);glow(c,x+1,y-22,26,'#ffab68c9');
        glow(c,x+12,y+7,34,'#ffa36164');
      }
    }
    return c.canvas;
  }
  function lanternRoom() {
    var c=layer(),r=random(918),x,y,i;
    // Looking down from the catwalk: the outer red band curves into the left edge.
    for(y=63;y<H;y++) {
      var w=round(82+(y-63)*.065);
      rect(c,y<150?'#993347':'#9994a9',0,y,w);
      rect(c,y<150?'#be4854':'#bbb7bb',0,y,round(w*.5));
      rect(c,y<150?'#67273f':'#585f83',w-16,y,16);
      rect(c,y<150?'#ab5466':'#8687a5',w-3,y,2);
      if(r()>.47)rect(c,'#23224630',w*r()*.9,y,r()*8,2);
    }
    for(x=0;x<86;x++) {
      var arch=round((85-x)*(85-x)/500);
      rect(c,'#862c47',x,136+arch,1,12);
      rect(c,'#492941',x,148+arch,1,3);
      rect(c,'#d1b0a5',x,151+arch,1,2);
    }
    rect(c,night,12,169,38,55);rect(c,'#232849',16,172,30,50);
    rect(c,'#4f5282',29,173,3,45);rect(c,'#675875',16,192,30,3);
    rect(c,metal,9,221,45,6);rect(c,'#e7b996',9,221,45);
    // Brass lens, shaded glass and iron mullions.
    rect(c,'#2a2543',0,0,91,92);rect(c,'#63404c',0,0,85,80);
    rect(c,'#ef8a4f',0,0,44,80);rect(c,'#ffd48c',0,0,32,78);
    for(i=0;i<12;i++) {
      y=i*7;
      rect(c,i%2?'#ffb05c':'#f38d50',0,y,44,2);
      rect(c,'#ffeab0',0,y+2,31);
    }
    rect(c,'#d8794c',54,0,28,74);
    for(i=0;i<4;i++)line(c,'#ffcb705e',54,18+i*12,81,i*12,4);
    rect(c,metal,43,0,13,87);rect(c,'#ee8e54',43,0,3,85);
    rect(c,'#46354c',52,0,3,85);rect(c,'#e6a768',82,0,3,79);
    rect(c,night,0,76,99,15);rect(c,'#9f5750',0,76,94,6);
    rect(c,'#fcb06a',0,76,93,2);rect(c,'#632c43',0,91,87,7);
    for(i=0;i<6;i++)rect(c,'#ed9c68',i*16,85,2,2);
    glow(c,28,29,105,'#ffbb6177');
    for(y=228;y<300;y++) {
      var edge=(y-228)*3.35;
      rect(c,'#46394f',0,y,edge);
      rect(c,'#6b4c59',0,y,edge*.7);
      rect(c,'#b27567',edge-5,y,5);
      for(i=0;i<6;i++)rect(c,'#2a234144',r()*edge,y,3);
    }
    for(i=0;i<6;i++) {
      x=12+54*i;y=214+round(x*.31);
      rect(c,night,x,y-21,6,50);rect(c,'#b37168',x+1,y-19,2,45);
      rect(c,'#f6b67b',x,y-21,5,2);
      rect(c,night,x-3,y+26,12,4);
    }
    for(i=0;i<2;i++) {
      line(c,night,0,194+i*25,345,303+i*25,5);
      line(c,i?'#62536d':'#d8856c',0,194+i*25,345,303+i*25,2);
    }
    return c.canvas;
  }

  function message(c,t) {
    glow(c,430,195,34,'#8effcda0');oval(c,'#0c375c',430,211,17,3);
    rect(c,'#66f5cd',417,211,19);rect(c,'#528fa5',423,214,13);
    c.save();c.translate(430,195);
    for(var y=-12;y<16;y++) {
      var x=round(-y*.34),w=y<-7?3:y<-3?11+y:y>13?6:8;
      rect(c,'#12334b',x-w,y,w*2+1,2);
      rect(c,'#1e956d',x-w+1,y,w*2-1);
      rect(c,'#6df3bc',x-w+2,y,w*2-5);
      rect(c,'#cdfce0',x-w+2,y,2);
      if(y>=-2&&y<11) {
        rect(c,'#ba7640',x-3,y,7);
        rect(c,'#fff0b9',x-3,y,6);
        if(y===3||y===4)rect(c,'#c5474d',x-4,y,8);
      }
    }
    rect(c,'#663f34',1,-18,9,7);rect(c,'#da8239',2,-17,7,5);
    rect(c,'#ffdd73',2,-17,6,2);
    rect(c,night,-1,-13,11,3);rect(c,'#7effbf',0,-13,9,2);
    rect(c,'#e0444c',-1,-10,9,2);line(c,'#ef4c49',6,-9,14,-5,2);
    line(c,'#fa5452',6,-9,13,-12,2);rect(c,cream,5,-10,2,2);
    glint(c,-6,1,'#e9fff7',2);
    for(var i=0;i<5;i++) {
      var a=t*1.4+i*7;
      if(sin(a)>.04)glint(c,21*cos(i*5),18*sin(i*5)-sin(a)*5,cream,round(2*sin(a)));
    }
    c.restore();
  }
  function beam(c,t) {
    var y=105+148*sin(t*.57);
    c.save();c.globalCompositeOperation='screen';
    var g=c.createLinearGradient(50,0,W,0);
    g.addColorStop(0,'#ffb95552');g.addColorStop(.6,'#ffc26720');g.addColorStop(1,'#ffb15508');
    for(var i=0;i<2;i++) {
      var w=i?27:60;
      c.beginPath();c.moveTo(54,18);c.lineTo(W,y-w);c.lineTo(W,y+w);
      c.lineTo(54,50);c.closePath();c.fillStyle=g;c.fill();
    }
    c.restore();
  }
  window.afRocks=function (canvas) {
    canvas.width=W;canvas.height=H;
    var c=canvas.getContext('2d'),bay=harbour(),rocks=shelf(),pier=breakwater(),tower=lanternRoom();
    c.imageSmoothingEnabled=false;
    return function draw(level,t,taken,phase) {
      c.drawImage(bay.sea,0,0);
      railway(c,level,t,phase);
      c.drawImage(bay.shore,0,0);
      for(var i=0;i<270;i++) {
        var x=i*199%W,y=63+i*37%233,a=sin(t*1.7+i*91);
        if(i<125)x=365+sin(i*39)*(.23*y-9);
        if(a<-.45)continue;
        rect(c,i<125?'#d3edffbb':'#98cdff78',x+sin(t*1.35+i)*5,y+sin(t+i)*1.6,2+4*(1+a));
      }
      for(i=0;i<22;i++) {
        x=113+i*337%525;y=5+i*17%34;
        if(sin(i*33+t)>.7)glint(c,x,y,'#c0ecff95',1);
      }
      rocks(c,Math.max(0,Math.min(1,level)),t);
      c.drawImage(pier,0,0);
      if(level<.2&&!taken)message(c,t);
      beam(c,t);
      c.drawImage(tower,0,0);
    };
  };
}());
