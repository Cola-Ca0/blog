/* Cloudline · 实验室工位。局部 +Z 朝座椅，Y=0 为地面。 */
window.CloudlineDesk = function (m) {
  'use strict';
  var pi = Math.PI, tau = pi * 2, sin = Math.sin, cos = Math.cos, sides = [-1, 1];
  var navy = '#17213b', ink = '#10172e', slate = '#334363', steel = '#536e89';
  var trim = '#7795ad', pearl = '#e8ebdf', shell = '#afc3cf', teal = '#286377';
  var mint = '#65fff1', cyan = '#24dffa', iris = '#819aff', rose = '#ff699a';
  var amber = '#ffb553', ice = '#edfaff', lilac = '#bc8cff';
  var box = m.box, tube = m.tube, ball = m.ball;

  function quad(a, b, c, d, col) {
    m.tri(a, b, c, col);
    m.tri(a, c, d, col);
  }

  // 倒角台面与各类薄机壳。截面沿 XZ 平面顺时针绕行。
  function deck(x, y, z, width, depth, thick, cut, top, edge) {
    var a = width/2, b = depth/2;
    var path = [[-a+cut,-b],[a-cut,-b],[a,-b+cut],[a,b-cut],
                [a-cut,b],[-a+cut,b],[-a,b-cut],[-a,-b+cut]];
    function at(p, h) { return [x+p[0], y+h, z+p[1]]; }
    path.forEach(function (p, i) {
      var next = path[(i+1)%path.length];
      m.tri([x,y,z], at(next,0), at(p,0), top);
      quad(at(p,-thick), at(p,0), at(next,0), at(next,-thick), edge);
      m.tri([x,y-thick,z], at(p,-thick), at(next,-thick), edge);
    });
  }
  function wire(points, r, col) {
    for (var i=1; i<points.length; i++) {
      var a = points[i-1], b = points[i];
      tube(a[0],a[1],a[2], b[0],b[1],b[2], r,col,6);
    }
  }

  // 钛合金桌架、理线槽和升降控制器。
  deck(0,.98,0, 4.35,1.52,.082,.136, '#425a73',slate);
  deck(0,.898,0, 4.29,1.46,.058,.12, navy,ink);
  sides.forEach(function (s) {
    var x = 1.974*s;
    deck(x,.064,0, .232,1.268,.064,.048, steel,navy);
    box(x,.323,-.156, .16,.522,.308, slate);
    box(x,.694,-.156, .129,.292,.26, trim);
    box(x,.566,-.156, .177,.066,.329, teal);
    box(x,.574,.013, .142,.015,.014, cyan);
    box(x,.806,-.02, .209,.079,1.073, navy);
    box(s*1.332,.94,.762, 1.373,.015,.008, cyan);
    box(s*.601,.94,.762, .048,.015,.008, ice);
    box(s*2.176,.94,-.147, .008,.015,.925, cyan);
    box(x,.032,.637, .121,.017,.011, iris);
  });
  box(0,.733,-.47, 4.017,.166,.166, navy);
  box(0,.797,-.589, 3.808,.104,.111, slate);
  box(-.625,.854,.684, .396,.079,.106, steel);
  box(-.68,.855,.741, .19,.045,.012, ink);
  for (var k=0; k<3; k++) box(-.739+.058*k,.855,.75, .041,.014,.009, mint);
  box(-.506,.856,.741, .085,.022,.012, amber);
  wire([[-1.63,.477,-.464],[-1.68,.391,-.661],[-1.52,.292,-.728],
    [-1.301,.321,-.729],[-1.12,.681,-.61],[-1.037,.776,-.591]],.023,ink);
  wire([[.021,.77,-.611],[.004,.62,-.712],[-.26,.564,-.713],
    [-.563,.62,-.674],[-.727,.745,-.566]],.014,teal);

  // 左侧机箱。双环扇叶与侧面玻璃中的光导。
  function tower() {
    var x = -1.489;
    deck(x,.763,.012, .674,1.003,.706,.053, shell,slate);
    box(x,.405,.525, .562,.664,.037, ink);
    box(x-.32,.407,.269, .037,.712,.443, shell);
    box(x+.32,.407,.269, .037,.712,.443, shell);
    box(x-.34,.4,-.031, .028,.565,.804, navy);
    box(x-.357,.438,-.086, .012,.304,.393, teal);
    box(x-.365,.438,-.086, .011,.213,.315, slate);
    for (var i=0; i<3; i++) box(x-.376,.41,.183+i*.054, .014,.338,.021, [iris,lilac,cyan][i]);
    box(x-.363,.195,-.015, .026,.073,.69, steel);
    box(x-.377,.197,-.015, .007,.012,.53, mint);
    [.248,.559].forEach(function (y,index) {
      tube(x,y,.539, x,y,.558, .147,steel,20);
      tube(x,y,.559, x,y,.564, .133,ink,20);
      function p(a,r,z) { return [x+cos(a)*r,y+sin(a)*r,z]; }
      for (var j=0; j<24; j++) {
        var a = j*tau/24, b = a+tau/24;
        quad(p(a,.121,.569), p(a,.134,.569), p(b,.134,.569), p(b,.121,.569),
          [cyan,iris,lilac][(Math.floor(j/8)+index)%3]);
        if (j%3===0) quad(p(a,.026,.568),p(a+.19,.107,.568),p(a+.61,.107,.568),p(a+.41,.027,.568),teal);
      }
      tube(x,y,.566,x,y,.578,.035,trim,10);
    });
    for (var s=-1; s<=1; s+=2) box(x+s*.233,.032,0, .103,.064,.803, ink);
  }
  tower();

  // 屏幕采用局部二维坐标。图表与字符是少量三角面，不依赖字体、贴图或 DOM。
  function monitor(side) {
    var cx = side*1.57, cy = 2.02, cz = side ? -.18 : -.38;
    var yaw = -side*.365, tilt = -.081, w = side ? 1.122 : 2.035, h = 1.207;
    function point(x,y,d) {
      var z = y*sin(tilt) + d*cos(tilt);
      return [cx+x*cos(yaw)+z*sin(yaw), cy+y*cos(tilt)-d*sin(tilt), cz-x*sin(yaw)+z*cos(yaw)];
    }
    function part(x,y,z,a,b,c,color) {
      var p = point(x,y,z);
      box(p[0],p[1],p[2],a,b,c,color,tilt,yaw);
    }
    function rect(x,y,a,b,color,d) {
      var l=x-a/2, r=x+a/2, t=y+b/2, v=y-b/2;
      d = d || .063;
      quad(point(l,v,d),point(r,v,d),point(r,t,d),point(l,t,d),color);
    }
    function stroke(x,y,u,v,r,color,d) {
      var dx = u-x, dy = v-y, scale = r/(2*Math.hypot(dx,dy));
      var a = -dy*scale, b = dx*scale;
      d = d || .068;
      quad(point(x-a,y-b,d),point(u-a,v-b,d),point(u+a,v+b,d),point(x+a,y+b,d),color);
    }
    function arc(x,y,r,start,sweep,weight,color,d) {
      var count = Math.max(3,Math.ceil(Math.abs(sweep)*r*26));
      for (var i=0;i<count;i++) {
        var a = start+sweep*i/count, b = a+sweep/count;
        stroke(x+cos(a)*r,y+sin(a)*r,x+cos(b)*r,y+sin(b)*r,weight,color,d);
      }
    }
    function chart(x,y,width,height,values,col) {
      for (var i=1;i<values.length;i++) {
        var step = width/(values.length-1);
        stroke(x+(i-1)*step,y+values[i-1]*height,x+i*step,y+values[i]*height,.012,col,.077);
      }
    }
    function bars(x,y,step,heights) {
      heights.forEach(function (v,i) {
        rect(x+step*i,y+v/2,step*.65,v,i%4===1 ? iris : cyan,.071);
        rect(x+step*i,y+v+.012,step*.65,.008,i%3===1 ? amber : mint,.074);
      });
    }
    function tokens(x,y,n,width) {
      for (var i=0;i<n;i++) {
        var a = x + [0,.061,.12,.061,.061,0,0][i%7], row = y-i*.052;
        rect(x-.033,row,.018,.017,steel);
        for (var j=0;j<2+(i%3);j++) {
          var length = Math.min(.047+((i*7+j*5)%9)*.02,x+width-a);
          if(length<.02)break;
          rect(a+length/2,row,length,.015,[cyan,trim,lilac,steel,rose,mint,iris][(i*2+j)%7],.067);
          a += length+.023;
        }
      }
    }

    // 机壳与由背架引出的讯号线。
    part(0,0,-.016,w,h,.094,steel);
    part(0,0,.029,w-.018,h-.021,.039,ink);
    part(0,-.015,-.089,w*.53,.607,.069,slate);
    part(0,-.573,.05,w-.03,.044,.011,slate);
    part(w*.372,-.57,.06,.094,.012,.009,mint);
    part(0,.006,.052,w-.073,h-.108,.009,'#102443');
    part(0,.603,-.011,w-.083,.012,.04,shell);
    var pole = side ? side*1.418 : 0;
    deck(pole,1.015,-.484, side ? .452 : .646,.378,.035,.068,steel,navy);
    box(pole,1.45,-.574, .109,.878,.106,slate);
    box(pole,1.165,-.516, .022,.166,.012,iris);
    tube(pole,1.866,-.573,cx,2.001,cz-.103,.062,steel,8);
    wire([[cx,1.791,cz-.12],[cx-side*.099,1.449,cz-.21],[pole-.095,1.113,-.532],
          [pole-.072,1.021,-.706],[pole+.08,1.004,-.78],[pole+.108,.768,-.624]],.013,ink);

    var left = -w*.5+.08, right = -left;
    rect(0,.489,w-.099,.08,'#23415b',.059);
    [rose,amber,mint].forEach(function(c,i){rect(left+.044*i,.49,.021,.023,c);});
    rect(left+.249,.49,.132,.015,trim);
    rect(right-.057,.49,.098,.014,cyan);
    for (var line=-4;line<=4;line++) rect(0,line*.107-.041,w-.143,.004,'#235273',.06);
    var columns = side ? 10 : 18;
    for (var i=0;i<=columns;i++) rect(left+i*(right-left)/columns,-.04,.004,.938,'#235273',.06);

    if (!side) {
      // 中央屏：倾斜的地球经纬网、跨轨链接与弧形仪表。
      var gx=-.118, gy=-.023, radius=.353;
      function globe(a,b) {
        var u = radius*cos(b)*sin(a), v = radius*sin(b);
        return [gx+u*.94-v*.341, gy+u*.341+v*.94];
      }
      for (var l=-3;l<=3;l++) {
        var p = globe(l*.373,-pi/2);
        for (var j=1;j<=14;j++) {
          var q = globe(l*.373,-pi/2+pi*j/14);
          stroke(p[0],p[1],q[0],q[1],.006,l%2===0 ? cyan : '#3291ad',.068);
          p=q;
        }
        var r=radius*cos(l*.375), v=radius*sin(l*.375);
        stroke(gx-r*.94-v*.341,gy-r*.341+v*.94,gx+r*.94-v*.341,gy+r*.341+v*.94,
          .006,l===0 ? mint : '#43abc6',.069);
      }
      arc(gx,gy,radius,0,tau,.012,mint,.071);
      arc(gx,gy,.392,-.973,1.666,.012,iris,.073);
      arc(gx,gy,.396,2.201,1.753,.013,lilac,.073);
      for (var t=0;t<40;t++) {
        var a=t*tau/40, b=a+tau/40;
        stroke(gx+.508*cos(a),gy+.203*cos(a)+.09*sin(a),
               gx+.508*cos(b),gy+.203*cos(b)+.09*sin(b),.008,t<20 ? amber : rose,.077);
      }
      [[-.38,-.056],[.24,.132],[-.2,.218],[.028,-.238]].forEach(function(node,i){
        rect(node[0],node[1],.044,.044,i===1 ? amber : ice,.081);
      });
      tokens(-.864,.369,7,.258);
      bars(-.886,-.436,.042,[.111,.138,.098,.223,.17,.203,.151,.088]);
      arc(.682,.192,.123,-.856,4.932,.032,cyan,.071);
      arc(.682,.192,.122,4.215,.923,.032,rose,.071);
      rect(.682,.192,.08,.019,ice);
      [mint,cyan,iris].forEach(function(col,index){
        rect(.675,-.02-index*.054,.399,.021,teal);
        var width=[.31,.25,.361][index];
        rect(.476+width/2,-.02-index*.054,width,.021,col,.067);
      });
      chart(.415,-.409,.48,.193,[.2,.6,.35,.46,.28,.84,.7,.8,.33,.922,.73],rose);
      chart(.415,-.422,.48,.139,[.4,.23,.26,.7,.54,.15,.35,.23,.74,.54,.65],cyan);
      part(0,.645,-.015,.278,.084,.104,navy);
      part(0,.646,.041,.098,.053,.012,teal);
      part(.088,.649,.04,.021,.021,.011,mint);
    } else if (side<0) {
      rect(-.226,.36,.405,.025,mint);
      tokens(-.408,.282,10,.721);
      rect(0,-.267,.918,.012,teal);
      stroke(-.422,-.321,-.368,-.362,.017,cyan);
      stroke(-.368,-.362,-.422,-.401,.017,cyan);
      rect(-.274,-.403,.11,.014,ice);
      bars(.072,-.437,.048,[.045,.074,.022,.083,.108,.057,.064,.093]);
    } else {
      var dots = [[-.412,.138],[-.267,.347],[-.193,.042],[.02,.208],[.2,.38],[.37,.156],[.172,.016]];
      [[0,1],[0,2],[1,3],[2,3],[3,4],[4,5],[5,6],[3,6],[2,6]].forEach(function(link){
        var a=dots[link[0]], b=dots[link[1]];
        stroke(a[0],a[1],b[0],b[1],.009,iris);
      });
      dots.forEach(function(p,i){
        arc(p[0],p[1],i===3 ? .067 : .036,0,tau,.013,i===3 ? rose : cyan,.071);
        rect(p[0],p[1],.028,.028,i===3 ? amber : ice,.073);
      });
      rect(0,-.103,.922,.011,steel);
      chart(-.453,-.266,.892,.101,[.12,.21,.76,.58,.99,.27,.21,.53,.33,.97,.23,.4,.81],mint);
      bars(-.43,-.47,.055,[.04,.055,.091,.067,.11,.093,.024,.058,.076,.132,.117,.086,.036,.073,.038,.076]);
    }
  }
  monitor(0);
  sides.forEach(monitor);

  // 键盘采用错列键距，每个键帽是独立的削角棱台。
  function inputs() {
    deck(.132,.992,.362,2.019,.69,.012,.06,navy,teal);
    box(.132,.995,.685,1.854,.004,.007,iris);
    deck(-.11,1.032,.38,1.388,.493,.04,.041,teal,shell);
    deck(-.11,1.04,.38,1.357,.45,.008,.021,ink,cyan);
    var rows = [[1,1,1,1,1,1,1,1,1,1,1,1,1,2],
                [1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5],
                [1.75,1,1,1,1,1,1,1,1,1,1,1,2.25],
                [2.25,1,1,1,1,1,1,1,1,1,1,2.75],
                [1.25,1.25,1.25,6.25,1,1,1,1,1]];
    rows.forEach(function(row,j) {
      var x=-.7475, y=1.074+(4-j)*.0035, z=.214+.083*j;
      row.forEach(function(width,i){
        var a = width*.085/2, u = x+a, r=a-.005;
        var col = width>1.2 || j===4 ? steel : shell;
        if (i===0 && j===0) col=rose;
        if (i===row.length-1 && j===2) col=amber;
        if (j===4 && i>=6) col=iris;
        if (width>5) col=pearl;
        var pts=[[-1,-1],[1,-1],[1,1],[-1,1]];
        var lo=pts.map(function(p){return [u+r*p[0],1.04,z+.038*p[1]];});
        var hi=pts.map(function(p){return [u+(r-.008)*p[0],y,z+.03*p[1]];});
        quad(hi[0],hi[3],hi[2],hi[1],col);
        for(var n=0;n<4;n++) {
          var next=(n+1)%4;
          quad(lo[n],hi[n],hi[next],lo[next],trim);
        }
        if(width<2)quad([u-.011,y+.001,z-.01],[u-.011,y+.001,z+.001],
          [u+.01,y+.001,z+.001],[u+.01,y+.001,z-.01],navy);
        x+=2*a;
      });
    });
    box(-.103,1.018,.629,.37,.009,.005,mint);
    wire([[-.227,1.016,.142],[-.236,1.013,.077],[-.068,1.001,-.024],
          [-.068,.996,-.155],[.018,.994,-.304]],.008,ink);
    // 鼠标滚轮与轮廓灯。
    ball(.84,1.014,.41,.103,.019,.163,iris,14);
    ball(.84,1.038,.41,.105,.063,.156,shell,16);
    box(.84,1.09,.343,.014,.009,.097,ink,-.242);
    tube(.824,1.095,.361, .856,1.095,.361,.026,teal,10);
    box(.84,1.096,.466,.044,.006,.015,cyan,.22);
    wire([[.84,1.028,.265],[.825,1.003,.149],[.651,.997,.04],[.529,.996,-.092],
          [.533,.996,-.639],[.533,.884,-.801],[.362,.764,-.612]],.008,ink);
  }
  inputs();

  // 鲨鱼毛绒摆件，略朝镜头转头。背鳍和胸鳍用双面缝合的尖片。
  function shark(x,y,z) {
    var blue='#6dcbe5', shadow='#448eb4', blush='#f994a6';
    function p(u,v,w) {return [x+.91*u-.415*w,y+v,z+.415*u+.91*w];}
    function puff(u,v,w,a,b,c,color,n) {
      var q=p(u,v,w);
      ball(q[0],q[1],q[2],a,b,c,color,n);
    }
    function fin(a,b,c,d,e) {
      m.tri(a,b,d,blue); m.tri(b,c,d,blue); m.tri(c,a,d,shadow);
      m.tri(b,a,e,blue); m.tri(c,b,e,shadow); m.tri(a,c,e,shadow);
    }
    deck(x,1.008,z,.462,.357,.028,.072,teal,steel);
    puff(0,0,0,.222,.21,.221,blue,16);
    puff(0,-.079,.071,.187,.135,.168,pearl,14);
    fin(p(0,.134,-.146),p(.011,.31,-.107),p(0,.164,.046),p(.046,.199,-.048),p(-.046,.199,-.048));
    sides.forEach(function(s){
      fin(p(s*.161,-.02,-.07),p(s*.316,-.106,.024),p(s*.155,-.063,.071),
          p(s*.203,-.112,-.015),p(s*.238,-.027,-.01));
      puff(s*.104,.03,.19,.026,.034,.027,ink,9);
      puff(s*.098,.041,.21,.01,.01,.011,ice,6);
      puff(s*.148,-.014,.159,.024,.012,.017,blush,7);
      for(var i=0;i<2;i++){
        var a=p(s*(.196+i*.012),.002,.108-i*.034);
        var b=p(s*(.195+i*.012),-.023,.098-i*.034);
        wire([a,b],.005,shadow);
      }
    });
    var l=p(-.073,-.015,.23), r=p(.073,-.015,.23), tip=p(0,-.082,.248);
    m.tri(l,tip,r,'#733e58');
    for(var j=-1;j<=1;j++){
      var u=.039*j;
      m.tri(p(u-.017,-.016,.234),p(u,-.041,.242),p(u+.017,-.016,.234),ice);
    }
  }
  shark(-1.72,1.205,.375);

  function soda(x,z) {
    function section(y,h,r,t,color) {
      tube(x,y,z,x,y+h,z,r,color,16,t);
    }
    section(.98,.021,.076,.082,trim);
    section(1.001,.023,.082,.095,'#a63752');
    section(1.024,.231,.095,.095,'#ec405a');
    section(1.255,.03,.095,.077,'#bd3349');
    section(1.285,.014,.08,.08,shell);
    section(1.299,.002,.069,.069,steel);
    ball(x,1.302,z-.026,.025,.003,.028,ink,8);
    box(x,1.309,z+.011,.032,.009,.045,shell,.206);
    // 白色飘带沿罐身绕一圈。
    function wrap(a,v) {
      return [x+.097*cos(a),1.135+.062*sin(a*2+.84)+v,z+.097*sin(a)];
    }
    for (var i=0;i<24;i++) {
      var a=tau*i/24, b=tau*(i+1)/24;
      quad(wrap(a,-.013),wrap(a,.013),wrap(b,.013),wrap(b,-.013),pearl);
    }
    box(x-.039,1.217,z+.089,.045,.017,.005,ice,0,-.41);
  }
  soda(-.995,.35);

  function planter(x,z) {
    tube(x,.98,z,x,1.181,z,.129,shell,12,.165);
    tube(x,1.163,z,x,1.199,z,.177,pearl,12);
    tube(x,1.199,z,x,1.202,z,.155,navy,12);
    tube(x,1.043,z,x,1.056,z,.149,teal,12);
    for(var i=0;i<15;i++){
      var a=i*2.4, radius=.267-.011*i, h=.16+.013*i;
      var c=cos(a),s=sin(a),u=x+c*radius*.53,v=z+s*radius*.53;
      var base=[x,1.19,z],tip=[x+c*radius,1.19+h,z+s*radius];
      var left=[u-s*.063,1.2+h*.51,v+c*.063],right=[u+s*.063,1.2+h*.51,v-c*.063];
      var fold=[u,1.235+h*.51,v];
      var leaf=['#36b8a7','#59d5b2','#9dd292'][i%3];
      m.tri(base,left,fold,leaf); m.tri(left,tip,fold,leaf);
      m.tri(base,fold,right,teal); m.tri(right,fold,tip,teal);
    }
  }
  planter(1.69,.29);

  // 五爪脚轮与可调腰托，椅背偏向桌子右侧，不遮住主屏。
  function chair(x,z) {
    var angle=.463, c=cos(angle), s=sin(angle);
    function p(u,y,v){return [x+c*u+s*v,y,z-s*u+c*v];}
    function seat(u,y,v,w,h,d,color,tilt){
      var q=p(u,y,v);
      box(q[0],q[1],q[2],w,h,d,color,tilt||0,angle);
    }
    for (var i=0;i<5;i++) {
      var a=i*tau/5+.326, u=x+.429*cos(a), v=z+.429*sin(a);
      tube(x,.196,z,u,.111,v,.041,steel,7,.028);
      tube(u,.056,v,u,.134,v,.024,ink,6);
      tube(u-.042,.054,v,u+.042,.054,v,.054,navy,12);
      tube(u-.044,.054,v,u+.044,.054,v,.025,trim,8);
    }
    tube(x,.153,z,x,.399,z,.076,ink,10);
    tube(x,.372,z,x,.485,z,.047,trim,10);
    tube(x,.313,z,x,.328,z,.078,iris,10);
    seat(0,.461,0,.424,.071,.413,ink);
    seat(0,.511,0,.657,.066,.618,steel);
    seat(0,.569,-.017,.681,.097,.632,navy);
    seat(0,.623,-.018,.592,.039,.569,slate);
    sides.forEach(function(side) {
      seat(.325*side,.568,0,.024,.069,.573,teal);
      seat(.374*side,.681,.019,.046,.311,.083,trim);
      seat(.374*side,.824,.018,.108,.063,.369,navy);
      seat(.374*side,.856,.018,.091,.011,.352,steel);
      wire([p(.193*side,.508,.178),p(.259*side,.641,.355),p(.263*side,1.31,.431)],.034,steel);
    });
    seat(0,.945,.322,.556,.59,.088,navy,.113);
    seat(0,1.239,.361,.616,.27,.104,slate,.113);
    seat(0,.823,.235,.487,.212,.127,slate,.114);
    seat(0,1.127,.412,.085,.636,.062,steel,.113);
    seat(0,1.439,.386,.362,.162,.141,navy,.075);
    seat(0,1.446,.461,.227,.021,.011,iris,.075);
    for(var j=0;j<6;j++) {
      sides.forEach(function(side){
        seat(.147*side,.789+.047*j,.357+.0053*j,.146,.016,.012,teal,.113);
      });
    }
    seat(0,1.163,.457,.035,.212,.016,cyan,.113);
  }
  chair(1.14,1.12);
};
