/* Window seat, after the evening rush. Cached scenery on a 640 × 300 pixel grid. */
(function () {
  'use strict';
  var W=640,H=300,sin=Math.sin,cos=Math.cos,round=Math.round;
  var ink='#150f28',oak='#592c31',walnut='#321a2a',copper='#b45a39',brass='#ed9e54';
  var glowGold='#ffca73',ivory='#fff1c4',porcelain='#d7b6a3',mint='#9ae6dc';
  function layer(w,h) {
    var el=document.createElement('canvas');
    el.width=w||W;el.height=h||H;
    return el.getContext('2d');
  }
  function random(seed) {
    return function () {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function box(c,f,x,y,w,h) {
    c.fillStyle=f;c.fillRect(round(x),round(y),round(w||1),round(h||1));
  }
  function line(c,f,x,y,u,v,d) {
    var n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    for(var i=0;i<=n;i++)box(c,f,x+(u-x)*i/n,y+(v-y)*i/n,d,d);
  }
  function oval(c,f,x,y,w,h) {
    h=h||w;
    for(var i=-h;i<=h;i++) {
      var r=round(w*Math.sqrt(1-i*i/(h*h)));
      box(c,f,x-r,y+i,2*r+1);
    }
  }
  function arc(c,f,x,y,w,h,start,end,d) {
    var n=Math.ceil(Math.abs(end-start)*Math.max(w,h)*1.5);
    for(var i=0;i<=n;i++) {
      var a=start+(end-start)*i/n;
      box(c,f,x+cos(a)*w,y+sin(a)*h,d,d);
    }
  }
  function flare(c,x,y,r,f) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,f);g.addColorStop(1,'transparent');
    box(c,g,x-r,y-r,r*2,r*2);
  }
  function gradient(c,x,y,w,h,colors,across) {
    var g=c.createLinearGradient(x,y,across?x+w:x,across?y:y+h);
    colors.forEach(function (f,i){g.addColorStop(i/(colors.length-1),f);});
    box(c,g,x,y,w,h);
  }
  function star(c,x,y,f) {
    box(c,f,x-2,y,5);box(c,f,x,y-2,1,5);
  }
  function streetLamp(c,x,y) {
    box(c,ink,x-2,y,4,185-y);box(c,'#ba725c',x-1,y,1,183-y);
    box(c,ink,x-4,175,8,8);box(c,ink,x-6,y-10,12,13);
    box(c,glowGold,x-5,y-10,10,11);box(c,ivory,x-3,y-9,5,8);
    for(var j=0;j<7;j++)box(c,ink,x-8+j,y-10-j,17-2*j);
    box(c,ink,x-1,y-20,3,6);
    flare(c,x,y-5,33,'#ff9949c4');
  }
  function awning(c,x,y,w,teal) {
    box(c,ink,x,y,w,184-y);
    gradient(c,x+4,y+14,w-8,165-y,['#f48358','#ffbf6e','#b64a49']);
    for(var j=0;j<w;j+=19)box(c,walnut,x+j,y+10,3,164-y);
    box(c,'#55213e',x,162,w,3);
    for(j=0;j<16;j++) {
      for(var i=0;i<w;i+=10) {
        var color=(i/10)%2?(teal?'#367884':'#aa3743'):(teal?'#94adb7':'#f49469');
        box(c,color,x+i-j*.37,y+j,10);
      }
    }
    for(i=0;i<w;i+=10)oval(c,teal?'#264d6c':i%20?'#9a2f3a':'#d96954',x+i-1,y+16,5,3);
    box(c,ink,x-5,y-1,w+4,2);
  }
  function town(clear) {
    var c=layer(),r=random(4921),i,j,x,y,w,h;
    gradient(c,0,0,W,140,clear?['#081740','#154279','#cd7791']:['#171638','#3d3458','#9f4860']);
    flare(c,348,106,155,clear?'#a684cd44':'#ff46614d');
    for(i=0;i<190;i++) {
      x=80+r()*480;y=11+r()*71;
      if(clear)box(c,'#c7daffc0',x,y);
      else box(c,'#9482a51a',x,y,10+r()*48,1+r()*2);
    }
    // Dense roof silhouettes recede into the violet haze.
    for(var k=0;k<3;k++)for(x=70;x<560;x+=w+1) {
      w=9+Math.floor(r()*20);
      h=10+r()*26+Math.abs(x-317)*.24+12*sin(x*.06);
      y=108+k*12-h;
      var tone=(clear?['#2a4e84','#203563','#121c42']:['#514271','#332c58','#201d40'])[k];
      box(c,tone,x,y,w,h);
      box(c,tone,x+3,y-4,w-9,4);
      if(r()>.5)box(c,tone,x+6,y-15,1,15);
      box(c,'#9e698c75',x,y,2,h);
      for(j=0;j<h-4;j+=6)for(i=3;i<w-2;i+=4) {
        if(r()>.51)box(c,['#f49a69','#fad996','#8db8df','#97ceeb'][Math.floor(r()*4)],x+i,y+4+j,2,2);
      }
    }
    // A radio mast with alternating red and ivory trusses.
    for(i=0;i<8;i++) {
      var u=343,d=2+i*i*.23,v=47+i*10;
      line(c,'#bf4946',u-d,v,u+d,v+10);
      line(c,'#e68574',u+d,v,u-d,v+10);
      line(c,'#f76654',u-d,v,u-d-3,v+10,2);
      line(c,'#e96e5b',u+d,v,u+d+3,v+10,2);
    }
    box(c,'#bd4453',342,22,2,31);box(c,'#ffd19a',342,29,2,6);
    box(c,ink,336,47,15,5);box(c,'#ff9567',337,47,13,2);
    box(c,ink,332,84,23,6);box(c,'#ffc681',334,85,19,2);
    for(i=0;i<7;i++)box(c,'#9c404a',334+i*3,85,1,2);
    // Elevated tracks and the wet quay below.
    gradient(c,0,140,W,61,clear?['#284578','#122d55','#152446']:['#462452','#34315d','#232344']);
    for(i=0;i<2200;i++) {
      x=65+r()*500;y=140+r()*63;
      box(c,i%3?'#110e372d':'#7965963e',x,y,2+8*r());
    }
    for(i=0;i<18;i++) {
      x=103+i*25;
      var light=(clear?['#f8e3ab','#6b9adc','#dbf6ff','#80d1e7']:['#ee555b','#ffa456','#fc73a5','#80d1e7'])[i%4];
      flare(c,x,138,16,light+'61');
      box(c,light,x,137,3,2);
      for(j=0;j<17;j++)box(c,light+'87',x+r()*10-6,144+r()*47,1+r()*7);
    }
    box(c,ink,86,128,460,10);box(c,'#9c5676',86,129,460);
    box(c,'#413056',86,132,460,3);
    for(x=97;x<540;x+=83) {
      box(c,ink,x,136,7,15);box(c,'#92556c',x+6,137,1,13);
      line(c,ink,x+1,147,x-7,137,2);line(c,ink,x+4,146,x+12,137,2);
      box(c,'#12132c',x,86,2,42);
      for(j=0;j<83;j++)box(c,'#17142c',x+j,90+sin(j*.038)*6);
    }
    awning(c,87,117,100,false);awning(c,449,114,96,true);
    // A red neon crescent at the far end of the shopping street.
    box(c,ink,203,68,28,39);box(c,'#a13350',205,70,24,35);box(c,'#51153d',207,72,20,31);
    arc(c,'#ef4057',217,87,8,10,1,5.4,3);arc(c,'#ffce9d',217,87,8,10,1,5.4,1);
    star(c,221,86,ivory);flare(c,217,87,31,'#ff37599f');
    for(i=0;i<4;i++) {
      x=418+i*10;
      box(c,ink,x,69,7,34);box(c,'#ff7063',x+1,71,5,29);
      box(c,'#ffd28c',x+2,74+i*3,2,10);
      flare(c,x,88,22,'#ff395166');
    }
    // Low rail beside the canal, seen from the shop.
    for(x=160;x<470;x+=16)box(c,'#171733',x,165,2,20);
    box(c,'#171733',150,164,310,3);box(c,'#a85a69',150,164,310);
    box(c,'#171733',150,177,310,2);
    streetLamp(c,232,143);streetLamp(c,414,137);
    return c.canvas;
  }
  function train(c,t) {
    var first=round(553-(t*31+183)%647);
    for(var i=0;i<3;i++) {
      var x=first+i*63;
      box(c,ink,x,107,62,21);box(c,'#734f6d',x+2,105,58,3);
      box(c,'#af987f',x+1,109,60,11);box(c,'#375763',x+1,120,60,6);
      box(c,'#fb9b5d',x+1,122,60);
      for(var j=0;j<7;j++) {
        box(c,'#62394a',x+3+j*8,110,7,9);
        box(c,j%3?'#ffca78':'#f1905a',x+4+j*8,111,5,6);
        if(j===1||j===5)box(c,'#292744',x+10+j*8,109,1,17);
      }
      if(!i){box(c,ivory,x+1,120,3,3);flare(c,x+1,121,14,'#ffb6507f');}
    }
  }

  function glass(c,t,clear) {
    c.save();c.beginPath();c.rect(85,13,468,180);c.clip();
    c.save();c.beginPath();c.rect(186,98,269,31);c.clip();
    train(c,t);c.restore();
    if(sin(t*4)>.1){box(c,'#fe5470',342,21,2,2);flare(c,343,22,10,'#ff6859c5');}
    for(var i=0;i<65;i++) {
      var x=185+i*379%261,y=150+i*277%41;
      var a=sin(i*38+t*2.3);
      if(a>0)box(c,i%4?'#ffa9669e':'#69dbffab',x+3*a,y,1+a*5);
    }
    for(i=0;i<3;i++) {
      x=176+i*138;
      line(c,'#fee5a204',x,14,x-84,185,12);
      line(c,'#dce8ff08',x+19,16,x-65,185,4);
    }
    if(!clear) {
      box(c,'#1e204433',85,13,468,180);
      flare(c,216,92,88,'#ff274337');flare(c,441,101,95,'#ff46173a');
      for(i=0;i<127;i++) {
        x=87+(i*509-t*21%471+471)%471;y=9+(i*131+t*(103+i%7*7))%199;
        line(c,'#b8d9ff32',x,y,x-2,y+7+i%7);
      }
      // Tiny stationary beads mingle with larger drops that pause and merge.
      for(i=0;i<244;i++) {
        var runs=i%6===0, speed=1+i%8;
        x=90+i*241%456;
        y=17+(i*63+(runs?(t+.33*sin(t*2.7+i))*speed*3:0))%175;
        var shine=x<234||x>408?'#ffd693ae':'#b6dbffb0';
        if(runs) {
          x+=sin(y*.07+i)*1.4;
          box(c,'#17172d65',x-1,y-10-speed,2,11+speed);
          box(c,'#dcefff35',x,y-4-speed,1,8+speed);
          oval(c,'#10142e94',x,y,2,3);box(c,shine,x-1,y+1,2,1);
          box(c,'#bee4ffae',x+1,y-2);
        } else {
          box(c,'#0c173798',x,y,2,2);box(c,shine,x,y+1);
        }
      }
    }
    c.restore();
  }
  function wall(c,x,w) {
    var r=random(67);
    box(c,walnut,x,0,w,218);
    for(var i=0;i<w;i+=17) {
      box(c,i%2?'#48202c':'#502431',x+i,0,15,210);
      box(c,'#8f4338',x+i+14,0,1,213);
      for(var j=0;j<23;j++)box(c,j%2?'#b355362d':'#1c15294f',x+i+1+r()*11,r()*199,1,r()*36);
    }
  }
  function cupboard(c) {
    var r=random(131);
    for(var j=0;j<3;j++) {
      var y=61+j*53;
      box(c,ink,0,y-33,73,36);
      for(var i=0;i<5;i++) {
        var x=2+i*14,h=15+r()*14;
        if(i===2||i===3) {
          box(c,'#233437',x+3,y-28,6,21);box(c,copper,x+3,y-29,6,3);
          oval(c,'#2a4b47',x+6,y-15,6,6);
          box(c,'#265150',x,y-15,12,15);
          box(c,'#86b689',x+2,y-18,2,15);box(c,'#e4b870',x+1,y-12,10,9);
          box(c,oak,x+3,y-9,5,2);
        } else {
          box(c,i?'#9a4d3e':'#5c5969',x,y-h,13,h);
          box(c,brass,x,y-h,13,2);box(c,ivory,x+2,y-h+4,9,8);
          oval(c,oak,x+6,y-h+8,3,2);box(c,brass,x+6,y-h+6,1,4);
          box(c,'#f6bf7666',x+1,y-h+2,1,h-3);
        }
      }
      box(c,ink,0,y,76,9);box(c,copper,0,y,76,5);box(c,brass,0,y,76,1);
      box(c,oak,0,y+3,76,3);
    }
  }
  function lamp(c,x,y) {
    box(c,ink,x-2,0,4,y);box(c,copper,x+1,0,1,y);
    oval(c,ink,x,y,7,6);box(c,brass,x-3,y-4,2,8);
    box(c,walnut,x-8,y+3,17,5);box(c,brass,x-6,y+5,13,1);
    var top=y+8;
    for(var j=0;j<24;j++) {
      var h=9+round(2.6*Math.sqrt(j)+.014*j*j);
      box(c,ink,x-h-2,top+j,h*2+5);
      box(c,'#af4432',x-h,top+j,h*2+1);
      box(c,'#e4743c',x-h*.8,top+j,h*1.5);
      box(c,'#fba653',x-h*.49,top+j,h*.93);
      box(c,'#ffcb71',x-h*.31,top+j,h*.34);
      if(j>15)for(var k=-2;k<=2;k++)box(c,'#862f37',x+k*10,top+j,2,1);
    }
    oval(c,ink,x,y+32,33,5);oval(c,glowGold,x,y+32,31,3);
    oval(c,ivory,x,y+33,22,3);
    flare(c,x,y+34,76,'#ff9c458e');flare(c,x,y+35,33,'#ffd3668e');
  }
  function clock(c) {
    var x=592,y=57;
    box(c,ink,x-23,y+13,46,82);box(c,'#7a3830',x-21,y+13,42,80);
    box(c,walnut,x-17,y+18,34,69);box(c,'#291929',x-14,y+18,28,66);
    for(var k=-1;k<=1;k+=2) {
      box(c,brass,x+k*19,y+19,1,69);
      oval(c,copper,x+k*19,y+94,3,4);
    }
    oval(c,ink,x,y,34);oval(c,'#7f3d35',x,y,32);oval(c,brass,x,y,30);
    oval(c,oak,x,y,28);oval(c,'#b87952',x,y,26);oval(c,'#fdd195',x,y,24);
    for(var i=0;i<60;i++) {
      var a=i*Math.PI/30,dx=sin(a),dy=-cos(a);
      if(i%5)box(c,'#9e6743',x+dx*22,y+dy*22);
      else line(c,oak,x+dx*17,y+dy*17,x+dx*21,y+dy*21,2);
    }
    line(c,walnut,x,y,x-9,y-13,2);line(c,walnut,x,y,x+12,y-14,2);
    oval(c,copper,x,y,2);box(c,ivory,x,y);
    box(c,ink,x-27,y+89,55,4);box(c,brass,x-27,y+89,55,1);
    box(c,copper,x-23,y+93,47,3);
    flare(c,x-22,y-7,47,'#ffb54f35');
  }
  function timber(c) {
    var r=random(1622),i,x,y;
    gradient(c,0,197,W,103,['#8d4136','#b75c39','#ab4c33','#612833']);
    for(i=0;i<2300;i++) {
      x=r()*W;y=197+r()*104;
      box(c,i%3?'#52273441':'#ef9e5347',x,y,2+r()*29,1);
    }
    [212,237,270].forEach(function (p) {
      box(c,'#5e2a2a',0,p,W,2);box(c,'#d88146',0,p+2,W);
    });
    for(i=0;i<10;i++) {
      x=62+i*56;y=211+r()*70;
      arc(c,'#652b3559',x,y,19+r()*12,2,0,6.283,1);
      oval(c,'#722c3555',x,y,9,1);
    }
    flare(c,165,215,100,'#ffbc567c');flare(c,448,222,104,'#ffae4671');
    box(c,ink,0,190,W,12);box(c,'#a84e32',0,191,W,6);
    box(c,'#f09c4f',0,191,W,2);box(c,'#52272a',0,197,W,5);
  }

  function brassMill(c) {
    oval(c,'#391021c9',34,248,62,10);
    box(c,ink,5,183,70,62);box(c,'#8b422c',7,185,66,58);
    box(c,ink,11,191,58,45);box(c,'#a65a31',13,193,54,41);
    box(c,'#75362c',16,196,48,35);box(c,'#bd7137',16,196,48,2);
    box(c,oak,0,235,80,10);box(c,brass,2,235,76,2);
    box(c,walnut,1,178,79,11);box(c,brass,2,178,77,3);
    oval(c,ink,40,213,8,6);oval(c,brass,40,212,6,5);oval(c,glowGold,39,211,3);
    for(var j=0;j<23;j++) {
      var w=24-round(j*j/33);
      box(c,ink,40-w-2,154+j,2*w+5);
      box(c,'#a65a30',40-w,154+j,2*w);
      box(c,'#ef9a4c',40-w*.7,154+j,w);
      box(c,'#fee589',40+w*.1,154+j,w*.22);
      box(c,brass,40+w-3,154+j,2);
    }
    oval(c,brass,40,154,27,4);oval(c,'#5d2a22',40,154,23,3);
    line(c,ink,38,152,38,137,5);line(c,ink,40,138,65,132,4);
    line(c,brass,40,151,40,138,2);line(c,glowGold,40,138,65,132,2);
    oval(c,walnut,68,128,6,9);oval(c,copper,67,126,3,6);
  }
  function kettle(c) {
    oval(c,'#401626a1',124,224,51,9);
    // A long gooseneck curves down from the spout.
    arc(c,ink,98,190,20,22,1.45,4.92,7);
    arc(c,'#5a4650',98,189,19,21,1.47,4.9,3);
    for(var i=0;i<=32;i++) {
      var x=149+i,y=184+18*cos(i*.12)-i*.21,w=10-Math.floor(i*.17);
      box(c,ink,x,y,3,w+4);box(c,'#568184',x,y+1,2,w);
      box(c,'#ffd288',x,y+1,2);
    }
    for(i=0;i<47;i++) {
      w=19+Math.floor(i*.3);
      box(c,ink,125-w-2,172+i,2*w+4);
      box(c,'#20434c',125-w,172+i,w*2);
      box(c,'#397076',125-w,172+i,w*1.25);
      box(c,'#64978c',125-w*.67,172+i,5);
      box(c,'#cbcc9e',125-w+2,172+i,2);
      box(c,'#81a08d',125+w-4,172+i,2);
    }
    oval(c,ink,125,217,34,5);oval(c,'#265359',125,215,32,5);
    oval(c,ink,125,171,23,6);oval(c,'#69958b',125,170,22,5);
    oval(c,walnut,125,166,6,6);box(c,brass,121,162,6,2);
    line(c,'#f0b44c',101,186,149,186,2);
    oval(c,'#1e3d44',125,199,11,7);arc(c,'#efb369',125,198,9,6,0,6.28,1);
    star(c,125,198,glowGold);
  }
  function catCup(c) {
    oval(c,'#421a2ac9',193,252,42,9);
    oval(c,walnut,193,249,33,8);oval(c,porcelain,193,247,33,8);
    oval(c,'#9a6565',193,247,25,5);
    arc(c,ink,213,226,12,11,-1.8,1.8,6);arc(c,ivory,213,226,12,11,-1.8,1.8,4);
    for(var j=0;j<30;j++) {
      var w=23-Math.floor(j*j/112);
      box(c,walnut,193-w,217+j,2*w);
      box(c,'#f3cca5',194-w,216+j,2*w-2);box(c,ivory,197-w,216+j,4);
      box(c,'#bd8780',188+w,216+j,4);
    }
    oval(c,ivory,193,216,23,5);oval(c,'#673440',193,216,20,3);
    for(var d=-1;d<=1;d+=2) {
      var p=193+d*15;
      for(j=0;j<13;j++) {
        box(c,ivory,p-j*.5,205+j,1+j);
        if(j>4)box(c,'#ed9885',p-j*.32,205+j,1+j*.65);
      }
      oval(c,ink,193+8*d,230,2,3);box(c,ivory,192+8*d,228);
      for(j=0;j<2;j++)line(c,oak,193+d*12,232+j*2,193+d*18,231+j*4);
    }
    box(c,copper,191,232,4,2);box(c,walnut,192,234,2,2);
    arc(c,oak,190,235,3,2,0,3,1);arc(c,oak,195,235,3,2,0,3,1);
  }
  function plant(c) {
    var r=random(498);
    oval(c,'#35172b9f',560,242,83,12);
    for(var j=0;j<15;j++) {
      var x=476+r()*150,y=104+r()*84;
      if(x>564)y+=24;
      line(c,'#254246',559,212,x,y,2);
      for(var k=0;k<10;k++) {
        var u=560+(x-560)*k/10,v=204+(y-204)*k/10;
        var d=k%2?1:-1;
        var f=['#16353a','#215048','#317064','#748753'][Math.floor(r()*4)];
        for(var i=0;i<12;i++) {
          var height=round(4*sin(i*.278));
          box(c,f,u+d*i,v-i*.54-height,2,height*2+1);
        }
        line(c,'#9fc47472',u,v,u+d*9,v-5);
      }
      if(j%2) {
        for(i=0;i<6;i++)oval(c,j%3?'#f6d4af':'#e77868',x+5*cos(i*1.047),y+5*sin(i*1.047),4,4);
        oval(c,copper,x,y,4);oval(c,glowGold,x-1,y-1,3);
      }
    }
    for(i=0;i<45;i++) {
      var w=31-Math.floor(i*.19);
      box(c,ink,554-w-1,191+i,w*2+3);
      box(c,'#284c58',554-w,191+i,w*2+1);
      box(c,'#437a7b',554-w+2,191+i,w+9);
      box(c,'#8cb59b',554-w+6,191+i,4);
      box(c,'#737871',554+w-3,191+i,2);
    }
    box(c,ink,518,184,72,13);box(c,'#55887f',520,185,68,8);box(c,'#c7c991',520,185,68,2);
    for(i=0;i<5;i++)star(c,532+i*11,214,glowGold);
  }
  function interior() {
    var c=layer(),r=random(792),i;
    wall(c,0,86);wall(c,550,90);cupboard(c);clock(c);
    [78,175,459,545].forEach(function (x) {
      box(c,ink,x-4,0,15,198);box(c,oak,x-2,0,9,195);
      box(c,copper,x,0,2,195);box(c,'#9b513d',x+6,0,1,194);
    });
    box(c,ink,0,0,W,20);box(c,oak,0,4,W,11);box(c,copper,0,14,W,2);
    for(i=0;i<240;i++)box(c,'#cc76422e',r()*W,6+r()*6,r()*20);
    lamp(c,133,23);lamp(c,496,16);
    timber(c);brassMill(c);kettle(c);catCup(c);plant(c);
    return c.canvas;
  }

  function snack(c) {
    var r=random(446);
    for(var n=0;n<56;n++) {
      var start=415+round(n*.26),width=81+round(n*.35);
      box(c,walnut,start-1,232+n,width+2,3);
      box(c,'#812d30',start,232+n,width,1);
      for(var k=3;k<width;k+=6)box(c,'#c34c3d',start+k,232+n,3,1);
      if(n===4||n===51)box(c,'#faa063',start,232+n,width,1);
    }
    for(var i=0;i<33;i++) {
      var x=420+r()*68,y=249+r()*30;
      box(c,i%3?'#86432e':'#d48847',x,y,1+r()*2);
    }
    oval(c,'#461b29b0',460,248,47,11);
    oval(c,walnut,459,244,43,12);oval(c,'#bd8a79',459,242,42,12);
    oval(c,ivory,459,239,42,12);oval(c,'#d29c79',459,239,35,9);
    for(i=0;i<3;i++) {
      x=445+i*13;y=238-i*4;
      oval(c,'#833928',x,y,17,7);oval(c,'#bf6532',x,y-3,17,7);oval(c,brass,x,y-5,16,6);
      for(var j=0;j<15;j++)box(c,j%3?oak:glowGold,x+r()*21-10,y-9+r()*7,2,2);
    }
    line(c,walnut,427,273,487,263,5);line(c,'#e1a379',427,272,487,262,4);
    line(c,ivory,427,272,487,262);
    oval(c,walnut,427,274,12,5);oval(c,'#e6b078',427,272,12,5);
    oval(c,'#956461',426,271,9,3);box(c,ivory,419,270,7);
  }
  function menu() {
    var c=layer();
    oval(c,'#542333a0',327,273,96,13);
    // A pair of open pages, laid flat. Marks are hand-drawn rules, not lettering.
    for(var i=0;i<57;i++) {
      var x=248-Math.floor(i*.22),y=215+i,w=320-x;
      box(c,ink,x,y+4,w*2,6);box(c,'#27515b',x,y+2,w*2,5);
      for(var d=-1;d<=1;d+=2) {
        var p=d<0?x+5:322;
        box(c,'#b77b54',p,y+3,w-7);
        box(c,d<0?'#ffd493':'#ffe8b3',p,y,w-7);
        box(c,'#d6a276',p+(d<0?w-12:0),y,5);
      }
    }
    box(c,copper,318,216,4,64);box(c,brass,319,216,1,61);
    for(i=0;i<6;i++) {
      box(c,'#a96545',260,242+i*4,29+i%3*6);
      box(c,'#b27550',304,242+i*4,5);
    }
    oval(c,'#a35033',280,230,15,6);oval(c,ivory,280,229,12,4);
    oval(c,oak,280,228,9,3);oval(c,brass,280,228,6,2);
    box(c,'#d1955b',337,224,43,2);box(c,'#8e3b34',346,229,25);
    for(i=0;i<4;i++) {
      oval(c,i%2?'#e98537':'#895030',340,236+i*8,4,2);
      box(c,oak,349,235+i*8,22+i%3*6,2);box(c,'#b66839',349,238+i*8,15);
    }
    return c.canvas;
  }
  function latte() {
    var c=layer(),r=random(2354);
    snack(c);
    oval(c,'#421424bf',334,270,88,18);
    oval(c,walnut,320,264,79,18);oval(c,'#c88368',320,262,79,18);
    oval(c,'#ffddaa',320,259,79,18);oval(c,'#e8ad86',320,259,67,15);
    oval(c,'#985246',320,258,56,12);
    arc(c,walnut,370,233,22,16,-2,2.1,10);
    arc(c,porcelain,370,232,22,16,-2,2.1,9);
    arc(c,ivory,371,231,22,16,-2,1.4,5);
    oval(c,walnut,319,259,34,10);oval(c,'#fff0d1',319,258,34,9);
    for(var i=0;i<=46;i++) {
      var w=round(54*Math.sqrt(1-i*i/2720));
      box(c,oak,318-w,212+i,2*w+2,2);
      box(c,'#b78173',319-w,211+i,2*w);
      box(c,'#ddbbae',319-w,211+i,w*1.79);
      box(c,'#fce5c5',319-w,211+i,w*1.38);
      box(c,'#fff8dc',319-w*.87,211+i,w*.39);
      box(c,'#955e63',319+w-4,211+i,3);
    }
    oval(c,'#a86354',319,213,55,20);oval(c,ivory,319,211,55,20);
    oval(c,'#a95d38',319,211,50,17);oval(c,'#6b3027',319,211,47,15);
    oval(c,'#d78841',319,212,43,14);oval(c,'#a94e28',319,211,40,12);
    for(i=0;i<180;i++) {
      var a=r()*Math.PI*2;
      box(c,i%3?'#edb166':'#723322',319+cos(a)*(39+6*r()),211+sin(a)*(12+3*r()));
    }
    // Rosetta: successive pours fold out from the stem.
    for(i=0;i<4;i++) {
      var leaf=14+i*7,y=209+i*4;
      for(var d=-1;d<=1;d+=2)for(var j=0;j<=leaf;j++) {
        var t=j/leaf;
        var rise=round((1-cos(t*1.55))*(6+i*1.7));
        box(c,'#fff0c2',319+d*j,y-rise,1,2);
      }
    }
    oval(c,ivory,314,204,7,3);oval(c,ivory,324,204,7,3);
    for(i=0;i<6;i++)box(c,ivory,309+i*2,205+i,21-i*4);
    box(c,ivory,318,209,3,14);
    arc(c,'#456086',319,238,45,8,.1,3.04,1);
    arc(c,'#456086',319,239,45,9,.08,3.06,1);
    return c.canvas;
  }
  function steam(c,t) {
    for(var j=0;j<3;j++)for(var i=0;i<53;i++) {
      var a=i/53,x=301+j*18+sin(t*2.1+j+a*7)*(2+6*a)+a*5;
      var b=.35+.21*sin(i*.13+t*2+j);
      c.globalAlpha=(1-a)*b;
      box(c,ivory,x,199-i,2+3*a);
      box(c,'#f7d6b35d',x-2,199-i,8);
    }
    c.globalAlpha=1;
  }

  function soda() {
    var c=layer(),r=random(883);
    snack(c);
    oval(c,'#371529a9',323,270,61,12);
    oval(c,ink,318,266,52,11);oval(c,'#2f5866',318,264,52,11);
    oval(c,'#89b8aa',318,263,49,9);oval(c,'#305765',318,263,45,8);
    // The back half of the glass catches neon through the ice.
    oval(c,'#fbefd9',318,176,34,9);oval(c,'#586580',318,176,32,8);
    line(c,'#42223a',312,201,302,146,6);line(c,'#efd4a7',313,201,303,146,4);
    for(var j=0;j<7;j++)line(c,'#d75c48',304+j*1.5,150+8*j,307+j*1.5,149+8*j,2);
    line(c,ivory,305,146,281,137,4);line(c,'#be4241',304,146,280,137);
    for(var i=0;i<87;i++) {
      var w=33-Math.floor(i*.084),y=176+i;
      box(c,'#c7e9e5a1',318-w,y,2*w+1);
      if(i>7&&i<81) {
        box(c,i<48?'#f88625':'#dc5024',321-w,y,2*w-5);
        box(c,i<35?'#ffca3f':'#ff852b',325-w,y,w);
        if(i>70)box(c,'#e75b25',318-w*.6,y,w*.8);
      }
      box(c,ivory,318-w,y,2);box(c,'#e7f7f8',317+w,y);
      box(c,'#aff4f5',315+w,y);
    }
    oval(c,'#c8e5df',318,262,27,5);oval(c,'#bc5d32',318,260,23,4);
    oval(c,'#fb9731',318,258,23,4);
    oval(c,glowGold,318,184,32,8);oval(c,'#ffdd65',318,183,29,6);
    for(j=0;j<5;j++) {
      var x=295+(j*11)%42,v=179+(j*7)%19;
      for(i=0;i<13;i++) {
        var px=x+Math.floor(i*.4);
        box(c,'#fff2be80',px,v+i,13);
        box(c,'#fffbeb',px,v+i,1);box(c,'#ffe8aaa6',px+12,v+i,1);
      }
      box(c,ivory,x,v,13);box(c,'#fce9b3',x+5,v+12,13);
    }
    arc(c,'#fff6dc',318,176,33,9,0,3.142,2);
    line(c,'#fefbd2a3',291,192,296,248,3);line(c,'#ffe9bd9a',344,191,339,241,2);
    for(i=0;i<48;i++)box(c,'#fff7d6a1',298+r()*42,196+r()*61);
    // Peel, pith and eight segments around a fresh slice.
    oval(c,'#b94822',348,169,23);oval(c,'#f89129',348,168,22);
    oval(c,'#fff1a1',348,168,20);oval(c,'#ffad28',348,168,18);
    for(j=0;j<8;j++) {
      var a=j*.785+.2;
      line(c,'#ffec9e',348,168,348+18*cos(a),168+18*sin(a),2);
      line(c,'#ffcd43',348+5*cos(a+.3),168+5*sin(a+.3),348+16*cos(a+.3),168+16*sin(a+.3),2);
    }
    oval(c,ivory,348,168,3);
    for(var d=-1;d<=1;d+=2)for(i=0;i<18;i++) {
      var h=round(5*sin(i*.18));
      box(c,d<0?'#308562':'#78ae4a',334+i*d,166-i-h,2,h*2);
      box(c,'#98d17b',334+i*d,166-i);
    }
    for(j=0;j<15;j++)oval(c,'#f5c98c77',343+r()*48,259+r()*22,1+Math.floor(r()*4),1);
    return c.canvas;
  }
  function bubbles(c,t) {
    for(var i=0;i<28;i++) {
      var n=(i*237+t*(12+i%5*3))%65;
      var x=300+(i*13)%37+sin(n*.14+i)*2,y=253-n;
      if(i%3)box(c,'#fff2b8c2',x,y);
      else arc(c,ivory,x,y,i%2?1:2,2,.3,5.2,1);
    }
  }
  window.afCafe=function(canvas) {
    canvas.width=W;canvas.height=H;
    var c=canvas.getContext('2d'),rain=town(false),dry=town(true),room=interior();
    var service=[menu(),latte(),soda()];
    c.imageSmoothingEnabled=false;
    return function draw(t,clear,drink) {
      c.drawImage(clear?dry:rain,0,0);glass(c,t,clear);c.drawImage(room,0,0);
      var dx=sin(t*2.4)*6;
      line(c,brass,591,89,591+dx,128,2);oval(c,copper,592+dx,127,8);
      oval(c,brass,591+dx,126,6);oval(c,glowGold,589+dx,124,2);
      c.drawImage(service[drink]||service[0],0,0);
      if(drink===1)steam(c,t);
      if(drink===2)bubbles(c,t);
    };
  };
}());
