/* Hangzhou's evening edition. Only local event names survive a visit, never photos. */
(function () {
  'use strict';
  var day=86400000, offset=8*3600000;
  function date(now) { return new Date(now+offset).toISOString().slice(0,10); }
  var stories={
    cat:['巷口的猫搭上了便车','目击者说，最后一次见到它，是在某人的键盘上。'],
    whale:['云层上方出现蓝鲸','有人从合租公寓的窗口，看见一条鲸游过整座城。'],
    seaRail:['满潮时的浅海线','守塔人说，海上一共有两列车。一列往东走，另一列在水里，遇到浪花就散了。'],
    tide:['入夜前的海湾变红了','港口的灯一盏盏亮起来时，水面仍留着晚霞的颜色。'],
    wire:['没有署名的广播','电台和街头的屏幕收到一句相同的问候。'],
    visitor:['底片里多了一个人','按下快门的人说，取景框里当时空无一人。'],
    pixels:['街景变成方格','那一刻，连远处的灯也有了棱角。'],
    letter:['一封信等到了收件人','邮戳已经褪色，信纸闻起来有一点海风的味道。'],
    show:['街口亮起薄荷色的灯','唱片和街头大屏接通，路面也有了节拍。'],
    shift:['凌晨四点的咖啡','交班簿上多了枚红印，下一班的人说咖啡刚刚好。'],
    sky:['屋顶放晴','雨停之后，停在山脚的缆车又开始运转。'],
    bell:['旧钟重新走动','水边的镇子传来一声迟到的放学铃。'],
    stars:['糸守收到一颗星','有人在观景台拍下了彗星落在湖里的倒影。'],
    launch:['海湾上空多了一条白线','岸边的人仰头看了很久。等声音传过来时，火箭已经变成了星星。'],
    funnel:['海上落下一根细线','一场阵雨掠过观景台，望远镜里只剩一片水汽。'],
    lights:['纳尔维克的绿夜','北行列车晚点了几分钟。司机关了灯，让大家抬头看。'],
    cocoa:['雪地里的脚印找到了主人','小木屋里多了一杯热可可，靠炉子最近的位子已经归猫了。'],
    theater:['天文馆恢复放映','菲莉娅说第一排终于有人了。散场时，她把那一排的椅子都擦了一遍。'],
    wheel:['海滨乐园上空出现星河','只有最高处的乘客看见了。第二天，售票员收到一张画满星星的车票。'],
    rainbell:['山上落了阵太阳雨','茶还没凉，雨就停了。有人在檐下捡到一枚还带着热气的硬币。'],
    postmark:['一件包裹离开了邮局','没有寄件人，收件的地址只写着「亮着台灯的那间屋子」。']
  };
  var markers={seaRail:'l06',whale:'l17',visitor:'k13',tide:'l05',wire:'l13',letter:'l20',pixels:'l16'};
  function element(parent,tag,value) {
    var el=document.createElement(tag);
    if (value) el.textContent=value;
    parent.appendChild(el);
    return el;
  }
  window.afEvents=function (key,found) {
    var cache={}, saved=true, lastCheck=0;
    function read() {
      if (saved) try { cache=JSON.parse(localStorage.getItem(key)) || {}; }
      catch (_) { saved=false; }
      if (!cache || typeof cache!=='object' || Array.isArray(cache)) cache={};
      return cache;
    }
    function save() {
      if (saved) try { localStorage.setItem(key,JSON.stringify(cache)); }
      catch (_) { saved=false; }
    }
    function visit() {
      var now=Date.now(), data=read();
      if (Number.isFinite(data.last) && now-data.last>=7*day && !data.pending) data.pending=date(now);
      prune(date(now),date(now-day));
      lastCheck=data.last=now;
      save();
    }
    function touch() {
      if (Date.now()-lastCheck>60000) visit();
    }
    function events(on) {
      var list=cache[on];
      return Array.isArray(list)?list.filter(function (id) { return Object.hasOwn(stories,id); }):[];
    }
    function prune(today,prev) {
      Object.keys(cache).forEach(function (k) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k!==today && k!==prev) delete cache[k];
      });
    }
    function log(id) {
      if (!Object.hasOwn(stories,id)) return;
      var now=Date.now(), today=date(now), prev=date(now-day);
      read();
      var list=events(today);
      if (list.indexOf(id)===-1) list.push(id);
      cache[today]=list;
      prune(today,prev);
      lastCheck=cache.last=now;
      save();
      if (markers[id]) found(markers[id]);
    }
    function print(panel,close,letter) {
      panel.replaceChildren();
      panel.dataset.edition=letter?'letter':'news';
      var bar=element(panel,'header'), masthead=element(bar,'div');
      element(masthead,'small',letter?'POSTE RESTANTE   /   SIDE B':'AFTERGLOW   /   EVENING EDITION');
      element(masthead,'h2',letter?'致久别的你':'海湾晚报');
      var exit=element(bar,'button','×');
      exit.setAttribute('aria-label',letter?'收好来信':'合上晚报');
      exit.onclick=close;
      var paper=element(panel,'article'), now=Date.now();
      paper.setAttribute('aria-live','polite');
      read();
      if (letter) {
        element(paper,'small','收到于 '+(cache.pending || date(now))+'   /   寄件人不详');
        element(paper,'h3','你终于回来啦。');
        element(paper,'p','你不在的这些日子，我每天傍晚都上来坐一会儿。天线还是老样子，刮东风的时候，要往左掰一点才收得到台。');
        element(paper,'p','桌上那盘磁带我没翻面。想了想，还是等你回来，自己按下去比较好。');
        element(paper,'p','有空去看看海吧。');
        element(paper,'footer','一个和你听过同一场雨的人');
        delete cache.pending; save(); log('letter');
      } else {
        var nav=element(panel,'nav');
        function edition(index) {
          read();
          var when=date(now-(index?0:day)), list=events(when);
          paper.replaceChildren();
          element(paper,'small',when.replace(/-/g,' . ')+'    /    '+(index?'今日速记':'昨日见闻'));
          if (!list.length) {
            element(paper,'h3',index?'今日还在等第一条消息':'昨天没有收到来稿');
            element(paper,'p',index?'去街口走走。留心照相机里的行人，也可以去公寓的窗边看看。':'这一版只登你亲自遇见的事。今天的见闻，明天就会印在这里。');
          }
          list.forEach(function (id) {
            var row=element(paper,'div');
            element(row,'h3',stories[id][0]);
            element(row,'p',stories[id][1]);
          });
          Array.prototype.forEach.call(nav.children,function (b,i) { b.setAttribute('aria-pressed',String(i===index)); });
          paper.scrollTop=0;
        }
        ['昨天','今天'].forEach(function (s,i) {
          element(nav,'button',s).onclick=function () { edition(i); };
        });
        element(nav,'small',saved?'杭州时间 · 本地版':'仅本次访问');
        edition(0); found('k16');
      }
      exit.focus({preventScroll:true});
      return function () { panel.replaceChildren(); };
    }
    return {visit:visit,touch:touch,log:log,print:print,pending:function () { return !!read().pending; }};
  };
}());

