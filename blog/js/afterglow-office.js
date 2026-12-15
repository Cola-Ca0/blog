/* A short scene through the blinds on floor zero. The glass sits between
   the guests and the city. The desktop, props, steam and cords are in front. */
(function () {
  'use strict';
  window.afWorkroom=function (canvas,api,ui,refresh) {
    var fx=window.afScenery,c=canvas.getContext('2d'),back,props,wood=fx.buffer(1536,165);
    canvas.width=1536;canvas.height=636;
    c.scale(1.5,1.5);c.imageSmoothingQuality='high';
    function load(name,apply) {
      fx.artwork(api,name,function () {return ui.live;}).then(function (img) {
        if(!ui.live || !img)return;
        apply(img);refresh();
      },function () { /* The occupants are still visible if a layer fails. */ });
    }
    load('workroom',function (image) {
      var p=fx.buffer(1536,636);
      p.imageSmoothingQuality='high';p.drawImage(image,0,0,1536,636);back=p.canvas;
    });
    load('nightdesk',function (sheet) {
      var p=fx.buffer(1536,309);
      p.scale(1.5,1.5);p.imageSmoothingQuality='high';
      // A mug and laptop, the ledger, and the third helping of rice.
      [[0,686,70,234,350,570],[691,790,397,236,356,594],[1485,687,751,212,353,571]].forEach(function (part) {
        var left=part[0],width=part[1],x=part[2],w=part[3],bottom=part[4]-175;
        p.save();p.translate(x+w*.5,bottom-2);p.scale(1,.104);
        var shade=p.createRadialGradient(0,0,1,0,0,w*.61);
        shade.addColorStop(0,'#19091be0');shade.addColorStop(.61,'#210f27a8');shade.addColorStop(1,'#290e1300');
        p.fillStyle=shade;p.fillRect(-w,-w,w*2,2*w);p.restore();
        p.save();p.shadowOffsetY=4;p.shadowOffsetX=2;p.shadowBlur=6;p.shadowColor='#160a1dc4';
        p.drawImage(sheet,left,129,width,474,x,bottom-w*(part[5]-129)/width,w,w*474/width);
        p.restore();
      });
      props=p.canvas;
    });
    function band(p,y,h,colors,w) {
      var g=p.createLinearGradient(0,y,0,y+h);
      colors.forEach(function (color,i) {g.addColorStop(i/(colors.length-1),color);});
      p.fillStyle=g;p.fillRect(0,y,w,h);
    }
    wood.scale(1.5,1.5);
    band(wood,0,61,['#452432','#8e503e','#ce834f','#9d543a'],1024);
    band(wood,61,49,['#4b2530','#743c34','#421e2b','#241930'],1024);
    wood.fillStyle='#f5b472';wood.fillRect(0,59,1024,3);
    wood.fillStyle='#986343';wood.fillRect(0,70,1024,2);
    for(var i=1;i<=740;i++) {
      var x=fx.rand(i)*1240-240,y=fx.rand(i+121)*101;
      wood.fillStyle=i%5?'#37131d19':'#ffc6782d';
      wood.fillRect(x,y,fx.rand(i+39)*235,.36+fx.rand(i*7)*1.1);
    }
    var lamps=[[157,39],[304,53],[432,42],[540,33],[691,51],[836,41]];
    function windows(t) {
      if(back)c.drawImage(back,0,0,1024,424);
      else band(c,0,424,['#171936','#364571','#151d3a'],1024);
      c.save();c.globalCompositeOperation='screen';
      lamps.forEach(function (pos,i) {
        fx.glow(c,pos[0],pos[1],44+9*Math.sin(i+t*2),'#ff952757');
      });
      c.fillStyle='#c7ebff';
      for(var j=0;j<84;j++) {
        var x=113+795*fx.rand(j),y=58+(fx.rand(j+227)*243+t*(17+19*fx.rand(j+37)))%244;
        c.globalAlpha=.14*fx.unit((y-62)/29)*fx.unit((309-y)/23);
        c.fillRect(x,y,.6,1+13*fx.rand(j+17));c.fillRect(x-.5,y+4,1.5,1.7);
      }
      c.restore();
    }
    function steam(t,x,y) {
      c.save();c.lineWidth=2;
      for(var i=0;i<3;i++) {
        var k=(t*.52+i/3)%1,h=58*k;
        c.strokeStyle='rgba(255,230,195,'+.39*Math.sin(Math.PI*k)+')';
        c.beginPath();c.moveTo(x+i*11,y-h);
        c.bezierCurveTo(x+13+i*10,y-h-9,x-5+i*12,y-h-18,x+i*11,y-h-27);c.stroke();
      }
      c.restore();
    }
    function blinds(progress) {
      if(progress<=0)return;
      var y=progress*450;
      c.save();c.beginPath();c.rect(0,0,1024,y);c.clip();
      c.fillStyle='#111529cc';c.fillRect(0,0,1024,435);
      for(var i=0;i<15;i++) {
        var rise=(i+1)*30*progress,h=26+Math.max(0,progress-.8)*17;
        band(c,rise-h,h,['#15283b','#47607c','#536d89','#293f5c','#172336'],1024);
        c.fillStyle='#99b8cf7a';c.fillRect(0,rise-h+5,1024,.88);
      }
      [75,481,953].forEach(function (x) {
        c.fillStyle='#0b21399e';c.fillRect(x+3,0,6,430);
        c.fillStyle='#9ab3be';c.fillRect(x,0,3,432);
        c.fillStyle='#506480';c.fillRect(x+3,0,2,432);
      });
      band(c,y-16,16,['#a1b0bc','#486580','#3e5970','#172238'],1024);
      c.globalCompositeOperation='screen';fx.glow(c,92,275,231,'#e17c353d');
      c.restore();
    }
    return function (t,blind) {
      windows(t);
      c.drawImage(wood.canvas,0,314,1024,110);
      // Lift at the knock, then settle with three slightly different delays.
      var jump=fx.ease((t-3.57)*6);
      c.save();c.beginPath();c.rect(0,0,1024,339);c.clip();
      [1,2,0].forEach(function (id,i) {
        var x=213+i*301,u=Math.max(0,t-3.57-.036*i);
        var lift=11*fx.ease(8*u)+13*Math.sin(u*19)*Math.exp(-5*u);
        var y=362-lift+3.3*(1-jump)*Math.sin(t*(i+3.1)+2*i);
        window.afGuest(c,id,x,y,301,t);
      });
      c.restore();
      c.save();c.globalCompositeOperation='screen';
      fx.glow(c,204,271,105,'#68e3ff47');fx.glow(c,867,268,99,'#ffc36030');
      c.restore();
      if(props) {
        c.drawImage(props,0,175,1024,206);
        steam(t,84,291);steam(t,794,254);
        var light=Math.pow(Math.max(0,Math.sin(t*3.5)),8);
        if(light>.07)fx.star(c,546,321,9*light,'#fff1b6');
      }
      fx.dust(c,t,34,20,962,370,'#fff4d4',19);
      blinds(blind);
    };
  };
}());
