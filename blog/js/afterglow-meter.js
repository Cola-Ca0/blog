/* Exit lane in the rain. Only the paper, reflected glints and rain move. */
(function () {
  'use strict';
  var W=640,H=300,round=Math.round,sin=Math.sin;
  var ink='#0e1428',steel='#273354',amber='#ffbd64',light='#fff0ba',ice='#99e0f8';
  function layer(w,h) {
    var el=document.createElement('canvas');
    el.width=w||W;el.height=h||H;
    return el.getContext('2d');
  }
  function grain(seed) {
    return function () {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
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
  function disc(c,f,x,y,r) {
    for(var i=-r;i<=r;i++) {
      var w=round(Math.sqrt(r*r-i*i));
      box(c,f,x-w,y+i,2*w+1);
    }
  }
  function fade(c,x,y,w,h,colors,across) {
    var g=c.createLinearGradient(x,y,across?x+w:x,across?y:y+h);
    colors.forEach(function(f,i){g.addColorStop(i/(colors.length-1),f);});
    box(c,g,x,y,w,h);
  }
  function glow(c,x,y,r,f) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,f);g.addColorStop(1,'transparent');
    box(c,g,x-r,y-r,r*2,r*2);
  }
  function label(c,f,x,y,size,s) {
    c.font='bold '+size+'px Consolas,"Microsoft YaHei",monospace';
    c.fillStyle=f;c.textAlign='center';c.fillText(s,x,y);
  }
  function lane() {
    var c=layer(),r=grain(181),i,j,x,y,w,f;
    fade(c,0,0,W,161,['#181536','#394984','#bb6092']);
    fade(c,0,161,W,139,['#694674','#292849','#0d182e']);
    for(i=0;i<38;i++) {
      x=i%2?510+r()*136:r()*136;y=26+r()*92;
      box(c,i<22?'#383059':'#1c1e42',x,y,16+r()*26,161-y);
      box(c,steel,x+7,y-13,1,13);box(c,'#f3758e',x+7,y-14,2,2);
      for(j=0;j<22;j++) {
        f=r()>.52?amber:ice;
        box(c,f+'b8',x+3+j%4*4,y+5+Math.floor(r()*8)*6,2,2);
      }
    }
    for(i=0;i<8;i++) {
      x=[6,62,96,121,514,544,571,627][i];f=['#ff5393','#78defc','#ff9a57'][i%3];
      y=68+r()*38;
      box(c,steel,x-8,y-5,18,68);box(c,f,x-6,y,13,54);
      for(j=0;j<4;j++)box(c,light,x-4,y+3+j*12,8,7);
      glow(c,x,y+22,48,f+'98');
      for(j=0;j<330;j++) {
        y=r()*138;w=r()*r()*(9+y*.18);
        box(c,f+'30',x+(r()-.5)*w*2-5,162+y,2+r()*11);
      }
    }
    for(i=0;i<590;i++)box(c,'#131e384c',r()*W,163+r()*138,3+r()*28);
    for(i=0;i<2;i++) {
      x=i?573:81;
      box(c,ink,x,29,4,145);box(c,'#cba0a3',x,29,1,145);
      box(c,ink,x-13,29,28,8);box(c,light,x-10,35,22,3);
      glow(c,x,37,58,'#ff9657bc');glow(c,x,37,18,'#ffe3a6c2');
      for(j=0;j<17;j++) {
        var a=x+(r()-.5)*142,b=141+r()*20;
        f=j%2?'#ff4c68':'#ffe5c7';
        disc(c,f+'b5',a,b,1+round(r()*4));glow(c,a,b,16,f+'89');
      }
    }
    // A striped gate arm, wet paint catching the exit lamps.
    fade(c,481,135,160,22,['#f8ceb0','#c98b91','#5c3c61','#151536']);
    for(i=495;i<W;i+=48)for(j=0;j<18;j++)box(c,'#ce2845bc',i+j,136+j,20);
    box(c,'#ffc5b5',481,136,160);
    for(i=0;i<4;i++) {
      box(c,light,501+i*41,143,8,3);glow(c,501+i*41,144,21,'#ff3657dc');
    }
    line(c,'#ffce9789',118,175,4,296,5);
    line(c,'#e2caf589',523,175,633,296,5);
    for(i=0;i<2;i++) {
      x=i?603:36;y=i?209:227;
      fade(c,x-10,y,21,89,[ink,'#b95753','#ffa469','#ce5762',ink],true);
      box(c,ink,x-11,y+56,23,7);box(c,ink,x-11,y+20,23,7);
      box(c,amber,x-9,y,19,3);glow(c,x,y,27,'#ff7c5a89');
    }
    fade(c,0,0,W,74,[ink,'#0e142800']);
    fade(c,0,222,W,78,['#0e142800','#0e142899']);
    return c.canvas;
  }
  function screw(c,x,y) {
    disc(c,'#8e96ac',x,y+1,4);disc(c,ink,x,y,4);disc(c,'#6e7893',x,y,3);
    box(c,'#b4c4db',x-2,y-2,4);
    box(c,ink,x-2,y,5);box(c,ink,x,y-2,1,5);
  }
  function bezel(c,x,y,w,h) {
    box(c,'#eeccb15f',x-1,y+h,w+2,2);
    box(c,ink,x,y,w,h);
    fade(c,x+2,y+2,w-4,h-4,['#5f6992',steel,'#121627','#3c4563']);
    box(c,'#0c0f22',x+5,y+5,w-10,h-11);
    box(c,'#7388aa',x+4,y+2,w-8);
  }
  function display(c) {
    bezel(c,165,41,218,101);
    fade(c,174,50,200,82,['#08122a','#112c3a','#123e44','#08172d']);
    var four=['#   #','#   #','#   #','#####','    #','    #','    #'];
    var zero=[' ### ','#   #','#   #','#   #','#   #','#   #',' ### '];
    for(var i=0;i<3;i++) {
      var digit=i===1?zero:four;
      for(var y=0;y<7;y++)for(var x=0;x<5;x++) {
        var u=208+56*i+x*8,v=64+y*8,on=digit[y][x]==='#';
        box(c,on?'#6cffe2':'#184247',u,v,7,7);
        if(on) {
          glow(c,u+3,v+3,15,'#34ffc451');box(c,'#cbffe0',u+1,v+1,5,5);
        }
      }
    }
    for(i=0;i<80;i++) {
      box(c,'#bffaff12',237-i*.6,51+i,27);
      box(c,'#bffaff0b',271-i*.6,51+i,9);
      box(c,'#bffaff0e',331-i*.6,51+i,36);
      if(i%2)box(c,'#11133933',174,51+i,200);
    }
    box(c,'#7bd9d791',176,51,195);box(c,'#7bd9d75a',176,52,1,79);
    glow(c,269,100,133,'#30fdc619');
  }
  function machine() {
    var c=layer(),r=grain(77),i,j,x,y;
    // Folded steel housing with the city reflected in both edges.
    box(c,ink,112,15,416,285);
    fade(c,115,19,410,281,['#ff6973','#ffbe52','#e79438','#97504e','#ffc75f'],true);
    fade(c,119,24,402,276,['#ff8835','#ffbc4a','#ffc44e','#cd7736','#844044']);
    fade(c,119,24,402,276,['#ff34425a','#ffdf8966','#45387550'],true);
    box(c,light,119,24,1,276);box(c,'#f5db9a',519,24,2,276);
    box(c,ink,138,32,364,268);
    fade(c,141,35,358,265,['#2a263f','#535a75','#434967','#393e59','#20233c']);
    fade(c,141,35,358,265,['#ff74803d','#796c9d11','#67d4fc47'],true);
    box(c,'#ffd593',137,32,1,268);box(c,ice+'88',498,35,1,265);
    for(i=0;i<3600;i++) {
      x=116+r()*407;y=r()*276+24;
      box(c,i%3?'#14172b23':'#d3e1ff23',x,y,1+r()*r()*7);
    }
    for(i=0;i<4;i++)screw(c,i%2?486:154,i>1?287:46);
    display(c);
    // The coin throat and intercom on the right.
    fade(c,397,48,77,18,['#ffe8ac',amber,'#ec8651']);
    label(c,ink,435,61,14,'P  EXIT');
    bezel(c,397,73,77,108);
    fade(c,407,84,57,84,['#414464','#b5cbdb','#687495','#262944']);
    screw(c,414,91);screw(c,456,161);
    disc(c,ink,435,125,25);disc(c,'#e8cbc3',435,124,24);
    disc(c,steel,435,126,23);disc(c,'#9099af',435,124,21);
    disc(c,ink,435,124,17);disc(c,'#525470',435,125,16);
    box(c,'#bfc9de',430,111,11,29);box(c,ink,430,110,11,29);
    box(c,'#76798e',432,111,2,27);
    for(i=-5;i<=5;i++) {
      var w=round(Math.sqrt(26-i*i)*6);
      box(c,'#7587a3',436-w,224+i*5,2*w,4);
      box(c,ink,436-w,224+i*5,2*w,3);
    }
    screw(c,406,264);screw(c,465,264);
    // Recessed outlet with a printed direction marker on the lower flap.
    bezel(c,165,154,218,104);
    fade(c,175,182,198,65,['#10132a','#293957','#52627c','#172039']);
    box(c,'#7ba5be',175,245,198);
    for(i=0;i<3;i++) {
      line(c,ice,262,198+i*9,273,204+i*9,3);
      line(c,ice,273,204+i*9,284,198+i*9,3);
    }
    fade(c,176,162,196,10,['#84889c','#53617b','#2a2845']);
    box(c,amber,187,169,174,2);box(c,light,189,169,170);
    fade(c,180,171,188,19,['#ff873657','#ff843400']);
    // The replacement instructions were taped on top of the old ones.
    box(c,'#d6c2ba',188,266,121,18);box(c,'#ba4844',189,267,119,8);
    label(c,light,248,274,9,'▲    RECEIPT    ▲');
    for(i=0;i<47;i++)if(r()>.24)box(c,steel,191+i*2,278,1+r(),4);
    box(c,'#988886',290,277,15,5);
    c.save();c.translate(467,192);c.rotate(.05);
    box(c,'#141228ac',2,3,39,60);box(c,'#ffe58a',0,0,39,60);
    for(i=0;i<11;i++)box(c,'#bc2837',19-i,6+i,1+i*2);
    box(c,'#bc2837',15,17,9,12);
    box(c,'#b5323b',4,34,31,3);
    for(i=0;i<3;i++)for(j=0;j<16;j++)if(r()>.16)box(c,ink,4+j*2,40+i*5,1,3);
    box(c,'#e4d5a794',-4,-3,46,8);box(c,'#c6a87697',-3,55,44,9);
    c.restore();
    for(i=0;i<2;i++) {
      disc(c,'#edb2a6',175+i*198,274,5);disc(c,ink,175+i*198,273,5);
      disc(c,amber,175+i*198,273,3);glow(c,175+i*198,273,15,'#ff763db1');
    }
    disc(c,ink,328,274,6);disc(c,ink,346,274,6);
    disc(c,'#324a4c',328,274,4);disc(c,'#643443',346,274,4);
    // Rain lip and rivulets at the exposed sides.
    box(c,ink,104,4,432,22);
    fade(c,106,6,428,16,['#ffe399','#ffbd57','#db7d3b','#883945']);
    box(c,'#ffe386',134,22,371,2);
    fade(c,118,24,403,32,['#ffae5680','#ff754000']);
    for(i=0;i<230;i++) {
      x=106+r()*424;y=6+r()*11;
      box(c,'#14132e95',x+1,y+1,2,2);box(c,'#eadfffbc',x,y,2);
      if(i%3===0) {
        x=(i%2?119:503)+r()*15;y=26+r()*274;
        box(c,'#dcedff60',x,y,1,r()*14);
        box(c,'#f5faffad',x-1,y,3,2);
      }
    }
    glow(c,138,48,93,'#eb5d9547');glow(c,501,141,109,'#85d9ff55');
    return c.canvas;
  }
  var pw=164,ph=106,px=192,py=177;
  function receipt() {
    var c=layer(pw,ph),r=grain(19),x,y;
    fade(c,0,0,pw,ph-3,['#c4b2ae','#ffe4be','#fff1d6','#dfced0','#fff1d6']);
    fade(c,0,0,pw,ph-3,['#fc985b47','#ffa88c00','#84c6ff44'],true);
    for(x=0;x<pw;x+=4)box(c,'#ffe4ce',x,ph-3,3,1+round(r()*2));
    for(x=0;x<pw;x+=3)box(c,'#54495e7d',x,22,2);
    label(c,steel,82,17,11,'P   /   EXIT TICKET');
    label(c,ink,82,53,34,'04:04');
    label(c,steel,82,77,18,'夜班交接');
    for(x=15;x<150;x+=1+round(r()*4))box(c,steel,x,85,1+round(r()),10);
    for(y=0;y<360;y++)box(c,'#72536631',r()*pw,r()*(ph-3));
    return c.canvas;
  }
  function feed(c,slip,h) {
    if(!h)return;
    box(c,'#0b13317d',px+4,py,pw+3,h+6);
    c.drawImage(slip,0,ph-h,pw,h,px,py,pw,h);
    fade(c,px,py,pw,Math.min(13,h),['#240e27d9','#41143600']);
  }
  function weather(c,t) {
    for(var i=0;i<130;i++) {
      var x=i*89%139+(i%2?515:0),y=(i*63+t*(115+i%7*20))%328-14;
      line(c,i%4?'#addbff43':'#cbeeff68',x,y,x-2,y+7+i%9);
      if(i%3)continue;
      var k=(i*.37+t*1.3)%1;
      c.globalAlpha=(1-k)*.68;
      box(c,ice,x-k*9,181+i*31%110,k*18);
      c.globalAlpha=1;
    }
  }
  window.afMeter=function(canvas) {
    canvas.width=W;canvas.height=H;
    var c=canvas.getContext('2d'),street=lane(),front=machine(),slip=receipt();
    var start=null,progress=0;
    c.imageSmoothingEnabled=false;
    return {
      draw:function(t,printed,still) {
        if(!printed){start=null;progress=0;}
        else if(start===null)start=t;
        if(still)t=0;
        c.drawImage(street,0,0);
        weather(c,t);
        c.drawImage(front,0,0);
        var lamp=printed?328:346;
        disc(c,printed?'#81ffca':'#ff635c',lamp,274,4);
        box(c,light,lamp-2,272,3);
        glow(c,lamp,274,16+sin(t*3),printed?'#56ffb279':'#ff455491');
        if(printed) {
          // Thermal feed advances in short bursts. The part inside stays behind the faceplate.
          progress=still?1:Math.max(progress,Math.min(1,(t-start)/1.18));
          feed(c,slip,round(ph*(progress-.011*sin(28*Math.PI*progress))));
        }
      }
    };
  };
}());
