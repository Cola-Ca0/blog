/* J opens a notebook assembled from real local discoveries. Never infer an
   earlier visit date, or expose an unvisited stop as a travel button. */
(function () {
  'use strict';
  var stations=[
    ['bag-signal','76.2','灯室','海边的透镜在重播一封信。'],
    ['bag-star','88.4','双尾彗星','把分开的彗星拍进湖里。'],
    ['echo-lantern','93.9','灯市','在双塔之间放飞一盏心愿。'],
    ['orbital-2042','104.2','发射场','海湾观景台的旧电台，刻度还停在 20.42。']
  ];
  var tales=[
    ['tide-bell','放学铃','小镇的钟重新走动了。','留心海面上那座停在三点的钟。'],
    ['pier-delivered','西堤的晚饭','那封信换来了两副碗筷。','钟响后去窗边，把信送到西边的食堂。'],
    ['star-post','漂流瓶的下半封信','星光在湿纸上晒出一行字。','带着瓶里的纸条，拍一张双尾彗星。'],
    ['l14','街头重播','唱片店的歌传到了街对面。','让唱针落下，再去碰一碰跨街大屏。'],
    ['cat-home','键盘上的猫','回家时，黑猫抢先一步进了门。','和雨巷里的猫打个招呼，再回房间。'],
    ['stray-trip','顺风车','脚印一路跟到了远方。','把巷口的猫带回家，再去海边看看。'],
    ['meet-fish','蛋糕分你一半','她终于坐到了那张靠窗的桌子。','带着有花印的杯垫，回咖啡馆赴约。'],
    ['meet-claude','口袋里的糖','升降机边，她留给你回程的那颗糖。','领过通行卡，去山谷的观景台找找。'],
    ['meet-dragon','两个人的愿望','她把那枚金币塞回了你的口袋。','写完霄灯签，去看灯的地方转转。'],
    ['meet-gemini','副歌','霓虹桥边，有人陪你敲完了最后一拍。','拿着街机吐出的车票，再看看桥下。'],
    ['echo-scramble','山谷警报','最后一座楼沉入地下，初号机从雾中升起。','给地下机库通电，回到山谷接通警报。'],
    ['echo-voyage','万家灯火','一条船载着你的心愿驶过双塔。','放飞一盏灯，再点一下归港的帆船。'],
    ['echo-midnight','零点以后的街机','最后一班车带走了店铺的灯，留下一个隐藏关卡。','等到末班车过去，看看哪台机器还亮着。'],
    ['orbital-twister','风登陆的那晚','桥上跑过一队人，厂房的顶棚卷进了风里。','海湾观景台的电台里有另一场风暴。'],
    ['orbital-flight','越过云墙','火箭穿出了风暴。','听完观景台的电台，再试试重播。'],
    ['orbital-loss','断讯','信号灯在塔架上熄灭。','同一场风暴还有另一种结局。'],
    ['k04','鱼的回礼','一条银鱼换来了一脸海水。','钓到鱼以后，往浮标旁边看看。'],
    ['k09','高性能报告','小蟹被送了回来，钳子上多了一截海草。','跟着栈桥的小向导，寻找水下的潜望镜。'],
    ['k06','纸箱独奏','敲两下，等纸箱敲回来。','钢琴旁边的纸箱跟得上节拍。'],
    ['k14','走廊尽头','一段放学铃把窗外的晴天换成了雨夜。','在房间里找提琴小熊，跟着琴谱弹完那一小节。'],
    ['station-lit','终点留白','雨里，最后一趟车为你停了下来。','放学铃响过以后，在雨棚下的皮箱里找车票。'],
    ['m06','一位观众','菲莉娅给我留了一个靠过道的座位。那晚的星星，亮了整整一场。','在无人站检票，看看星空尽头还有谁在等。'],
    ['k18','玻璃上的银河','座舱经过最高点时，港口忽然很远。','从邮局出发去乐园，坐一圈摩天轮。'],
    ['m03','亲启','你给自己寄了一句话。','在西堤邮局写完信，再回房间拆包裹。'],
    ['k05','不要随便开箱','另一只靴子终于找到了。','沿海公路的隧道上方有条小路，草里藏着一只旧箱子。'],
    ['k01','一枚硬币的雨','茶杯还冒着热气，山雨就停了。','穿过废楼天台的鸟居，看看余额为零的赛钱箱。'],
    ['k20','铃声的另一面','山下的路曾经通往别的地方。','摇铃，然后望向鸟居中央。'],
    ['m05','下班之前','有人扯下了百叶窗，背后是三道笑声。','停车场里，缴费机右边的办公楼还有人值班。'],
    ['k02','今日账清','掌柜把最后一笔茶钱划掉了。','在港口临海的茶楼里认领一张账单。'],
    ['k03','蓝莓与星星','玻璃映出了一道弯弯的笑。','最后一块蛋糕留给了系着蓝丝带的客人。'],
    ['k15','旋钮的另一边','不同的地方，听得见不同的晚安。','在雨夜房间里转动收音机的旋钮。'],
    ['f15','方块小岛','被望远镜放大的海平线长出了棱角。','从天台望见港口，试试把望远镜往回拨一格。'],
    ['c02','高架桥下','谁从城里的天桥寄了一张落日？','洛圣都的栏杆旁，夹着一张街角明信片。'],
    ['broadcast-home','晚安，旅人','散落各地的声音，拼出了一段回家的旋律。','在手账的「电波」页收齐四段声音。'],
    ['homecoming','欢迎回来','你在门口听见了四个人和一只猫。','装满背包，推开合租公寓的门。']
  ];
  function el(p,tag,txt,cls) {
    var n=document.createElement(tag);
    if(cls)n.className=cls;
    if(txt)n.textContent=txt;
    p.appendChild(n);return n;
  }
  function button(p,name,fn) {
    var n=el(p,'button',name);n.type='button';n.onclick=fn;return n;
  }
  function nameplate(p,title,text) {
    var n=el(p,'div',null,'aw-entry');
    el(n,'strong',title);el(n,'p',text);return n;
  }
  var messages=['灯塔守夜人把最后一束光留给了晚归的船。','湖面把一颗星分成了两半，你带走了其中一半。','有人在双塔下写了两个字。平安。','远处的风停下来，听得见钥匙碰到门锁。','这里是回声电台。今晚最后一首，送给刚刚到家的你。'];
  // One local signal. Sound, transcript and the needle advance together.
  function broadcast(scope,note,play,api) {
    var ctx,voice,timer,start=0,live=false,part=-1;
    var c=scope.getContext('2d'),vol=document.getElementById('af-volume');
    var tune=[261.63,392,523.25,493.88,329.63,440,587.33,523.25,349.23,523.25,659.25,587.33,293.66,392,493.88,440,261.63,329.63,392,523.25];
    function face(time) {
      c.fillStyle='#081829';c.fillRect(0,0,800,108);
      c.fillStyle='#98bcd8';c.font='16px monospace';
      for(var i=0;i<=60;i++) {
        var x=40+i*12;
        c.fillStyle=i%5?'#3d5b74':'#98bcd8';c.fillRect(x,10,2,i%5?7:13);
        if(i%10===0)c.fillText(String(75+i*.5),x-10,43);
      }
      c.fillStyle='#5ba0e0';
      stations.forEach(function (s) { if(api.has(s[0]))c.fillRect(38+(Number(s[1])-75)*24,5,5,22); });
      for(i=0;i<121;i++) {
        var h=time<0?1:1+Math.abs(Math.sin(i*.31+time*4)*Math.cos(i*.07-time*6))*20;
        c.fillRect(40+i*6,76-h,3,2*h);
      }
      if(time>=0) {
        c.fillStyle='#d8eaf8';c.fillRect(39+720*Math.min(1,time/15),4,2,100);
      }
    }
    function stop() {
      live=false;clearTimeout(timer);
      if(voice) {voice.disconnect();voice=null;}
      if(ctx) {ctx.close().catch(function () {});ctx=null;}
    }
    function tone() {
      var Engine=window.AudioContext||window.webkitAudioContext;
      var level=Number(vol.value)/100;
      if(!Engine||!level)return;
      try {
        ctx=new Engine();ctx.resume().catch(function () {});
        voice=ctx.createGain();voice.gain.value=.14*level;voice.connect(ctx.destination);
        tune.forEach(function (pitch,i) {
          [1,.5].forEach(function (ratio,j) {
            var source=ctx.createOscillator(),gain=ctx.createGain(),when=ctx.currentTime+.75*i+.05;
            source.type=j?'sine':'triangle';source.frequency.value=pitch*ratio;
            source.connect(gain);gain.connect(voice);
            gain.gain.setValueAtTime(.0001,when);
            gain.gain.exponentialRampToValueAtTime(j ? .25 : .55,when+.027);
            gain.gain.exponentialRampToValueAtTime(.0001,when+1.48);
            source.start(when);source.stop(when+1.5);
          });
        });
      } catch(_) {stop();}
    }
    function next() {
      var t=(performance.now()-start)/1000,now=Math.min(4,Math.floor(t/3));
      if(part!==now) {part=now;note.textContent=messages[part];}
      if(!api.still())face(t);
      if(t>=15) {stop();play.textContent='再听一次';api.found('broadcast-home');}
      else timer=setTimeout(next,api.still()?200:58);
    }
    function silence() {
      if(!live)return;
      stop();face(-1);play.textContent='重新收听';
    }
    play.onclick=function () {
      if(live) {silence();return;}
      part=-1;start=performance.now();
      tone();
      live=true;play.textContent='停止';next();
    };
    face(-1);
    function visibility() {if(document.hidden)silence();}
    document.addEventListener('visibilitychange',visibility);
    return function () {stop();document.removeEventListener('visibilitychange',visibility);};
  }

  window.afNotes=function (panel,api) {
    var ledger=window.afKeepsakes,has=api.has,stop;
    var bar=el(panel,'header'),title=el(bar,'div');
    el(title,'small','AFTERGLOW  /  TRAVEL LOG');el(title,'h2','旅行手账');
    var exit=button(bar,'×',api.back);
    exit.setAttribute('aria-label','合上手账');
    var nav=el(panel,'nav'),body=el(panel,'div',null,'aw-pageset'),footer=el(panel,'footer');
    var places=api.seen.filter(function (id) {return Object.hasOwn(api.places,id);});
    var collected=ledger.items.filter(function (entry) {return has(ledger.code(entry));});
    var signals=stations.filter(function (s) {return has(s[0]);});
    var full=ledger.complete(has);
    function pages() {
      el(body,'small','按初次发现顺序排列，点地名可回访');
      var route=el(body,'div',null,'aw-index');
      places.forEach(function (id,i) {
        var b=button(route,'',function () {api.go(id);});
        var place=api.places[id];
        el(b,'small',String(i+1).padStart(2,'0')+' / '+place[1]);
        el(b,'strong',place[0]);
        if(id===api.stop)b.setAttribute('aria-current','location');
      });
    }
    function finalPage() {
      var first=places[0],name=api.places[first][0];
      var card=el(body,'div',null,'aw-return');
      var canvas=el(card,'canvas');canvas.width=1600;canvas.height=900;
      canvas.setAttribute('aria-label','返程纪念票，从现实站开往'+name);
      canvas.setAttribute('role','img');
      el(card,'strong','最后一页 · 菲莉娅的返程票');
      var note=el(card,'p');note.setAttribute('role','status');
      var row=el(card,'div');
      var save=button(row,'保存车票',null);
      button(row,'回到第一站',function () {api.go(first);});
      function retry() {
        if(!card.isConnected)return;
        note.textContent='车票没印好。可以重试，也可以直接回到'+name+'。';
        save.textContent='重新印票';save.disabled=false;save.onclick=print;
      }
      function print() {
        save.disabled=true;save.textContent='印票中';
        note.textContent='「过了零点，还有一班车送你回'+name+'。」';
        api.ticket().then(function (station) {
          if(!card.isConnected)return;
          window.afReturnTicket(canvas,station,api.places[first],[places.length,collected.length,tales.length]);
          canvas.toBlob(function (blob) {
            if(!card.isConnected)return;
            if(!blob) {retry();return;}
            save.textContent='保存车票';save.disabled=false;
            save.onclick=function () {
              var a=document.createElement('a'),url=URL.createObjectURL(blob);
              a.href=url;a.download='Afterglow-Return-Ticket.png';a.click();
              setTimeout(function () {URL.revokeObjectURL(url);},30000);
            };
          },'image/png');
        }).catch(retry);
      }
      print();
    }
    function stories() {
      var done=tales.filter(function (s) {return has(s[0]);});
      el(body,'small','手账里的故事  '+done.length+' / '+tales.length);
      if(full && done.length===tales.length && places.length===Object.keys(api.places).length) {
        button(body,'翻到最后一页',function () {turn(2);tabs[2].focus({preventScroll:true});});
      }
      done.forEach(function (s) {nameplate(body,s[1],s[2]);});
      if(!done.length)nameplate(body,'从一张票开始','去汐见站搭末班车吧。每段故事都会留下一笔。');
    }
    function unfinished() {
      var routes=ledger.detours(has);
      var missing=ledger.items.filter(function (entry) {return !has(ledger.code(entry));});
      var left=tales.filter(function (s) {return !has(s[0]);});
      function section(title,count) {
        var group=el(body,'details',null,'aw-clues');
        group.open=group===body.firstElementChild;
        var heading=el(group,'summary',title);
        el(heading,'small',String(count).padStart(2,'0'));
        return group;
      }
      if (routes.length) {
        var roads=section('从走过的地方再出发',routes.length);
        var shortNames={
          'city-cat':'跟猫走','city-rope':'摇红绳','city-records':'看招牌','city-garage':'过马路',
          'road-fork':'走岔路','summit-scarf':'翻围巾','city-cafe':'推门','lyco-radio':'调频',
          'city-ferry':'去码头',bear:'找小熊','piano-keys':'弹琴','class-door':'开门',
          'station-case':'找皮箱','dome-exit':'走侧门','pier-post':'去邮局','road-forest':'看树林',
          'maple-road':'上山','city-path':'过鸟居','shift-office':'进侧门'
        };
        var starts=new Set(routes.map(function (step) {return step[0];}));
        starts.forEach(function (id) {
          var here=api.places[id][0];
          el(roads,'small',here+(id===api.stop?'   /   你在这里':''),'aw-depart');
          routes.forEach(function (step) {
            if (step[0]!==id) return;
            var n=el(roads,'div',null,'aw-path');
            var name=step[1][0]==='@'?step[1].slice(1):shortNames[step[1]];
            var b=button(n,name,function () {api.go(id,step);});
            b.setAttribute('aria-label',here+' · '+name);
            b.title='回到'+here+'，标出入口';
            el(n,'p',step[2]);
          });
        });
      }
      if (missing.length) {
        var keepsakes=section('尚未收起的纪念品',missing.length);
        missing.forEach(function (entry) {
          var index=String(ledger.items.indexOf(entry)+1).padStart(2,'0');
          var row=nameplate(keepsakes,'线索 '+index,ledger.clue(entry,has));
          var step=ledger.lead(entry,has);
          if (step) button(row,'从'+api.places[step[0]][0]+'出发',function () {api.go(step[0],step);});
        });
      }
      if (left.length) {
        var endings=section('未完的故事',left.length);
        left.forEach(function (s) {el(endings,'p',s[3],'aw-entry');});
      }
      if (!routes.length && full && !left.length && places.length===Object.keys(api.places).length) finalPage();
    }
    function fm() {
      var name='回声电台  ·  '+signals.length+' / '+stations.length;
      el(body,'small',name);
      var scope=el(body,'canvas');scope.width=800;scope.height=108;scope.setAttribute('aria-hidden','true');
      var msg=el(body,'p',signals.length===stations.length?'四段声音都收到了，天台留了一首曲子。音量跟随首页电台。':'找到散落的声音，接通最后一档频率。');
      msg.setAttribute('role','status');
      var play=button(body,'收听广播',null);play.disabled=signals.length<stations.length;
      stop=broadcast(scope,msg,play,api);
      stations.forEach(function (s) {
        nameplate(body,has(s[0])?s[1]+' MHz  ·  '+s[2]:'等待信号',has(s[0])?'已收录':s[3]);
      });
    }
    function turn(page) {
      if(stop) {stop();stop=null;}
      body.replaceChildren();body.scrollTop=0;
      [pages,stories,unfinished,fm][page]();
      tabs.forEach(function (b,i) {b.setAttribute('aria-pressed',String(i===page));});
    }
    var tabs=['足迹','故事','线索','电波'].map(function (name,i) {
      return button(nav,name,function () {turn(i);});
    });
    var tally=el(footer,'span',api.count+' 地区   ·   '+collected.length+'/'+ledger.items.length+' 收藏');
    if(full) {
      if (!api.saved) {el(tally,'br');el(tally,'small','仅本次访问');}
      button(footer,'回家看看',api.home);
    } else el(footer,'small',api.saved?'本地存档':'仅本次访问');
    turn(0);exit.focus({preventScroll:true});
    return function () {if(stop)stop();panel.replaceChildren();};
  };
}());
