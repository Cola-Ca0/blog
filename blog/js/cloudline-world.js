/* Cloudline station. Each object is built once in local space. */
(function () {
  'use strict';
  var pi=Math.PI,sin=Math.sin,cos=Math.cos;
  var cream='#fff0c8', white='#fff7dc', dark='#344758', oak='#8a4930', trim='#653e30', red='#da4630', blue='#186574';
  function station(m) {
    var box=m.box, pole=m.tube, ball=m.ball;
    // The platform, stone plinth and tactile paving.
    box(.08,.125,-1.18,9.2,.34,3.02,'#82624f');
    box(.08,.31,-1.18,9.36,.13,3.15,'#e3c8a0');
    for(var i=-13;i<=13;i++) {
      box(.342*i,.381,.11,.326,.022,.152,'#ffd264');
      box(.342*i,.371,.32,.32,.045,.115,cream);
    }
    // Timber station house, sash windows on all four walls.
    var x=1.8,z=-1.46;
    box(x,1.38,z,3.32,2.04,1.86,cream);
    for(i=0;i<9;i++)box(x,.464+i*.066,z,3.36,.06,1.9,i%2?'#885039':'#a76041');
    for (var k=-1;k<=1;k+=2) {
      var face=z+k*.966;
      for(i=-2;i<=2;i++) {
        var xx=x+i*.66;
        box(xx,i===0?1.19:1.51,face,.564,i===0?1.64:.91,.1,trim);
        box(xx,i===0?1.25:1.51,face+k*.012,.464,i===0?1.39:.8,.105,i===0?'#316078':'#85bdc1');
        box(xx,1.61,face+k*.024,.462,.02,.11,cream);
        box(xx,i===0?1.22:1.51,face+k*.03,.033,i===0?1.58:.87,.12,oak);
        if(i)box(xx,1.03,face,.65,.082,.24,oak);
      }
      for(i=-3;i<=3;i++)box(x+i*.55,1.4,face,.055,2,.05,oak);
      box(x,2.29,face,3.58,.16,.16,trim);
      box(x+k*1.70,1.45,z,.04,.94,1.19,trim);
      for(i=-1;i<=1;i++)box(x+k*1.72,1.45,z+i*.36,.04,.81,.31,'#afdbd2');
      box(x+k*1.68,.95,z,.27,.076,1.26,oak);
      for(i=-1;i<=1;i+=2)box(x+1.666*k,1.39,z+i*.935,.132,2.05,.135,trim);
      var wall=x+k*1.658;
      m.tri([wall,2.39,z-.95],[wall,2.39,z+.95],[wall,3.49,z],cream);
      box(wall,2.35,z,.14,.19,2.42,trim);
      box(wall,2.83,z,.13,.93,.15,trim);
      // Standing seam roofs.
      box(x,2.83,z+k*.68,4.08,.175,1.93,blue,k*.76);
      for(i=-10;i<=10;i++)box(x+i*.196,2.905,z+k*.68,.036,.14,1.95,'#408990',k*.76);
      box(x,2.14,z+k*1.377,4.16,.118,.13,trim);
      box(x,2.197,z+k*1.39,4.18,.073,.114,'#65adb0');
      for(i=-1;i<=1;i+=2)box(x+i*2.035,2.815,z+k*.68,.105,.14,2.05,white,k*.76);
    }
    pole(-.26,3.54,z,3.86,3.54,z,.106,'#307482');
    // Bell tower with a copper cap, functioning double-sided clock.
    var tx=.97;
    box(tx,3.48,z,1.125,1.79,1.125,'#ffdf9b');
    for(i=-1;i<=1;i+=2) for(k=-1;k<=1;k+=2)box(tx+.55*i,3.47,z+.55*k,.067,1.82,.067,trim);
    [3.095,4.19,4.38].forEach(function(y){box(tx,y,z,1.28,.091,1.28,trim);});
    for(i=-1;i<=1;i+=2) {
      pole(tx,3.691,z+.56*i,tx,3.691,z+.61*i,.41,dark,32);
      pole(tx,3.691,z+.615*i,tx,3.691,z+.635*i,.358,'#fff1af',32);
      pole(tx+.56*i,3.691,z,tx+.61*i,3.691,z,.41,dark,32);
      pole(tx+.615*i,3.691,z,tx+.635*i,3.691,z,.358,'#fff1af',32);
      for(k=0;k<12;k++){
        var a=pi*k/6, dx=.297*sin(a),dy=.297*cos(a);
        box(tx+dx,3.691+dy,z+i*.644,.029,.075,.022,dark,0,0,-a);
        box(tx+i*.644,3.691+dy,z+dx,.024,.075,.03,dark,a);
      }
      var now=new Date(), hour=(now.getUTCHours()+8)%12+now.getUTCMinutes()/60;
      [hour*pi/6,now.getUTCMinutes()*pi/30].forEach(function(t,j){
        var l=j?.27:.18;
        pole(tx,3.691,z+i*.665,tx+i*l*sin(t),3.691+l*cos(t),z+i*.665,.021,dark);
        pole(tx+i*.665,3.691,z,tx+i*.665,3.691+l*cos(t),z-i*l*sin(t),.021,dark);
      });
    }
    for(i=-1;i<=1;i+=2) {
      m.tri([tx-.83,4.43,z+i*.83],[tx+.83,4.43,z+i*.83],[tx,5.61,z],blue);
      m.tri([tx+i*.83,4.43,z-.83],[tx+i*.83,4.43,z+.83],[tx,5.61,z],'#30818b');
      for(k=-1;k<=1;k+=2)pole(tx+.83*i,4.43,z+.83*k,tx,5.61,z,.041,'#6ba6a3');
    }
    box(tx,4.41,z,1.65,.1,1.65,'#266679');
    pole(tx,5.46,z,tx,6.17,z,.025,'#623c29');
    ball(tx,5.69,z,.094,.094,.094,'#ffd35c');
    m.tri([tx,6.13,z],[tx,5.81,z],[tx+.8,6.035,z+.04],red);
    // Lanterns, porch, chimneystack, flower boxes.
    box(3.16,3.38,-1.87,.312,1.12,.34,'#b45535');
    box(3.16,3.95,-1.87,.44,.15,.43,trim);
    for(i=0;i<2;i++){
      var lx=i?.26:3.27;
      pole(lx,.38,.01,lx,2.12,.01,.049,oak);
      box(lx,1.96,.01,.14,.22,.14,'#ffe4a1');
      box(lx,2.1,.01,.24,.09,.24,trim);
      box(lx,.565,-.265,.79,.31,.47,'#b96a41');
      for(k=0;k<7;k++){
        ball(lx+k*.1-.3,.75,-.24,.15,.136,.16,'#438443',6);
        ball(lx+k*.1-.3,.87,-.137,.071,.069,.067,[red,'#ffe464',cream][k%3],5);
      }
    }
    // Waiting bench.
    for(i=0;i<4;i++){
      box(-1.07,.59,-.84+i*.09,1.34,.074,.076,'#bc6431');
      box(-1.07,.69+i*.09,-.89,1.34,.08,.071,'#cb7a40');
    }
    for(i=-1;i<=1;i+=2){
      box(-1.07+i*.54,.49,-.712,.056,.24,.34,dark);
      box(-1.07+i*.54,.8,-.91,.046,.505,.052,dark);
    }
    // Enamel platform marker, left luggage and the stationmaster's milk saucer.
    for(i=-1;i<=1;i+=2) pole(-1.07+i*.48,.38,-1.05,-1.07+i*.48,1.98,-1.05,.037,dark);
    box(-1.07,1.652,-1.049,1.27,.61,.095,blue);
    box(-1.07,1.667,-.992,1.18,.493,.03,white);
    box(-1.07,1.497,-.96,1.18,.089,.039,red);
    for(i=0;i<2;i++){
      x=-1.236+i*.292;
      box(x,1.838,-.955,.212,.042,.027,dark);
      box(x+.091,1.731,-.955,.04,.243,.027,dark);
    }
    box(-1.326,1.731,-.955,.043,.241,.027,dark);
    box(-1.236,1.622,-.955,.212,.04,.027,dark);
    box(-1.435,.762,-.649,.403,.274,.241,'#bf5834');
    box(-1.435,.939,-.649,.173,.067,.056,trim);
    for(i=-1;i<=1;i+=2)box(-1.435+i*.118,.762,-.649,.033,.283,.249,trim);
    pole(2.27,.38,-2.56,2.27,.454,-2.56,.121,red,12,.164);
    pole(2.27,.454,-2.56,2.27,.464,-2.56,.138,white,12);
  }

  function mill(m) {
    var t=m.tube,b=m.box;
    t(0,.25,0,0,3.44,0,.83,cream,14,.49);
    t(0,.27,0,0,.58,0,.86,'#c99976',14,.83);
    t(0,3.3,0,0,3.42,0,.75,trim,14);
    t(0,3.42,0,0,4.398,0,.75,'#d7442b',14,.075);
    t(0,4.36,0,0,4.55,0,.041,trim);
    m.ball(0,4.57,0,.092,.092,.092,'#ffc663');
    for(var i=-1;i<=1;i+=2){
      b(0,.826,i*.787,.54,.91,.098,oak);
      t(0,1.27,i*.704,0,1.27,i*.834,.271,oak,18);
      for(var k=-2;k<=2;k++) b(.098*k,.863,i*.839,.014,.881,.019,trim);
      m.ball(.157,.84,i*.88,.046,.046,.047,'#ffd66d',8);
      b(0,1.85,i*.686,.428,.065,.207,trim);
      b(i*.728,1.05,0,.101,.61,.405,oak);
      b(i*.744,1.05,0,.102,.49,.27,'#85bdc1');
      b(0,2.11,i*.631,.29,.43,.096,oak);
      b(0,2.11,i*.658,.21,.34,.073,'#42839b');
      b(i*.629,2.43,0,.14,.437,.29,oak);
      b(i*.658,2.43,0,.145,.339,.197,'#85bdc1');
    }
    t(0,3.085,.35,0,3.085,1,.117,dark);
  }
  function sails(m) {
    for(var i=0;i<4;i++) {
      var a=i*pi*.5, s=sin(a),c=cos(a);
      function plank(x,y,z,w,h,d,col){m.box(x*c-y*s,x*s+y*c,z,w,h,d,col,0,0,a);}
      plank(0,1.088,0,.082,2.27,.08,oak);
      plank(.202,1.474,-.018,.39,1.53,.05,white);
      plank(.4,1.474,0,.027,1.57,.066,oak);
      for(var k=0;k<7;k++)plank(.2,.73+k*.25,-.019,.428,.026,.099,oak);
      plank(.206,2.117,.024,.38,.176,.032,red);
    }
    m.tube(0,0,-.13,0,0,.18,.2,red,12,.153);
    m.tube(0,0,.18,0,0,.22,.08,cream);
  }

  function landscape(m) {
    var seed=712;
    function rand(){seed=seed*16807%2147483647;return seed/2147483647;}
    function pick(a){return a[Math.floor(rand()*a.length)];}
    var b=m.box,t=m.tube,ball=m.ball;
    var cliff=['#76665e','#7a7571','#5c6464','#87715b','#665a55','#96846c','#545555'];
    var leaves=['#689d34','#478742','#598e2e','#94b933','#78a523','#35814c'];
    var moss=['#9fbe34','#aecc43','#88ad33','#6e9d2d','#7dab30'];
    var i,j,k,x,y,z,r,a;
    // Asymmetric basalt columns, greenery and hanging roots.
    t(0,-3.62,0,0,-.09,0,1.19,'#766557',26,4.26);
    for(i=0;i<44;i++){
      a=i*2*pi/44;
      x=5.47*cos(a);z=3.75*sin(a);r=.51+rand()*.384;
      y=-1.17-rand()*1.23-.7*sin(a);
      t(x*.82,y,z*.76,x,-.114,z,r*.63,pick(cliff),6,r);
      t(x,-.32,z,x,rand()*.084,z,r*1.045,pick(moss),7,r);
      t(x*.45,y-1.07-rand()*.68,z*.45,x*.75,-.28,z*.78,r*.55,pick(cliff),5,r*1.56);
      for(j=0;j<6;j++) {
        var bx=x+rand()*.72-.36,bz=z+rand()*.72-.36;
        if(bz>.365 && bz<2.383)continue;
        ball(bx,.047,bz,.456,.15+rand()*.34,.4,pick(leaves),6);
        if(j%2)continue;
        for(k=0;k<2+rand()*5;k++){
          var h=.193-k*.013;
          ball(bx*1.13,-.131-k*.199,bz*1.15,h,.21,h,pick(leaves),5);
        }
      }
    }
    for(i=0;i<48;i++) {
      a=i*pi/24;
      m.tri([0,0,0],[5.57*cos(a+pi/24),0,3.83*sin(a+pi/24)],[5.57*cos(a),0,3.83*sin(a)],'#98b937');
    }
    for(i=0;i<1650;i++){
      x=rand()*11.44-5.72;z=rand()*8.1-4.05;
      if(x*x/31+z*z/16>1 || (z<2.36&&z>-2.78&&x>-4.61&&x<4.71) || (z>.31&&z<2.35))continue;
      r=.065+rand()*.14;
      m.tri([x-r,.007,z],[x,.008,z+r*1.27],[x+r,.007,z],pick(moss));
      for(k=-1;k<=1;k++)m.tri([x-.043,.002,z],[x+.04,.003,z+.045],[x+.073*k,r+rand()*.109,z+.03*k],pick(leaves));
      if(rand()<.58) {
        y=.14+rand()*.35;
        t(x,.02,z,x-.045,y,z,.014,'#62922b',3);
        r=.046+rand()*.052;
        ball(x-.045,y,z,r,r*.875,r*.883,pick(['#ffcb23','#ffb420','#ffdf2c',white,white,'#fd663b']),5);
      }
    }
    function tree(x,z,h,conifer) {
      t(x,-.03,z,x,h*.82,z,.16,trim,7,.06);
      if(conifer){
        for(var j=0;j<4;j++)t(x,h*(.23+j*.155),z,x,h*(.7+j*.143),z,h*(.285-j*.032),['#1a6553','#207752','#298757','#66aa49'][j],9,.01);
      } else {
        for(var k=0;k<10;k++){
          var a=k*2.4,y=h*(.65+k*.035),radius=h*(.195+rand()*.086);
          ball(x+cos(a)*h*.198,y,z+sin(a)*h*.153,radius,radius*1.17,radius,pick(leaves),8);
        }
      }
    }
    [[4.58,-1.56,3.55,1],[5.21,-.83,2.57,1],[3.84,-2.37,3.12,1],[-.58,-3.21,2.3,1],[-4.73,-.56,2.05,0],[-4.59,-1.74,2.9,1],[-3.39,-2.69,2.18,1],[3.87,2.55,1.89,0],[3.41,3.03,1.43,0],[-3.65,2.84,.5,0]].forEach(function(args){tree.apply(null,args);});
    for(i=-4;i<=4;i++) {
      x=i*.61;
      b(x,.32,3.45,.092,.661,.09,'#aa733e');
      if(i<4)[.243,.528].forEach(function(y){b(x+.304,y,3.465,.627,.073,.06,'#e7bf7b');});
    }
    for(i=0;i<24;i++){
      x=rand()*5.79-2.59;z=2.6+rand()*.69;y=.39+rand()*.41;
      t(x,0,z,x,y,z,.022,'#5f8f38',4);
      for(j=0;j<7;j++)ball(x+.105*sin(j*.898),y+.107*cos(j*.898),z,.063,.066,.03,'#ffbf17',4);
      ball(x,y,z+.01,.096,.102,.054,'#763f28',6);
      m.tri([x,y*.423,z],[x+.16,y*.6,z],[x+.24,y*.906,z-.06],'#30843b');
    }
  }

  function railway(m) {
    var b=m.box,t=m.tube,c=1.393;
    for(var i=-34;i<=34;i++) b(i*.415,.065,c,.2,.137,1.59,i%2?'#7b543a':'#9c7150');
    [-1,1].forEach(function(k){
      b(0,.139,c+.49*k,28.8,.119,.088,'#564644');
      b(0,.205,c+.49*k,28.8,.036,.102,'#b3bfba');
      for(var j=-1;j<=1;j+=2){
        b(j*9.46,-.155,c+k*.738,10.4,.265,.173,'#854333');
        b(j*9.46,-.26,c+k*.767,10.4,.075,.184,'#bc6242');
        b(j*9.46,-1.336,c+k*.78,10.4,.144,.158,'#8c3929');
        for(var i=4;i<=13;i++) {
          b((i+.5)*j,-.778,c+k*.78,.105,1.49,.112,'#bd5030',0,0,(i%2?1:-1)*.737);
          b(i*j,-.751,c+k*.8,.122,1.19,.133,'#84362b');
          if(k===1)b(i*j,-1.34,c,.103,.106,1.56,dark);
        }
      }
    });
    b(0,.018,c,10.33,.039,1.756,'#70665a');
    for(i=-2;i<=2;i++){
      var x=i*5.295-.01;
      if(!i || i===-2)continue;
      b(x,1.42,.172,.132,3.56,.13,'#594535');
      b(x,2.89,.97,.087,.087,1.932,dark);
      t(x,2.27,.191,x,2.89,1.02,.036,dark);
      b(x,2.71,c,.066,.358,.067,dark);
      b(x,2.89,.171,.282,.074,.59,oak);
      for(var d=-1;d<=1;d+=2)t(x,2.91,.163+d*.19,x,3.069,.163+d*.19,.059,'#b7ddcb');
    }
    b(2.65,2.589,c,15.88,.021,.021,dark);
    b(2.65,3.056,-.02,15.88,.025,.025,dark);
    function sag(n){return 3.06-.39*sin(n*pi/9);}
    for(i=-1;i<2;i++)for(var j=0;j<9;j++)
      t(i*5.295+j*.588,sag(j),.345,i*5.295+(j+1)*.588,sag(j+1),.345,.013,dark,4);
    t(-5.565,.12,2.5,-5.565,1.93,2.5,.064,dark);
    b(-5.565,1.81,2.5,.244,.785,.39,dark);
    for(i=-1;i<=1;i++) t(-5.70,1.804+i*.232,2.5,-5.43,1.804+i*.232,2.5,.099,[ '#5fc59a','#795841','#75312a'][i+1],10);
    for(i=0;i<4;i++)b(-5.565,.31+i*.29,2.5,.136,.128,.137,'#f7b929');
  }
  // A tucked-away black cat presides over the far side of the station.
  function keeper(m) {
    var p='#253046';
    m.ball(0,.29,0,.23,.31,.2,p,10);
    m.ball(0,.63,0,.285,.23,.21,p,10);
    for(var k=-1;k<=1;k+=2){
      m.tube(.146*k,.771,0,.225*k,1,-.03,.131,p,5,0);
      m.ball(.118*k,.655,-.192,.051,.055,.033,'#fff1af',8);
      m.ball(.111*k,.661,-.218,.018,.04,.016,p,6);
      m.ball(.117*k,.061,-.09,.092,.09,.156,cream,8);
    }
    m.tube(-.04,.18,.13,-.41,.27,.17,.059,p);
    m.tube(-.41,.27,.17,-.505,.49,.1,.056,p);
    m.tube(0,.388,0,0,.459,0,.215,red,12);
    m.ball(0,.389,-.217,.067,.063,.069,'#ffc663');
  }
  // The overnight bag and the portable set on it share one picking ID.
  function receiver(m,dial){
    var b=m.box,t=m.tube;
    b(0,.177,0,.74,.35,.4,oak);
    b(0,.25,0,.748,.028,.408,trim);
    for(var i=-1;i<=1;i+=2){
      b(i*.245,.177,0,.047,.36,.41,'#dfa758');
      b(i*.245,.213,.209,.073,.083,.018,cream);
      b(i*.205,.4,0,.055,.09,.125,dark);
      b(i*.177,.787,0,.027,.157,.037,trim);
    }
    b(0,.862,0,.381,.036,.042,trim);
    b(0,.583,0,.649,.369,.212,red);
    b(0,.583,.111,.607,.329,.018,cream);
    t(-.138,.58,.119,-.138,.58,.133,.134,blue,20);
    for(i=-4;i<=4;i++)b(-.138,.58+i*.027,.136,2*Math.sqrt(.016-i*i*.000729),.01,.01,cream);
    b(.149,.659,.126,.249,.085,.017,dark);
    b(.149,.659,.135,.225,.058,.01,'#ffe4a1');
    for(i=-4;i<=4;i++)b(.149+i*.022,.675,.142,.006,.022,.005,trim);
    b(.149+((dial?dial.frequency:102.4)-96)*.011,.66,.143,.009,.064,.007,red);
    t(.013,.733,.119,.013,.733,.134,.015,dial&&dial.active?'#ff6448':trim,8);
    [.085,.212].forEach(function(x){
      t(x,.521,.12,x,.521,.157,.046,dark,12);
      b(x-.008,.541,.16,.008,.029,.009,cream,0,0,.36);
    });
    t(-.235,.762,-.041,-.425,1.112,-.041,.011,dark,6);
    t(-.425,1.112,-.041,-.557,1.36,-.041,.007,white,6);
    m.ball(-.557,1.36,-.041,.02,.02,.02,red,6);
  }
  window.CloudlineWorld=function(add){
    add('earth',landscape);
    add('bridge',railway);
    add('journal',station);
    add('fm',receiver,-3.65,.377,-.428,0,-.57);
    add('projects',mill,-2.84,.12,-1.837,0,-.39,0);
    add('rotor',sails,-3.21,3.205,-.94,0,-.39,.44);
    add('about',keeper,1.76,.38,-2.58);
    add('train',window.CloudlineTrain,-.81,.223,1.393);
  };
})();
