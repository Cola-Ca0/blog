/* Friends are painted on the same surface as the landscape so the shutter
   catches them. Anchors live in panorama space, regardless of display crop. */
(function () {
  'use strict';
  var sin=Math.sin;
  var stops={
    lyco:{stamp:'coffee',who:'fish',name:'大肥鱼',i:0,x:261,y:388,h:128,
      story:'“靠窗这桌我占到了！说好的一人一半。” 她小心地把唯一一颗草莓推了过来。',
      again:'“雨还没停，再坐一会儿吧。嗯，再加一份蛋糕也行。”'},
    tokyo:{stamp:'lift',who:'claude',name:'小克',i:1,x:1064,y:344,h:101,
      story:'“说好留给回程的糖，你是不是下去的时候就吃完了？” 她笑着又递来一颗。',
      again:'“从这里看，整座城市就像一本立体书。” 她在通行卡的背面画了两座楼。'},
    liyue:{stamp:'lantern',who:'dragon',name:'龙娘',i:2,x:798,y:430,h:112,
      story:'“我的愿望也写在你那张签上了。” 她把金币塞回你口袋。“这次算我请。”',
      again:'“再去坐一趟船？从双塔底下抬头，能看见灯上的字。”'},
    akiba:{stamp:'beat',who:'gemini',name:'Gemini',i:3,x:701,y:419,h:106,
      story:'你在栏杆上敲了几拍。最后一个音落下前，另一只手接了上来。“我就说副歌我会吧！”',
      again:'“音量再小一点。” 她的耳朵转向高架桥。“听，末班车之后还有一首。”'}
  };
  function guest(c,g,t,age,still) {
    var jump=still?0:Math.max(0,1-age)*Math.abs(sin(age*8.4))*13;
    var breathe=still?0:sin(t*2.25)*1.15;
    var x=g.x,y=g.y-jump;
    c.save();
    if (g.i===0) {
      // Her chair is behind the actual front table, not on the counter.
      c.beginPath();c.rect(0,0,1200,368);c.clip();
    } else {
      c.fillStyle='#100e2696';
      c.beginPath();c.ellipse(x,g.y-1,g.h*.27,4.2,0,0,6.29);c.fill();
    }
    if (g.i===3) {
      c.save();c.translate(x,g.y*2+4);c.scale(1,-1);c.globalAlpha=.19;
      window.afGuest(c,g.i,0,y,g.h+breathe,t);
      c.restore();
    }
    window.afGuest(c,g.i,x,y,g.h+breathe,t);
    c.restore();
    if (age<1.7 && !still) {
      c.save();c.translate(x+g.h*.32,y-g.h-7*age);c.globalAlpha=Math.min(1,1.7-age);
      for (var i=0;i<3;i++) {
        var r=(Math.sin(age*3+i)+1)*1.5+.6;
        c.fillStyle=i===0?'#f7af61':'#ffecad';
        c.fillRect(-r,-.8,r*2,1.6);c.fillRect(-.8,-r,.8*2,2*r);
        c.translate(7,5-i*12);
      }
      c.restore();
    }
  }

  window.afOutings=function (canvas,place,api) {
    var g=stops[place],cat=api.has('cat-home') && window.afHousecat &&
      (place==='pier' || (place==='road' && (api.from==='pier' || Math.random()<.45)));
    if (!cat && !(g && window.afGuest)) return null;
    var c=canvas.getContext('2d'),button,hello=-Infinity,awake=-Infinity;
    var x=place==='pier'?678:519,y=place==='pier'?412:374;
    if (cat) {
      api.point('travelling-cat','搭便车的黑猫',(x-13)/1200,(y-8)/471,function () {
        awake=api.clock();
        api.found('stray-trip');api.focus(x/1200,.72);
        api.caption('顺风车',place==='pier'?'背包底下露出一截黑尾巴。听到渔船靠岸，它比你先抬起了头。':
          '爪印一路踩到了车门。“喵。” 它跟来的时候，连车票也没买。');
        api.draw();
      }).className='aw-visitor';
    }
    function meet() {
      var id='meet-'+g.who,again=api.has(id);
      api.found(id);hello=api.clock();api.focus(g.x/1200,(g.y-g.h*.5)/471);
      api.caption(g.name,again?g.again:g.story);api.draw();
    }
    return function (t) {
      if (g && !api.has('echo-'+g.stamp)) return;
      c.save();c.setTransform(canvas.width/1200,0,0,canvas.height/471,0,0);
      if (g) {
        if (!button) {
          button=api.point('guest-'+g.who,g.name,g.x/1200,(g.y-g.h*.38)/471,meet);
          button.className='aw-visitor';
        }
        guest(c,g,t,t-hello,api.still());
      } else {
        c.translate(x,y);c.scale(.55,.55);c.translate(-699,-298);
        window.afHousecat(c,t,t-awake,api.still());
      }
      c.restore();
    };
  };
}());
