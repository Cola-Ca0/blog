/* After Hours · shared kitchen. Only introductions and discoveries survive a visit. */
(function () {
  'use strict';
  var people = [
    ['大肥鱼','fish',.236,.559,'“我只吃了一口。你看，碗底还有一粒。”',.19],
    ['小克','claude',.357,.23,'“今天只剩最后一件事。” 她把清单抖开，纸卷从桌上一路滚到了玄关。',.387],
    ['龙娘','dragon',.665,.472,'“先说好，聊天按句收费。刚才那句是赠送的。”',.65],
    ['Gemini','gemini',.905,.272,'“我在做实验。看这只罐子，离桌沿只差一毫米。”',.856]
  ];
  var meetings = [
    ['明天去看日出吗？','大肥鱼想等早饭。小克把闹钟定在四点半。龙娘开价两枚 Token。Gemini 已经把闹钟推下桌了。'],
    ['谁去买牛奶？','大肥鱼举起空碗。小克说她下单了。龙娘说运费太贵。Gemini 坚持楼下那只猫会送来。'],
    ['今晚几点关灯？','大肥鱼说现在。小克说再过五分钟。龙娘说关灯省电。窗台上传来一句，“可我才刚起床呀。”']
  ];
  var keepsakes = [
    ['echo-coffee','看杯垫','大肥鱼把杯垫翻了个面。“下次去的时候，我也能坐靠窗那桌吗？”','她拿筷子在桌上比了两下。“这边放你的咖啡。这边，这一整边，放我的小蛋糕。”'],
    ['echo-lift','看通行卡','小克顺着挂绳把卡片拎起来。“地面一座城，地下还有一座。你坐升降机的时候，耳朵会不会疼？”','她往你外套的兜里塞了两颗糖。“下去的时候吃一颗。另一颗，记得留到回来的时候。”'],
    ['echo-lantern','看霄灯签','龙娘用指尖挑开了红绳上的死结。“这得打个活结。明年还要添一句呢。”','“手工费？已经收过啦。”她把你带回来的那缕灯火，悄悄藏进了金币盒。'],
    ['echo-beat','看星轨车票','你照着车票的齿痕敲了几拍。Gemini 的耳朵跟着动了两下。“等一下，副歌我会！”','她用指甲敲完了整段旋律。最后一拍特别响。你俩同时低头去找桌上的易拉罐。']
  ];
  function metId(i) { return 'flat-'+people[i][1]; }
  function node(tag,parent,text) {
    var el=document.createElement(tag);
    if (text) el.textContent=text;
    parent.appendChild(el);
    return el;
  }
  function button(parent,label,fn) {
    var el=node('button',parent,label);
    el.type='button'; el.onclick=fn;
    return el;
  }
  window.afFlat=function (api) {
    var panel=api.panel, nav, scene, title, copy, footer, badge, camera, close, tabs;
    var frame=0, start=0, last=0, clock=0, round=0, model=1, whale, page=0, souvenir;
    var crossing=[
      '大肥鱼放下筷子，慢慢抬起头。“嘘，别吵醒它。上次它翻了个身，这里就下了一夜的雨。”',
      '云朵被尾巴轻轻拨开了。她踮起脚，想看看鲸背上有没有坐着人。',
      '鲸尾消失在云的另一头。她举起空碗，里面还盛着半个月亮。'
    ];
    var reduced=matchMedia('(prefers-reduced-motion: reduce)');
    var s={who:0,action:'idle',rice:0,tokens:3,fallen:0,night:false};
    function met(i) { return api.has(metId(i)); }
    function number() { return people.filter(function (_,i) { return met(i); }).length; }
    function progress() {
      var n=number();
      camera.lastChild.textContent=n===4 ? '合影' : '合影 '+n+'/4';
      camera.setAttribute('aria-label',n===4 ? '合影' : '合影，已认识 '+n+' 位室友');
      if (tabs) tabs.forEach(function (tab,i) {
        tab.toggleAttribute('data-met',met(i));
        tab.setAttribute('aria-pressed',String(i===s.who));
      });
    }
    function paint() {
      cancelAnimationFrame(frame);
      if (document.hidden || !scene) return;
      var now=performance.now();
      clock+=Math.min(.1,(now-last)/1000); last=now;
      var still=api.still();
      if (s.action==='whale') {
        if (!whale) whale=window.afWhale(scene);
        var ended=whale(clock-start,still,page);
        var line=crossing[still?page:ended?2:0];
        var label=still && page<2 ? (page?'看月亮':'看鲸尾') : '再看一次';
        if (copy.textContent!==line) copy.textContent=line;
        if (footer.firstChild.textContent!==label) footer.firstChild.textContent=label;
        if (ended) return;
      } else {
        window.afFlatPixels(scene,s,clock,still?10:clock-start);
        if (souvenir) scene.getContext('2d').drawImage(souvenir,24+s.who*80,71,32,24);
      }
      if (!still) frame=requestAnimationFrame(paint);
    }
    function dispose() {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange',paint);
      reduced.removeEventListener('change',paint);
      scene=tabs=whale=souvenir=null;
      panel.replaceChildren();
      progress();
      if (number()===4) api.caption('人都到齐了','相机在茶几上，按下「合影」留一张纪念吧。');
      else api.caption('客厅里的晚风','已认识 '+number()+'/4 位室友。认识大家后，就可以一起合影了。');
    }
    function open(view) {
      panel.replaceChildren();
      panel.dataset.view=view;
      api.show(dispose);
      var head=node('header',panel);
      badge=node('small',head,'AFTER HOURS');
      close=button(head,'×',api.back);
      close.setAttribute('aria-label','回到客厅');
      close.focus({preventScroll:true});
      if (view==='photo') return;
      scene=node('canvas',panel); scene.width=320; scene.height=96;
      scene.setAttribute('aria-hidden','true');
      nav=node('nav',panel);
      nav.setAttribute('aria-label','找室友');
      tabs=people.map(function (p,i) {
        return button(nav,p[0],function () { talk(i); });
      });
      var line=node('article',panel);
      line.setAttribute('role','status'); line.setAttribute('aria-atomic','true');
      title=node('strong',line); copy=node('p',line); footer=node('footer',panel);
      last=performance.now();
      document.addEventListener('visibilitychange',paint);
      reduced.addEventListener('change',paint);
      api.figures().then(function () { if (scene && api.still()) paint(); });
    }
    function pick(i,x) {
      s.who=i;
      if (i<0) return;
      api.focus(x||people[i][5]);
      api.found(metId(i)); api.found('b0'+(i+1));
      if (i<3) api.found('g0'+(i+1));
    }
    function say(action,heading,text,choices,id) {
      if (!scene) open('talk');
      if (id) api.found(id);
      s.action=action;
      if (action!=='keepsake') souvenir=null;
      whale=null;
      if (action!=='sleep' && action!=='late') s.night=false;
      title.textContent=heading; copy.textContent=text;
      badge.textContent=(s.night?'02:17':'20:46')+'  /  合租日常  ·  '+s.tokens+' TOKEN';
      var index=Array.prototype.indexOf.call(footer.children,document.activeElement);
      footer.replaceChildren();
      choices.forEach(function (pair) { button(footer,pair[0],pair[1]); });
      if (index>=0) footer.children[Math.min(index,choices.length-1)].focus({preventScroll:true});
      progress(); start=clock; paint();
    }
    function options(i) {
      if (i===0) return [[s.rice?'再来一碗':'喂一碗饭',feed],['戳一下',busy],['派个活',relay],['开冰箱',fridge]];
      if (i===1) return [['打包桌面',pack],['切换模型',swap],['等到深夜',late]];
      if (i===2) return [['付 1 Token',pay],['拿枚金币',sweep],['圆桌会',meeting]];
      return [[s.fallen===3?'捡起来':'往前推一点',push],['圆桌会',meeting],['等到深夜',late]];
    }
    function share(i) {
      var gift=keepsakes[i], name=people[i][0], done=['收好',function () { talk(i); }];
      if (window.afSouvenir) {
        souvenir=document.createElement('canvas');
        window.afSouvenir(souvenir,gift[0]);
      }
      say('keepsake',name,gift[2],[['继续听',function () {
        say('keepsake',name,gift[3],[done]);
      }],done]);
    }
    function talk(i) {
      pick(i);
      if (!s.tokens && i!==0) { empty(); return; }
      var choices=options(i), gift=keepsakes[i];
      if (api.has(gift[0])) choices.push([gift[1],function () { share(i); }]);
      say(['idle','todo','pay','idle'][i],people[i][0],people[i][4],choices,[null,'j04','j06',null][i]);
    }
    function feed() {
      s.rice=s.rice%3+1;
      var rolling=s.rice===3;
      say(rolling?'roll':'rice',rolling?'咕噜噜……':'大肥鱼 · 第 '+s.rice+' 碗',
        ['她把空碗推回来，筷子还没放下。','又推了回来。她的脸好像比刚才圆了一圈。','她从桌边滚到地毯上，抱着空碗，抬头又看了你一眼。'][s.rice-1],
        options(0),rolling?'j02':'j01');
    }
    function busy() { say('busy','大肥鱼','“服务器繁忙，请稍后再试。” 她从牌子后面伸出手，指了指电饭锅。',options(0),'j03'); }
    function relay() {
      if (!s.tokens) return empty();
      say('relay','一封转了两手的信','大肥鱼塞给小克，小克交给龙娘。龙娘拆开一看，“请给大肥鱼再盛一碗饭。”',options(0),'j10');
    }
    function fridge() {
      s.who=-1;
      say('fridge','冰箱里的回声','只剩空包装和一只洗得很干净的碗。便签上画了一条鲸，一根箭头指向窗外。',[['去窗边',windowSeat],['找大肥鱼',function () { talk(0); }],['圆桌会',meeting]],'k17');
    }
    function windowSeat() {
      pick(0,.556);
      page=0;
      api.event('whale');
      say('whale','云海里的蓝鲸',crossing[0],
        [['再看一次',function () {
          page=api.still()?(page+1)%3:0;
          start=clock; last=performance.now(); paint();
        }],['回到餐桌',function () { talk(0); }]],'l17');
      badge.textContent='20:46  /  窗边';
    }
    function pack() {
      pick(1);
      if (!s.tokens) return empty();
      s.fallen=0;
      say('pack','小克 · 压缩后的上下文','纸箱盖上了。空罐、磁带和零钱都塞进去了，清单还露在外面。',options(1),'j13');
    }
    function swap() {
      if (!s.tokens) return empty();
      model=(model+1)%4; pick(model);
      say('swap','现在值班 · '+people[model][0],['“等我吃完这口。”','“上一位把键帽放哪里了？”','“先记账，还是先开机？”','“鼠标？刚才还在桌沿呢。”'][model],
        [['切换模型',swap],['聊一聊',function () { talk(model); }],['派个活',relay]],'j11');
    }
    function late() {
      if (!s.tokens) return empty();
      s.who=-1; s.night=true;
      say('late','凌晨两点十七分','大肥鱼睡着了，龙娘还在一枚枚地数钱。小克的键盘也没停。',[['关台灯',sleep],['去窗边',function () { talk(3); }]],'j14');
    }
    function sleep() {
      pick(1); s.night=true;
      say('sleep','小克 · 晚安','台灯熄了，她终于合上电脑。“明天的第一件事，是睡到自然醒。”',[['回到傍晚',function () { talk(1); }]],'j05');
    }
    function pay() {
      if (s.tokens) s.tokens--;
      if (!s.tokens) return empty();
      say('pay','龙娘 · 已收款','“叮。还有 '+s.tokens+' 枚，够你再说 '+s.tokens+' 句。” 她把金币藏在尾巴下面。',options(2),'j06');
    }
    function sweep() {
      pick(2);
      if (!s.tokens) return empty();
      say('sweep','龙娘 · 一枚也不能少','尾巴啪地一扫。金币回到了盒子里，你手里只剩一片亮晶晶的鳞。',options(2),'j07');
    }
    function empty() {
      say('empty','Token 用完了','敲键盘的声音停了，桌边的罐子也不动了。只听见大肥鱼在扒饭。',
        [['从零钱罐取 3 枚',function () { s.tokens=3; talk(2); }],['看看大肥鱼',function () { talk(0); }]],'j12');
    }
    function push() {
      pick(3);
      if (!s.tokens) return empty();
      s.fallen=(s.fallen+1)%4;
      say('push','Gemini · 桌沿实验',['都捡回来了。她又盯上了罐子。','易拉罐掉在抱枕上。她竖起耳朵，等了一会儿。','磁带落在地毯上。她转头，假装在看雨。','最后一枚零钱滚进沙发底下。她趴在桌边，尾巴一晃一晃。'][s.fallen],options(3),'j08');
    }
    function meeting() {
      if (!s.tokens) return empty();
      var q=meetings[round++%meetings.length]; s.who=-1;
      say('meeting',q[0],q[1],[['再问一个',meeting],['切换模型',swap],['等到深夜',late]],'j09');
    }
    function photo() {
      if (number()<4) {
        var pending=people.filter(function (_,i) { return !met(i); }).map(function (p) { return p[0]; });
        s.who=-1;
        say('idle','取景框里还少了人','先跟'+pending.join('、')+'打声招呼吧。',[['找下一位',next]]);
        return;
      }
      open('photo'); badge.textContent='AFTER HOURS   /   合影';
      var print=node('figure',panel), img=node('img',print);
      img.alt='雨夜合影，大肥鱼、小克、龙娘和 Gemini';
      var line=node('figcaption',print,'AFTERGLOW  /  那天晚上，雨下个不停。');
      var bar=node('footer',panel), link=node('a',bar,'保存合影');
      link.href=api.selfie; link.download='Afterglow-After-Hours.webp';
      button(bar,'收好',api.back);
      img.onload=function () { api.found('j15'); };
      img.onerror=function () { line.textContent='照片还没有洗好，请稍后再试。'; link.hidden=true; };
      img.src=api.selfie;
    }
    function next() {
      var i=people.findIndex(function (_,i) { return !met(i); });
      talk(i<0?0:i);
    }
    people.forEach(function (p,i) {
      api.point('roommate-'+p[1],p[0],p[2],p[3],function () { talk(i); });
    });
    api.point('fridge','冰箱',.067,.213,fridge);
    api.point('box','纸箱',.484,.67,pack);
    api.point('laptop','笔记本电脑',.485,.516,swap);
    api.point('coins','金币盒',.729,.611,sweep);
    api.point('can','桌沿的易拉罐',.827,.687,push);
    api.point('clock','等到深夜',.475,.327,late);
    api.point('cloud-window','公寓的窗户',.556,.168,windowSeat);
    api.tool('friends','找室友',next);
    api.tool('chat','圆桌会',meeting);
    camera=api.tool('photo','合影',photo);
    api.tool('room','回房间',api.room);
    progress();
    api.caption('隔壁的晚饭','和室友打个招呼吧。大肥鱼说，今晚窗外的云好像会游泳。');
  };
}());
