/* The night log. Cached pencil, paper and wood layers; the room supplies all state. */
(function () {
  'use strict';
  var W=640,H=300,tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
  var ink='#251623',blue='#1c3a57',gold='#f3b659',cream='#ffe6ac',seal='#ac281e';
  var brass=['#683325','#f0a64d','#ffefad','#bb662e','#773927','#f4c777','#4b2a2c'];
  function layer(w,h) {
    var el=document.createElement('canvas');
    el.width=w||W;el.height=h||H;return el.getContext('2d');
  }
  function random(seed) {
    return function () {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function box(c,f,x,y,w,h) {
    c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w||1),Math.round(h||1));
  }
  function line(c,f,x,y,u,v,w) {
    c.strokeStyle=f;c.lineWidth=w||1;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function ring(c,f,x,y,r,w,a,b) {
    c.beginPath();c.arc(x,y,r,a||0,b||tau);
    if(w) {c.lineWidth=w;c.strokeStyle=f;c.stroke();}
    else {c.fillStyle=f;c.fill();}
  }
  function mix(g,colors) {
    colors.forEach(function (col,i) {g.addColorStop(i/(colors.length-1),col);});return g;
  }
  function ramp(c,x,y,u,v,colors) {
    return mix(c.createLinearGradient(x,y,u,v),colors);
  }
  function pool(c,x,y,r,colors) {
    return mix(c.createRadialGradient(x,y,0,x,y,r),colors);
  }
  function print(c,col,msg,x,y,sz,face) {
    c.font='bold '+sz+'px '+(face||'monospace');c.fillStyle=col;c.fillText(msg,x,y);
  }
  function timber(c,r) {
    box(c,ramp(c,8,100,622,233,['#68311e','#b36231','#84402b','#482635','#261d32']),0,0,W,H);
    for(var i=0;i<420;i++) {
      var y=r()*330-12,x=r()*700-100;
      c.beginPath();c.moveTo(x,y);
      for(var j=1;j<=24;j++)c.lineTo(x+12*j,y+1.8*sin(j*.6+y)+2.2*cos(j*.2+y)+r());
      c.lineWidth=.4+1.5*r();c.strokeStyle=i%4?'#2f102023':'#ffcd7723';c.stroke();
    }
    for(i=0;i<4200;i++)box(c,i%3?'#1713253b':'#ffa64c26',r()*W,r()*H,1+24*r());
    for(i=0;i<3;i++) {
      y=i*100+55;
      box(c,'#f8ac6949',0,y+3,W);box(c,'#1f132394',0,y,W,3);
    }
    box(c,pool(c,122,38,278,['#ffac4969','#e66e2400']),0,0,W,H);
    // Cool stripes from the rain-streaked window.
    c.save();c.translate(460,0);c.rotate(-.37);
    for(i=0;i<9;i++)box(c,ramp(c,0,0,180,0,['#6cbafa00','#699aff47']),-40,i*35,248,17);
    c.restore();
    box(c,pool(c,287,102,387,['#11102400','#12102205','#0c0f237d']),0,0,W,H);
  }
  function press(c) {
    c.translate(302,149);c.rotate(-.046);
  }
  function log(c,r) {
    c.save();press(c);
    // Faded canvas backing and stitched edge, three uneven pages, one dog-ear.
    for(var i=0;i<10;i++)box(c,'#140f1c19',-141-i,-126-i,303+i*2,277+i*2);
    box(c,ink,-152,-138,304,278);box(c,'#25423d',-151,-137,301,274);
    box(c,'#ab9c63',-151,-137,301);box(c,'#728265',-151,-136,1,272);
    for(i=-145;i<=145;i+=6) {
      box(c,'#d8b475ae',i,-131,3);box(c,'#d8b475ae',i,130,3);
      if(i>-130&&i<130) {
        box(c,'#d8b475ae',-145,i,1,3);box(c,'#d8b475ae',144,i,1,3);
      }
    }
    box(c,'#15111b94',-137,-116,279,246);
    box(c,'#9a613f',-135,-121,268,247);
    box(c,'#efd198',-132,-119,268,242);
    box(c,'#a86e45',-131,-119,265,240);
    box(c,ramp(c,-119,-75,144,32,['#ffdf9f','#ffedbd','#f1cd97','#c9936d']),-133,-118,265,237);
    for(i=0;i<1800;i++)box(c,i%3?'#6f412612':'#fff1ac47',r()*261-131,r()*234-117,1+2*r());
    var face='"Microsoft YaHei","PingFang SC",sans-serif';
    print(c,ink,'夜间交班簿',-108,-63,24,face);
    print(c,'#704531','NIGHT / 12',39,-67,12);
    box(c,'#864e32',-112,-52,224,2);box(c,'#864e32',-112,-48,224);
    ['停车场小票','接班咖啡','交班确认'].forEach(function (s,j) {
      var y=-23+j*44;
      c.lineWidth=1.5;c.strokeStyle='#794f38';c.strokeRect(-107,y-9,18,18);
      print(c,'#482615',s,-77,y+7,19,face);
      box(c,'#8f583761',-112,y+19,224);
    });
    for(i=0;i<3;i++) {
      ring(c,cream,-123,i*68-59,4);ring(c,'#3e2722',-123,i*68-60,3);
    }
    // Triangular fold catches the last of the desk lamp.
    for(i=0;i<23;i++) {
      box(c,'#b07b4e',132-i,95+i,i+1);box(c,cream,109,95+i,23-i);
    }
    // A spring clip at the head of the board.
    box(c,'#59331a6e',-48,-124,105,32);box(c,ink,-52,-131,104,34);
    box(c,ramp(c,-50,0,51,0,brass),-51,-130,102,30);
    box(c,ink,-43,-123,86,11);box(c,'#d1975c',-41,-121,82,7);
    box(c,ramp(c,0,-111,0,-97,brass),-52,-109,104,11);
    for(i=-1;i<=1;i+=2) {
      ring(c,ink,46*i,-123,3);ring(c,cream,46*i,-124,1);
      box(c,'#502728',i*44-8,-107,15,11);
    }
    c.restore();
  }
  function news(c,r) {
    c.save();c.translate(469,230);c.rotate(-.15);
    box(c,'#100f23a8',5,8,204,107);box(c,'#8b6654',0,0,204,99);
    box(c,ramp(c,0,4,160,84,['#d1a975','#a0785f','#635361']),0,0,204,95);
    box(c,'#56383a',9,10,183,2);box(c,'#533c39',9,14,183);
    box(c,ramp(c,12,19,59,65,['#4d3840','#896550','#3a2d37']),10,19,49,49);
    for(var i=0;i<18;i++) {
      box(c,'#3d2a3197',10+i*2,33+r()*16,5,19);
      for(var j=0;j<3;j++)box(c,'#462d3ca1',65+42*j,19+i*4,19+18*r(),2);
    }
    c.restore();
    c.save();c.translate(488,256);c.rotate(.17);
    box(c,'#100f2366',3,1,156,18);box(c,ink,0,-7,152,16);
    box(c,ramp(c,0,-7,0,8,['#0c1122','#65858e','#192539','#101326']),2,-6,149,14);
    [6,11,112,116,142].forEach(function (x){box(c,ramp(c,0,-6,0,7,brass),x,-6,3,14);});
    box(c,ramp(c,0,-4,0,1,brass),10,-4,61,5);c.restore();
  }
  function desk() {
    var c=layer(),r=random(811);
    timber(c,r);log(c,r);news(c,r);
    // Cast shadow and ceramic handle, then the glaze running over the rim.
    c.save();c.translate(536,106);
    ring(c,pool(c,12,13,86,['#130c1bc9','#180f23ae','#18122300']),12,13,86);
    ring(c,'#180f23bd',56,29,25,18);ring(c,'#75453c',53,22,25,16);
    ring(c,'#b99776',53,21,25,13);ring(c,'#efc889',53,20,25,10,3.6,6.5);
    ring(c,ink,1,4,62);
    ring(c,ramp(c,-41,-58,32,54,['#ffdd92','#9e6749','#944934','#f7cea1']),0,0,62);
    ring(c,'#ffe4a8',0,0,59);
    ring(c,ramp(c,-35,-24,45,41,['#774333','#a77452','#fedfaf']),0,0,56);
    ring(c,'#4828274a',0,0,40,2);ring(c,'#8c594b56',0,0,35);
    ring(c,'#f3c08492',0,0,48,4,.32,1.73);
    for(var i=0;i<70;i++) {
      var a=r()*tau,b=r()*52;
      box(c,'#7b41353d',cos(a)*b,sin(a)*b);
    }
    c.restore();return c.canvas;
  }
  function patch() {
    var c=layer(116,116),r=random(208),i;
    c.translate(58,58);c.rotate(-.13);
    for(i=0;i<5;i++)box(c,'#170e1e38',-41-i,-36-i,88+2*i,85+2*i);
    box(c,'#201726',-46,-44,92,88);box(c,blue,-44,-42,88,84);
    for(i=-41;i<=41;i+=2) {
      line(c,'#7dabca39',i,-40,i,40);
      line(c,'#10183360',-41,i,41,i);
      box(c,'#d9ae72',i,-41,1,3);box(c,'#997052',i,39,1,3);
      box(c,'#dea976',-43,i,3);box(c,'#c99b5e',41,i,3);
    }
    c.beginPath();
    for(i=0;i<10;i++) {
      var a=i*tau/10,b=i%2?15:36;
      c.lineTo(sin(a)*b,-cos(a)*b+2);
    }
    c.closePath();c.strokeStyle=ink;c.lineWidth=5;c.stroke();
    c.fillStyle=ramp(c,-27,-34,21,32,[cream,gold,'#cc7132']);c.fill();
    c.strokeStyle='#ffe5a4';c.lineWidth=1.5;c.stroke();c.clip();
    for(i=-36;i<=36;i+=2)line(c,'#6c322053',-40,i,38,i+6);
    for(i=0;i<300;i++)box(c,'#ffeab394',r()*68-34,r()*68-34);
    return c.canvas;
  }
  function slip() {
    var c=layer(134,150),r=random(37);
    c.translate(66,73);c.rotate(.13);
    box(c,'#200f1c5c',-46,-58,105,134);
    box(c,ramp(c,-16,-61,14,69,['#eed3ad','#ffedbc','#d89964','#f0cca1','#e3b283']),-51,-65,102,130);
    for(var i=0;i<102;i+=4) {
      box(c,'#f1d09e',i-51,-67,3,2);box(c,'#c18d67',i-51,65,2,2);
    }
    print(c,ink,'PARKING',-34,-42,16);
    box(c,ink,-42,-34,84);print(c,ink,'04:04',-40,-4,26);
    box(c,ink,-42,5,84);print(c,ink,'EXIT / 404',-36,23,12);
    for(i=-40;i<=39;i+=2)box(c,ink,i,32,r()>.7?2:1,13+r()*4);
    return c.canvas;
  }
  function brew() {
    var c=layer(112,112),r=random(762);
    c.translate(56,56);ring(c,'#431e1e',0,0,54);
    ring(c,ramp(c,-16,-46,26,53,['#8e4626','#381621','#1c1120','#5a2319']),0,0,52);
    ring(c,'#cc6635',0,0,50,2,3.6,5.7);ring(c,gold,0,0,50,2,3.8,4.45);
    ring(c,'#9b725d',0,0,52,1,.2,1.67);
    for(var i=0;i<88;i++) {
      var a=3.52+r()*2.06,b=48-7*r(),u=cos(a)*b,v=sin(a)*b,d=.5+r()*1.9;
      ring(c,'#c37c4d',u,v,d);ring(c,'#643121',u,v,d*.64);box(c,cream,u,v-d*.7);
    }
    c.rotate(-.28);
    for(i=0;i<3;i++)line(c,'#9ea1d05e',6,8+i*5,40-i*4,8+i*5,2);
    return c.canvas;
  }
  function rubberStamp() {
    var c=layer(120,90),r=random(137);
    c.translate(60,45);c.rotate(-.16);
    c.strokeStyle=seal;c.lineWidth=3;c.strokeRect(-46,-28,92,56);
    c.lineWidth=1;c.strokeRect(-42,-24,84,48);
    print(c,seal,'已交班',-33,1,22,'"Microsoft YaHei","PingFang SC",sans-serif');
    print(c,seal,'04:04',-22,18,14);
    c.globalCompositeOperation='destination-out';
    for(var i=0;i<860;i++)box(c,'#5c1e21af',r()*99-50,r()*62-31,1+r());
    return c.canvas;
  }
  function check(c,j) {
    var y=-23+j*44;
    line(c,blue,-105,y,-99,y+6,3);line(c,blue,-99,y+6,-86,y-11,3);
  }
  function steam(c,t) {
    for(var i=0;i<3;i++) {
      c.beginPath();
      for(var j=0;j<=80;j++) {
        var a=t*2.3-.081*j+i*2;
        c.lineTo(519+17*i+(2+.067*j)*sin(a)+.1*j,99-j);
      }
      c.lineWidth=i===1?5:3;
      c.strokeStyle=ramp(c,0,99,0,19,['#ffeec400','#fff2c680','#e5dcfb00']);c.stroke();
    }
  }
  window.afHandover=function (canvas) {
    canvas.width=W;canvas.height=H;
    var c=canvas.getContext('2d'),base=desk(),badge=patch(),ticket=slip(),full=brew(),stamp=rubberStamp();
    var sealed=null, first=true;
    function draw(t,haveSlip,coffee,done,still) {
      if(!done)sealed=null;
      else if(still || first)sealed=t-1;
      else if(sealed===null)sealed=t;
      first=false;
      var age=done ? Math.max(0,t-sealed) : 0;
      c.drawImage(base,0,0);
      if(!done || age<.48) {
        var f=done ? Math.pow(age/.48,2) : 0;
        c.drawImage(badge,24,11-129*f);
      }
      if(haveSlip)c.drawImage(ticket,8,139);
      if(coffee) {
        c.drawImage(full,480,50);steam(c,still ? 0 : t);
      }
      c.save();press(c);
      if(haveSlip)check(c,0);
      if(coffee)check(c,1);
      if(done) {
        check(c,2);
        c.globalAlpha=Math.min(1,.62+age*3);
        c.drawImage(stamp,1,0);
      }
      c.restore();
    }
    return {draw:draw};
  };
}());
