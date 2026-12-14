/* The listening counter. One clock, supplied by the room, also drives the cue lever and VU needles. */
(function () {
  'use strict';
  var W=640,H=300,tau=Math.PI*2,cos=Math.cos,sin=Math.sin,round=Math.round;
  var ink='#130f20',wood='#562738',honey='#ffb563',paper='#ffe0a3',mint='#99f7d5';
  var steel=['#423646','#efab6d','#ffe4b6','#a38b86','#52475d','#93aabb','#262239'];
  function layer(w,h) {
    var el=document.createElement('canvas');
    el.width=w||W;el.height=h||H;
    return el.getContext('2d');
  }
  function scatter(seed) {
    return function () {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function box(c,f,x,y,w,h) {
    c.fillStyle=f;c.fillRect(round(x),round(y),round(w||1),round(h||1));
  }
  function disc(c,f,x,y,r) {
    c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function line(c,f,x,y,u,v,w) {
    c.strokeStyle=f;c.lineWidth=w||1;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function ramp(c,x,y,u,v,colors) {
    var g=c.createLinearGradient(x,y,u,v);
    colors.forEach(function (col,i) {g.addColorStop(i/(colors.length-1),col);});
    return g;
  }
  function glow(c,f,x,y,r) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,f);g.addColorStop(1,'transparent');box(c,g,x-r,y-r,r*2,r*2);
  }
  function text(c,f,msg,x,y,size) {
    c.fillStyle=f;c.font='bold '+size+'px monospace';c.fillText(msg,x,y);
  }
  function night(c,r) {
    // Moonlight on the harbour. A small copy of the sleeve art goes on the label.
    box(c,ramp(c,0,-80,0,81,['#141a3b','#235575','#53c0b1','#163a5e','#161731']),-82,-82,164,164);
    for(var i=0;i<120;i++)box(c,'#f5ebc28c',r()*158-79,r()*95-78);
    glow(c,'#83ffddbd',22,-9,48);disc(c,mint,22,-9,30);
    for(i=0;i<40;i++)box(c,'#181c4138',r()*110-54,r()*51-30,5+32*r());
    for(var j=0;j<2;j++)for(var x=-81;x<81;x+=4) {
      var y=round(17+7*j-r()*15-Math.abs(x)*.29);
      box(c,j?'#1a1b37':'#2f4a67',x,y,5,34-y);
      if(r()<.4)box(c,ink,x+2,y-4,1,4);
      for(i=y+1;i<31;i+=3)if(r()>.5)box(c,r()>.6?honey:mint,x+1,i,2);
    }
    for(i=0;i<52;i++) {
      var d=round(i*i*.0029);
      box(c,ink,39-d,i-29,2);box(c,ink,39+d,i-29,2);
      if(i%9===0)box(c,honey,38-d,i-29,3+d*2);
    }
    box(c,ink,38,-42,2,16);box(c,honey,38,-42,2,2);
    for(i=0;i<350;i++) {
      x=r()*154-80;
      box(c,Math.abs(x-22)<11?'#99ffdbb0':i%4?'#6cf3d32e':'#fc755d82',x,r()*45+34,1+4*r());
    }
    box(c,paper,-46,-56,15);box(c,paper,-39,-63,1,15);
  }
  function sleeve(c,r) {
    c.save();c.translate(42,127);c.rotate(-.165);
    for(var i=2;i>=0;i--) {
      var y=-83-i*12;
      box(c,'#180f20a6',-85,y+4,176,172);
      box(c,['#ebcd9c','#772e3d','#e18c55'][i],-83,y,168,166);
      box(c,ink,-82,y+2,164,162);
      box(c,honey,10,y+3,55,3);
    }
    night(c,r);
    c.fillStyle=ink;c.font='900 55px Arial';c.fillText('39',-26,-18);
    c.fillStyle=paper;c.fillText('39',-28,-20);
    box(c,ink,-29,-15,49,11);
    text(c,paper,'L I V E',-26,-6,10);
    text(c,paper,'AFTERGLOW',-30,65,10);box(c,paper,-30,69,97);
    for(i=0;i<290;i++)box(c,'#f2dbc92e',r()*156-77,r()*159-79,2);
    c.restore();
  }
  function speaker(c,r) {
    box(c,ink,529,-2,126,174);box(c,'#a8553b',532,0,116,164);
    box(c,'#fda461',533,0,2,162);box(c,ink,538,0,108,160);
    [41,111].forEach(function (y,i) {
      var a=i?46:24;
      disc(c,'#5c3940',593,y,a);disc(c,ink,593,y,a-3);
      disc(c,ramp(c,556,y-16,622,y+17,['#221a2f','#68464c','#1a162a']),593,y,a-7);
      disc(c,'#20182b',593,y,a*.42);
    });
    for(var j=0;j<159;j+=3)for(var i=539;i<642;i+=3) {
      box(c,r()>.36?'#ae6d4677':'#8d5c4766',i+j%2,j,2,2);
      box(c,'#141325be',i+j%2,j+2,2);
    }
    box(c,'#694034',547,142,30,12);box(c,honey,548,142,28,10);
    text(c,ink,'af.',553,150,8);
    // Two backlit meters behind smoked glass.
    box(c,ink,530,179,124,114);box(c,'#924333',531,180,120,109);
    box(c,ramp(c,532,190,638,210,['#5b3943','#261d31','#15152a']),536,184,112,101);
    box(c,honey,536,184,108);box(c,'#9d644e',537,284,108);
    [564,616].forEach(function (x,i) {
      box(c,ink,x-25,191,50,39);
      box(c,ramp(c,0,192,0,227,['#7e3f32','#fab567','#ffd787','#cd6a3d']),x-23,193,46,34);
      for(var j=-8;j<=8;j++) {
        var a=j*.081,b=j%4?26:24;
        line(c,j>4?'#ab2827':wood,x+sin(a)*b,228-cos(a)*b,x+sin(a)*30,228-cos(a)*30);
      }
      text(c,wood,i?'R':'L',x-2,214,7);
      glow(c,'#ffab453f',x,210,39);
    });
    box(c,ink,541,234,98,30);box(c,'#964538',542,264,96);
    text(c,paper,'FM   /   STEREO',544,277,8);
  }
  function board() {
    var c=layer(),r=scatter(381),i,x,y;
    box(c,ramp(c,0,0,500,140,['#86382d',wood,'#27172c']),0,0,W,H);
    for(i=0;i<3300;i++)box(c,i%2?'#e1884933':'#28163349',r()*W,r()*H,r()*46);
    for(i=0;i<7;i++)box(c,'#20112c8a',0,i*52+24,W,2);
    // A coiled patch cable and the gold jack beside the stack of singles.
    for(i=0;i<3;i++) {
      c.beginPath();c.arc(23,294,44+i*7,0,tau);c.strokeStyle=ink;c.lineWidth=7;c.stroke();
      c.strokeStyle='#884347';c.lineWidth=1;c.stroke();
    }
    c.save();c.translate(50,254);c.rotate(-.3);
    box(c,ink,-15,0,75,6);box(c,ink,10,-3,36,12);
    box(c,ramp(c,0,-3,0,9,steel),12,-3,32,12);
    for(i=0;i<6;i++)box(c,wood,13+3*i,-3,1,12);
    box(c,honey,44,1,33,4);box(c,paper,44,1,32);
    box(c,ink,69,1,2,4);box(c,ink,64,1,2,4);c.restore();
    sleeve(c,r);speaker(c,r);
    // Walnut plinth, brass bevel and transport.
    box(c,'#130f20bc',136,24,394,276);box(c,ink,131,14,391,272);
    box(c,ramp(c,135,20,500,250,['#e4894d','#793439','#a15435','#492233']),134,16,385,248);
    box(c,ramp(c,134,264,134,283,['#7d3733','#3c1a2b']),134,264,385,19);
    for(i=0;i<3900;i++) {
      x=r()*382+135;y=r()*265+17;
      box(c,i%3?'#32112331':'#ffbb6928',x,y,Math.min(518-x,3+35*r()));
    }
    box(c,paper,135,16,383);box(c,'#eb9154',135,17,1,245);
    box(c,'#f09e5d',135,262,382);box(c,ink,135,265,383,3);
    for(i=0;i<4;i++) {
      x=i%2?508:145;y=i<2?26:253;
      disc(c,ink,x,y,4);disc(c,ramp(c,x-3,y-2,x+2,y+4,steel),x,y,3);
      line(c,ink,x-1,y+2,x+1,y-2);
    }
    box(c,ink,154,230,39,22);box(c,ramp(c,0,232,0,250,steel),156,232,35,17);
    box(c,'#292239',160,236,27,10);text(c,paper,'CUE',166,244,8);
    box(c,'#3716299e',152,25,48,12);
    text(c,paper,'33   45',164,34,8);text(c,paper,'AF - 039',415,248,9);
    box(c,honey,415,251,42);
    box(c,ink,489,120,15,114);box(c,'#78566a',500,124,1,104);
    for(i=0;i<21;i++)box(c,i===10?mint:paper,491,126+5*i,i%5?3:6);
    box(c,ramp(c,0,171,0,183,steel),486,171,20,12);box(c,ink,487,176,18,2);
    disc(c,ink,473,159,10);disc(c,'#826065',473,157,8);box(c,ink,468,151,11,14);
    disc(c,ink,475,76,28);disc(c,ramp(c,455,60,492,95,steel),475,73,27);
    disc(c,ink,475,73,24);
    // Platter rim and strobe markings, projected on the same plane as the record.
    c.save();c.translate(294,135);c.scale(1,.75);
    disc(c,'#160f22b5',4,11,152);disc(c,ink,0,7,152);
    disc(c,ramp(c,-148,0,148,0,steel),0,3,150);
    disc(c,ink,0,0,150);
    for(i=0;i<254;i++)box(c,i%2?paper:'#918e94',148*cos(i*tau/254),148*sin(i*tau/254),2,2);
    disc(c,'#406571',0,0,145);c.restore();
    glow(c,'#ffb45c2e',95,22,235);glow(c,'#f488383d',110,250,110);
    return c.canvas;
  }
  function record() {
    var c=layer(296,296),r=scatter(42);
    c.translate(148,148);disc(c,'#b1f8cd',0,0,145);
    disc(c,ramp(c,-136,-60,121,72,['#5fc69f','#166f73','#408785','#38877f','#104159']),0,0,143);
    // Flecks embedded in the green resin rotate with the label, unlike reflected light.
    for(var i=0;i<1300;i++) {
      var a=r()*tau,d=46+96*r();
      box(c,i%6?'#9ffdc852':'#07385273',cos(a)*d,sin(a)*d,1+r());
    }
    disc(c,ink,0,0,48);disc(c,honey,0,0,45);
    c.save();c.beginPath();c.arc(0,0,44,0,tau);c.clip();c.scale(.68,.68);night(c,r);
    text(c,paper,'39',-19,-26,26);text(c,paper,'SIDE A',-18,45,10);c.restore();
    return c.canvas;
  }
  function reflections() {
    var c=layer(296,296);
    c.translate(148,148);
    // Broken radial fans, one from the table lamp and one from the shop window.
    for(var i=0;i<720;i++) {
      var a=i*tau/720;
      var f=Math.pow(Math.abs(cos(a-.86)),25),s=Math.pow(Math.abs(cos(a+1.07)),13);
      c.globalAlpha=.64*f+.42*s;
      line(c,f>s?'#ffedac':'#b1fff2',49*cos(a),49*sin(a),142*cos(a),142*sin(a),1.1);
    }
    c.globalAlpha=1;
    for(i=50;i<=143;i+=2) {
      c.beginPath();c.arc(0,0,i,0,tau);c.strokeStyle=i%24?'#05273e6b':'#9ffff1a8';c.stroke();
    }
    disc(c,ink,0,0,5);disc(c,ramp(c,-4,0,4,0,steel),0,-2,4);
    disc(c,paper,0,-4,2);
    return c.canvas;
  }
  function arm() {
    var c=layer(76,218);
    c.translate(38,43);
    box(c,ink,-8,-39,16,46);box(c,ramp(c,-6,0,6,0,steel),-6,-39,12,39);
    box(c,ink,-14,-34,28,20);box(c,ramp(c,-13,0,13,0,steel),-13,-34,26,17);
    for(var i=0;i<5;i++)box(c,ink,-13,-33+i*3,26);
    box(c,ink,-6,0,12,155);box(c,ramp(c,-4,0,4,0,steel),-4,0,8,154);
    disc(c,'#503249',0,0,18);disc(c,ramp(c,-11,-12,11,13,steel),0,0,16);
    disc(c,ink,0,0,11);disc(c,'#795267',0,0,6);disc(c,paper,-1,-1,3);
    box(c,ink,-7,127,14,8);box(c,paper,-6,128,12);
    c.translate(0,145);c.rotate(.27);
    box(c,ink,-10,-8,20,33);box(c,'#a23836',-8,1,16,21);
    box(c,'#ff6542',-7,-6,14,21);box(c,paper,-7,-6,2,21);
    box(c,'#611e32',-5,10,10,2);
    box(c,ink,7,-3,11,5);box(c,paper,7,-3,11,2);
    disc(c,ink,-3,1,2);disc(c,ink,3,1,2);
    return c.canvas;
  }
  function meters(c,t,live) {
    for(var i=0;i<2;i++) {
      var x=564+52*i,a=live ? .34*sin(t*5+i)+.17*sin(t*16)-.08 : -.66;
      line(c,'#4e1929',x,226,x+sin(a)*29,226-cos(a)*29,1.5);
      disc(c,ink,x,227,4);
      line(c,'#fff2b637',x-1,195,x-15,225,7);
      line(c,'#fff2b637',x+7,195,x-7,225,2);
    }
    for(i=0;i<24;i++) {
      var amplitude=.35+.21*cos(i*.7-t*4)+.3*sin(i*1.32+t*4)+.14*cos(t*10+i*.23);
      var n=live?Math.max(1,round(8*amplitude)):1;
      for(var j=0;j<n;j++)box(c,live?j>5?honey:mint:'#407b75',543+i*4,259-j*3,2,2);
    }
    if(live)glow(c,'#70ffcf54',584,253,47);
  }
  function ease(x) {
    x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);
  }
  window.afDeck=function (canvas) {
    canvas.width=W;canvas.height=H;
    var c=canvas.getContext('2d'),base=board(),lp=record(),light=reflections(),lever=arm();
    var shade=layer(76,218),prev=0,cue=0,angle=0;
    shade.drawImage(lever,0,0);shade.globalCompositeOperation='source-in';
    box(shade,'#100d269c',0,0,76,218);
    function draw(t,playing,still) {
      var dt=Math.max(0,Math.min(.12,t-prev));prev=t;
      if(still)cue=playing?1:0;
      else cue=Math.max(0,Math.min(1,cue+(playing?dt:-dt)*1.35));
      var live=cue>=.96;
      if(!still)angle=(angle+dt*1.06*ease(cue*2))%tau;
      c.drawImage(base,0,0);
      c.save();c.translate(294,135);c.scale(1,.75);
      c.save();c.rotate(angle);c.drawImage(lp,-148,-148);c.restore();
      c.drawImage(light,-148,-148);
      c.restore();
      // Lift before traversing, lower only after the cartridge is above the groove.
      var lift=5*sin(Math.PI*cue),swing=.014+.43*ease((cue-.14)/.68);
      c.save();c.translate(475,73);c.scale(1,.75);c.rotate(swing);
      c.drawImage(shade.canvas,-34+lift,-33+lift);
      c.scale(1,1-lift/167);c.drawImage(lever,-38,-43);c.restore();
      meters(c,still?0:t,live);
      disc(c,ink,158,31,4);disc(c,playing?mint:honey,158,31,2.6);
      if(playing)glow(c,'#6fffee92',158,31,14);
    }
    return {draw:draw};
  };
}());
