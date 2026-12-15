/* 四个手办的公寓。320×96 原生像素，状态、时钟和暂停都由探索界面持有。 */
(function () {
  'use strict';
  var ink='#241934', wood='#713850', honey='#ffbd6a', paper='#fff0c9', blush='#f69a85';
  var skin='#ffd4ab', mint='#76eece', iris='#193459', rose='#ff8f91';
  var round=Math.round, sin=Math.sin, cos=Math.cos;
  var sets=[
    ['#161d43','#27355e','#43578d','#90bbef'],
    ['#74333c','#b64a35','#f28243','#ffca7c'],
    ['#504269','#a29ac3','#e5e4fb','#fcf9ff'],
    ['#39225a','#514097','#6868c9','#b4c4ff']
  ];
  var backdrops=[],rolled;
  function clamp(x) { return Math.min(1,Math.max(0,x)); }
  function box(c,f,x,y,w,h) {
    c.fillStyle=f; c.fillRect(round(x),round(y),w||1,h||1);
  }
  function dot(c,f,x,y,w,h) {
    h=h||w;
    for (var j=-h;j<=h;j++) {
      var r=round(w*Math.sqrt(1-j*j/(h*h)));
      box(c,f,x-r,y+j,r*2+1,1);
    }
  }
  function trail(c,f,x,y,x1,y1,w) {
    var n=Math.max(1,Math.abs(x1-x),Math.abs(y1-y));
    for(var j=0;j<=n;j++) box(c,f,x+(x1-x)*j/n,y+(y1-y)*j/n,w,w);
  }
  function glint(c,f,x,y) {
    box(c,f,x-2,y,5,1);box(c,f,x,y-2,1,5);
  }
  function glow(c,x,y,r,color) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    box(c,g,x-r,y-r,2*r,2*r);
  }
  function room(night) {
    if(backdrops[+night]) return backdrops[+night];
    var b=document.createElement('canvas');b.width=320;b.height=96;
    var c=b.getContext('2d'),i,j,x,y;
    box(c,night?'#2d213f':'#61304b',0,0,320,96);
    // Books, wall lamps and the harbour lights across the water.
    for(i=0;i<2;i++) {
      x=i?268:0;
      for(j=0;j<3;j++) {
        y=j*19;
        box(c,ink,x,y,52,17);
        for(var k=0;k<9;k++) {
          var h=9+(k*5+j*7)%7, px=x+3+k*5;
          box(c,['#774455','#715678','#a15748','#424673'][(j+k+i)%4],px,y+16-h,4,h);
          box(c,'#d58b6b',px,y+18-h,3,1);
        }
        box(c,'#a95550',x,y+17,52,1);
      }
    }
    box(c,ink,52,0,216,61);
    var sky=c.createLinearGradient(0,0,0,54);
    sky.addColorStop(0,night?'#101534':'#302053');sky.addColorStop(1,night?'#384379':'#a95288');
    box(c,sky,56,0,208,54);
    for(i=0;i<31;i++) {
      x=56+i*7;y=14+(i*29)%25;
      box(c,i%2?'#332959':'#211f48',x,y,7,54-y);
      for(j=0;j<8;j++) {
        if(y+j*4<51)box(c,(i+j)%3?'#74639b':honey,x+1+(j*3)%5,y+3+j*4,1,2);
      }
    }
    for(i=0;i<4;i++) {
      x=62+i*62;box(c,ink,x,0,4,55);box(c,'#a15967',x+3,0,1,55);
    }
    box(c,wood,56,51,208,1);
    for(i=0;i<320;i++) box(c,ink,i,3+6*Math.abs(sin(i*.03)));
    for(i=0;i<21;i++) {
      x=i*16;y=5+6*Math.abs(sin(x*.03));
      glow(c,x,y,10,'#fe8b4266');dot(c,i%3?honey:rose,x,y,1,2);box(c,paper,x,y);
    }
    [12,307].forEach(function (p) {
      box(c,ink,p-1,0,3,16);box(c,wood,p-2,12,5,3);
      for(var i=0;i<6;i++) box(c,i%2?'#ef7954':'#ff965a',p-3-i,15+i,7+i*2,1);
      box(c,paper,p-6,21,13,2);glow(c,p,22,27,'#ffb156aa');
    });
    if(night) box(c,'#1716386b',0,0,320,60);
    box(c,ink,0,55,320,41);box(c,'#bd6660',0,58,320,17);
    for(i=0;i<70;i++) box(c,i%3?'#884561':'#e68463',i*43%320,58+(i*13)%17,5+i%9,1);
    box(c,'#ffac6e',0,75,320,2);box(c,'#63314a',0,78,320,18);
    for(i=0;i<320;i+=20) box(c,'#482844',i,78,1,18);
    box(c,'#432341',0,87,320,9);
    for(i=0;i<4;i++) {
      x=40+i*80;glow(c,x,61,38,night?'#6875bf4d':'#ffac6f66');
      dot(c,'#542947aa',x,69,23,4);
    }
    backdrops[+night]=b;return b;
  }
  var snow='#fcf8fe', silver='#b4aecf', lace='#fef1e6', navy='#201c38';
  function horn(c,d) {
    for(var j=0;j<21;j++) {
      var x=d*(16-round(3*sin(j*.31))), y=j-27;
      var w=1+Math.floor(Math.min(j,16)*.30);
      box(c,sets[2][0],x-w,y,w*2+1,2);
      if(!j)continue;
      box(c,silver,x-w+1,y,w*2-1);
      box(c,snow,x-w+1,y,w);
      if(j===5||j===9||j===13||j===17)trail(c,'#9489af',x-w+1,y-1,x+w-1,y+1,1);
    }
  }
  function ear(c,d) {
    for(var j=0;j<15;j++) {
      var half=Math.floor(j*.53), u=d*(18-Math.floor(j*.4));
      box(c,ink,u-half,j-25,1+2*half,1);
      if(j>1)box(c,'#967ae1',u-half+1,j-25,2*half-1,1);
      if(j>4)box(c,'#ffaccd',u-half+2,j-25,2*half-3,1);
      if(j>9)box(c,lace,u-2,j-25,4+(j%2)*2);
    }
  }
  function tuft(c,pal,side) {
    trail(c,pal[1],0,-15,side,-21,2);
    trail(c,pal[2],side,-21,4*side,-24,2);
    box(c,pal[3],side>0?4:-7,-24,5);
    trail(c,pal[2],side*8,-23,side*10,-20,1);
    box(c,pal[3],side*10,-19,1,2);
  }
  function knot(c,x,y) {
    for(var i=0;i<4;i++) {
      var u=x+cos(i*1.57)*2,v=y+sin(i*1.57)*2;
      dot(c,'#685781',u,v,2);dot(c,snow,u,v,1);
    }
    box(c,snow,x-1,y-1,3,3);box(c,silver,x,y);
  }
  function prism(c,x,y) {
    for(var j=-7;j<=7;j++) {
      var w=Math.floor(6/(Math.abs(j)+1));
      box(c,'#6d467b',x-w-1,y+j,2*w+3);
      box(c,j<0?'#a9eaff':'#7e85fd',x-w,y+j,w+1);
      box(c,j<0?'#ffe8b3':'#ff9be0',x,y+j,w+1);
    }
    glint(c,snow,x,y);glint(c,paper,x-6,y+4);
  }
  function ornament(c,i) {
    var j,d;
    if(i===0) {
      // White lace, with the bow fastened directly to the hair.
      for(j=-4;j<=4;j++) {
        var h=round(-18+j*j*.6);
        dot(c,'#cdc8e4',j*4,h,3,4);
        dot(c,snow,j*4,h-1,2,3);
        box(c,sets[0][1],j*4-2,h+2,5,2);
      }
      dot(c,'#69bbe9',15,-5,3,3);dot(c,'#69bbe9',21,-5,3,3);
      box(c,'#266ea0',17,-6,3,4);box(c,'#b6f6fc',18,-5,1,2);
      box(c,'#b6f6fc',13,-7,2);box(c,'#b6f6fc',21,-7,2);
    } else if(i===1) {
      trail(c,navy,16,-6,20,3,3);trail(c,ink,13,-6,13,3,3);
      box(c,lace,18,2,2,6);box(c,lace,21,1,2,5);
      dot(c,navy,13,-5,4,3);dot(c,navy,20,-5,3,4);
      for(j=0;j<8;j++)dot(c,lace,15+cos(j*.785)*4,-10+sin(j*.785)*4,2);
      dot(c,'#ad4c34',15,-10,2);glint(c,honey,15,-10);
    } else if(i===2) {
      for(d=-1;d<=1;d+=2) {
        trail(c,'#7b5a80',d*17,6,d*23,1,2);
        trail(c,skin,d*17,3,d*23,1,1);
      }
      box(c,silver,18,-4,2,15);box(c,snow,19,0,1,12);
      knot(c,16,-6);glint(c,snow,19,9);
    } else prism(c,16,-5);
  }
  function head(c,i,mood) {
    var pal=sets[i],j,p;
    if(i===2) {horn(c,1);horn(c,-1);}
    if(i===3) {ear(c,1);ear(c,-1);}
    if(i!==1)tuft(c,pal,i===0?-1:1);
    dot(c,pal[0],0,0,19,17);dot(c,pal[1],0,-1,18,16);dot(c,pal[2],0,-3,17,13);
    dot(c,'#c67473',0,5,15,11);dot(c,'#ffdebd',0,5,14,11);
    // Asymmetric fringes break the straight line above the eyes.
    for(j=-15;j<=15;j++) {
      var y=-13+Math.floor(j*j/48), k=Math.abs(j);
      var end=-4+sin(j*.68+i*1.2)*1.5+Math.max(0,5-k);
      if(i===1)end-=j*.25;
      if(i===2)end+=sin(j*1.25);
      if(i===3)end+=Math.max(0,3-k*.75);
      box(c,pal[2],j,y,1,round(end-y+2));
      box(c,pal[1],j,end+1);
      if(k%5>1)box(c,pal[3],j,y+3,1,j%2?1:2);
    }
    for(j=-1;j<=1;j+=2) {
      p=j*15;
      dot(c,pal[1],p,4,3,11);dot(c,pal[2],p,2,2,10);
      box(c,pal[3],p-1,0,1,4);
      var x=6*j;
      if(mood==='sleep'||mood==='blink') {
        box(c,ink,x-2,6,5,1);box(c,ink,x+2*j,5);
      } else if(mood==='happy') {
        box(c,ink,x-1,4,3,1);box(c,ink,x-2,5,1,2);box(c,ink,x+2,5,1,2);
      } else {
        var shade=['#4a84d0','#cf6440','#b19ae5',j===1?'#ffb324':'#f95c9c'][i];
        dot(c,ink,x,5,3,4);box(c,ink,x-3,1,7);box(c,ink,x+4*j,1);
        box(c,shade,x-2,4,5,4);box(c,pal[0],x,4,1,2);
        box(c,'#ffe4d1',x+1,6);box(c,snow,x-2,2,2,2);
      }
      box(c,blush,j*10-2,9,4,2);box(c,lace,j*10-1,9);
    }
    box(c,'#ad4551',-1,11,3,mood==='happy'?3:1);
    if(mood!=='sleep') {box(c,'#ad4551',-2,10);box(c,'#ad4551',2,10);}
    ornament(c,i);
  }
  function wing(c,d) {
    // Three scallops between the silver ribs.
    for(var j=0;j<=19;j++) {
      var x=d*(16+j),y=1+round(j*j/21),n=j%7;
      var end=17+Math.floor(j/7)*4-round(sin(n*.45)*5);
      box(c,sets[2][0],x,y,1,end-y+1);
      if(end>y+1)box(c,n<2?'#a19bc5':'#dbd9f4',x,y+1,1,end-y-1);
      if(end>y+2)box(c,snow,x,y+1);
    }
    trail(c,snow,17*d,2,23*d,20,1);trail(c,snow,17*d,2,30*d,23,1);
  }
  function longHair(c,i,d) {
    var pal=sets[i],gradient=[['#43679e','#5481b1','#68a1c2','#93d2e0'],null,null,
      ['#7665d2','#a474e6','#cf85e5','#f69ade']][i];
    for(var j=0;j<31;j++) {
      var u=i===1?Math.floor(j/6):i===2?round(sin(j*.31)*1.5+j*.09):round(sin(j*.27+i)*2+j*.23);
      var x=d*(14+u),y=j-2,w=6-Math.max(0,j-25);
      var col=gradient?gradient[Math.max(0,Math.floor((j-7)/6))]:pal[2];
      box(c,pal[0],x-w-1,y,w*2+3);
      box(c,pal[1],x-w,y,w*2+1);box(c,col,x-w+1,y,w*2-1);
      if(j%11>2)box(c,pal[3],x+d*2,y);
      if(j>7)box(c,col,x+d*(w+2+sin((j-8)*.26)*3),y);
    }
  }
  function dress(c,i,extra) {
    var base=[navy,'#e55c34','#dedcf1',navy][i], edge=[lace,lace,snow,'#b09aee'][i];
    for(var j=0;j<=18;j++) {
      var y=13+j,w=10+extra+Math.floor(Math.abs(j-7)*.6);
      box(c,ink,-w-1,y,2*w+3,2);
      box(c,base,-w,y,2*w+1);
      var inset=i===0?6+extra:i===2?8:4;
      if(i!==3)box(c,edge,-inset,y,2*inset+1);
      if(j===8 || j===9)box(c,i===2?silver:i===1?'#653036':ink,-w,y,2*w+1);
    }
    for(var d=-1;d<=1;d+=2) {
      var x=d*(12+extra);
      dot(c,ink,x,19,5,6);dot(c,i===3?'#634499':edge,x,19,4,5);
      box(c,base,x-3,22,7,2);
      if(i===0||i===1) {
        dot(c,navy,d*3,15,3,2);
        for(j=0;j<3;j++)dot(c,edge,x-d*j,29+j,2);
      } else if(i===2) {
        box(c,sets[2][1],d*14,21,2,11);
        box(c,snow,d*14,21,1,12);knot(c,d*12,19);
      } else glint(c,honey,9*d,27);
      dot(c,skin,x,24,3);
    }
    if(i===2) {
      box(c,snow,-4,12,9,6);box(c,silver,0,13,1,15);glint(c,sets[2][1],0,17);
    } else if(i===3)prism(c,0,21);
    else dot(c,honey,0,15,1);
  }
  // Cache only the finite poses. Breathing, props and the two tails move independently.
  var figures=Object.create(null);
  function doll(c,i,t,x,y,mood,fullness) {
    if(mood==='idle'&&(t+i*.88+.34)%4.23<.13)mood='blink';
    var extra=fullness||0,key=i+mood+extra,sprite=figures[key];
    if(!sprite) {
      sprite=figures[key]=document.createElement('canvas');sprite.width=72;sprite.height=66;
      var s=sprite.getContext('2d');s.translate(36,32);
      if(i===2) {wing(s,-1);wing(s,1);}
      longHair(s,i,-1);longHair(s,i,1);dress(s,i,extra);
      s.translate(0,-3);head(s,i,mood);
    }
    c.drawImage(sprite,round(x)-36,round(y)-32);
  }
  function tail(c,x,y,t,sweep) {
    var u=x,v=y;
    for(var layer=0;layer<3;layer++)for(var j=0;j<=20;j++) {
      var a=j/20, px=x+24*a+7*a*sweep, py=y+6-16*a*a+sin(t*2.8-3*a)*3*a+16*a*sweep;
      var r=5-Math.floor(j/5);
      if(!layer)dot(c,sets[2][0],px,py,r+1);
      else if(layer===1) {dot(c,silver,px,py,r);dot(c,sets[2][2],px,py-1,r-1||1);}
      else if(!(j%3)) {
        box(c,snow,px-1,py-r,3);box(c,'#9183b5',px-1,py,3);
        box(c,snow,px,py+1);box(c,'#9183b5',px,py-1);
      }
      u=px;v=py;
    }
    glint(c,snow,u,v);
  }
  function fluke(c,x,y,t) {
    dot(c,sets[0][0],x+8,y,10,4);dot(c,sets[0][2],x+8,y-1,9,3);
    var z=y-10+sin(t*3)*2;
    trail(c,sets[0][2],x+5,y-5,x-1,z,5);
    for(var j=0;j<8;j++) {
      box(c,sets[0][2],x-j,z-j,5,4);
      box(c,sets[0][2],x+j,z-j,5,4);
      box(c,sets[0][3],x-j,z-j,2);
      box(c,sets[0][3],x+j+3,z-j,2);
    }
  }
  function bowl(c,x,y,n) {
    dot(c,ink,x,y,11,7);dot(c,'#6a95df',x,y,10,6);
    box(c,paper,x-11,y-3,23,3);box(c,iris,x-6,y+6,13,2);
    glint(c,paper,x,y+2);
    for(var j=0;j<n;j++) {
      dot(c,paper,x-6+j*6,y-4,5,3);
      box(c,blush,x-6+j*6,y-5,2,1);
    }
  }
  function book(c,x,y) {
    // She hugs a leather-bound journal with a flower on its cover.
    for(var j=0;j<16;j++) {
      var k=x-11+Math.floor(j/4);
      box(c,ink,k,y+j,13,2);
      box(c,j===0?lace:'#713438',k+1,y+j,11,1);
      box(c,'#bd6e4b',k+2,y+j);
    }
    glint(c,honey,x-3,y+7);box(c,rose,x-3,y+7);
    trail(c,lace,x+6,y+9,x+10,y+5,5);
    dot(c,skin,x-10,y+10,3);dot(c,skin,x+5,y+12,3);
  }
  function laptop(c,x,y,open) {
    var h=round(14*open);
    box(c,ink,x-15,y,31,3);box(c,'#a1acdd',x-15,y,31,1);
    if(!h)return;
    box(c,ink,x-13,y-h,27,h);box(c,'#56578d',x-12,y-h+1,25,h-1);
    if(h>6)glint(c,mint,x,y-h*.5);
  }
  function coin(c,x,y) {
    dot(c,'#772f41',x,y,5);dot(c,'#ea773a',x,y,4);dot(c,honey,x,y,3);
    box(c,paper,x-2,y-2,1,3);box(c,'#cd6937',x,y-1,1,3);
  }
  function toy(c,j,x,y) {
    if(j===0) {
      box(c,ink,x-4,y-10,8,11);box(c,'#d54549',x-3,y-9,6,9);
      box(c,silver,x-3,y-9,6,1);box(c,silver,x-3,y-1,6,1);
      box(c,paper,x-2,y-6,2,3);box(c,paper,x,y-5,2,1);
    } else if(j===1) {
      box(c,ink,x-4,y-6,9,7);box(c,mint,x-3,y-5,7,5);
      box(c,iris,x-1,y-4,3,2);
    } else {
      dot(c,wood,x,y-3,4);dot(c,honey,x,y-3,3);box(c,paper,x-1,y-5,2);
    }
  }
  function parcel(c,x,y,lid) {
    box(c,ink,x-14,y,29,13);box(c,'#de7f49',x-13,y,27,12);
    box(c,honey,x-4,y,7,12);box(c,paper,x+5,y+4,6,4);
    for(var j=-1;j<=1;j+=2) {
      trail(c,honey,x+12*j,y,x+(12+10*cos(lid*Math.PI))*j,y-6*(1-lid),3);
    }
  }
  function bubble(c,x,y,k) {
    dot(c,ink,x,y,10,7);dot(c,paper,x,y,9,6);
    box(c,paper,x-3,y+5,3,3);box(c,paper,x-4,y+7,2,2);
    if(k===0) {
      box(c,rose,x-4,y-2,3,3);box(c,rose,x+1,y-2,3,3);
      for(var i=0;i<4;i++)box(c,rose,x-3+i,y+i,7-i*2);
    } else if(k===2) coin(c,x,y);
    else if(k===3) glint(c,'#7a56ec',x,y);
    else for(var j=-1;j<=1;j++)box(c,wood,x+j*4-1,y,2,2);
  }
  function checklist(c,x,y,h) {
    box(c,wood,x-11,y,22,h+1);box(c,paper,x-10,y,20,h);
    for(var j=3;j<h-2;j+=5) {
      box(c,j<13?'#2b908a':rose,x-8,y+j,3,3);
      box(c,wood,x-3,y+j,10,1);box(c,blush,x-3,y+j+2,7,1);
    }
    box(c,honey,x-11,y+h-2,22,3);
  }
  function zzz(c,x,y,t) {
    for(var j=0;j<2;j++) {
      var u=x+6*j,v=y-7*j-sin(t*3+j)*2;
      box(c,paper,u,v,5);box(c,paper,u,v+4,5);
      trail(c,paper,u,v+4,u+4,v,1);
    }
  }

  // Downsample the decoded cutouts just once, keeping the scenery on its pixel grid.
  var models=null, sheet=null, density=3,cuts=[0,543,1057,1650,2172];
  window.afFlatFigures=function(img) {
    if(sheet===img)return;
    if(!img) {sheet=models=null;return;}
    models=cuts.slice(0,-1).map(function(left,i) {
      var cell=document.createElement('canvas'), width=cuts[i+1]-left;
      cell.height=62*density;cell.width=round(width*cell.height/724);
      var c=cell.getContext('2d');
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
      c.drawImage(img,left,0,width,724,0,0,cell.width,cell.height);
      return cell;
    });
    sheet=img;
  };
  // Use the full-resolution originals for outdoor cameos and keepsake prints.
  window.afGuest=function (c,i,x,bottom,height,t) {
    if(sheet) {
      var w=cuts[i+1]-cuts[i],size=height*w/724;
      c.drawImage(sheet,cuts[i],0,w,724,x-size/2,bottom-height,size,height);
    } else {
      c.save();c.translate(x,bottom-height*.52);c.scale(height/64,height/64);
      doll(c,i,t,0,0,'happy');c.restore();
    }
  };
  function surface(canvas,w,h) {
    var scale=models?density:1;
    if(canvas.width!==w*scale)canvas.width=w*scale;
    if(canvas.height!==h*scale)canvas.height=h*scale;
    if(canvas.style) {
      var rendering=models?'auto':'pixelated';
      if(canvas.style.imageRendering!==rendering)canvas.style.imageRendering=rendering;
    }
    var c=canvas.getContext('2d');
    c.setTransform(scale,0,0,scale,0,0);
    c.imageSmoothingEnabled=false;
    return c;
  }
  function figure(c,i,x,feet) {
    var image=models[i];
    c.save();c.setTransform(1,0,0,1,0,0);
    c.drawImage(image,round(x*density-image.width/2),round(feet*density)-image.height);
    c.restore();
  }
  // Keep the computer at seat 1, including when the user cycles rapidly.
  var shifts=new WeakMap(), homes=[40,120,200,280];
  function seats(canvas,who,age) {
    if(who<0) {shifts.delete(canvas);return homes;}
    var shift=shifts.get(canvas);
    if(!shift||shift.who!==who) {
      shift={who:who,from:shift?shift.current:homes,to:homes.slice()};
      shift.to[1]=homes[who];shift.to[who]=homes[1];
      shifts.set(canvas,shift);
    }
    var f=.5-.5*cos(Math.PI*clamp(age/.56));
    shift.current=shift.to.map(function(x,i){return shift.from[i]*(1-f)+x*f;});
    return shift.current;
  }

  // The room and the detail panel share a single, static miniature.
  function cabinet(c,collected) {
    function band(x,y,w,h,colors) {
      var g=c.createLinearGradient(x,y,x+w,y+h);
      colors.forEach(function (color,i) {g.addColorStop(i/(colors.length-1),color);});
      return g;
    }
    function oval(x,y,w,h,color) {
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
    }
    var brass=['#6d3330','#f5ac67','#fff0b6','#bb6d40','#623131','#f8bc79','#80412e'];
    var edge=band(2,73,296,0,['#783934','#fdb06b','#ba5f3c','#f19e60','#622d3f']);
    var wood=band(0,71,0,12,['#ffcd8e','#a5543b','#793434','#371937']);
    var plinth=band(0,62,0,10,['#775982','#342335','#131632','#745065']);
    c.save();c.globalCompositeOperation='destination-over';
    for(var i=0;i<3;i++) {
      var x=50+100*i,found=collected[i],rim=band(x-34,0,68,0,brass);
      oval(x,64,23,3.8,'#0f1020b0');
      oval(x,64,31,4.8,found?'#38243d':'#2a243c');
      oval(x,64,32.8,5.8,rim);
      oval(x,65,34,6,plinth);
      oval(x,67,34,5.7,rim);
      oval(x,68,35,6,'#331832');
      oval(x+4,71,40,4,'#210c22a8');
      if(found)glow(c,x,33,39,['#619de45a','#ffa85b69','#e8c1fc5a'][i]);
    }
    box(c,'#421a2bc7',6,74,289,1);
    box(c,'#ffce8c85',1,78,298,1);
    box(c,wood,1,74,298,8);
    box(c,edge,0,73,300,3);box(c,'#27172e',2,80,296,4);
    c.fillStyle=band(0,60,0,16,['#4a1e3c','#ae5745','#fdb671']);
    c.fill(new Path2D('M0 74L13 59H287L300 74Z'));
    c.fillStyle='#683838';
    c.fill(new Path2D('M19 81H41L21 92ZM281 81H259L279 92Z'));
    c.restore();
    [13,287].forEach(function (x) {
      box(c,band(x-4,0,9,0,brass),x-5,73,10,10);oval(x,78,2,2,'#5a2730');
      oval(x,77.6,1,1,'#ffdb8e');
    });
    for(i=0;i<3;i++) {
      x=50+100*i;
      if(!collected[i]) {
        // Frosted glass follows the rim. The vacant spaces need no floating labels.
        c.save();c.translate(x,0);
        var dome=new Path2D('M-30 64L-30 33C-30 -6 30 -6 30 33V64Q0 72 -30 64Z');
        c.fillStyle=band(-30,0,60,0,['#f5b1b74f','#f5b1b713','#92acdf33','#5a579d14','#83def55c']);
        c.fill(dome);c.lineWidth=.8;c.strokeStyle='#ffddac99';c.stroke(dome);
        c.strokeStyle='#fce7ddbc';c.lineCap='round';c.lineWidth=2;
        c.stroke(new Path2D('M-25 33Q-25 18 -13 13M-25 40V46M26 60V50'));
        c.restore();
        glow(c,x,40,16,'#f492596b');glint(c,'#fac08a',x,40);glint(c,paper,x-13,12);
      }
      oval(x,71,3,2,band(x-3,0,6,0,brass));
      oval(x,70.5,1.5,1.3,collected[i]?[sets[0][3],honey,mint][i]:'#6c4753');
    }
  }

  // G01–G03 use the same figures as the apartment, without its backdrop or clock.
  window.afFlatShelf=function(canvas,collected) {
    var c=surface(canvas,300,92);
    c.clearRect(0,0,300,92);
    for(var i=0;i<3;i++) {
      var x=50+i*100, found=collected[i], trim=found?[sets[0][3],honey,mint][i]:'#62719b';
      if(models) {
        figure(c,i,x,65);
        if(found) {
          c.save();c.translate(x+20,63);c.scale(.65,.65);
          if(i===0)bowl(c,0,0,3);
          if(i===1)laptop(c,0,0,1);
          if(i===2) {coin(c,-7,0);coin(c,2,0);coin(c,-2,-6);}
          c.restore();
        }
      } else if(i===0) {
        fluke(c,x-27,60,.5);
        doll(c,i,1,x,33,'happy',3);
        bowl(c,x,57,3);
      } else if(i===1) {
        doll(c,i,1,x,33,'idle');
        laptop(c,x,63,1);
        dot(c,skin,x-13,58,3);dot(c,skin,x+13,58,3);
      } else {
        tail(c,x+12,49,1,0);
        c.save();c.translate(x-5,31);wing(c,-1);wing(c,1);c.restore();
        dot(c,sets[2][0],x+9,49,17,10);
        dot(c,sets[2][2],x+9,49,16,9);
        for(var j=-2;j<=2;j++) {
          coin(c,x+j*10,60);
          if(j<2)coin(c,x+j*10+5,54);
        }
        c.save();c.translate(x-5,34);head(c,i,'sleep');c.restore();
        dot(c,skin,x-16,51,4,3);dot(c,skin,x+6,51,4,3);
      }
      if(found) {
        glint(c,paper,x-27,23);glint(c,trim,x+25,13);
      } else {
        c.save();c.globalCompositeOperation='source-atop';
        box(c,'#221934',x-50,0,100,80);c.restore();
      }
    }
    cabinet(c,collected);
  };

  window.afFlatPixels=function(canvas,state,t,age) {
    var c=surface(canvas,320,96),a=state.action,w=state.who,i,j,x,y,p;
    c.drawImage(room(!!state.night),0,0);
    for(i=0;i<42;i++) {
      x=58+(i*53)%204;y=(t*(26+i%5*9)+17*i)%46;
      trail(c,'#c3dbff44',x,y,x-1,y+3,1);
    }
    var lift=sin(Math.PI*clamp(age/.7));
    var sweep=a==='sweep'?sin(Math.PI*clamp(age/.95)):0;
    var frozen=a==='empty',late=a==='late',roll=a==='roll';
    var pack=a==='pack'?clamp(age/1.1):0;
    var swap=a==='swap', at=seats(canvas,swap?w:-1,age);
    var pixelFish=!models||late||a==='rice';
    if(pixelFish&&!roll)fluke(c,at[0]-29,64,t);
    // The incoming roommate passes in front, the outgoing one goes behind.
    for(var order=0;order<4;order++) {
      i=swap?(order+w+1)%4:order;
      if(i===0 && roll)continue;
      var time=frozen&&i?0:t;
      x=at[i];y=36+sin(time*2.5+i)*.85;
      var mood='idle';
      if((late&&!i)||(a==='sleep'&&i===1))mood='sleep';
      else if((a==='rice'&&!i)||(i===w&&a!=='idle'&&!frozen&&age<.7))mood='happy';
      if(i===w&&!frozen&&a!=='idle')y-=lift*3;
      if(i===3&&a==='push')x+=5*lift;
      if(i===w) {
        dot(c,'#9c5656',x,70,26,4);
        dot(c,'#ffcb82',x,69,26,3);dot(c,wood,x,68,25,3);
      }
      var fullness=i?0:state.rice*3;
      if(!i&&a==='rice')fullness=Math.max(0,fullness-3+round(3*clamp(age/.62)));
      if(models&&!(i===0&&pixelFish)&&mood!=='sleep') {
        figure(c,i,x,68-(i===w?lift*3:0));
      } else {
        doll(c,i,time,x,y,mood,fullness);
        if(i===2)tail(c,x+16,58,frozen?0:t,sweep);
      }
      if(a==='meeting')bubble(c,x+23,14+sin(t*4+i)*2,i);
      if(frozen&&i) {
        dot(c,'#294064',x+21,19,8);
        box(c,paper,x+17,15,3,9);box(c,paper,x+22,15,3,9);
      }
    }
    if(roll) {
      p=clamp(age/1.15);
      var drop=clamp((p-.43)/.57),size=1-.38*drop;
      x=40+35*p;y=44+32*drop*drop-6*sin(drop*Math.PI);
      dot(c,'#271c36a0',x,92,15,2);
      dot(c,sets[0][0],x,y,round(24*size));
      dot(c,sets[0][2],x,y,round(22*size));
      if(!rolled) {
        rolled=document.createElement('canvas');rolled.width=rolled.height=60;
        var sprite=rolled.getContext('2d');
        doll(sprite,0,1,30,28,'happy');
      }
      c.save();c.translate(round(x),round(y));c.rotate(p*Math.PI*1.5);c.scale(size,size);
      c.drawImage(rolled,-30,-30);c.restore();
      if(p<1)for(j=0;j<3;j++)box(c,paper,x-24-j*3,y-4+6*j,6,1);
      bowl(c,29,65,0);
    } else if(a==='busy') {
      box(c,ink,39,62,3,9);box(c,ink,24,52,33,13);
      box(c,'#cc4051',25,53,31,11);
      dot(c,paper,40,58,5);box(c,'#cc4051',37,57,7,3);
    } else if(!swap) {
      var feed=a==='rice'?clamp(age/.72):frozen?(t*.68)%1:0;
      var push=a==='rice'?clamp((age-.66)/.45):0;
      var bite=sin(feed*Math.PI);
      bowl(c,pixelFish?40+23*push:15+25*bite,63-(pixelFish?9:23)*bite+4*push,3-round(3*clamp(feed*1.6)));
      if(a==='rice') {
        glint(c,honey,13,41-10*lift);glint(c,paper,66,34-9*lift);
      }
      if(late)zzz(c,61,24,t);
    }
    if(a==='todo')checklist(c,models?145:120,54,5+round(clamp(age/.75)*29));
    else if(a==='sleep'||late) {
      laptop(c,120,68,late?1:1-clamp(age/.7));if(!late)zzz(c,141,24,t);
    } else if(!models&&!swap)book(c,120,52);
    if(models&&sweep>0) {
      for(j=0;j<8;j++)box(c,snow,221+3*j,62-8*sweep*sin(j*.44),2,1);
      glint(c,snow,244-19*sweep,60-9*sweep);
    }
    for(j=0;j<state.tokens;j++) {
      p=a==='sweep'&&j===state.tokens-1?clamp((age-.24)/.5):1;
      coin(c,245+(191+9*j-245)*p,64-11*sin(p*Math.PI)-(late?Math.max(0,sin(t*4+j))*9:0));
    }
    if(a==='pay') {
      if(!models) {
        trail(c,sets[2][1],210,56,216+11*lift,54,5);dot(c,skin,218+11*lift,56,4);
      }
      coin(c,218+11*lift,51);glint(c,honey,225+11*lift,48-6*lift);
    }
    if(a==='push'&&!models) {
      trail(c,sets[3][1],294,56,303+7*lift,60,5);
      dot(c,skin,305+7*lift,62,3);
    }
    for(j=0;j<3;j++) {
      p=j<state.fallen?1:0;
      if(a==='push'&&j===state.fallen-1)p=clamp(age/.59);
      x=310-j*11+3*p;y=70+22*p*p-4*sin(Math.PI*p);
      if(a==='pack') {
        var k=clamp(pack*1.6-.24*j);
        x+=(137-x)*k;y+=(69-y)*k-56*sin(Math.PI*k);
        if(k===1)continue;
      }
      toy(c,j,x,y);
    }
    if(a==='pack')parcel(c,137,63,clamp((pack-.88)*9));
    if(a==='relay') {
      p=clamp(age/1.6);
      x=40+160*p;y=58-41*Math.abs(sin(2*Math.PI*p));
      box(c,ink,x-8,y-5,17,12);box(c,paper,x-7,y-4,15,10);
      trail(c,wood,x-7,y-4,x,y+1,1);trail(c,wood,x+7,y-4,x,y+1,1);
      dot(c,rose,x,y+1,2);
    }
    if(swap) {
      x=homes[1];
      laptop(c,x,71,1);glint(c,paper,x-19,54-lift*8);
      glint(c,honey,x+19,56-lift*8);
    }
    if(a==='fridge') {
      box(c,ink,65,32,30,41);box(c,'#abcadd',66,33,28,39);
      box(c,iris,68,35,24,34);box(c,paper,68,49,24,2);
      for(j=0;j<2;j++) {
        x=70+10*j;
        box(c,j?mint:honey,x,45,9,4);box(c,wood,x+2,46,5,1);
        box(c,paper,x+1,44,2,1);box(c,blush,x+6,44,2,1);
      }
      bowl(c,80,60,0);
      box(c,paper,92,33,3+round(25*(1-clamp(age/.5))),39);
      glow(c,79,54,28,'#91f7fc66');
    }
  };
})();