/* One transmission, drawn on the different physical displays. */
(function () {
  'use strict';
  function screen(c,t,w,h,scale,nightCity) {
    c.fillStyle=nightCity?'#1e1746':'#101e34';
    c.fillRect(0,0,w,h);
    c.textAlign='center';
    if (nightCity) {
      c.fillStyle='#fda8de'; c.fillRect(9,10,39,2); c.fillRect(151,10,39,2);
      c.font='bold 13px monospace';
      c.fillText('WELCOME TO',w/2,16);
      c.font='italic 900 29px Arial, sans-serif';
      c.fillStyle='#b73189'; c.fillText('NIGHT CITY',w/2+2,46);
      c.fillStyle='#9ff7f8'; c.fillText('NIGHT CITY',w/2,44);
    } else {
      c.fillStyle='#85eddd';
      c.font='bold '+scale+'px monospace';
      c.fillText('STILL HERE?',w/2,h*.58);
    }
    c.fillStyle='#66daca3a';
    c.fillRect(1,(t*12)%h,w-2,1.3);
    c.fillStyle='#0818284a';
    for (var y=0;y<h;y+=3) c.fillRect(0,y,w,1);
  }
  window.afSignal=function (c,place,t,strength,nightCity) {
    if (!c || !strength) return;
    c.save();
    c.globalAlpha=strength;
    if (place==='room') {
      c.transform(1,.05,-.08,1,671,132);
      c.beginPath();
      c.roundRect(0,0,103,89,10); c.clip();
      screen(c,t,103,89,13);
      c.restore();
      c.save(); c.globalAlpha=strength; c.translate(637,14); c.rotate(.043);
      screen(c,t,67,25,9);
    } else if (place==='street') {
      c.transform(1,-.132,0,1,964,80);
      screen(c,t,199,53,24,nightCity);
    }
    c.restore();
  };
  window.afEnvelope=function (c) {
    if (!c) return;
    c.save(); c.transform(1,-.088,.19,.91,774,258);
    c.fillStyle='#2918318a'; c.fillRect(0,4,67,46);
    c.fillStyle='#ecd1a1'; c.fillRect(0,0,67,45);
    c.strokeStyle='#9a6552'; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(1,44); c.lineTo(33,15); c.lineTo(66,44); c.stroke();
    c.fillStyle='#ffdfae'; c.beginPath();
    c.moveTo(0,1); c.lineTo(33,30); c.lineTo(67,1); c.fill(); c.stroke();
    c.fillStyle='#af3a39'; c.beginPath(); c.arc(33,28,7,0,2*Math.PI); c.fill();
    c.fillStyle='#ffcc80'; c.beginPath();
    for (var i=0;i<10;i++) {
      var a=Math.PI*i/5, r=i%2?2.1:5;
      c.lineTo(33+Math.sin(a)*r,28-Math.cos(a)*r);
    }
    c.fill();
    c.restore();
  };
}());
