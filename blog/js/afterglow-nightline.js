/* A folded score leads from a classroom to the last lit station on the coast. */
(function () {
  'use strict';
  function afternoon(fx) {
    var sun=fx.halo('#ffbb66'),rim=fx.halo('#ffe1a8'),shafts=fx.buffer(1600,528);
    // The curtains break the low sunlight into a few pools across the lacquer.
    var light=shafts.createLinearGradient(1496,60,92,420);
    light.addColorStop(0,'#ffd69600');light.addColorStop(.12,'#ffd69627');
    light.addColorStop(.52,'#ffca8722');light.addColorStop(1,'#ffba8400');
    shafts.fillStyle=light;
    [[292,301,488,558],[354,390,557,625],[420,462,643,854],[526,533,721,768]].forEach(function (s) {
      shafts.beginPath();shafts.moveTo(1475,s[0]-260);shafts.lineTo(1475,s[1]-260);
      shafts.lineTo(0,s[3]-260);shafts.lineTo(0,s[2]-260);shafts.fill();
    });
    var sky=new Path2D('M1261 30H1449V303H1261Z M1479 0H1736V303H1479Z M1752 0H1856V187H1752Z M1867 0H1960V185H1867Z M1752 206H1856V307H1752Z M1867 202H1960V307H1867Z');
    var birds=[];
    for(var i=0;i<5;i++)birds.push([i*52,21*Math.sin(i*3.7)+10*i,8+fx.rand(i+74)*8]);
    var pendulum=fx.buffer(140,35);
    pendulum.fillStyle='#e4ad67';pendulum.fillRect(11,16,57,2);
    pendulum.fillRect(25,13,10,8);pendulum.fillStyle='#865028';pendulum.fillRect(28,13,3,7);
    return function (c,t) {
      c.save();c.clip(sky);c.lineWidth=1.7;c.strokeStyle='#513852db';
      c.beginPath();
      birds.forEach(function (p,i) {
        var x=1977-(t*56+268)%966+p[0],y=117+31*Math.sin(t*.65+i*.2)+p[1],w=p[2];
        var h=7*Math.sin(t*4.2+i*8);
        c.moveTo(x-w,y+h);c.quadraticCurveTo(x-w*.28,y-5,x,y);
        c.quadraticCurveTo(x+w*.35,y-6,x+w,y+h);
      });
      c.stroke();c.restore();
      c.save();c.globalCompositeOperation='screen';
      var pulse=.78+.09*Math.cos(t*.8);
      c.globalAlpha=pulse;c.drawImage(shafts.canvas,343,260);
      sun(c,1816,314,196,.74);rim(c,1815,314,50,.94);
      c.save();c.translate(1816,311);c.scale(1,.035);sun(c,0,0,222,.83);c.restore();
      c.beginPath();
      for(var k=0;k<34;k++) {
        var d=fx.rand(k+33),w=1+d*4;
        c.rect(1810+Math.sin(k*91+t*2)*w*5,337+d*67+Math.sin(t*4+k),3+2*w,1.35);
      }
      c.fillStyle='#fff3c190';c.fill();
      rim(c,745,374,106,.34);sun(c,865,414,66,.47);sun(c,774,675,178,.27);
      c.restore();
      // The metronome runs at the same tempo as the short demonstration.
      c.save();c.translate(716,241);c.rotate(Math.PI*.5+.155*Math.sin(t*Math.PI/.51));
      c.drawImage(pendulum.canvas,-68,-17);c.restore();
    };
  }
  // A travelling stave closes the space between the sheet music and the door.
  function passage(f,fx) {
    var pane=new Path2D('M60 129L171 146L172 316L60 325Z'),c=f.c;
    var outside=fx.shower(56,127,120,200,32,19,.17);
    var glass=fx.halo('#72cfff'),gold=fx.halo('#ffd98c');
    var tune=fx.schoolTune;
    function point(d) {
      return [726-612*d,339+Math.sin(d*Math.PI*2)*-62-118*d];
    }
    return function light(t,age) {
      var station=f.picture('platform'),on=f.api.still()?1:fx.ease((age-.54)/1.22);
      if(on>0) {
        c.save();c.clip(pane);c.globalAlpha=on;
        c.fillStyle='#11316b';c.fillRect(54,120,125,210);
        if(station)c.drawImage(station,.022*station.width,0,.237*station.width,station.height,55,124,121,207);
        outside(c,t,.78*on);
        glass(c,161,217,22,.74);c.restore();
        glass(c,114,211,136,.42*on);gold(c,187,372,30,.78*on);
        fx.star(c,187,372,6+2*Math.sin(t*2),'#ffe59c');
      }
      if(f.api.still() || age>3.35)return;
      var end=fx.ease(age/1.46),decay=fx.ease((3.35-age)/1.22);
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=.43*decay;
      c.strokeStyle='#ffda9e';c.lineWidth=1.4;c.beginPath();
      for(var k=0;k<5;k++) {
        for(var i=0;i<=76*end;i++) {
          var p=point(i/76);
          if(!i)c.moveTo(p[0],p[1]);else c.lineTo(p[0],p[1]+(k-2)*Math.sin(Math.PI*i/76)*11);
        }
      }
      c.stroke();c.globalAlpha=decay;
      tune.forEach(function (n,i) {
        var d=fx.ease((age-.2*i)/1.46),p=point(d),x=p[0],y=p[1]+(3-n)*5.5;
        if(!d)return;
        if(d===1) {if(i===0)gold(c,x,y,43,.95);return;}
        gold(c,x,y,40,.9);
        c.fillStyle='#ffe5a4';c.beginPath();c.ellipse(x,y,9,6,-.37,0,fx.tau);c.fill();
        c.fillRect(x+7,y-31,2,30);fx.star(c,x+8,y-31,5,'#fff8d7');
      });
      c.restore();
    };
  }
  function school(f,fx) {
    var api=f.api,c=f.c,door,knocks=0,knocked=-10,unlocked=-10;
    var sunlight=afternoon(fx),corridor=passage(f,fx);
    function leave() {
      if(api.has('k14'))api.go('platform');
      else {
        api.focus(.394,.51,.62);
        api.caption('门把手上系着五线谱','有一小节被反复圈了起来。去钢琴前弹给门外的人听。');
      }
    }
    function opened() {
      unlocked=api.clock();f.picture('platform');
      api.rename(door,'去站台');
      api.focus(.11,.46,1.54);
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
    f.fast=function () {return api.clock()-unlocked<3.35 || api.clock()-knocked<1.55;};
    f.paint=function (t) {
      sunlight(c,t);
      fx.dust(c,t,480,175,1290,500,'#ffe6b7',59);
      if(api.has('k14'))corridor(t,api.clock()-unlocked);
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
    var rain=fx.shower(0,0,1060,800,285,31,.17);
    function stamp() {
      if(lit){api.go('dome');return;}
      lit=true;time=api.clock();
      api.found('station-lit');api.rename(next,'乘车');
      f.music.key(7);f.music.key(16,.29);api.focus(.142,.54,3.95);
      if(!api.still()) {
        f.music.tone(147,.95,.09,.75,'triangle',142);
        f.music.tone(221,.93,.065,.78,'sine',212);
        [1.1,1.31,1.85,2.08,2.76,3.04,3.94].forEach(function (at,i) {
          f.music.tone(116,.17,.064+i*.005,at,'triangle',51);
        });
      }
      api.caption('末班车进站','大肥鱼在明信片上打了一个星形的孔。上车后，把它对准窗外的光。');
      api.draw();
    }
    function schedule() {
      api.caption('末班车 · 每日一班','23:59 发车　／　终点　　　　　。'+(lit?'左边的绿灯亮了。':'车票夹在旧皮箱的提手里。'));
    }
    api.caption('雨还没停',lit?'站灯一直亮着。你的票还能用。':'一盏灯接一盏灯，亮到海边。屋檐下面贴着列车时刻表。');
    api.point('empty-board','无名站牌',.37,.457,function () {
      api.caption('本站　现实','「下一站」下面刷了很多遍漆。用衣袖擦过去，只有一手雨水。');
    }).className='aw-inlay aw-station-sign';
    api.point('station-hours','末班时刻表',.899,.369,schedule);
    api.point('station-case','长椅上的皮箱',.868,.66,stamp);
    api.point('last-train','轨道尽头',.142,.723,function () {
      if (lit) stamp(); else schedule();
    });
    api.point('station-floor','月光下的海岸',.036,.564,function () {api.go('coast');});
    var next=api.tool('train',lit?'乘车':'检票',stamp);
    api.tool('clock','时刻表',schedule);
    api.tool('score','夜航曲',api.concert);
    api.tool('left','音乐室',function () {api.go('school');});
    if(lit)api.focus(.142,.54,0);
    var train=window.afLiner && window.afLiner(f,fx);
    var label=fx.buffer(720,304);
    label.scale(2,2);
    label.textAlign='center';label.fillStyle='#353f4d';label.font='bold 20px "Microsoft YaHei",sans-serif';
    label.fillText('本　站',176,25);label.font='bold 59px "Microsoft YaHei",sans-serif';
    label.fillText('现 实',176,86);label.fillStyle='#31586b';label.fillRect(2,96,350,6);
    label.font='bold 21px "Microsoft YaHei",sans-serif';label.fillText('下一站',86,132);
    label.fillRect(145,130,123,1.6);label.beginPath();label.moveTo(299,111);label.lineTo(316,121);label.lineTo(299,131);label.fill();
    // The painted lettering weathers with the enamel. Only abrade the ink.
    label.globalCompositeOperation='destination-out';label.fillStyle='#301f1b';
    for(var n=0;n<3100;n++) {
      label.globalAlpha=.15+.5*fx.rand(n+74);
      label.fillRect(355*fx.rand(n),148*fx.rand(n+20),.5+fx.rand(n+3)*1.9,.45+.71*fx.rand(n+5));
    }
    label.globalCompositeOperation='source-atop';label.globalAlpha=.29;
    fx.glow(label,171,15,138,'#ce874cbd');
    var amber=fx.halo('#ffbd63'),mint=fx.halo('#78fff0'),wet=fx.halo('#c5eaff');
    // The shelter keeps the bench dry. Only the eaves drip into the light.
    var pane=new Path2D('M0 0H1134L1008 160L1016 800H0Z');
    f.fast=function () {return lit && api.clock()-time<5.8;};
    f.paint=function (t) {
      c.save();c.translate(557,248);c.rotate(.018);
      c.drawImage(label.canvas,0,0,360,152);c.restore();
      var age=api.still()?10:api.clock()-time;
      if(lit) {
        if(train)train(t,age);
        else amber(c,413,466,80,.91);
        mint(c,450,360,46,.91);
      }
      c.save();c.clip(pane);rain(c,t);
      fx.rings(c,t,478,591,475,196,22);c.restore();
      c.save();c.globalCompositeOperation='screen';
      for(var i=0;i<27;i++) {
        var p=(t*(.5+fx.rand(i+8))+fx.rand(i+33))%1;
        var x=1017+fx.rand(i*3+7)*76, y=164+(x-1017)*.21+522*p*p;
        c.globalAlpha=.73-p*.50;
        c.fillStyle=i%3?'#c6e2ff':'#ffdd96';c.fillRect(x-8*p,y,1.4,2+p*12);
        if(i%4===0)wet(c,x-8*p,y,9,.6);
      }
      c.globalAlpha=1;
      amber(c,719,236,152,.88);amber(c,1534,165,187,.68+.04*Math.sin(t*3.17));
      amber(c,1534,165,37,.72);
      c.restore();
      if(!api.still() && t<2.1) {
        c.fillStyle='rgba(5,20,54,'+(.56*(1-fx.ease((t-.3)/1.8)))+')';c.fillRect(0,0,1960,800);
      }
    };
  }
  // The train follows a smooth arc on the screen, above the projector and the guide.
  function dome(f,fx) {
    var api=f.api,c=f.c,show=false,began=0;
    var projector=null,light=fx.halo('#8ddcff');
    function project() {
      show=!show;began=api.clock();
      if(show && !projector && window.afOrrery)projector=window.afOrrery(f,fx);
      api.draw();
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
    f.fast=function () {return show;};
    f.paint=function (t) {
      var u=api.still()?8.3:api.clock()-began,p=show?fx.ease(u/1.2):0;
      var glow=.5+.5*Math.cos(t*2);
      if(show) {
        c.fillStyle='rgba(5,10,33,'+(.32*p)+')';c.fillRect(0,0,1960,800);
        if(projector)projector(u,p);
        else fx.dust(c,u,90,0,1320,221,'#bce4ff',136);
      }
      light(c,1301,451,56+glow*24,.53+p*.32);
      light(c,1710,285,39+glow*20,.68);
      fx.star(c,1710,285,4+glow*5,'#cff8fa');
    };
  }
  window.afNightline=function (canvas,id,api) {
    var fx=window.afScenery,f=fx.frame(canvas,api);
    ({school:school,platform:platform,dome:dome,park:window.afWheel})[id](f,fx);
    api.tool('pin','',function () {api.cycle(1);},'下一个物件');
    return f;
  };
})();
