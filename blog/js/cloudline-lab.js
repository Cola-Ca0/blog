/* Relay 08 · all heights relative to the original station's rail bed. */
(function () {
  'use strict';
  var pi=Math.PI,sin=Math.sin,cos=Math.cos;
  var core='#101c35',ink='#1c2949',slate='#3c5375',edge='#627ca4',ice='#abc6dd',ivory='#d2dfed';
  var cyan='#65fff1',blue='#24dffa',pink='#ff699a',iris='#819aff',lilac='#bc8cff',white='#edfaff',orange='#ffb553';
  function line(m,a,b,r,c,s){m.tube(a[0],a[1],a[2],b[0],b[1],b[2],r,c,s||5);}
  function ring(m,x,y,z,r,w,color,n,tilt){
    var prev;
    for(var j=0;j<=n;j++){
      var a=2*pi*j/n;
      var q=[x+cos(a)*r,y+sin(a)*r*sin(tilt||0),z+sin(a)*r*cos(tilt||0)];
      if(j)line(m,prev,q,w,color,4);
      prev=q;
    }
  }
  function print(m,str,x,y,z,u,c){
    var glyphs={
      '0':['1111','1001','1001','1001','1111'], '8':['1111','1001','1111','1001','1111'],
      'L':['1000','1000','1000','1000','1111'], 'A':['0110','1001','1111','1001','1001'],
      'B':['1110','1001','1110','1001','1110'],'/':['0001','0001','0010','0100','0100']
    };
    str.split('').forEach(function(g,i){
      glyphs[g].forEach(function(row,k){
        for(var j=0;j<4;j++)if(row[j]==='1')m.box(x+(i*5+j)*u,y+(2-k)*u,z,u*.92,u*.92,u*.25,c);
      });
    });
  }
  function frame(m){
    var box=m.box,t=m.tube,j,k;
    // Magnetic lift rings and the cradle for the rail bed.
    box(0,-.22,-1.37,10.48,.54,7.52,ink);
    box(0,-.549,-1.37,10.01,.14,7.09,edge);
    box(0,-.658,-1.37,9.6,.101,6.75,cyan);
    box(0,-.815,-1.37,9.43,.237,6.64,core);
    box(0,-1.034,-1.37,8.34,.26,6.2,slate);
    for(j=-4;j<=4;j++) {
      box(j*1.082,-.265,2.403,1.032,.424,.128,slate);
      for(k=0;k<4;k++)box(j*1.082-.3+.2*k,-.285,2.481,.082,.256,.029,ink,0,0,-.35);
      if(j%2===0)box(j*1.082,-.071,2.47,.775,.043,.076,j?blue:orange);
    }
    [-1,1].forEach(function(s){
      [-3.58,.99].forEach(function(z){
        var x=s*3.66;
        t(x,-1.52,z,x,-.815,z,.64,core,12,.849);
        t(x,-1.74,z,x,-1.518,z,.48,edge,12,.68);
        t(x,-1.82,z,x,-1.72,z,.49,blue,12);
        t(x,-1.963,z,x,-1.78,z,.362,ink,12,.476);
        t(x,-2.012,z,x,-1.953,z,.284,cyan,12);
        ring(m,x,-1.37,z,.716,.04,iris,24);
      });
      for(j=0;j<8;j++)box(s*5.23,-.235,1.826-j*.899,.151,.384,.749,j%3?slate:edge);
      box(s*5.32,-.221,-1.3,.028,.041,6.32,blue);
      for(j=0;j<4;j++)box(s*4.979,.58,-.85-j*1.18,.214,.84,1.128,slate);
      for(j=0;j<5;j++){
        var z=-.35-j*1.11;
        box(s*4.966,1.594,z,.069,.795,.069,edge);
        box(s*4.966,1.977,z,.082,.057,.082,orange);
      }
      [1.58,1.92].forEach(function(y){box(s*4.966,y,-2.565,.052,.058,4.52,ice);});
    });
    [[0,-3.25,10,4.18],[-4.168,-.635,1.664,1.05],[1.923,-.635,6.154,1.05]].forEach(function(part){
      var x=part[0],z=part[1],w=part[2],d=part[3];
      box(x,.54,z,w,1.05,d,ink);
      box(x,1.096,z,w+.06,.113,d+.06,edge);
      box(x,1.13,z,w,.118,d,ink);
    });
    for(j=-4;j<=4;j++)for(k=0;k<5;k++){
      if(!k && (j===-2||j===-3))continue;
      box(j*1.10,1.202,-.645-k*1.037,1.075,.056,1.015,(k+j)%2?'#344667':'#384e71');
    }
    box(0,.221,.115,10.185,.333,.724,slate);
    box(0,.377,.454,10.225,.066,.128,ice);
    for(j=-13;j<=13;j++) box(j*.377,.42,.428,.339,.035,.083,j%4?orange:ink);
    for(j=0;j<7;j++){
      box(-2.322,.276+j*.0615,.313-j*.217,1.994,.51+j*.123,.236,edge);
      box(-2.322,.531+j*.123,.407-j*.217,1.852,.032,.048,j%3?ice:cyan);
    }
    for(j=-1;j<=1;j+=2){
      var pos=-2.322+j*.96;
      t(pos,.392,.328,pos,1.325,.328,.043,slate);
      t(pos,1.33,.328,pos,2.07,-1.02,.037,ice);
      t(pos,1.18,-1.02,pos,2.07,-1.02,.043,slate);
    }
    // Open glazing frames the skyline and the enamel laboratory sign.
    box(0,1.802,-5.173,10.074,1.194,.255,ink);
    box(0,2.406,-5.163,10.174,.113,.41,edge);
    box(0,2.479,-5.163,10.135,.044,.336,cyan);
    for(j=-2;j<=2;j++){
      var x=j*2.435;
      box(x,3.664,-5.17,.207,4.922,.296,slate);
      box(x,4.32,-5.076,.059,3.09,.174,j%2?iris:cyan);
      box(x,5.886,-5.157,.364,.381,.489,edge);
      if(j!==2){
        box(x+1.22,3.284,-5.201,2.39,.052,.105,slate);
        box(x+1.22,5.31,-5.201,2.395,.049,.103,slate);
        t(x,4.76,-5.161,x+.79,5.954,-5.161,.061,edge);
      }
    }
    box(0,6.081,-5.164,10.32,.287,.53,ink);
    box(0,6.254,-5.169,10.31,.073,.528,edge);
    box(0,5.925,-5.126,10.131,.069,.598,blue);
    for(j=-2;j<=2;j++)box(j*2.20,6.099,-4.881,1.87,.047,.039,j%2?pink:iris);
    box(-1.68,5.212,-4.905,4.263,1.013,.18,core);
    box(-1.68,5.212,-4.789,4.129,.882,.077,slate);
    box(-1.68,5.212,-4.729,4.04,.802,.059,core);
    print(m,'LAB',-3.359,5.213,-4.68,.116,cyan);
    print(m,'/',-1.551,5.213,-4.68,.116,iris);
    print(m,'08',-.825,5.213,-4.68,.116,white);
    // Exterior pipes, louvres and maintenance ladder.
    for(j=-3;j<=3;j++){
      box(j*1.29,1.72,-5.383,1.186,.967,.166,slate);
      for(k=0;k<5;k++)box(j*1.29,1.414+k*.151,-5.477,1.032,.064,.075,core);
    }
    for(j=0;j<3;j++){
      t(-4.87,.119+.224*j,-5.337,4.87,.119+.224*j,-5.337,.094,j===1?'#ac6a55':edge);
      for(k=-3;k<=3;k++)t(k*1.34,.119+.224*j,-5.337,k*1.34+.115,.119+.224*j,-5.337,.115,ink);
    }
    [-.246,.246].forEach(function(n){t(3.71+n,.11,-5.61,3.71+n,6.611,-5.61,.039,ice);});
    for(j=0;j<19;j++)t(3.461,.316+j*.337,-5.61,3.96,.316+j*.337,-5.61,.03,edge);
    [4.71,4.21,-4.76].forEach(function(x,i){
      var h=[8.444,7.77,7.162][i];
      t(x,6.22,-5.163,x,h,-5.163,.061,slate,8,.032);
      t(x,6.22,-5.163,x,6.651,-5.163,.129,edge);
      m.ball(x,h,-5.163,.069,.089,.069,pink);
      if(i<2)for(j=0;j<3;j++)box(x,6.982+.27*j,-5.154,.489-j*.063,.043,.037,ice);
    });
  }
  function cabinets(m){
    var b=m.box,t=m.tube,i,j,k;
    for(i=0;i<3;i++){
      var z=-4.192+i*1.368;
      b(4.183,3.18,z,1.365,3.892,1.324,ink);
      b(4.183,5.166,z,1.411,.123,1.357,edge);
      b(3.483,3.191,z,.087,3.746,1.197,core);
      b(4.824,3.149,z,.085,3.555,1.198,slate);
      for(k=-1;k<=1;k+=2){
        b(3.45,3.179,z+k*.607,.129,3.808,.074,edge);
        b(3.37,3.179,z+k*.607,.021,3.6,.027,i===2?lilac:blue);
      }
      for(j=0;j<10;j++){
        var y=1.611+j*.326;
        b(3.385,y,z,.176,.282,1.01,[slate,ink,slate][i]);
        b(3.281,y,z-.16,.038,.197,.581,core);
        for(k=0;k<7;k++)b(3.251,y,z-.39+.072*k,.023,.148,.036,'#425579');
        for(k=0;k<3;k++)b(3.277,y+.048,z+.217+k*.079,.076,.041,.046,[(j+k)%3?cyan:orange,blue,pink,iris][(i+j+k)%4]);
        b(3.268,y-.047,z+.291,.05,.036,.247,j%4?edge:cyan);
        b(4.881,y,z,.052,.089,.971,core);
      }
      b(3.378,4.879,z,.096,.086,.871,[iris,cyan,orange][i]);
      for(k=0;k<6;k++)b(4.24,5.243,z-.366+k*.145,.853,.049,.051,core);
    }
    b(4.184,3.235,-.741,1.217,3.468,.062,slate);
    for(k=0;k<2;k++){
      var h=2.424+k*1.4;
      t(4.184,h,-.725,4.184,h,-.626,.507,core,24);
      ring(m,4.184,h,-.612,.445,.025,k?cyan:iris,28,pi/2);
      t(4.184,h,-.65,4.184,h,-.548,.101,edge,16);
      for(j=0;j<7;j++){
        var a=pi*2*j/7;
        b(4.184+.245*cos(a),h+.245*sin(a),-.589,.337,.13,.039,edge,0,0,a+.346);
      }
    }
  }

  function receiver(m){
    var t=m.tube;
    t(0,-.229,0,0,-.04,0,.289,ink);
    var last;
    for(var i=0;i<=32;i++){
      var a=i*2*pi/32, v=[1.272*cos(a),1.272*sin(a),.423],u=[.73*cos(a),.73*sin(a),.104];
      if(i){
        m.quad(last.v,v,u,last.u,i%2?ice:ivory);
        m.tri([0,0,0],last.u,u,ice);
        line(m,last.v,v,.042,edge);
        if(i%4===0)line(m,[0,0,-.051],last.v,.038,slate);
        if(i%8===0)line(m,v,[0,0,1.068],.019,edge);
      }
      last={u:u,v:v};
    }
    ring(m,0,0,.432,1.267,.025,cyan,32,pi/2);
    t(0,0,.933,0,0,1.238,.129,slate);
    t(0,0,1.228,0,0,1.334,.098,pink);
  }
  function projector(m){
    var t=m.tube;
    [[.11,1.27,ink],[.09,1.21,edge],[.045,1.206,cyan],[.235,1.166,core],[.103,1.205,slate],
      [.042,1.012,blue],[.026,.88,ink],[.026,.706,cyan],[.026,.55,core],[.05,.344,white]].reduce(function(y,v){
        t(0,y,0,0,y+v[0],0,v[1],v[2],40);return y+v[0];
    },0);
    for(var j=0;j<24;j++){
      var a=j*pi/12;
      m.box(1.169*cos(a),.36,1.169*sin(a),.033,.158,.067,j%3?slate:iris,0,-a,0);
    }
    ring(m,0,.966,0,.455,.015,cyan,32);
    ring(m,0,1.077,0,.72,.012,blue,40);
  }
  // Geodesic display with dotted continents, meridians and orbital tracks.
  function atlas(m){
    var R=1.23;
    function geo(lon,lat,s){
      var a=pi*lon/180,b=pi*lat/180,r=s||R;
      return [sin(a)*cos(b)*r,sin(b)*r,cos(a)*cos(b)*r];
    }
    var lands=[
      [[-16,36],[8,39],[37,30],[43,12],[53,10],[39,-12],[30,-34],[16,-35],[9,-6],[-15,6]],
      [[-9,36],[0,56],[26,70],[90,76],[174,64],[154,50],[129,51],[115,28],[104,9],[88,21],[77,7],[63,24],[40,33],[27,41]],
      [[116,-18],[143,-12],[155,-27],[146,-39],[116,-32]],
      [[-164,66],[-122,73],[-90,62],[-60,52],[-80,29],[-90,14],[-119,34],[-136,52]],
      [[-82,8],[-60,11],[-33,-8],[-52,-32],[-69,-56],[-75,-18]],
      [[-59,61],[-70,77],[-27,81],[-18,71]],[[121,10],[100,2],[120,-9],[144,-3]]
    ];
    function solid(lon,lat){
      return lands.some(function(region){
        var inner=false;
        region.forEach(function(p,j){
          var q=region[(j+1)%region.length];
          if((p[1]>lat)!==(q[1]>lat)&&lon<(q[0]-p[0])*(lat-p[1])/(q[1]-p[1])+p[0])inner=!inner;
        });
        return inner;
      });
    }
    m.ball(0,0,0,1.221,1.221,1.221,'#1759a0',48);
    for(var lon=-180;lon<180;lon+=30){
      for(var lat=-90;lat<90;lat+=10)line(m,geo(lon,lat),geo(lon,lat+10),.008,blue,3);
    }
    for(lat=-60;lat<=60;lat+=30)ring(m,0,R*sin(lat*pi/180),0,R*cos(lat*pi/180),.008,blue,42);
    for(lat=-75;lat<85;lat+=4.8){
      for(lon=-180;lon<180;lon+=5/Math.cos(lat*pi/180)){
        if(solid(lon,lat)){
          var p=geo(lon,lat,1.236);
          m.box(p[0],p[1],p[2],.064,.065,.048,cyan,-lat*pi/180,lon*pi/180);
        }
      }
    }
    ring(m,0,0,0,1.452,.014,lilac,54,.41);
    ring(m,0,0,0,1.539,.012,blue,54,-.74);
    for(var k=0;k<8;k++){
      var a=k*pi/4;
      m.ball(1.452*cos(a),1.452*sin(a)*sin(.41),1.452*sin(a)*cos(.41),.063,.063,.063,k%2?pink:white,6);
    }
  }
  // A repeating length of track moves under the car as the camera follows it.
  function span(m){
    var b=m.box,i;
    [-1,1].forEach(function(k){
      b(0,.139,1.393+.49*k,34,.119,.088,slate);
      b(0,.205,1.393+.49*k,34,.036,.102,ice);
      b(0,-.189,1.393+k*.734,34,.304,.175,ink);
      b(0,-.122,1.393+k*.834,34,.044,.038,blue);
      b(0,-.95,1.393+k*.733,34,.123,.13,slate);
      for(i=-16;i<=16;i++)b(i+.5,-.596,1.393+k*.724,.11,1.195,.113,edge,0,0,i%2?.94:-.94);
    });
    for(i=-40;i<=40;i++)b(i*.4,.065,1.393,.18,.137,1.59,i%3?slate:edge);
  }
  // A printed copy of Graphite on the side of the console.
  function graphite(m){
    var b=m.box, t=m.tube, paper='#fff0c8', binding='#17213b', light='#65fff1';
    b(.14,-.032,-.018,.91,.065,.392,binding);
    b(.11,-.081,.013,.72,.025,.262,'#536e89');
    b(0,.354,-.064,.49,.664,.025,binding);
    b(0,.353,-.022,.478,.65,.067,paper);
    b(0,.354,.021,.49,.664,.02,'#215655');
    b(-.234,.354,-.014,.031,.664,.097,binding);
    b(-.198,.354,.036,.008,.664,.009,'#afdbd2');
    b(.152,.64,.04,.046,.104,.019,'#ffb553');
    b(0,.032,.032,.542,.059,.065,binding);
    b(0,.031,.067,.475,.013,.008,light);
    // A broken orbital ring forms the G on the front.
    for(var i=0;i<25;i++){
      var a=.685+.224*i,c=a+.224;
      t(.018+.122*Math.cos(a),.412+.142*Math.sin(a),.043,.018+.122*Math.cos(c),.412+.142*Math.sin(c),.043,.019,paper,6);
    }
    b(.094,.407,.043,.122,.035,.03,paper);
    b(.139,.361,.043,.035,.103,.03,paper);
    b(.016,.177,.037,.298,.014,.007,light);
    b(.016,.134,.037,.191,.01,.007,paper);
  }
  window.CloudlineLab=function(add){
    add('hull',frame);
    add('dish',receiver,-3.12,6.74,-5.08,-.756,-1.138);
    add('base',projector,1.453,1.23,-1.814);
    add('atlas',atlas,1.453,3.83,-1.814);
    add('hash',window.CloudlineDesk,-1.775,1.23,-3.35);
    if(document.querySelector('#cl-discover a'))add('issue',graphite,-4.08,2.211,-2.84,0,.115);
    add('racks',cabinets);
    add('span',span);
  };
})();
