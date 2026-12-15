/* A folded score leads from a classroom to the last lit station on the coast. */
(function () {
  'use strict';
  function school(f,fx) {
    var api=f.api,c=f.c,door,knocks=0,knocked=-10;
    function leave() {
      if(api.has('k14'))api.go('platform');
      else {
        api.focus(.394,.51,.62);
        api.caption('门把手上系着五线谱','有一小节被反复圈了起来。去钢琴前弹给门外的人听。');
      }
    }
    function opened() {
      api.rename(door,'去站台');
      api.focus(.11,.46,.75);
      api.caption('下课铃响了','走廊尽头，有人在报站。小克的明信片收进了地图里的相册。');
    }
    function play() { api.inspect('keys',{opened:opened}); }
    function knock() {
      var n=++knocks;
      knocked=api.clock();
      f.music.tone(168,.18,.23,0,'triangle',90);
      f.music.tone(152,.14,.22,.16,'triangle',84);
      f.music.tone(280,.42,.11,.5,'triangle',710);
      f.music.tone(610,.4,.074,.78,'sine',136);
      api.caption(['纸箱里有声音','收件人 · 后藤一里','纸箱独奏'][((n-1)%3)],
        ['「咕诶——」一缕粉色跟着缩了回去。箱子从里面敲了两下。',
          '纸条从缝里探出来了。「我可以在这里伴奏吗？外面人太多了……」',
          '咚、嗒、咚。你拨了一下琴弦。箱子里的节拍刚刚好。'][(n-1)%3]);
      api.found('k06');api.draw();
    }
    api.caption('放学以后',api.has('k14')?'熟悉的站灯亮在门后。':'窗外的潮水还在往上爬。谱架上夹着一张折过的小纸条。');
    api.point('class-door','走廊的门',.056,.316,leave);
    api.point('six-strings','木吉他',.2,.683,function () {
      [4,11,16,19,23,28].forEach(function (n,i) { f.music.key(n-12,i*.075,true); });
      api.caption('六根琴弦','纸箱朝你挪了一点。箱子背面写着「演出时请勿拆封」。');
    });
    api.point('piano-keys','黑白琴键',.393,.561,play);
    api.point('paper-score','折起来的琴谱',.363,.423,play);
    api.point('pink-box','纸箱',.601,.674,knock);
    api.point('class-bay','窗外的铁轨',.745,.44,function () {
      api.caption('退潮时间','最后一趟车不在时刻表上。要先听见放学铃，它才肯停。');
    });
    api.tool('disc','弹琴',play);
    api.tool('score','夜航曲',api.concert);
    door=api.tool('door',api.has('k14')?'去站台':'推门',leave);
    api.tool('room','回房间',function () {api.go('room');});
    f.paint=function (t) {
      fx.dust(c,t,480,175,1290,500,'#ffe6b7',59);
      if(api.has('k14')) {
        // The glass becomes a tiny night window. The wooden stiles stay in front.
        c.save();c.beginPath();c.moveTo(60,129);c.lineTo(171,146);c.lineTo(172,316);c.lineTo(60,325);c.clip();
        c.fillStyle='#11356bbf';c.fillRect(54,120,125,210);
        fx.rain(c,t,1180,20);
        fx.glow(c,114,232,50,'#ffcf76ee');
        c.fillStyle='#ffe6aa';c.fillRect(109,226,11,8);
        c.fillStyle='#282837';c.fillRect(113,235,4,91);
        c.restore();fx.glow(c,115,233,123,'#82ccff47');
      }
      var age=api.clock()-knocked;
      if(age<1.55) {
        var hop=api.still()?16:Math.abs(Math.sin(age*12))*(1-age/1.55)*23;
        // Move only the loose corner of the ribbon.
        c.fillStyle='#ffa2b6';c.beginPath();c.moveTo(1190,549);c.lineTo(1205+hop,585-hop);
        c.lineTo(1197+hop,580-hop);c.lineTo(1190+hop,593-hop);c.fill();
        for(var i=0;i<3;i++)fx.star(c,1170+i*39,493-hop-i*14,5+hop*.27,'#ffd9b9');
      }
    };
  }
  function platform(f,fx) {
    var api=f.api,c=f.c,lit=api.has('station-lit'),time=-10;
    function stamp() {
      if(lit){api.go('dome');return;}
      lit=true;time=api.clock();
      api.found('station-lit');api.rename(next,'乘车');
      f.music.key(7);f.music.key(16,.29);api.focus(.246,.53,.68);
      api.caption('请上车','车窗里有一片倒过来的星空。大肥鱼的明信片上，多了一道检票孔。');
      api.draw();
    }
    function schedule() {
      api.caption('末班车 · 每日一班','23:59 发车　／　终点　　　　　。'+(lit?'左边的绿灯亮了。':'车票夹在旧皮箱的提手里。'));
    }
    api.caption('雨还没停',lit?'站灯一直亮着。你的票还能用。':'一盏灯接一盏灯，亮到海边。屋檐下面贴着列车时刻表。');
    api.point('empty-board','无名站牌',.37,.457,function () {
      api.caption('本站　现实','「下一站」下面刷了很多遍漆。用衣袖擦过去，只有一手雨水。');
    });
    api.point('station-hours','末班时刻表',.899,.369,schedule);
    api.point('station-case','长椅上的皮箱',.868,.66,stamp);
    api.point('last-train','轨道尽头',.202,.626,function () {
      if (lit) stamp(); else schedule();
    });
    api.point('station-floor','月光下的海岸',.089,.563,function () {api.go('coast');});
    var next=api.tool('train',lit?'乘车':'检票',stamp);
    api.tool('clock','时刻表',schedule);
    api.tool('score','夜航曲',api.concert);
    api.tool('left','音乐室',function () {api.go('school');});
    f.paint=function (t) {
      c.save();c.translate(557,248);c.rotate(.018);
      c.textAlign='center';c.fillStyle='#353f4d';c.font='bold 20px "Microsoft YaHei",sans-serif';
      c.fillText('本　站',176,25);c.font='bold 59px "Microsoft YaHei",sans-serif';
      c.fillText('现 实',176,86);c.fillStyle='#31586b';c.fillRect(2,96,350,6);
      c.font='bold 21px "Microsoft YaHei",sans-serif';c.fillText('下一站',86,132);
      c.fillRect(145,130,123,1.6);c.beginPath();c.moveTo(299,111);c.lineTo(316,121);c.lineTo(299,131);c.fill();c.restore();
      c.save();c.beginPath();c.moveTo(0,0);c.lineTo(1060,0);c.lineTo(1010,800);c.lineTo(0,800);c.clip();
      fx.rain(c,t,425,29);fx.rings(c,t,526,593,430,194,19);c.restore();
      var light=api.still()?1:fx.ease((t-.3)/1.8);
      fx.glow(c,718,238,156,'#ffcf7d88');
      fx.glow(c,1534,165,168,'#ffbb4a66');
      if(light<1) {c.fillStyle='rgba(5,20,54,'+(.56*(1-light))+')';c.fillRect(0,0,1960,800);}
      if(lit) {
        var d=api.still()?1:fx.ease((api.clock()-time)/2.7),x=454-d*66,y=467+d*26;
        fx.glow(c,450,360,42,'#5cffcfab');
        for(var i=-1;i<=1;i+=2) {
          var X=x+i*(2+d*12);
          fx.glow(c,X,y,13+45*d,'#fff2b8eb');fx.glow(c,X,y,9,'#fff5cfee');
          for(var j=0;j<32;j++) {
            c.fillStyle='rgba(251,214,135,'+(.25*(1-j/32))+')';
            c.fillRect(X-j*2+5*Math.cos(j+t),y+j*3,11,1.5);
          }
        }
      }
    };
  }
  // The train follows a smooth arc on the screen, above the projector and the guide.
  function dome(f,fx) {
    var api=f.api,c=f.c,show=false,began=0;
    var lines=[
      [[182,230],[238,156],[338,193],[382,144],[469,154],[416,217],[338,193]],
      [[637,127],[728,161],[812,101],[939,138],[996,74]],
      [[1118,144],[1177,204],[1268,215],[1355,153],[1285,146],[1233,86],[1177,204]]
    ];
    function project() {
      show=!show;began=api.clock();api.draw();
      api.rename(screen,show?'熄灯':'放映');
      if(!show) {
        api.focus(.767,.46,.76);
        api.caption('散场以后','菲莉娅把最后一张票根夹进星图。她说明天也会在。');
        return;
      }
      api.found('m06');api.event('theater');atlas.hidden=false;
      api.focus(.425,.224,.68);
      [0,4,7,2,0,12].forEach(function (n,i) {f.music.key(n+12,.48*i,true);});
      api.caption('今夜的节目 · 归途','「把你坐过的车连起来。瞧，多了一座星座。」她把星图推到你面前。');
    }
    api.caption('菲莉娅',api.has('m06')?'「你回来啦。还是上次那个靠过道的座位，对吗？」':
      api.has('road-journal')?'「认得这张图吗？那晚在车顶上只画了一半。坐下吧，我把另一半放给你看。」':
      '「欢迎光临。今天有一位观众，刚好可以开场。」');
    api.point('dome-guide','掌心的星星',.664,.559,function () {
      if(!show)project();
      else {
        f.music.bell(880);api.focus(.767,.46,.76);
        api.caption('菲莉娅',api.has('road-journal')?
          '「你看，车顶上那颗星也在这里。那时候我还以为，得一直跟着它走呢。」':
          '「我试过一个人放映。可是，想说『快看』的时候，不知道该说给谁听。」');
      }
    });
    api.point('dome-machine','光学投影仪',.482,.4,project);
    function chart() {
      if(api.has('m06')) {api.inspect('starmap');return;}
      api.caption('星图背面的涂鸦','一只蓝色的鲸鱼绕着摩天轮游泳。轮子最高的地方，铅笔写着「在这里等一下」。');
    }
    api.point('dome-chart','桌上的星图',.68,.788,chart);
    api.point('dome-exit','侧门外的灯火',.067,.565,function () {api.go('park');});
    var screen=api.tool('star','放映',project);
    var atlas=api.tool('scope','星图',chart);atlas.hidden=!api.has('m06');
    api.tool('score','夜航曲',api.concert);
    api.tool('door','去乐园',function () {api.go('park');});
    api.tool('train','站台',function () {api.go('platform');});
    function rise(x) { return 90+Math.pow((x-860)/80,2); }
    function railway(u) {
      c.save();
      var rail=c.createLinearGradient(0,0,1470,0);
      rail.addColorStop(0,'#a7e4fe00');rail.addColorStop(.12,'#a7e4fe');
      rail.addColorStop(.83,'#a7e4fe');rail.addColorStop(1,'#a7e4fe00');
      c.strokeStyle=rail;c.lineWidth=2;c.globalAlpha=.51;
      for(var j=0;j<2;j++) {
        c.beginPath();
        for(var x=10;x<1810;x+=4)c.lineTo(x,rise(x)+j*5);
        c.stroke();
      }
      c.globalAlpha=1;
      var pos=(u%18)*133-100;
      for(var i=0;i<7;i++) {
        var x0=pos-i*61;
        c.globalAlpha=fx.ease(x0/160)*fx.ease((1460-x0)/180);
        c.save();c.translate(x0,rise(x0));c.rotate(Math.atan((x0-860)/3200));
        fx.glow(c,0,-12,57,'#8dcaff55');
        c.fillStyle='#a0d9fa';c.beginPath();c.roundRect(-28,-22,56,19,[4,i?4:10,2,2]);c.fill();
        c.fillStyle='#255b92';c.fillRect(-28,-10,56,5);c.fillRect(-27,-19,53,9);
        c.fillStyle='#ffe99d';
        for(var k=0;k<6;k++)c.fillRect(k*8-24,-18,6,6);
        c.fillStyle='#6b8dc5';c.fillRect(-21,-4,6,4);c.fillRect(13,-4,6,4);
        if(!i) {fx.glow(c,28,-9,32,'#ffdf9ec9');fx.star(c,29,-9,8,'#fff6d2');}
        c.restore();
      }
      c.restore();
    }
    f.paint=function (t) {
      var glow=.5+.5*Math.cos(t*2);
      fx.glow(c,1301,451,32+glow*18,'#a7eaff84');
      fx.glow(c,1710,285,22+glow*16,'#90cafa72');
      fx.star(c,1710,285,4+glow*5,'#cff8fa');
      if(!show)return;
      var u=api.still()?8.3:api.clock()-began,p=fx.ease(u/1.2);
      c.fillStyle='rgba(5,10,33,'+(.38*p)+')';c.fillRect(0,0,1960,800);
      fx.glow(c,1301,451,56,'#a7eaff99');
      c.save();
      c.beginPath();c.moveTo(0,0);c.lineTo(1960,0);c.lineTo(1960,225);
      // Trace above Philia's hair ornament, her wrist and the projector.
      c.lineTo(1818,295);c.lineTo(1818,270);c.lineTo(1765,256);c.lineTo(1765,174);
      c.lineTo(1697,149);c.lineTo(1633,133);c.lineTo(1633,181);
      c.quadraticCurveTo(1480,157,1424,319);c.lineTo(1415,330);
      c.lineTo(1320,306);c.lineTo(1260,384);c.lineTo(1110,413);c.lineTo(1080,244);
      c.lineTo(1018,222);c.lineTo(838,316);c.lineTo(792,408);
      c.quadraticCurveTo(279,399,0,238);c.closePath();c.clip();
      c.globalCompositeOperation='screen';
      for(var i=1;i<=790;i++) {
        var x=1960*fx.rand(i),y=417*fx.rand(i+301),r=fx.rand(i*7);
        c.globalAlpha=p*(.51+.35*Math.sin(t*1.3+i));
        c.fillStyle=i%4?'#9acfff':'#ffdda1';c.fillRect(x,y,r*3,r*3);
        if(i%27===0)fx.star(c,x,y,5,'#e3fbff');
      }
      lines.forEach(function (pts,j) {
        var seen=(u-.38-j*.32)*3;
        c.strokeStyle='#98d2fa';c.lineWidth=1.8;
        pts.forEach(function (pt,k) {
          var d=fx.ease(seen-k);
          if(d<=0)return;
          if(k) {
            var last=pts[k-1];
            c.globalAlpha=.7;c.beginPath();c.moveTo(last[0],last[1]);
            c.lineTo(last[0]+d*(pt[0]-last[0]),last[1]+d*(pt[1]-last[1]));c.stroke();
          }
          c.globalAlpha=d;
          fx.glow(c,pt[0],pt[1],32,'#91cbffbd');fx.star(c,pt[0],pt[1],10+d*2,'#edfcff');
        });
      });
      if(u>2.2)railway(u-2.2);
      c.restore();fx.glow(c,1038,282,122,'#78baff8a');
      fx.glow(c,869,377,87,'#5ba0e083');
    };
  }
  window.afNightline=function (canvas,id,api) {
    var fx=window.afScenery,f=fx.frame(canvas,api);
    ({school:school,platform:platform,dome:dome,park:window.afWheel})[id](f,fx);
    api.tool('pin','',function () {api.cycle(1);},'下一个物件');
    return f;
  };
})();
