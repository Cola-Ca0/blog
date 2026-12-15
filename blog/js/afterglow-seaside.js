/* Travel keepsakes use the existing local discovery set. They never expire. */
(function () {
  'use strict';
  var items=[
    ['ticket','海上车票','汐见站的末班车。验票钳留下两个小孔，正好能穿一根绳子。'],
    ['shell','粉白海螺','捡自堤岸的钓竿旁。贴近耳朵，能听到电车过桥的声音。'],
    ['fish','小银鱼','它从鱼钩上挣脱时，鳞片在手心印出一道光。你把那道光画在了纸上。'],
    ['crab','金色小蟹','栈桥上的小向导。往左横走三步，又折回来两步，像在给谁指路。'],
    ['key','上弦钥匙','小船的座板下，铜钥匙拴着一块校徽。齿纹和钟楼的锁孔一样。'],
    ['letter','写给码头的信','“要是你路过西边的螃蟹食堂，请告诉他们，学校的钟又响了。明天放学，我还要一碗蟹粥。”'],
    ['signal','灯塔透镜','一枚口袋大小的玻璃透镜。边沿刻着四组灯号，和旧电脑收件箱里的那封信一样。'],
    ['bottle','漂流瓶','纸条被海水泡白了，只看得清几个字。「到糸守观景台，等彗星分开时，拍一张照片。」'],
    ['star','彗星相片','快门按下的那一刻，湖面上也落下了一颗星。'],
    ['soda','橙汽水','玻璃瓶上印着 LCL。把瓶子举到霓虹灯前，气泡就像在往上跑的小行星。'],
    ['bell','红绳金铃','黑猫把它留在电线坂的须贺神社石阶上。红绳的编法和屋顶那根一模一样。'],
    ['pass','靛色夜票','天台到洛圣都，往返有效。检票员在背面画了一只戴铃铛的猫。'],
    ['slip','停车小票','出口的屏幕写着 404，小票上却印着 04:04。背面有一行字，「穿过加油站，送到 LSPD 休息室。」'],
    ['patch','夜班徽章','藏蓝布章上绣着一颗金星。天亮以前，总有人替这座城醒着。'],
    ['vinyl','薄荷绿唱片','唱片店压的纪念单曲。透过唱片看街边的灯，整个雨夜都成了薄荷色。'],
    ['north','北行旧车票','糸守观景台的红围巾里夹着一张旧车票。终点是纳尔维克，背面画着一道绿色的极光。'],
    ['orbit','发射纪念邮票','航天发射中心寄来的纪念邮票。邮戳压住了椰树梢，那道白色的尾迹却一直伸出了齿孔。'],
    ['echo-lift','升降机通行卡','第三新东京市的地下升降机通行卡。小克大概会喜欢卡面上那座倒过来的城市。'],
    ['echo-lantern','手写霄灯签','璃月港的风掀起了纸角。朱砂印旁，墨迹还没干透。龙娘认得这种绳结。'],
    ['echo-coffee','留言杯垫','喫茶リコリコ的纸杯垫，边上留着一道浅浅的咖啡圈。拿给大肥鱼看看，她一定会注意到角落里的小字。'],
    ['echo-beat','星轨车票','秋叶原的街机吐出一张小票。捏住齿边，还能想起刚才的节拍。回家敲给 Gemini 听吧。']
  ];
  function el(parent,tag,text) {
    var node=document.createElement(tag);
    if (text) node.textContent=text;
    parent.appendChild(node);
    return node;
  }
  // Roommates, the bag and the journal share the same ledger, including older saves.
  function code(entry) {return entry[0].indexOf('echo-')===0?entry[0]:'bag-'+entry[0];}
  function clue(entry,has) {
    var hints={
      ticket:'汐见站的末班车快进站了。上车后看看检票钳留下了什么。',
      shell:'西堤的钓竿旁，有个小东西贴着画面下沿。试试「下一个物件」。',
      fish:'抛竿后别急着提竿。等浮漂一沉，按钮也会变成「收线」。',
      crab:'水没小镇的栈桥尽头，有个横着走路的小向导。',
      key:has('bag-crab')?'把小向导带到水没小镇的白色小船旁，看看座板下面。':'小船的座板卡住了。栈桥上有谁愿意搭把手？',
      letter:has('tide-bell')?'放学了。回水没小镇，看看钟楼左下方一楼的教室窗台。':
        has('bag-key')?'钥匙上的校徽还认得吗？先让水没小镇的钟楼响一回，再去窗边。':'放学以后才能取。钟停了，钥匙还在白色小船上。',
      signal:'海边灯塔的透镜里藏着一封信。让它重放一次灯号。',
      bottle:'灯塔的潮位表旁有一块礁石。退潮后，石缝里会有反光。',
      star:'在糸守观景台，看彗星分成两条尾巴，再用观景台的「拍照」。',
      soda:'雨夜街区的售货机还亮着。有一瓶橙色的饮料。',
      bell:'跟着街角的黑猫去电线坂，看看红扶手旁的第一级台阶。',
      pass:has('city-clear')?'从废楼天台搭一次缆车。检票员在票背面画了只猫。':'缆车正在等雨停。先去废楼天台摇红绳祈晴。',
      slip:'停车场的机器报错了。试试让它吐一张纸出来。',
      patch:!has('bag-slip')?'先去停车场留好那张印着时间的小票。':!has('shift-coffee')?
        '值夜班的人还在等咖啡。去 LSPD 休息室看看交班簿。':'带着咖啡和停车小票，回 LSPD 休息室交班。',
      vinyl:'唱片店里有一张薄荷绿的唱片。让唱针落下去。',
      north:'糸守观景台的红围巾被风吹起了一个角。翻翻看。',
      orbit:'在航天发射中心看一次黄昏发射。等到火箭离地，邮戳才会盖好。',
      'echo-lift':'山谷右边的电梯通向一座地下机库。到站时记得看一眼出票口。',
      'echo-lantern':'在璃月港找摊主要一支笔。霄灯上可以写一句心愿。',
      'echo-coffee':has('echo-order')?'饮料送到了。回到咖啡馆，翻一翻杯底垫着的纸。':'在雨夜街区的咖啡馆进店点单，喝完别急着走。',
      'echo-beat':has('akiba')?'秋叶原右侧的街机。十二拍里接住八拍，就能赶上星轨末班车。':
        '雨夜街区 → 咖啡馆 → 秋叶原。进店后点下面的「秋叶原」，再去右侧街机。'
    };
    return hints[entry[0]];
  }
  // Every route starts at a real stop. Following a suggestion only points to
  // the exit there. The player still has to solve the puzzle or take the ride.
  // A leading @ denotes a toolbar button; other keys are scene hotspot IDs.
  var roads={
    roof:['room','@天台','点「天台」，去看看今天是谁在值班。'],
    room:['roof','@回房间','收音机还开着，点「回房间」去看看。'],
    flat:['room','@串门','隔壁传来碗筷声，去「串门」吧。'],
    coast:['room','@看照片','点「看照片」，沿着铁轨去海边。'],
    pier:['coast','@码头','往左走到栈桥，或点「码头」。'],
    tide:['coast','@等车','先等车，车门开后上车，一直坐到海的另一边。'],
    beacon:['pier','@灯塔','堤岸尽头的灯塔，每晚都在重复一段灯号。'],
    road:['pier','@公路','从「公路」出发，看看旅行车停在哪个弯道。'],
    summit:['road','@进隧道','穿过隧道，山顶还有人在等彗星。'],
    street:['room','@出门','选「出门」，走进雨里的霓虹街区。'],
    lane:['street','city-cat','跟着巷口的黑猫走一段。'],
    shrine:['lane','@上天台','顺着红扶手上天台，听听雨声。'],
    vista:['shrine','city-rope','如果还在下雨，先摇红绳祈晴，再搭缆车。'],
    records:['street','city-records','点亮唱片招牌，看看谁在值夜班。'],
    garage:['records','@停车场','自行车筐里的纸条写着「停车场见」。'],
    fuel:['garage','@加油站','跟着停车场出口的灯去加油站。'],
    duty:['fuel','@休息室','从便利店旁走到休息室，桌上还有一本交班簿。'],
    orbital:['road','road-fork','隧道前有条沿海岔路，去看海湾上空的白线。'],
    narvik:['summit','summit-scarf','翻翻长椅上的红围巾，再搭「北上」的列车。'],
    lyco:['street','city-cafe','推开咖啡馆的门，柜台上还亮着灯。'],
    akiba:['lyco','@秋叶原','点「秋叶原」，沿电车线进城。'],
    tokyo:['lyco','lyco-radio','把柜台右边的收音机调到山谷。'],
    liyue:['roof','@望远镜','用望远镜看海湾，选「去港口」。'],
    school:['room','bear','提琴小熊还记得最后一节音乐课。'],
    platform:['school','piano-keys','弹完约定的旋律，推开走廊的门。'],
    dome:['platform','station-case','在皮箱旁检票，再搭那班没有终点的车。'],
    park:['dome','dome-exit','从放映厅侧门出去，看看海风里的灯。'],
    mailroom:['pier','pier-post','西堤上，螃蟹食堂右边有家邮局。'],
    grove:['road','road-forest','抬头看隧道上方的树林。'],
    temple:['grove','maple-road','拾级而上，顺着红枫去找铃声。'],
    hall:['garage','shift-office','缴费机右后方，写字楼亮着灯的侧门虚掩着。']
  };
  function route(id,has) {
    // Point to the next step even when a local puzzle is already half solved.
    if (id==='vista' && has('city-clear')) return ['shrine','@搭缆车','天已经放晴了，去搭缆车。'];
    if (id==='platform' && has('k14')) return ['school','class-door','琴声还没散，走廊的门已经开了。'];
    if (id==='narvik' && has('bag-north')) return ['summit','@北上','车票在背包里，点「北上」去坐夜车。'];
    if (id==='garage' && has('street')) return ['street','city-garage','穿过斑马线，去找总在报错的缴费机。'];
    if (id==='temple' && has('shrine')) return ['shrine','city-path','穿过鸟居，沿着山道去听铃声。'];
    if (id==='park' && has('mailroom')) return ['mailroom','@乐园','港口的船还能搭一趟，去对岸的乐园。'];
    if (id==='liyue' && has('tokyo')) return ['tokyo','city-ferry','点山谷湖边的码头，跟晚归的帆船走。'];
    return roads[id];
  }
  function detours(has) {
    return Object.keys(roads).filter(function (id) {return !has(id);})
      .map(function (id) {return route(id,has);})
      .filter(function (row) {return has(row[0]);});
  }
  function lead(entry,has) {
    var locations={
      ticket:['coast','@等车'],shell:['pier','pier-shell'],fish:['pier','pier-rod'],
      crab:['tide','tide-crab'],key:['tide','tide-boat'],letter:['tide',has('tide-bell')?'tide-class':'tide-clock'],
      signal:['beacon','beacon-lens'],bottle:['beacon','beacon-dial'],star:['summit','@彗星'],
      soda:['street','city-soda'],bell:['street','city-cat'],pass:['shrine',has('city-clear')?'@搭缆车':'city-rope'],
      slip:['garage','shift-meter'],patch:['duty','shift-board'],vinyl:['records','shift-player'],
      north:['summit','summit-scarf'],orbit:['orbital','orbital-pad'],
      'echo-lift':['tokyo','@下机库'],'echo-lantern':['liyue','harbor-ink'],
      'echo-coffee':['lyco',has('echo-order')?'lyco-note':'lyco-bell'],'echo-beat':['akiba','akiba-arcade']
    };
    var id=entry[0];
    if (id==='letter' && !has('bag-key') && !has('tide-bell')) id='key';
    if (id==='key' && !has('bag-crab')) id='crab';
    if (id==='patch' && !has('bag-slip')) id='slip';
    var step=locations[id].concat(clue(entry,has)),checked=new Set();
    while (!has(step[0])) {
      if (checked.has(step[0])) return null;
      checked.add(step[0]);
      step=route(step[0],has);
    }
    return step;
  }
  window.afKeepsakes={
    detours:detours,lead:lead,
    items:items,code:code,clue:clue,
    complete:function (has) {return items.every(function (item) {return has(code(item));});}
  };
  function luggageTag(canvas,index) {
    var c=canvas.getContext('2d');
    canvas.width=192;canvas.height=144;c.scale(3,3);c.translate(32,24);c.rotate(-.09);
    c.strokeStyle='#7194ad';c.lineWidth=.74;
    c.beginPath();c.moveTo(-23,-15);c.lineTo(15,-15);c.lineTo(24,-7);
    c.lineTo(24,7);c.lineTo(15,15);c.lineTo(-23,15);c.closePath();
    c.fillStyle='#243d55';c.fill();c.stroke();
    c.save();c.setLineDash([1.2,1.6]);c.strokeStyle='#64859f';
    c.strokeRect(-20,-12,31,24);c.restore();
    c.beginPath();c.arc(17,0,2.55,0,Math.PI*2);c.fillStyle='#10243a';c.fill();c.stroke();
    c.fillStyle='#aac4d6';c.textAlign='center';c.font='bold 18px Georgia,serif';c.fillText('?',-6,6);
    c.rotate(.09);c.fillStyle='#96afc5';c.font='600 6px monospace';
    c.fillText(String(index+1).padStart(2,'0'),20,18);
  }
  window.afBag=function (panel,has,close,goHome,wish,go,collection) {
    function collected(entry) {
      return has(code(entry));
    }
    var head=el(panel,'header'), titles=el(head,'div'), seen=items.filter(collected);
    el(titles,'small','AFTERGLOW   /   '+seen.length+' OF '+items.length);
    el(titles,'h2','旅行背包');
    var complete=seen.length===items.length;
    if(complete && goHome) {
      var invitation=el(head,'button','回家看看');
      invitation.type='button';invitation.className='aw-invite';invitation.onclick=goHome;
    }
    var back=el(head,'button','×');
    back.type='button'; back.setAttribute('aria-label','收好背包'); back.onclick=close;
    var grid=el(panel,'nav'), note=el(panel,'article');
    grid.setAttribute('aria-label','沿途收藏');
    note.setAttribute('role','status');
    var specimen=el(note,'canvas');
    specimen.setAttribute('aria-hidden','true');specimen.width=404;specimen.height=303;specimen.hidden=true;
    var title=el(note,'strong','带点什么回家吧'), story=el(note,'p','汐见站的末班车会留下一张票。雨夜街角的售货机里也藏着东西。');
    var marker=el(note,'button','带路');
    marker.className='aw-lead';marker.type='button';marker.hidden=true;
    function select(btn,id) {
      if(collection)collection.show(specimen,id);
      marker.hidden=true;
      Array.prototype.forEach.call(grid.children,function (b) {
        b.setAttribute('aria-pressed',String(btn===b));
      });
    }
    items.forEach(function (entry,index) {
      var can=collected(entry), btn=el(grid,'button'), icon=el(btn,'canvas');
      btn.type='button'; icon.setAttribute('aria-hidden','true');
      icon.width=64; icon.height=48;
      el(btn,'span',can?entry[1]:'未发现');
      if (!can) {
        btn.className='aw-missing';btn.setAttribute('aria-pressed','false');
        btn.setAttribute('aria-label','未发现 · 查看第 '+(index+1)+' 件线索');
        luggageTag(icon,index);
        btn.onclick=function () {
          select(btn);title.textContent='线索 · '+String(index+1).padStart(2,'0');
          story.textContent=clue(entry,has);
          var step=lead(entry,has);
          if (step) {
            marker.hidden=false;marker.onclick=function () {go(step[0],step);};
          }
        };
        return;
      }
      window.afSouvenir(icon,entry[0]);
      btn.setAttribute('aria-pressed','false');
      btn.onclick=function () {
        select(btn,entry[0]);
        title.textContent=entry[1]; story.textContent=entry[2];
        if (entry[0]==='fish' && has('k04')) {
          title.textContent+=' · 浮标边的回礼';
          story.textContent='一小张晒干的画纸。银鱼旁边画着一串歪歪扭扭的水花，最下面写着「下次换我请你」。';
        }
        if (entry[0]==='crab' && has('k09')) {
          title.textContent+=' · 潜望镜归来';
          story.textContent='钳子上缠着一截海草。'+(has('tide-bell')?'每听见一声钟响，它就把小旗挥一下。':
            has('bag-key')?'它举着这面小旗，指向停在三点的钟楼。':'它举着这面小旗，催你去看看白色小船的座板。');
        }
        if (entry[0]==='letter' && has('pier-delivered')) title.textContent+=' · 已送达';
        if (entry[0]==='bottle' && has('star-post')) story.textContent='星光显出了后半句。「我没有赶上末班车。谢谢你，替我把这一晚带了回来。」';
        if (entry[0]==='star' && has('star-post')) title.textContent+=' · 零点零七分';
        if (entry[0]==='slip' && has('bag-patch')) title.textContent+=' · 已交班';
        if (entry[0]==='vinyl' && has('l14')) title.textContent+=' · 街头重播';
        if (entry[0]==='echo-lantern' && wish) story.textContent='霄灯签上的字还没干。「'+wish+'」';
        if (entry[0]==='north' && has('narvik')) title.textContent+=' · 已到站';
        if (entry[0]==='echo-beat' && has('akiba-midnight-star')) {
          title.textContent+=' · 零点加演';
          story.textContent='票角盖了一枚小星星。高架桥上的车都开走了，副歌却还留在耳朵里。';
        }
      };
      if (!complete && seen[seen.length-1]===entry) btn.click();
    });
    if(complete) {
      title.textContent='一张从门缝塞进来的纸条';
      story.textContent='「今晚别在外面吃。回公寓，进门先别开灯。」落款是四个签名和一枚爪印。';
      select(null,'crane');
    } else if(!seen.length) story.textContent='点一下问号，看看有什么线索。';
    back.focus({preventScroll:true});
    return function () {if(collection)collection.dispose();panel.replaceChildren();};
  };

  // Wave glints occupy only open water. Each strip follows the illustrated shoreline.
  var water={
    pier:[[.46,.68,.63,.75],[.58,.76,.55,.73],[.67,.91,.58,.705],[.305,.40,.76,.802]],
    tide:[[.18,.46,.695,.915],[.554,.69,.585,.667],[.717,.84,.69,.743],[.47,.75,.875,.995]]
  };
  function shimmer(c,area,t) {
    var spans=water[area];
    for (var i=0;i<122;i++) {
      var band=spans[i%spans.length], a=Math.sin(t*(1+i%5*.27)+i*7.9);
      var x=(band[0]+(band[1]-band[0])*(i*157%419)/419)*1200;
      var y=(band[2]+(band[3]-band[2])*(i*79%211)/211)*471;
      if (a<=.1) continue;
      c.fillStyle=area==='pier'?'#ffe9ab':'#dbfeff'; c.globalAlpha=a*a*.8;
      var xx=x+Math.sin(t+i)*4;
      c.beginPath();c.ellipse(xx,y,.8+(i%7)*.58,.49,.03*Math.sin(i),0,Math.PI*2);c.fill();
      if (i%11===0 && a>.83)flash(c,xx,y,4,.82);
    }
    c.globalAlpha=1;
  }
  function ripple(c,x,y,r,opacity) {
    c.save(); c.strokeStyle='#fdf6de'; c.globalAlpha=opacity; c.lineWidth=1.2;
    c.beginPath(); c.ellipse(x,y,r,r*.22,0,0,Math.PI*2); c.stroke(); c.restore();
  }
  function flash(c,x,y,r,a) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#fff3bd');g.addColorStop(.36,'#ffdd86a9');g.addColorStop(1,'#ffbe5800');
    c.save(); c.globalAlpha=a; c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  var face;
  function clockFace() {
    var dial=document.createElement('canvas');dial.width=dial.height=280;
    var p=dial.getContext('2d'),tau=Math.PI*2;
    p.scale(4,4);p.translate(35,35);
    var rim=p.createLinearGradient(-12,-31,6,31);
    ['#865546','#e5bd8c','#533c32','#d7ae80','#84543c'].forEach(function (s,i){rim.addColorStop(i/4,s);});
    p.fillStyle=rim;p.beginPath();p.arc(0,0,31.6,0,tau);p.fill();
    var glaze=p.createRadialGradient(6,8,6,4,7,35);
    glaze.addColorStop(0,'#fff6dd');glaze.addColorStop(.75,'#f1e4ca');glaze.addColorStop(1,'#bb9c82');
    p.fillStyle=glaze;p.beginPath();p.arc(0,0,30,0,tau);p.fill();p.strokeStyle='#725642';p.lineWidth=.8;p.stroke();
    p.strokeStyle='#a07b50';p.lineWidth=.32;p.beginPath();p.arc(0,0,18,0,tau);p.stroke();
    p.fillStyle='#273546';p.textAlign='center';p.textBaseline='middle';p.font='bold 6px Georgia,serif';
    for(var j=0;j<60;j++) {
      p.save();p.rotate(j*tau/60);p.fillRect(-.3,-28.5,j%5 ? .48 : .96,j%5?1.25:2.6);p.restore();
      if(j%5===0)p.fillText(String(j/5||12),Math.sin(j*tau/60)*22,-Math.cos(j*tau/60)*22+.2);
    }
    p.save();p.beginPath();p.arc(0,0,29.5,0,tau);p.clip();p.fillStyle='#84584eb0';
    for(j=0;j<185;j++)p.fillRect(28*Math.sin(j*57),28*Math.cos(j*3.45),.48,.23);
    p.restore();p.strokeStyle='#bda777';p.lineWidth=.5;p.beginPath();p.arc(0,10,3.3,0,tau);p.stroke();
    p.beginPath();p.moveTo(-9,10);p.lineTo(9,10);p.moveTo(0,5);p.lineTo(0,14);p.stroke();
    return dial;
  }
  function tickClock(c,seconds) {
    if(!face)face=clockFace();
    c.save();c.translate(388,75);c.transform(.78,.225,0,1,0,0);
    c.drawImage(face,-35,-35,70,70);
    function hand(angle,len,w,col) {
      c.save();c.rotate(angle*Math.PI*2);c.fillStyle=col;
      c.shadowColor='#5334256b';c.shadowOffsetX=1;c.shadowOffsetY=1.7;
      c.beginPath();c.moveTo(-w*.3,4);c.lineTo(-w*.48,-len*.65);c.lineTo(0,-len);c.lineTo(w*.48,-len*.65);
      c.lineTo(w*.3,4);c.closePath();c.fill();c.restore();
    }
    hand((3+seconds/3600)/12,16,3.3,'#26324b');
    hand(seconds/3600,24,2.3,'#273653');
    hand(seconds/60,26,.88,'#b53b26');
    c.fillStyle='#89451d';c.beginPath();c.arc(0,0,1.9,0,Math.PI*2);c.fill();
    c.fillStyle='#ffe892';c.beginPath();c.arc(.2,-.5,.72,0,Math.PI*2);c.fill();
    c.beginPath();c.arc(0,0,29.5,0,Math.PI*2);c.clip();
    var glass=c.createLinearGradient(-20,-11,18,11);
    glass.addColorStop(0,'#f6f7fc05');glass.addColorStop(.28,'#fffaf339');
    glass.addColorStop(.3,'#f9fbff03');glass.addColorStop(1,'#bcd4e724');
    c.fillStyle=glass;c.fillRect(-33,-33,66,66);c.restore();
  }
  function enamel(c,x,y,r,colors) {
    var g=c.createLinearGradient(x-r,y,x+r,y);
    colors.forEach(function (color,i){g.addColorStop(i/(colors.length-1),color);});
    return g;
  }
  function drift(c,t,x,y,small) {
    ripple(c,x,y,small?6:11+2*Math.cos(t),.63);
    c.save();c.translate(x,y);c.rotate(.13*Math.sin(3*t));
    if(small)c.scale(.6,.68);
    var red=enamel(c,0,0,7,['#722b30','#ff8742','#ed3523','#b72727','#ff8e3a']);
    c.strokeStyle='#4d2936';c.fillStyle='#472b28';c.lineWidth=.9;
    c.beginPath();c.roundRect(-.83,-19,1.66,14,.7);c.fill();
    c.beginPath();c.roundRect(-3.2,-13,6.4,8,2.3);c.fillStyle=red;c.fill();c.stroke();
    c.beginPath();c.moveTo(-6.7,.16);c.quadraticCurveTo(-8,-10,0,-9.6);c.quadraticCurveTo(8,-10,6.7,.16);
    c.quadraticCurveTo(0,2.64,-6.7,.16);c.fill();c.stroke();
    c.fillStyle=enamel(c,0,0,7,['#9e604a','#fff5c6','#ffdfb1','#e2967b']);
    c.beginPath();c.moveTo(-6.1,-6);c.quadraticCurveTo(0,-4.5,6.1,-6);
    c.lineTo(6.7,-3.4);c.quadraticCurveTo(0,-1.8,-6.7,-3.4);c.closePath();c.fill();
    c.fillStyle='#ffde83';c.beginPath();c.arc(0,-19,1.36,0,2*Math.PI);c.fill();
    if(!small) {
      c.save();c.translate(-2.7,-16);c.rotate(-.36);
      c.fillStyle='#fff0b8';c.fillRect(-4,-2,6,4);c.fillStyle='#b56131';c.fillRect(-3,-1,3,.57);
      c.restore();
    }
    c.restore();
    for(var i=1;i<=5;i++) {
      c.fillStyle=i%2?'#ffecad76':'#fa6c436e';
      c.beginPath();c.ellipse(x+2*Math.sin(t*3+i),y+1.6*i,6-i,.54,0,0,Math.PI*2);c.fill();
    }
  }
  function lookout(c,t,y) {
    var sea=['#103953','#4999a3','#daedda','#4187a0','#1c4459'];
    c.save();c.translate(590,y);
    c.lineCap='round';c.lineJoin='round';
    c.beginPath();c.moveTo(-2,0);c.lineTo(-2,-11);c.quadraticCurveTo(-2,-16,4,-16);c.lineTo(9,-16);
    c.strokeStyle='#175067';c.lineWidth=7.6;c.stroke();c.strokeStyle=enamel(c,-2,0,4,sea);c.lineWidth=6.5;c.stroke();
    c.beginPath();c.moveTo(-3,-11);c.quadraticCurveTo(-3,-17,4,-17);c.lineTo(8,-17);
    c.strokeStyle='#d4ecdb';c.lineWidth=1.6;c.stroke();
    c.fillStyle='#27536b';c.beginPath();c.roundRect(5,-20,7,8,1.7);c.fill();
    c.fillStyle='#9f9f70';c.beginPath();c.ellipse(11,-16,2.7,4.2,0,0,Math.PI*2);c.fill();
    c.fillStyle='#225b78';c.beginPath();c.ellipse(11.4,-16,2.1,3.43,0,0,Math.PI*2);c.fill();
    c.fillStyle='#c4f6fc';c.beginPath();c.ellipse(11,-17,.82,1.46,.4,0,Math.PI*2);c.fill();
    c.fillStyle='#214e6b98';c.beginPath();c.ellipse(-2,.75,6,1.1,0,0,Math.PI*2);c.fill();
    c.restore();
    ripple(c,588,y,10+Math.sin(t*2)*2,.58);
    flash(c,601,y-18,5,.71+.25*Math.cos(t*2.5));
    for(var j=0;j<3;j++) {
      c.fillStyle='#17498069';c.beginPath();c.ellipse(588+Math.sin(t*2+j)*2,y+4+j*2.1,3,.71,0,0,Math.PI*2);c.fill();
    }
  }
  window.afSeaside=function (canvas,place,api) {
    var c=canvas.getContext('2d'), has=api.has, found=api.found, say=api.caption;
    var pier=place==='pier', quay=.918, fishAt=null, bite=false, pull, rings=null, began=api.clock();
    function point(id,name,x,y,action) {
      return api.point(place+'-'+id,name,x,y,function () {
        if (fishAt!==null && action!==fish) resetLine();
        action(); api.draw();
      });
    }
    function resetLine() {
      fishAt=null; bite=false; api.rename(pull,'钓鱼');
    }
    function watchFloat() {
      if (bite) return;
      bite=true; api.rename(pull,'收线');
      say('鱼漂沉了','现在收线！');
    }
    var splash=-10;
    function fish() {
      if (fishAt===null) {
        api.focus(.825,.58);
        fishAt=api.clock(); bite=false;
        say('抛竿','等鱼漂往下一沉，再点「收线」。');
        api.rename(pull,'提竿');
        if (api.still()) watchFloat();
      } else if (!bite) {
        resetLine();say('太早啦','只钓到了一圈水纹。等红色鱼漂沉下去再试试。');
      } else {
        resetLine(); found('bag-fish');
        say('小银鱼 · 已收入背包','旁边的浮标晃了两下。一张湿漉漉的纸条钻了出来。');
      }
      api.draw();
    }
    function diner() {
      found('h13');
      if (has('bag-letter')) {
        var again=has('pier-delivered');
        found('pier-delivered');
        say('高性能螃蟹食堂',again?'窗边那张桌子已经摆了两副碗筷。':'老板读完信，掀开锅盖。“放学了啊。那就再煮一碗。”');
      } else say('高性能螃蟹食堂','今天的黑板上写着「等学校的钟再响一次，蟹粥就开锅」。');
    }
    function boat() {
      if (!has('bag-crab')) { say('白色小船','座板卡住了。栈桥上有只小螃蟹，正朝这边挥钳子。');return; }
      found('bag-key');
      say('上弦钥匙 · 已收入背包','小蟹从座板下面推出一把黄铜钥匙。柄上刻着钟楼的图案。');
    }
    function schoolClock() {
      api.focus(.322,.24);
      if (!has('bag-key')) say('三点整','钟停了。钟楼下面画着一只小船，旁边歪歪扭扭地写着「钥匙在值日生那里」。');
      else {
        if (!has('tide-bell')) began=api.clock();
        found('tide-bell');rings=api.clock();
        say('放学铃','黄铜钥匙正好合适。秒针动了，走廊下的水面荡开三圈波纹。去教室窗边看看。');
      }
      api.draw();
    }
    function classroom() {
      if (!has('tide-bell')) {say('海边教室','课桌上还放着半张课程表，最后一行写着「放学后取信」。');return;}
      found('bag-letter');
      say('窗台上的信 · 已收入背包','收件人写着「西堤，高性能螃蟹食堂」。带回海滨码头吧。');
    }
    if (pier) {
      say('西堤的晚饭',has('bag-letter')&&!has('pier-delivered')?'那封信要送到红布帘下面的螃蟹食堂。':'左边的食堂冒着热气。拖到右边，防波堤上还有一根钓竿。');
      point('shop','螃蟹食堂',.129,.344,diner);
      point('post','西堤邮局',.226,.524,function () {api.go('mailroom');});
      point('boat','白色渔船',.329,.545,function () {
        say('渔船上的收音机',has('pier-delivered')?'“明天的校船照常出发。”':'“这里是汐见。今天最后一趟列车，开往旧学校。”');
      });
      point('tower','防波堤灯塔',.941,.391,function () {api.go('beacon');});
      point('shell','岸边的海螺',.854,quay,function () { found('bag-shell');say('粉白海螺 · 已收入背包','壳里除了海浪声，还有很轻的一声报站。'); }).className='aw-treasure';
      point('rod','堤岸钓竿',.849,.732,fish);
      point('fin','浮标旁的纸条',.659,.704,function () {
        if(!has('bag-fish')) {say('署名 Gura 的纸条','「可以分我一条吗？」纸条的箭头指向右边的钓竿。');return;}
        found('k04');splash=api.clock();
        say('给 Gura 的小银鱼','刚把鱼递下去，海水就溅了你一脸。一张画着小银鱼的回礼收进了背包。');
      }).className='aw-inlay';
      pull=api.tool('fish','钓鱼',fish);
      api.tool('beacon','灯塔',function () { api.go('beacon'); });
      api.tool('drive','公路',function () { api.go('road'); });
    } else {
      say('昔日的街道',has('pier-delivered')?'钟还在走。明天放学，有人会在码头等你。':has('bag-letter')?'要把信带回西堤的螃蟹食堂。':has('tide-bell')?'钟楼的指针转了起来，教室窗台上压着一封信。':'钟楼停在三点，海面下的台阶通往教室。拖动看看栈桥另一头。');
      point('clock','学校钟楼',.323,.159,schoolClock).className='aw-dial';
      point('class','海边教室',.121,.569,classroom);
      point('music','二楼音乐室',.222,.281,function () {api.go('school');});
      point('stairs','水下台阶',.175,.812,function () {say('水下台阶','最下面一级已经看不清了。两条小鱼从扶手间穿过去。');});
      point('boat','白色小船',.619,.769,boat);
      point('sub','水下的潜望镜',.491,.717,function () {
        if(!has('bag-crab')) {say('艇里的值日生','「请把右边栈桥上的小螃蟹带过来！」落款是亚托莉。');return;}
        found('k09');rings=api.clock();
        say('亚托莉 · 高性能报告','「我可是高性能的！连它钳住哪颗螺丝都算出来了。」小蟹被还给了你，钳子上多了一截海草。');
      }).className='aw-inlay';
      point('mirror','旧路口的反光镜',.878,.461,function () {say('旧路口','镜子里还有一条通学路。沿电线杆走到底，曾经是车站。');});
      point('crab','栈桥的小蟹',.804,.754,function () {
        found('bag-crab');say('金色小蟹 · 已收入背包','它爬进背包，又从侧袋探出头。钳尖指向了旁边的小白船。');
      }).className='aw-treasure';
      api.tool('clock','钟楼',schoolClock);
    }
    api.tool('bag','背包',api.bag);
    api.tool('train',pier?'回车站':'返程',pier?api.station:api.board);
    api.tool('pin','',function () { api.cycle(1); },'下一个物件');
    function draw(t) {
      if (!c) return;
      c.clearRect(0,0,1200,471);shimmer(c,place,t);
      if (pier) {
        var age=api.still()&&t-splash<2 ? .46 : t-splash;
        var buoy=333+2*Math.sin(3*t);
        drift(c,t,793,buoy,false);
        if(age<2) {
          ripple(c,793,buoy,12+35*age,.86*(1-age/2));
          for(var j=0;j<34;j++) {
            var v=age*(1+.028*(j%5)),h=v*(158+79*Math.sin(j*157))-191*v*v;
            if(h>0) {
              c.fillStyle=j%2?'#94e7f4':'#ffe9cd';
              c.beginPath();c.ellipse(793+v*112*Math.sin(j*20),buoy-h,.74+.38*(j%3),1.74+(j%4)*.52,.58*Math.sin(j*20),0,Math.PI*2);c.fill();
            }
          }
        }
        flash(c,1129,179,15,Math.pow(Math.max(0,Math.sin(t*1.4)),8));
        if (!has('bag-shell')) flash(c,1025,431,11,.58+.4*Math.sin(t*3));
        if (fishAt!==null) {
          var elapsed=t-fishAt;
          if (api.still()||elapsed>=2.45) watchFloat();
          // Cast into the blue strip between the sunset reflection and the rod.
          var x=972+2*Math.sin(t),y=316+Math.sin(t*4)*1.5+(bite?11:0);
          c.strokeStyle='#f7f1dee6'; c.lineWidth=.9;
          c.beginPath();c.moveTo(1128,269);c.quadraticCurveTo(1048,257,x,y);c.stroke();
          drift(c,t,x,y,true);
          if (bite) {
            var bloom=.65+.28*Math.cos(t*6);
            flash(c,x,y-11,18,bloom);
            // The line tugs under, sending out two ripples around the float.
            ripple(c,x,y+1,12+bloom*8,bloom);ripple(c,x,y+2,14+bloom*18,.5*bloom);
          }
        }
      } else {
        var y0=339+1.71*Math.sin(t*2);
        lookout(c,t,y0);
        tickClock(c,has('tide-bell')?t-began:0);
        if (has('tide-bell')&&!has('bag-letter')) flash(c,146,267,17,.77+.19*Math.sin(t*3));
        if (has('bag-crab')&&!has('bag-key')) flash(c,743,360,14,.75+.24*Math.sin(t*3));
        for(var i=0;i<3;i++) {
          var f=(t*.38+i*.32)%1;
          ripple(c,616,411,4+f*18,.5*(1-f));
          if (rings!==null) {
            var r=t-rings-i*.52;
            if(r>=0&&r<1.65) ripple(c,378,325,6+100*r,.66-r*.4);
          }
        }
      }
    }
    return {draw:draw,quay:quay,fast:function () {
      var t=api.clock();
      return (fishAt!==null && t-fishAt<3.6) || t-splash<2 || (rings!==null && t-rings<2.7);
    }};
  };
}());
