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
  // Paint the horizon and the sky on different planes. The paper stays readable
  // during decoding or when the visitor takes the route offline.
  function sky(c,fx,coast,clouds) {
    var r=fx.rand,i,x,y;
    c.save();
    if(coast)c.drawImage(coast,0,0,W,H);
    else {
      var wash=c.createLinearGradient(0,0,0,H);
      wash.addColorStop(0,'#07162f');wash.addColorStop(.54,'#163565');
      wash.addColorStop(.78,'#766497');wash.addColorStop(.84,'#d8958f');
      wash.addColorStop(1,'#12223f');c.fillStyle=wash;c.fillRect(0,0,W,H);
      for(var level=0;level<3;level++) {
        var edge='M0 779';
        for(x=0;x<=W;x+=8) {
          y=655+level*43+Math.sin(x/98+level)*24+Math.sin(x/37)*9+15*r(x+level);
          edge+='L'+x+' '+Math.round(y);
        }
        fill(c,edge+'V789H0Z',['#4b548aa3','#384573df','#192d53'][level]);
      }
      c.fillStyle='#132649';c.fillRect(0,779,W,121);
    }
    c.save();c.globalCompositeOperation='screen';
    if(clouds) {
      var haze=fx.buffer(W,675);
      haze.drawImage(clouds,0,0,W,675);
      haze.globalCompositeOperation='destination-in';
      var veil=haze.createLinearGradient(0,0,0,675);
      veil.addColorStop(0,'#779adc13');veil.addColorStop(.21,'#779adc6a');
      veil.addColorStop(.68,'#779adc5b');veil.addColorStop(1,'transparent');
      haze.fillStyle=veil;haze.fillRect(0,0,W,675);c.drawImage(haze.canvas,0,0);
    }
    var count=clouds?390:1240;
    for(i=1;i<=count;i++) {
      x=r(i*13)*W;y=r(i+38)*684;
      var d=r(i+288);
      c.globalAlpha=(.27+r(i*9+37)*.64)*fx.unit((684-y)/130);
      c.fillStyle=i%5?'#b8e1fa':'#ffd598';c.fillRect(x,y,d*1.9+.36,d*1.9+.36);
      if(i%23===0)fx.star(c,x,y,2+d*3.7,'#d4effd');
    }
    c.restore();
    if(coast) {
      fx.glow(c,162,662,83,'#ffc36e76');
      fx.star(c,162,662,18,'#fff5db');
    }
    c.save();c.translate(800,790);c.strokeStyle='#b9ddfa48';c.lineWidth=1.2;
    for(i=0;i<4;i++) {
      c.setLineDash(i%2?[4,10]:[]);
      c.beginPath();c.arc(0,0,702-i*155,Math.PI+.14,fx.tau-.14);c.stroke();
    }
    c.setLineDash([]);c.strokeStyle='#ffe8b4a0';
    c.beginPath();
    for(i=10;i<=170;i++) {
      var angle=i*Math.PI/180,s=Math.sin(angle),v=Math.cos(angle),end=i%5?708:719;
      c.moveTo(702*v,-702*s);c.lineTo(end*v,-end*s);
    }
    c.stroke();c.restore();
    // Leave the water and ferry visible above the stamped station line.
    var border=c.createLinearGradient(0,757,0,900);
    border.addColorStop(0,'transparent');border.addColorStop(.6,'#081734d9');border.addColorStop(1,'#081734f5');
    c.fillStyle=border;c.fillRect(0,757,W,143);
    c.strokeStyle='#f8daa293';c.lineWidth=1.8;c.strokeRect(26.5,26.5,W-53,H-53);
    c.strokeStyle='#f8daa268';c.lineWidth=1;c.strokeRect(34.5,34.5,W-69,H-69);
    [[31,31],[1569,31],[31,869],[1569,869],[800,31],[800,869]].forEach(function (p) {
      fx.star(c,p[0],p[1],11,'#f7d59b');
    });
    c.textAlign='left';c.fillStyle='#deedfa';c.font='bold 21px monospace';c.fillText('AFTERGLOW    /    STAR THEATER',62,77);
    c.textAlign='right';c.fillText('PHILIA    ✧    归途',1538,77);
    c.restore();
  }

  function whale(c,fx) {
    var shape='M244 371C326 262 528 246 735 334Q1047 478 1142 323C1121 240 1071 247 1014 145Q1152 135 1226 242Q1295 126 1451 160Q1402 247 1250 286C1157 629 552 714 297 489Q231 432 244 371Z';
    var wash=c.createLinearGradient(799,266,859,610);
    wash.addColorStop(0,'#82ecff6a');wash.addColorStop(.64,'#277ea44b');wash.addColorStop(1,'#aad7ff78');
    fill(c,shape,wash);stroke(c,shape,'#b5eaffba',2.4);
    c.save();c.clip(new Path2D(shape));
    for(var i=1;i<9;i++) {
      c.beginPath();c.moveTo(254,411);
      c.bezierCurveTo(356,490+i*7,527,457+i*15,847,498+i*19);
      c.strokeStyle='#b1e1ff78';c.lineWidth=1.3;c.stroke();
    }
    c.lineWidth=1.2;c.strokeStyle='#def7ff89';
    for(i=0;i<7;i++) {
      c.beginPath();c.moveTo(1214,282);
      c.quadraticCurveTo(1158-i*8,175+12*i,1016,148);
      c.moveTo(1228,274);c.quadraticCurveTo(1354-i*11,184+18*i,1444,160);c.stroke();
    }
    c.fillStyle='#bdedffaa';
    for(i=1;i<=175;i++) {
      var x=251+886*fx.rand(i),y=244+172*fx.rand(i+87);
      c.beginPath();c.arc(x,y,.64+2*fx.rand(i+21),0,fx.tau);c.fill();
    }
    c.restore();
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
    function print(coast,clouds) {
      sky(paper,fx,coast,clouds);whale(paper,fx);
      paper.save();paper.beginPath();
      points.forEach(function (pt) {paper.lineTo(pt[0],pt[1]);});
      if(n===outline.length)paper.closePath();
      paper.strokeStyle='#142945ab';paper.lineWidth=6;paper.stroke();
      paper.strokeStyle='#e0f4ffd1';paper.lineWidth=2.4;paper.stroke();
      points.forEach(function (pt,i) {
        fx.glow(paper,pt[0],pt[1],26,i%3?'#74caffda':'#ffc05bc4');
        fx.star(paper,pt[0],pt[1],i%3?12:16,i%3?'#eafaff':'#ffebc2');
      });
      paper.restore();
    }
    print();
    function layer(name) {
      return fx.artwork(api,name,function () {return ui.live;}).catch(function () {return null;});
    }
    Promise.all([layer('starprint'),layer('nebula')]).then(function (art) {
      if(!ui.live || (!art[0] && !art[1]))return;
      print(art[0],art[1]);paint(0);
    });
    function pad(i) {return String(i).padStart(2,'0');}
    function paint(phase,from,time) {
      c.drawImage(back,0,0);
      var x=points[at][0],y=points[at][1];
      if(from && phase>0) {
        var d=fx.ease(Math.min(1,time*1.44));
        for(var i=0;i<9;i++) {
          var p=fx.unit(d-i*.034),a=from[0]+p*(x-from[0]),b=from[1]+p*(y-from[1])-28*4*p*(1-p);
          fx.star(c,a,b,(11-i)*phase,'#ffeebe');
        }
      }
      fx.glow(c,x,y,63+16*phase,'#ffc884b0');fx.star(c,x,y,28,'#ffedba');
      c.beginPath();c.arc(x,y,34+7*phase,0,fx.tau);c.lineWidth=2.5;c.strokeStyle='#ffce88';c.stroke();
      c.textAlign='left';c.fillStyle='#ffdaa1';c.font='bold 27px monospace';
      c.fillText(pad(at+1)+' / '+pad(n),62,847);
      c.font='bold 35px "Microsoft YaHei", sans-serif';c.fillStyle='#e2f1fc';c.fillText(route[at].name,234,849);
      c.textAlign='right';c.font='23px "Microsoft YaHei", sans-serif';c.fillStyle='#bad2eb';
      c.fillText('菲莉娅  ·  为你留着靠过道的座位',1537,847);
    }
    function select(index,sound) {
      var from=points[at];at=(index+n)%n;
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
        paint(Math.sin(Math.PI*t),sound?from:null,t);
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
