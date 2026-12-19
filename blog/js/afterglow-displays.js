/* Optical details for the two receivers of one midnight broadcast.
   Art stays in the existing world space, including the glass and the old VU meters. */
(function () {
  'use strict';
  var tube,faces=Object.create(null),mail;
  var sin=Math.sin,pi=Math.PI;
  function layer(w,h) {
    var el=document.createElement('canvas');el.width=w*3;el.height=h*3;
    var c=el.getContext('2d');c.scale(3,3);
    return c;
  }
  function glow(c,x,y,r,color) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function filament() {
    // Rounded phosphor cells. Both baselines bow slightly towards the rim.
    var p=layer(110,98),glyph={
      S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],I:[14,4,4,4,4,4,14],
      L:[16,16,16,16,16,16,31],H:[17,17,17,31,17,17,17],
      E:[31,16,16,30,16,16,31],R:[30,17,17,30,20,18,17],'?':[14,17,1,2,4,0,4]
    };
    // The old prompt is behind the luminous centre. Preserve the painted
    // edge falloff, the light of the lamp and the cyan reflections in the corners.
    p.translate(55,49);
    var g=p.createRadialGradient(0,0,13,0,0,52);
    g.addColorStop(0,'#102336');g.addColorStop(.17,'#102336');
    g.addColorStop(.73,'#063340a3');g.addColorStop(1,'#00374300');
    p.fillStyle=g;p.fillRect(-55,-49,110,98);
    p.beginPath();
    ['STILL','HERE?'].forEach(function (word,n) {
      for(var j=0;j<word.length;j++) {
        var rows=glyph[word[j]];
        for(var r=0;r<7;r++)for(var k=0;k<5;k++) {
          if(!(rows[r] & (16>>k)))continue;
          var x=(j*6+k-14)*2.53,y=(n-.5)*22.6+(r-3)*2.52;
          y-=y*x*x*.000041;
          p.roundRect(x-1.12,y-1.17,2.32,2.37,.36);
        }
      }
    });
    p.shadowColor='#36fdda';p.shadowBlur=19;p.fillStyle='#4bfbb4';p.fill();
    p.shadowBlur=5;p.fillStyle='#a4ffd5';p.fill();p.shadowBlur=0;
    // A soft electron mask across the phosphor, not across the casing.
    p.fillStyle='#03233649';
    for(var line=-31;line<=31;line++)p.fillRect(-47,line*1.26,94,.34);
    return p.canvas;
  }
  function receive(c,t) {
    if(!tube)tube=filament();
    c.save();
    c.beginPath();c.moveTo(673,133);c.bezierCurveTo(688,126,753,123,777,129);
    c.quadraticCurveTo(772,174,769,226);c.quadraticCurveTo(710,229,666,220);
    c.bezierCurveTo(661,200,664,157,673,133);c.clip();
    c.transform(1,.033,-.071,1,719,176);
    c.drawImage(tube,-55,-49,110,98);
    c.globalCompositeOperation='screen';
    // Trace from the same signal as the two mechanical needles above.
    c.strokeStyle='#66ffdc96';c.lineWidth=.68;c.beginPath();
    for(var i=-35;i<=35;i++) {
      var d=sin(i*.69-t*6)+.5*sin(i*1.1-t*12);
      c.lineTo(i,30+Math.exp(-i*i/120)*d*3-.0013*i*i);
    }
    c.stroke();
    var y=(t*17)%108-54,g=c.createLinearGradient(0,y-5,0,y+3);
    g.addColorStop(0,'#60fff000');g.addColorStop(.82,'#5dffce15');g.addColorStop(1,'#4ff3cd00');
    c.fillStyle=g;c.fillRect(-55,y-5,110,8);
    glow(c,-21,1,39,'#4fffc51b');
    c.restore();
    c.save();c.globalCompositeOperation='screen';
    glow(c,706,220,53,'#5dffc328');glow(c,707,130,39,'#76f7e41d');
    c.restore();
    for(i=0;i<2;i++) {
      c.save();c.translate(647+i*28.3,27.2+i*3.2);c.rotate(.114);
      var drive=.5+.26*sin(t*5+i*.6)+.19*sin(11*t+2*i);
      c.beginPath();c.roundRect(-11.3,-13,22.9,13,1);c.clip();
      glow(c,.2,0,11.7,'#ffd36ada');
      c.save();c.rotate(-.86+drive*1.65);
      c.fillStyle='#71311d';c.fillRect(-.43,-10,.86,11);
      c.fillStyle='#bd3823';c.fillRect(-.43,-11.6,.86,3.5);c.restore();
      c.restore();
      c.save();c.globalCompositeOperation='screen';
      glow(c,646+i*29,21+i*3,11+4*drive,'#ff942992');
      glow(c,639+i*28,32+i*3,2.65,'#ffd95aab');c.restore();
    }
  }
  function neon(p,word,x,y,w,h,colors,slant) {
    p.save();p.translate(x,y);p.transform(1,0,slant,1,0,0);
    p.font='900 44px "Arial Black",Arial,sans-serif';p.textAlign='center';
    var m=p.measureText(word);
    p.scale(w/m.width,h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
    p.lineJoin='round';p.miterLimit=1;
    p.shadowColor=colors[2];p.shadowBlur=18;p.strokeStyle='#171040cb';p.lineWidth=6;
    p.strokeText(word,0,1);p.shadowBlur=0;
    p.strokeStyle=colors[2];p.lineWidth=2.5;p.strokeText(word,.4,1.7);
    p.strokeStyle='#261356';p.lineWidth=2;p.strokeText(word,0,0);
    var g=p.createLinearGradient(0,-m.actualBoundingBoxAscent,0,2);
    g.addColorStop(0,'#fafcfe');g.addColorStop(.45,colors[0]);g.addColorStop(1,colors[1]);
    p.fillStyle=g;p.fillText(word,0,0);p.restore();
  }
  function marquee(kind) {
    var p=layer(202,70),cyan=['#d0fffe','#52f5de','#098de3'];
    var peach=['#ffebad','#ffa560','#fc5490'],pink=['#fff3fd','#f697e2','#bd4394'];
    // Backlight the actual painted galaxy. Its original waveform remains
    // visible beneath all four broadcasts, including the gaps between letters.
    var g=p.createLinearGradient(0,0,0,70);
    g.addColorStop(0,'#2c195829');g.addColorStop(.25,'#1b144c8c');
    g.addColorStop(.5,'#110f4cc1');g.addColorStop(.79,'#24104c50');g.addColorStop(1,'#28104e13');
    p.fillStyle=g;p.fillRect(0,0,202,70);
    p.save();p.globalCompositeOperation='screen';
    glow(p,44,19,49,kind==='night'?'#ff5da64c':'#2ce1ec49');glow(p,148,40,53,'#ff448841');
    p.restore();
    if(kind==='live') {
      neon(p,'39',51,54,63,44,cyan,-.16);
      neon(p,'LIVE',133,48,94,32,pink,-.16);
      p.fillStyle='#ffe4af';p.beginPath();p.moveTo(91,13);p.lineTo(82,53);p.lineTo(79,53);p.fill();
      p.fillStyle='#ff6396';p.beginPath();p.arc(106,10,2.1,0,2*pi);p.fill();
      p.fillStyle='#fde0f2';p.fillRect(113,9.6,43,.8);
    } else if(kind==='night') {
      neon(p,'WELCOME TO',100,18,75,9,pink,-.11);
      neon(p,'NIGHT CITY',98,53,172,29,peach,-.19);
      p.fillStyle='#ffe597';p.fillRect(21,14,33,.9);p.fillRect(146,14,34,.9);
    } else if(kind==='fm') {
      neon(p,'AFTERGLOW',80,46,141,25,peach,-.12);
      neon(p,'FM',172,46,34,20,cyan,-.12);
      p.fillStyle='#ffd7a2';p.fillRect(13,13,180,.64);
      for(var k=0;k<44;k++)p.fillRect(13+k*4.15,9,.66,k%5?2.3:4.6);
    } else {
      neon(p,'STILL HERE?',99,47,172,26,cyan,-.077);
    }
    // Project once along the two opposing edges of the real trapezoid. One
    // column here is one physical pixel. Drawing these every frame causes
    // shimmer when the camera moves by a fraction of a CSS pixel.
    var el=layer(202,96),W=p.canvas.width;
    el.resetTransform();el.imageSmoothingEnabled=true;
    for(var x=0;x<W;x++) {
      var u=x/(W-1),y=30.5-28.7*u,h=65+11.6*u;
      el.drawImage(p.canvas,x,0,1,210,x,y*3,1,h*3);
    }
    return el.canvas;
  }
  function project(c,t,kind) {
    if(!faces[kind])faces[kind]=marquee(kind);
    c.save();c.translate(963,41);
    c.drawImage(faces[kind],0,0,202,96);
    c.beginPath();c.moveTo(0,30.5);c.lineTo(202,1.8);c.lineTo(202,78.4);c.lineTo(0,95.5);c.closePath();c.clip();
    c.transform(1,-.111,0,1,0,63);
    var live=kind==='live',fm=kind==='fm',power=c.globalAlpha;
    c.globalCompositeOperation='screen';
    c.lineWidth=.92;c.lineCap='round';
    for(var i=0;i<62;i++) {
      var phase=t*3.6-i*.54,peak=Math.abs(sin(phase)+.62*sin(i*.84-t*6));
      var x=9+i*3,y=24+x*.022,r=(.56+peak)*(live?3.2:fm?2:1.18);
      c.strokeStyle=i%4===1?'#ffd9ffb0':fm?'#ffd78db9':'#70f9e4b8';
      c.beginPath();c.moveTo(x,y);c.lineTo(x,y-r);c.stroke();
    }
    if(fm) {
      x=92+54*sin(t*.68);c.fillStyle='#ff7e5b';c.fillRect(x,-29,1.4,10);
      glow(c,x,-21,7,'#ffd288ae');
    }
    var strip=(t*45)%343-95,g=c.createLinearGradient(strip,0,strip+48,13);
    g.addColorStop(0,'#baf2ff00');g.addColorStop(.8,'#baedff1d');g.addColorStop(1,'#bae7ff00');
    c.fillStyle=g;c.fillRect(-5,-39,213,78);
    c.globalCompositeOperation='source-over';
    c.fillStyle='#16114227';
    for(i=-19;i<=19;i++)c.fillRect(-5,i*2.1,212,.36);
    c.restore();
    c.save();c.globalCompositeOperation='screen';
    c.globalAlpha=power*(.71+.14*sin(3*t));glow(c,967,117,40,'#46caff47');
    glow(c,1162,68,40,live?'#ff468852':'#b871fc48');
    c.restore();
  }
  window.afMarquee=project;
  window.afSignal=function (c,place,t,strength,nightCity) {
    if(!c || strength<=0)return;
    c.save();c.globalAlpha*=strength;
    if(place==='room')receive(c,t);
    if(place==='street')project(c,t,nightCity?'night':'wire');
    c.restore();
  };
  function stationery(sheet,box) {
    var p=layer(92,70);
    p.translate(46,35);p.imageSmoothingQuality='high';
    p.shadowOffsetX=-5;p.shadowOffsetY=6;p.shadowBlur=7;p.shadowColor='#210f2cdb';
    if(box)p.drawImage(sheet,91,206,690,506,-33,-24,66,48);
    else p.drawImage(sheet,946,178,772,562,-37,-24,74,48);
    return p.canvas;
  }
  window.afEnvelope=function (c,sheet,box) {
    if(!c)return;
    if(!mail && sheet)mail=[stationery(sheet,false),stationery(sheet,true)];
    if(!mail)return;
    c.save();
    if(box) {
      c.translate(430,248);c.rotate(.035);
      c.fillStyle='#1f1128a6';c.beginPath();c.ellipse(-1,21,30,3.5,0,0,2*pi);c.fill();
    } else {
      c.translate(809,277);c.transform(1,-.13,.071,.93,0,0);
    }
    c.drawImage(mail[box?1:0],-46,-35,92,70);c.restore();
  };
}());
