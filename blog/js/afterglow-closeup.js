/* Small, keyboard-accessible close-ups. Each owns its sound and timers. */
(function () {
  'use strict';
  function el(parent,tag,value,cls) {
    var node=document.createElement(tag);
    if(cls)node.className='acu-'+cls;
    if(value)node.textContent=value;
    parent.appendChild(node);return node;
  }
  function button(parent,title,fn,cls) {
    var b=el(parent,'button',title,cls);
    b.type='button';b.onclick=fn;return b;
  }
  // Engrave the playable pitches on the same treble staff as their number keys.
  function manuscript(score,notes,ui,api) {
    var fx=window.afScenery;
    fx.artwork(api,'scorepaper').then(function (img) {
      if(!ui.live)return;
      img.alt='';img.draggable=false;score.prepend(img);
    }).catch(function () { /* The notation remains playable on plain paper. */ });
    function add(parent,name,attrs) {
      var n=document.createElementNS('http://www.w3.org/2000/svg',name);
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k,attrs[k]); });
      parent.appendChild(n);return n;
    }
    score.setAttribute('role','img');score.setAttribute('aria-label','旋律 '+notes.join(' '));
    var ink=add(score,'svg',{viewBox:'0 0 548 145','aria-hidden':true});
    var staff=add(ink,'g',{fill:'none',stroke:'currentColor','stroke-width':1.4,opacity:.84});
    for(var i=0;i<5;i++)add(staff,'path',{d:'M74 '+(30+12*i)+' H474'});
    add(staff,'path',{d:'M74 30V78 M466 30V78 M473 30V78'});
    add(staff,'path',{d:'M472 29V79','stroke-width':4});
    var clef=add(ink,'g',{fill:'none',stroke:'currentColor','stroke-linecap':'round'});
    add(clef,'path',{d:'M96 79 C73 68 97 42 112 59 C128 78 93 98 83 74 C74 52 118 36 102 13 C86 21 101 53 105 84 C109 109 88 110 89 97','stroke-width':3.2});
    add(clef,'path',{d:'M84 73 C77 54 109 39 105 23 M92 77 C79 61 101 48 111 60','stroke-width':5.2});
    add(clef,'circle',{cx:90,cy:96,r:4.7,fill:'currentColor'});
    return notes.map(function (n,i) {
      var x=146+71*i,y=90-6*(n-1),grp=add(ink,'g',{'class':'acu-note',transform:'translate('+x+' 0)'});
      add(grp,'circle',{cx:0,cy:119,r:17,'class':'acu-seal'});
      add(grp,'text',{x:0,y:127,'text-anchor':'middle'}).textContent=n;
      if(n===1)add(grp,'path',{d:'M-16 90H16',stroke:'currentColor','stroke-width':1.55});
      add(grp,'path',{d:'M8.1 '+y+' v-40',stroke:'currentColor','stroke-width':2.3});
      add(grp,'ellipse',{cx:0,cy:y,rx:9.7,ry:6.3,transform:'rotate(-18 0 '+y+')'});
      add(grp,'path',{'class':'acu-beat',d:'M0 4 Q1 13 10 14 Q1 15 0 24 Q-1 15 -10 14 Q-1 13 0 4'});
      return grp;
    });
  }
  function piano(ui,options,api) {
    ui.title('MUSIC ROOM   /   01','放学铃');
    var score=el(ui.main,'div',null,'score'),notes=window.afScenery.schoolTune,played=0,done=api.has('k14');
    var keys=el(ui.main,'div',null,'piano'),whites=[],semitones=[0,2,4,5,7,9,11,12];
    var labels=['Do','Re','Mi','Fa','Sol','La','Si','Do′'];
    var marks=manuscript(score,notes,ui,api),demo=null;
    if(!api.still())ui.main.classList.add('acu-animate');
    function update(cue) {
      marks.forEach(function (mark,i) {
        mark.classList.toggle('played',i<played);
        mark.classList.toggle('next',i===(cue==null?played:cue));
      });
      score.classList.toggle('complete',played===notes.length);
    }
    function flash(b) {
      if(b.release)b.release();
      b.classList.add('pressed');
      b.release=ui.after(function () {b.classList.remove('pressed');b.release=null;},190);
    }
    function stop() {
      if(!demo)return;
      demo();demo=null;listen.textContent='听一遍';
      ui.music.silence();update();ui.say('轮到你了。');
    }
    ui.onhide=stop;
    function play(b,n) {
      stop();
      flash(b);ui.music.key(n);
      var number=semitones.indexOf(n)+1;
      if(played===notes.length)played=0;
      if(number===notes[played]) {
        played++;
        ui.say(played===notes.length?'门外响起了报站声。':'还差 '+(notes.length-played)+' 个音。');
        if(played===notes.length) {
          done=true;api.found('k14');exit.hidden=false;options.opened();ui.music.bell(783.99);
        }
      } else {
        played=number===1?1:0;
        ui.say(played?'从第一个音接着弹。':'有一个音跑远了，再从 1 开始。');
      }
      update();
    }
    semitones.forEach(function (n,i) {
      var b=button(keys,'',function () {play(b,n);},'ivory');
      b.setAttribute('aria-label',String(i+1)+' '+labels[i]);b.setAttribute('aria-keyshortcuts',String(i+1));
      el(b,'b',String(i+1));el(b,'small',labels[i]);whites.push(b);
    });
    [0,1,3,4,5].forEach(function (i) {
      var b=button(keys,'',function () {play(b,semitones[i]+1);},'ebony');
      b.style.left=((i+1)*12.5)+'%';b.setAttribute('aria-label','升 '+labels[i]);
    });
    var listen=ui.action('听一遍',function () {
      if(demo) {stop();return;}
      played=0;listen.textContent='停一下';ui.say('听听这几个音。');
      function cue(i) {
        if(i===notes.length) {
          demo=null;listen.textContent='听一遍';update();ui.say('轮到你了。');return;
        }
        var k=notes[i]-1;
        ui.music.key(semitones[k]);flash(whites[k]);update(i);
        demo=ui.after(function () {cue(i+1);},510);
      }
      cue(0);
    });
    var exit=ui.action('推门去站台',function () {api.go('platform');});
    exit.hidden=!done;
    ui.onkey=function(e) {
      if(/^[1-8]$/.test(e.key)) {e.preventDefault();if(!e.repeat)whites[+e.key-1].click();}
    };
    ui.say(done?'小窗里映着雨。门开着呢。':'照着上面的琴谱点白键，或按键盘上的数字。');
    update();
  }
  var parcels=['一根葱','一截红绳','一张旧车票','一张星空照片','一碗白米饭'];
  var replies=[
    '唱片店的绿灯又亮了。有人说等副歌响起来，就把它举高一点。',
    '绕在手腕上刚刚好。小纸条上画了一座能看见湖的山。',
    '日期已经看不清了。终点那一栏从没印过字。',
    '背面的字迹很工整。「谢谢你来看我的星空。　菲莉娅」',
    '盒子里还有一双筷子。隔壁传来一阵很急的敲门声。'
  ];
  var greeting='今天的海，像一张刚洗出来的照片。';
  function mail(ui,options,api) {
    ui.title('WEST PIER   /   POST','寄回房间');
    var data=api.mail(),card=el(ui.main,'div',null,'paper');
    el(card,'strong','给开门的我');el(card,'small','西堤邮局　✧');
    var input=el(card,'textarea');
    input.value=data?data.text.slice(0,80):greeting;input.maxLength=80;input.rows=3;
    input.setAttribute('aria-label','写给自己的话');
    input.oninput=function () {ui.music.tone(190,.045,.07,0,'triangle',72);};
    ui.say('可以改写信里的话。只在本机留存最新一封，随信附上一件小礼物。');
    var next=ui.action('换一句',function () {
      input.value=api.has('m06')?'下次放映也要给菲莉娅留一个座位。':'有人把黄昏折进信封，我拆开时，满屋都是海风。';
    });
    var send=ui.action('盖章寄出',function () {
      var value=input.value.trim();
      if(!value) {ui.say('纸还是空的呢。');input.focus();return;}
      var latest=api.mail();
      if (latest && !latest.opened) {
        waiting('另一边刚寄来一封信。这里的草稿还没寄出，可以先复制，再回房间拆信。');
        return;
      }
      var number=((latest?latest.number:2)+1+Math.floor(Math.random()*(parcels.length-1)))%parcels.length;
      var ok=api.mail({text:value,number:number,opened:false});
      api.found('parcel-sent');api.event('postmark');
      ui.music.tone(96,.19,.31,0,'triangle',62);ui.music.bell(698);
      var imprint=window.afScenery.stamp(true);
      imprint.setAttribute('aria-hidden','true');card.appendChild(imprint);
      card.classList.add('stamped');input.readOnly=true;next.hidden=true;
      options.sent();ui.say(ok?'邮戳盖好了。到房门外看看吧。':'本机无法保存。请在关闭页面前回房间拆信。');
      send.textContent='回房间';send.onclick=function () {api.go('room');};
    });
    function waiting(message) {
      api.found('parcel-sent');
      ui.say(message);input.readOnly=true;next.hidden=true;
      send.textContent='回房间';send.onclick=function () {api.go('room');};
    }
    if(data && !data.opened)waiting('上一件包裹还没拆，先带它回房间吧。');
  }
  // The tag is local to this blog. A later wish replaces the last one.
  function lantern(ui,options,api) {
    ui.title('LANTERN RITE   /   灯市','写一张霄灯签');
    var tag=el(ui.main,'div',null,'lantern');
    tag.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 400 86" aria-hidden="true">'+
      '<path fill="#456985" d="M0 74L27 60 40 63 52 54 89 60 128 40 145 47 170 45 228 70 274 53 330 65 381 48 400 49V86H0Z"/>'+
      '<path fill="#274660" d="M0 70L34 68 36 63H42V56L35 54 42 53 47 50V45L41 43 53 40 57 32 62 40 74 43 68 45V50L81 54 74 56V65L95 67 115 63 130 66V72L164 71 175 67 193 71 214 68 232 76 294 71 312 58 314 65 323 63 335 70 353 69 358 59 373 58 384 52 400 55V86H0Z"/>'+
      '<path stroke="#f6da9f" stroke-dasharray="3 3" stroke-width="3" d="M46 59H72M51 47H65M82 71H132M16 75H43M153 76H185M325 76H395"/>'+
      '<g fill="#eeb977" stroke="#ffe4ad"><path d="M237 18L256 15 253 32 244 34Z M298 39L310 38 307 48 302 48Z M176 26L183 25 182 32 178 32Z M97 37L102 36 102 41 99 41Z"/>'+
      '<path fill="none" d="M249 34q0 7 4 10m51 4v6"/></g></svg>');
    var input=el(tag,'input');
    input.type='text';input.maxLength=24;input.autocomplete='off';
    input.setAttribute('aria-label','灯上的心愿');
    input.placeholder='留一句想说的话';
    input.value=options.text;
    function note() {ui.say('只在本机保留最近一张签。再放一盏灯，会换掉这句话。');}
    input.oninput=note;note();
    function send() {
      var value=input.value.trim();
      if (!value) {ui.say('灯纸上还是空的。');input.focus();return;}
      api.back();options.release(value);
    }
    ui.action('放飞',send);
    ui.onkey=function (e) {
      if (e.key==='Enter' && e.target===input) {e.preventDefault();send();}
    };
  }

  function parcel(ui,options,api) {
    ui.title('SIDE B   /   POST','房门外的包裹');
    var data=api.mail(),card=el(ui.main,'div',null,'gift');
    function missing() {
      ui.say('本机没有找到信件。再去西堤寄一封吧。');
      ui.action('再去邮局',function () {api.go('mailroom');});
    }
    if(!data) {missing();return;}
    var collection=window.afCollection(api);
    var icons=['onion','knot','steam','night','rice'];
    ui.cleanup=collection.dispose;
    var open=ui.action('拆开',unwrap);
    function unwrap() {
      open.hidden=true;
      data=api.mail();
      if(!data) {missing();return;}
      if(!data.opened) {
        ui.music.key(12,.02,true);
        data.opened=true;api.mail(data);
      }
      api.found('m03');card.classList.add('opened');
      card.classList.toggle('acu-animate',!api.still());
      card.replaceChildren();
      var hint=el(card,'canvas');
      hint.width=404;hint.height=303;hint.setAttribute('aria-hidden','true');
      collection.show(hint,icons[data.number]);
      el(card,'strong',parcels[data.number]);el(card,'p',data.text.slice(0,80));
      ui.say(replies[data.number]);api.caption('来自西堤的信','信和礼物收在房门旁，随时可以回来读。');
      ui.action('再去邮局',function () {api.go('mailroom');});
    }
    if(data.opened)unwrap();
    else {
      var box=el(card,'canvas');box.width=690;box.height=506;
      box.setAttribute('aria-hidden','true');
      el(card,'b','WEST PIER');ui.say('寄件人那一栏是空的。');
      window.afScenery.artwork(api,'letterset',function () {return ui.live;}).then(function (sheet) {
        if(ui.live && box.isConnected && sheet)box.getContext('2d').drawImage(sheet,91,206,690,506,0,0,690,506);
      },function () {box.hidden=true;});
    }
  }
  function curtain(ui,options,api) {
    ui.title('FLOOR 0   /   STAFF ONLY','百叶窗里的光');
    var canvas=el(ui.main,'canvas',null,'office');
    var start=performance.now(),raf,stopped=false,hiddenAt=null;
    var paint=window.afWorkroom(canvas,api,ui,draw);
    function close() {
      if(stopped)return;stopped=true;api.found('m05');
      ui.say('三个人一起抬起头。哗啦。门后传来一句很小声的「谁忘了关窗？」');
      peek.textContent='再看一眼';
    }
    function show() {
      ui.say('小克在赶工，龙娘在记账。大肥鱼把第三碗饭也端过来了。');
      peek.textContent='敲敲门';
    }
    var peek=ui.action('敲敲门',function () {
      if(stopped) {stopped=false;start=performance.now();show();}
      else if(api.still())close();
      else {
        api.found('m05');
        ui.music.tone(146,.08,.085,0,'triangle',71);
        ui.music.tone(168,.08,.075,.12,'triangle',89);
        start=Math.min(start,performance.now()-3570);
      }
      draw();
    });
    function draw() {
      cancelAnimationFrame(raf);
      var still=api.still(),time=still?(stopped?5:0):(performance.now()-start)/1000;
      var blind=window.afScenery.ease((time-4.05)/.68);
      if(blind===1)close();
      paint(time,blind);
      if(!still&&!stopped&&!document.hidden)raf=requestAnimationFrame(draw);
    }
    function resume() {
      if(document.hidden) {
        hiddenAt=performance.now();cancelAnimationFrame(raf);
      } else if(hiddenAt!==null) {
        start+=performance.now()-hiddenAt;hiddenAt=null;draw();
      }
    }
    document.addEventListener('visibilitychange',resume);
    show();draw();
    ui.cleanup=function () {cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',resume);};
  }
  function shelf(ui,options,api) {
    var entries=[
      ['鲨鱼帽',.29,.2,'帽檐里缝着一个 A，针脚和桌上的鲨鱼一样。码头有人在等鱼。','g04'],
      ['鲨鱼拖鞋',.344,.888,'鞋底沾了一点海盐。小卡片说「两只都是左脚也可以游很远」。','g04'],
      ['葱形抱枕',.188,.423,'捏一下，里面的荧光棒就亮一下。旧唱片店的演出海报也用了这种绿。','g11'],
      ['幽灵抱枕',.337,.523,'胡桃留的小票上写着「买一送一」。第二只藏在雨夜街角的广告里。','g18'],
      ['NERV 马克杯',.578,.367,'杯底画了一座会沉下去的城市。咖啡馆的收音机里有那里的路况。','g08'],
      ['迷你赛钱箱',.695,.337,'摇一摇，里面传来山间的铃声。废楼天台的鸟居也挂着同样的绳结。','g14'],
      ['随身听',.82,.37,'耳机线缠了三圈。背面的白色标签上写着「碇真嗣」。','g09'],
      ['旅行相册',.702,.754,'《星之终途》夹着一张海滨公路的照片。菲莉娅的帆布背包就靠在旧旅行车的后轮旁。','g27']
    ];
    ui.title('SIDE B   /   THE CORNER','雨夜的书架');
    ui.say('靠近一点，看看室友们都留下了什么。');
    var view=el(ui.main,'div',null,'shelf'),at=-1,spots=[];
    function select(i) {
      at=i;var item=entries[i];api.found(item[4]);
      spots.forEach(function (b,k) {b.setAttribute('aria-pressed',String(i===k));});
      ui.title('SIDE B   /   THE CORNER',item[0]);ui.say(item[3]);
      if(i===5)ui.music.bell(523);
      else if(i===6) [0,3,7,10,7,3].forEach(function (n,j) {ui.music.key(n,j*.29,true);});
      else ui.music.key([12,7,16,19,9,0,0,11][i],0,true);
      var to=['pier','pier','records','street','tokyo','temple','','road'][i];
      link.hidden=!to||!api.has(to);link.onclick=function () {api.go(to);};
    }
    ui.action('下一件',function () {select((at+1)%entries.length);});
    var link=ui.action('去看看',null);link.hidden=true;
    ui.onkey=function (e) {
      if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();select((Math.max(0,at)+(e.key==='ArrowLeft'?-1:1)+entries.length)%entries.length);
      }
    };
    window.afScenery.artwork(api,'shelf').then(function (img) {
      if(!ui.live)return;
      img.alt='窗边的扶手椅和摆着许多纪念品的书架';view.appendChild(img);
      el(view,'i','NERV');
      entries.forEach(function (item,i) {
        var b=button(view,'',function () {select(i);});
        b.style.left=item[1]*100+'%';b.style.top=item[2]*100+'%';b.setAttribute('aria-label',item[0]);
        if(i===at)b.setAttribute('aria-pressed','true');spots.push(b);
      });
    }).catch(function () {if(ui.live)ui.say('窗边有点暗，按「下一件」也可以查看。');});
  }
  function radio(ui,options,api) {
    var stations=[
      ['76.2','西堤渔讯','早班船靠岸。食堂左边那只蓝筐里，夹着邮局的开门时间。',[0,7,9,7,2,0]],
      ['88.4','山顶夜话','明天的双尾彗星，今晚就把它画在手上吧。',[4,11,12,16,14,7]],
      ['93.9','港口茶座','今天也有客人忘了带钱。欢迎路过的朋友去茶楼认领账单。',[2,9,7,4,2,-3]],
      ['104.2','海湾气象','高空风向有变。发射中心的旧电台刚刚恢复了信号。',[-5,0,3,5,3,-2]]
    ];
    var selected=api.lastChoice(stations.map(function (_,i) {return 'fm-'+i;}));
    var screen=el(ui.main,'div',null,'dial'),station=el(screen,'strong'),name=el(screen,'span');
    var strip=el(screen,'div'),scale=el(screen,'input');scale.type='range';scale.min=0;scale.max=3;scale.step=1;
    scale.setAttribute('aria-label','调频');scale.oninput=function () {tune(+scale.value,true);};
    function tune(i,sound) {
      selected=i;var channel=stations[i];scale.value=i;station.textContent=channel[0];
      name.textContent=channel[1];scale.setAttribute('aria-valuetext',channel[0]+' '+channel[1]);
      Array.prototype.forEach.call(strip.children,function (b,j) {b.setAttribute('aria-pressed',String(i===j));});
      ui.say(channel[2]);ui.music.silence();
      if(sound) {
        api.found('k15');api.found('fm-'+i,true);
        ui.music.tone(1210,.11,.036,0,'triangle',190);
        channel[3].forEach(function (n,j) {
          ui.music.key(n,.11+j*.42);if(!(j%2))ui.music.key(n-12,.12+j*.42,true);
        });
      }
    }
    stations.forEach(function (s,i) {button(strip,s[0],function () {tune(i,true);});});
    ui.title('SIDE B   /   FM','收音机');
    ui.action('收听',function () {tune(selected,true);});
    ui.action('像素频道',function () {api.back();options.pixel();});
    tune(Math.max(0,selected),false);
  }
  function illustration(ui,api,key,w,h) {
    var scene=el(ui.main,'div',null,'near'),canvas=el(scene,'canvas');
    scene.style.aspectRatio=w+'/'+h;canvas.width=w;canvas.height=h;
    window.afScenery.artwork(api,key).then(function (img) {
      if(!ui.live)return;
      img.alt='';scene.prepend(img);
    }).catch(function () {if(ui.live)ui.say('图像没能加载，仍可以用下方按钮查看细节。');});
    return {
      c:canvas.getContext('2d'),
      node:scene,
      spot:function (x,y,title,fn) {
        var b=button(scene,'',fn);b.setAttribute('aria-label',title);b.title=title;
        b.style.left=x*100+'%';b.style.top=y*100+'%';return b;
      }
    };
  }
  function tea(ui,options,api) {
    ui.title('HARBOR   /   TABLE 07','临海茶楼');
    var pic=illustration(ui,api,'teahouse',1819,865),c=pic.c,fx=window.afScenery;
    var tea,berry,ink;
    function receipt() {
      c.clearRect(0,0,1819,865);
      if(api.has('k02')) {
        if(!ink)ink=fx.stamp(false);
        c.save();c.transform(.98,.32,-.61,.48,238,715);c.globalAlpha=.86;
        c.drawImage(ink,285,0,250,252,-90,-91,180,182);c.restore();
        tea.textContent='看收据';
      }
      if(api.has('k03')) {
        berry.textContent='看倒影';
        c.save();c.translate(1627,316);c.rotate(.07);
        fx.glow(c,0,0,142,'#d0efff61');
        c.strokeStyle='#ffffdfdb';c.lineCap='round';c.lineWidth=8;
        c.beginPath();c.moveTo(-39,-1);c.quadraticCurveTo(0,47,39,-1);c.stroke();
        fx.star(c,61,-42,18,'#ffefbb');fx.star(c,-62,-26,10,'#ffefbd');c.restore();
      }
    }
    function pay() {
      if(api.has('k02'))ui.say('收据压在茶碗下面。落款旁多了一行「下次我请」。');
      else {
        api.found('k02');ui.music.bell(1174);
        ui.say('替钟离结了茶钱。掌柜长舒一口气，往你的杯子里添了新茶。');
      }
      receipt();
    }
    function dessert() {
      if(api.has('k03'))ui.say('橱窗右上角的蓝缎带旁边，雾气被画成一道弯弯的笑。');
      else {
        api.found('k03');ui.music.key(14);ui.music.key(19,.22);
        ui.say('你把蛋糕留给芙宁娜。转身时，玻璃里映出一抹没藏好的笑。');
      }
      receipt();
    }
    ui.say('壶边是钟离落下的账单，芙宁娜的蓝莓蛋糕还没取走。');
    tea=ui.action('结茶钱',pay);berry=ui.action('请吃蛋糕',dessert);
    pic.spot(.224,.576,'紫砂壶与茶盏',pay);pic.spot(.592,.55,'蓝莓蛋糕',dessert);
    pic.spot(.94,.168,'橱窗里的蓝丝带',function () {
      if(api.has('k03'))dessert();else ui.say('取货单系在丝带上。「请悄悄留住最后一块，谢谢！」');
    });
    receipt();
  }
  function crossroads(ui,options,api) {
    ui.title('POSTCARD   /   17:42','银行街角');
    var pic=illustration(ui,api,'crossroads',1796,876),c=pic.c;
    var timer,seen=-1,flipped=false;
    var stops=[
      ['车轮里的信',.172,.744,'白子把自行车停在了银行门前。「顺着海堤骑一圈吧。晚风正好。」','c27'],
      ['天桥上的蓝丝带',.603,.625,'绫波丽的车票被系在栏杆上。带子还在飘，台阶上已经没有人了。','a05'],
      ['高架尽头的车灯',.437,.377,'履带摩托慢慢驶过。千户和尤莉在卡片背面画了去海边的路。','c02'],
      ['橱窗里的护目镜',.91,.395,'第一代邮航员的皮帽。旧护目镜里，还能看见海上第一道晨光。','h16']
    ];
    var face=el(pic.node,'div',null,'reverse');
    function flip() {
      flipped=!flipped;face.hidden=!flipped;
      reverse.textContent=flipped?'看正面':'翻到背面';
      Array.prototype.forEach.call(pic.node.querySelectorAll('button'),function (b) {b.hidden=flipped;});
    }
    function pass() {
      clearTimeout(timer);
      var start=performance.now();
      function paint() {
        var u=api.still() ? .5 : (performance.now()-start)/5200;
        c.clearRect(0,0,1796,876);
        if(u>=1||!ui.live)return;
        var x=381+960*u,y=309+(x-410)*.047;
        c.save();c.beginPath();c.rect(489,104,764,260);c.clip();
        c.translate(x,y);c.rotate(.047);c.fillStyle='#423749';
        c.beginPath();c.roundRect(-44,-18,74,17,8);c.fill();
        c.fillStyle='#82614c';c.fillRect(-40,-36,49,20);
        c.fillStyle='#32293c';c.fillRect(-31,-47,21,12);c.fillRect(-35,-30,53,10);
        for(var k=-35;k<26;k+=13) {
          c.fillStyle='#a07b5d';c.beginPath();c.arc(k,-8,5,0,Math.PI*2);c.fill();
        }
        c.fillStyle='#31283b';c.beginPath();c.arc(40,-10,10,0,Math.PI*2);c.fill();
        c.strokeStyle='#392d39';c.lineWidth=5;c.beginPath();c.moveTo(40,-9);c.lineTo(24,-34);c.lineTo(6,-26);c.stroke();
        window.afScenery.glow(c,34,-29,38,'#ffe478bd');c.fillStyle='#ffde91';c.fillRect(29,-32,8,6);
        c.restore();
        if(!api.still())timer=setTimeout(paint,42);
      }
      paint();
    }
    function select(i) {
      if(flipped)flip();
      seen=i;var s=stops[i];api.found(s[4]);ui.say(s[3]);
      if(i===2)pass();
      else {clearTimeout(timer);c.clearRect(0,0,1796,876);}
      if(i===0) {ui.music.bell(1174);ui.music.tone(1568,.65,.12,.165);}
      if(i===1)ui.music.key(7,0,true);
      if(i===3)ui.music.key(9,0,true);
      face.replaceChildren();
      el(face,'strong',s[0]);el(face,'p',s[3]);
    }
    stops.forEach(function (s,i) {pic.spot(s[1],s[2],s[0],function () {select(i);});});
    face.hidden=true;
    el(face,'strong','寄给山上的你');el(face,'p','高架桥下左转，沿着电线走。错过晚霞也没关系，城里还有一轮月亮。');
    ui.say('从这条街寄出的明信片，每次翻开都有不同的落款。');
    ui.action('下一处',function () {select((seen+1)%stops.length);});
    var reverse=ui.action('翻到背面',flip);
    ui.cleanup=function () {clearTimeout(timer);};
  }
  window.afCloseup=function (root,id,options,api) {
    root.dataset.view=id;
    var header=el(root,'header'),title=el(header,'div'),label=el(title,'small'),name=el(title,'h2');
    name.id='aw-closeup-title';
    var close=button(header,'×',api.back,'back');close.setAttribute('aria-label','收起特写');
    var main=el(root,'div',null,'body'),bottom=el(root,'footer'),hint=el(bottom,'p'),actions=el(bottom,'div');
    hint.setAttribute('aria-live','polite');
    var timers=new Set(),ui={
      main:main,music:window.afScenery.sound(),live:true,
      title:function (k,v) {label.textContent=k;name.textContent=v;},
      say:function (s) {hint.textContent=s;},
      action:function (v,f) {return button(actions,v,f);},
      after:function (fn,ms) {
        var id=setTimeout(function () {timers.delete(id);if(ui.live)fn();},ms);
        timers.add(id);
        return function () {clearTimeout(id);timers.delete(id);};
      }
    };
    function key(e) {
      if(!e.defaultPrevented && !e.isComposing && !e.altKey && !e.ctrlKey && !e.metaKey && ui.onkey)ui.onkey(e);
    }
    function hide() {
      if(!document.hidden)return;
      if(ui.onhide)ui.onhide();
      ui.music.silence();
    }
    function dispose() {
      ui.live=false;timers.forEach(clearTimeout);timers.clear();ui.music.silence();
      document.removeEventListener('visibilitychange',hide);document.removeEventListener('keydown',key);
      if(ui.cleanup)ui.cleanup();root.replaceChildren();
    }
    try {
      var views={keys:piano,starmap:window.afStarMap,lantern:lantern,mail:mail,parcel:parcel,curtain:curtain,shelf:shelf,radio:radio,teahouse:tea,crossroads:crossroads};
      views[id](ui,options,api);
      document.addEventListener('keydown',key);document.addEventListener('visibilitychange',hide);
      close.focus({preventScroll:true});
      return dispose;
    } catch (error) {dispose();throw error;}
  };
})();
