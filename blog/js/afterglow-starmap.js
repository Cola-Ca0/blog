/* One star per visited station. The constellation belongs to this trip. */
(function () {
  'use strict';
  var W=1600,H=900;
  var outline=[
    [827,381],[899,398],[990,404],[1080,380],[1142,323],[1121,260],
    [1060,214],[1014,145],[1110,148],[1180,184],[1226,242],[1278,179],
    [1366,152],[1451,160],[1398,222],[1332,262],[1250,286],[1210,378],
    [1145,461],[1046,525],[909,576],[755,603],[612,604],[458,574],
    [338,521],[257,449],[244,371],[339,309],[471,282],[606,292],[735,334]
  ];
  var memories={
    roof:'天线的影子移过了半个天台。',room:'雨敲了半夜，台灯一直亮着。',
    flat:'冰箱门上又多了一张购物单。',coast:'列车开过，海风把长椅吹干了。',
    pier:'西堤的厨房正在熬粥。',tide:'水下那一级台阶，今天落了两片叶子。',
    beacon:'那束光转了一圈，又找到了你。',road:'反光镜里还剩一小片黄昏。',
    summit:'山顶的晚风一直吹到湖底。',street:'水洼里有一座倒过来的城。',
    lane:'猫在最高那级台阶上回了一次头。',shrine:'鸟居下，积水留住了天空。',
    vista:'在这里能听见缆车进站的铃声。',records:'副歌结束，唱针还舍不得走。',
    garage:'风从出口吹进来，卷起一张小票。',fuel:'路过的人都能看见那盏灯。',
    duty:'下一班的人刚好赶上日出。',orbital:'倒数结束，云里开了一扇窗。',
    narvik:'雪把岸边的脚印填平了。',cabin:'窗上的雾，擦开刚好能看见海。',
    tokyo:'山谷的灯一排一排醒来。',hangar:'电梯下行，最后一线晚霞合上了。',
    liyue:'港口的灯火沿水面去找你。',lyco:'转角还有烤面包的香气。',
    akiba:'雨滴落在招牌上，正好合拍。',school:'最后一个音，留给了空教室。',
    platform:'末班车为一个人多停了一分钟。',dome:'蓝鲸在摩天轮最高处等你。',
    park:'从海上看，每一格车厢都是星星。',mailroom:'邮戳上的海浪刚刚干。',
    grove:'林子深处，有人轻轻敲了三下。',temple:'风吹过铃绳，山下听见了吗？',
    hall:'走廊尽头那盏灯，给晚归的人留着。'
  };
  function stroke(c,path,color,width) {
    c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path));
  }
  function fill(c,path,color) {
    c.fillStyle=color;c.fill(new Path2D(path));
  }
  function sky(c,fx) {
    var r=fx.rand,sky=c.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#07162f');sky.addColorStop(.49,'#18376d');
    sky.addColorStop(.74,'#7774ad');sky.addColorStop(.83,'#f7af9e');
    sky.addColorStop(1,'#203d61');c.fillStyle=sky;c.fillRect(0,0,W,H);
    fx.glow(c,985,136,625,'#1884ae57');fx.glow(c,227,575,544,'#bb6aa34a');
    c.save();c.globalCompositeOperation='screen';
    for(var i=1;i<=180;i++) {
      var x=r(i)*W,y=690-.51*x+(r(778+i)+r(222+i)-1)*286;
      fx.glow(c,x,y,42+r(i+114)*124,i%2?'#347de51b':'#5ff1fa12');
    }
    for(i=1;i<=7900;i++) {
      x=r(i*13)*W;
      y=i%3 ? 690-.51*x+(r(i+323)+r(i+4321)+r(i+9182)-1.5)*210 : r(i+38)*735;
      var d=r(i+288);
      c.globalAlpha=(.15+r(i*9+37)*.74)*fx.unit((727-y)/230);
      c.fillStyle=i%5?'#b8e1fa':'#ffd598';
      c.fillRect(x,y,d*1.9+.36,d*1.9+.36);
      if(i%73===0) {fx.glow(c,x,y,14,'#519fe17c');fx.star(c,x,y,2+d*3.2,'#d4effd');}
    }
    c.restore();
    c.save();c.translate(800,790);
    c.strokeStyle='#a7d5f944';c.lineWidth=1;
    for(i=0;i<4;i++) {
      c.setLineDash(i%2?[4,10]:[]);
      c.beginPath();c.arc(0,0,717-i*164,Math.PI,fx.tau);c.stroke();
    }
    c.setLineDash([]);
    for(i=0;i<=180;i++) {
      c.beginPath();c.moveTo(-718,0);c.lineTo(i%5?-723:-731,0);c.stroke();
      c.rotate(Math.PI/180);
    }
    c.restore();
    // Three layers of headlands. Only the lowest ridge touches the water.
    for(var level=0;level<3;level++) {
      var edge='M0 764';
      for(x=0;x<=W;x+=8) {
        y=630+level*43+Math.sin(x/98+level)*24+Math.sin(x/37)*9+15*r(x+level);
        edge+='L'+x+' '+Math.round(y);
      }
      fill(c,edge+'V764Z',['#4b548aa3','#384573df','#192d53'][level]);
    }
    c.fillStyle='#152746';c.fillRect(0,750,W,150);
    for(i=1;i<630;i++) {
      x=r(i*77)*W;
      y=739+r(i*6)*13;
      c.fillStyle=i%2?'#f6c782':'#f6b584a6';
      c.fillRect(x,y,1+r(i)*4,2);
      c.fillStyle=i%2?'#e1acf373':'#d5966d84';c.fillRect(x,y+12+r(i)*22,3+r(i*77+25)*15,1);
    }
    // The breakwater and beacon form the bottom margin of the print.
    fill(c,'M0 797Q76 758 161 753L206 740L292 755L360 785L464 795L513 811H0Z','#0e1c39');
    fill(c,'M147 765L157 637H185L197 765Z M141 634H201V643H141Z M149 602L171 584L193 602V608H149Z','#101d36');
    fill(c,'M178 645H184L192 749L185 743Z M158 697H191V707H157Z','#9e7475');
    fill(c,'M151 609H191V633H151Z','#ffcb70');
    stroke(c,'M162 609V633M181 609V633M171 584V565','#172948',4);
    var beam=c.createLinearGradient(183,625,951,563);
    beam.addColorStop(0,'#ffedbb44');beam.addColorStop(1,'#ffe8b400');
    fill(c,'M185 616L949 505L957 620L185 626Z',beam);
    fx.glow(c,172,620,87,'#ffc9759e');fx.star(c,172,620,31,'#fff5c5');
    fill(c,'M1104 767H1317L1281 785H1131Z M1157 734H1259V769H1157Z M1174 716H1218V747H1174Z','#112445');
    stroke(c,'M1190 716V675M1175 698H1205M1191 692L1140 765M1191 692L1285 765','#152746',3);
    c.fillStyle='#ffc783';for(i=0;i<9;i++)c.fillRect(1161+i*11,743,7,9);
    fx.star(c,1190,675,7,'#ffd7a9');
    for(i=1;i<69;i++) {
      c.fillStyle=i%3?'#c9a58082':'#a1b9e28f';c.fillRect(1152+r(i)*118,783+18*r(800+i),r(630+i)*18,1.5);
    }
    c.strokeStyle='#aac9e078';c.lineWidth=1;c.strokeRect(26.5,26.5,W-53,H-53);
    c.fillStyle='#c1ddf0';c.font='bold 21px monospace';c.fillText('AFTERGLOW    /    STAR THEATER',62,77);
    c.textAlign='right';c.fillText('PHILIA    ✧    归途',1538,77);
  }

  function whale(c,fx) {
    var shape='M244 371C326 262 528 246 735 334Q1047 478 1142 323C1121 240 1071 247 1014 145Q1152 135 1226 242Q1295 126 1451 160Q1402 247 1250 286C1157 629 552 714 297 489Q231 432 244 371Z';
    var wash=c.createLinearGradient(799,266,859,610);
    wash.addColorStop(0,'#82ecff32');wash.addColorStop(.64,'#79b7ff0a');wash.addColorStop(1,'#aad7ff48');
    fill(c,shape,wash);stroke(c,shape,'#b5eaff70',1.8);
    stroke(c,'M251 410Q386 523 563 450M300 468Q494 589 675 547M350 517Q505 595 735 573','#9ddef46a',2.2);
    fill(c,'M604 443Q752 452 920 578Q835 588 772 564Q700 548 604 443Z','#8bd9ef3e');
    stroke(c,'M604 443Q752 452 920 578Q726 603 604 443','#c9f0fa9e',2);
    fx.glow(c,478,405,21,'#c7ffff91');fx.star(c,478,405,9,'#e5f7f7');
  }

  window.afStarMap=function (ui,route,api) {
    var fx=window.afScenery,n=route.length,at=n-1,frame=0;
    var canvas=document.createElement('canvas'),back=document.createElement('canvas');
    canvas.width=back.width=W;canvas.height=back.height=H;
    ui.main.appendChild(canvas);canvas.setAttribute('role','img');
    var c=canvas.getContext('2d'),paper=back.getContext('2d');
    ui.title('PHILIA   /   STAR THEATER','星图 · 归途');
    api.caption('菲莉娅的星图','「每次来，都可以把新去过的地方画进去。」');
    var points=route.map(function (_,i) {
      var index=(26+i*outline.length/n)%outline.length,k=Math.floor(index);
      var a=outline[k],b=outline[(k+1)%outline.length];
      return [a[0]+(b[0]-a[0])*(index-k),a[1]+(b[1]-a[1])*(index-k)];
    });
    sky(paper,fx);whale(paper,fx);
    paper.beginPath();
    points.forEach(function (pt) {paper.lineTo(pt[0],pt[1]);});
    if(n===outline.length)paper.closePath();
    paper.strokeStyle='#ceebfdac';paper.lineWidth=2;paper.stroke();
    points.forEach(function (pt,i) {
      fx.glow(paper,pt[0],pt[1],29,i%3?'#9cdeffe0':'#ffdfb2d8');
      fx.star(paper,pt[0],pt[1],13,i%3?'#eafaff':'#ffebc2');
    });
    function pad(i) {return String(i).padStart(2,'0');}
    function paint(phase) {
      c.drawImage(back,0,0);
      var x=points[at][0],y=points[at][1];
      fx.glow(c,x,y,63+16*phase,'#ffc884b0');fx.star(c,x,y,28,'#ffedba');
      c.beginPath();c.arc(x,y,34+7*phase,0,fx.tau);c.lineWidth=2.5;c.strokeStyle='#ffce88';c.stroke();
      c.textAlign='left';c.fillStyle='#ffdaa1';c.font='bold 27px monospace';
      c.fillText(pad(at+1)+' / '+pad(n),62,847);
      c.font='bold 35px "Microsoft YaHei", sans-serif';c.fillStyle='#e2f1fc';c.fillText(route[at].name,234,849);
      c.textAlign='right';c.font='23px "Microsoft YaHei", sans-serif';c.fillStyle='#bad2eb';
      c.fillText('菲莉娅  ·  为你留着靠过道的座位',1537,847);
    }
    function select(index,sound) {
      at=(index+n)%n;
      var place=route[at],msg='第 '+(at+1)+' / '+n+' 站　'+place.name;
      canvas.setAttribute('aria-label','星海里的蓝鲸，'+msg);
      ui.say(msg+'\n'+(place.id==='dome' && api.has('k18') ?
        '你坐过的那一格车厢，还亮着灯。' : memories[place.id] || '这一站，也想再去一次。'));
      if(sound)ui.music.key([7,9,12,14,16,19,21][at%7],0,true);
      cancelAnimationFrame(frame);paint(0);
      if(api.still() || document.hidden)return;
      var start=performance.now();
      function shimmer(now) {
        if(!ui.live || document.hidden)return;
        var t=fx.unit((now-start)/760);
        paint(Math.sin(Math.PI*t));
        if(t<1)frame=requestAnimationFrame(shimmer);
      }
      frame=requestAnimationFrame(shimmer);
    }
    canvas.onclick=function (e) {
      var box=canvas.getBoundingClientRect(),closest=0,dist=Infinity;
      var x=W*(e.clientX-box.left)/box.width,y=H*(e.clientY-box.top)/box.height;
      points.forEach(function (pt,i) {
        var d=Math.hypot(x-pt[0],y-pt[1]);
        if(d<dist) {dist=d;closest=i;}
      });
      if(dist<Math.max(50,23*W/box.width))select(closest,true);
    };
    ui.action('上一站',function () {select(at-1,true);});
    ui.action('下一站',function () {select(at+1,true);});
    ui.action('保存星图',function () {
      var station=at+1;
      cancelAnimationFrame(frame);paint(0);
      canvas.toBlob(function (blob) {
        if(!ui.live)return;
        if(!blob) {ui.say('星图没能印出来。再试一次吧。');return;}
        var link=document.createElement('a'),url=URL.createObjectURL(blob);
        link.download='Afterglow-My-Sky-'+pad(station)+'.png';link.href=url;link.click();
        setTimeout(function () {URL.revokeObjectURL(url);},30000);
      },'image/png');
    });
    ui.onkey=function (e) {
      var keys={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:n-1};
      if(Object.hasOwn(keys,e.key)) {e.preventDefault();select(keys[e.key],!e.repeat);}
    };
    ui.cleanup=function () {cancelAnimationFrame(frame);};
    select(at,false);
  };
})();
