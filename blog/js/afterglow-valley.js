/* The lift district at sunset. Progress is an absolute position, independent of the ambient clock. */
(function () {
  'use strict';
  var W=640,H=300,sin=Math.sin,cos=Math.cos,round=Math.round,floor=Math.floor;
  var ink='#12142e',blue='#242449',ember='#ff985f',gold='#ffd692',ice='#abebf6';
  function layer(w,h) {
    var canvas=document.createElement('canvas');
    canvas.width=w||W;canvas.height=h||H;
    return canvas.getContext('2d');
  }
  function random(seed) {
    return function () {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    };
  }
  function clamp(n){return Math.max(0,Math.min(1,n));}
  function ease(n){n=clamp(n);return n*n*(3-2*n);}
  function rect(c,f,x,y,w,h) {
    c.fillStyle=f;c.fillRect(round(x),round(y),round(w||1),round(h||1));
  }
  function line(c,f,x,y,u,v,d) {
    var count=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
    for(var i=0;i<=count;i++)rect(c,f,x+(u-x)*i/count,y+(v-y)*i/count,d,d);
  }
  function oval(c,f,x,y,w,h) {
    for(var i=-h;i<=h;i++) {
      var r=round(w*Math.sqrt(1-i*i/(h*h)));
      rect(c,f,x-r,y+i,r*2+1);
    }
  }
  function glow(c,x,y,r,f) {
    var g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,f);g.addColorStop(1,'transparent');
    rect(c,g,x-r,y-r,r*2,r*2);
  }
  function fade(c,y,h,colors) {
    var g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach(function(f,i){g.addColorStop(i/(colors.length-1),f);});
    rect(c,g,0,y,W,h);
  }
  function landscape() {
    var c=layer(),r=random(2349),x,y,i,j,h;
    fade(c,0,143,['#252251','#634880','#d8738a','#ffb470','#ffde93']);
    for(i=0;i<152;i++)rect(c,'#ffd8daac',r()*W,r()*58);
    glow(c,239,88,169,'#ffa452ba');glow(c,239,88,70,'#ffda739a');
    oval(c,'#fff5b6',239,86,19,19);
    // Wind-sheared amber banks with scalloped edges.
    for(i=0;i<26;i++) {
      x=r()*W;y=17+r()*69;
      if(Math.abs(x-239)<78)continue;
      var w=30+r()*89;
      for(j=0;j<w;j++) {
        h=(2+2.4*sin(j*.17)+1.3*sin(j*.48)+r()*2)*sin(j*Math.PI/w);
        var v=y-3*j/w;
        rect(c,i%3?'#a55480b8':'#85527aaa',x+j,v-h,1,h+2);
        if(j%9)rect(c,i%2?'#ffa16c':'#e37775',x+j,v+2,1,1+r());
      }
    }
    for(i=0;i<110;i++)rect(c,'#ffca9375',r()*W,29+r()*64,1+r()*52);
    for(i=0;i<4;i++) {
      for(x=0;x<W;x++) {
        var a=Math.abs(x-310)/320;
        h=119+i*12-a*a*(65+i*4)+15*sin(x*.031+i*4)+5*cos(x*.066+i)+3*sin(x*.17+i*2)+r()*2;
        var tone=['#b56780','#894e75','#604375','#423967'][i];
        rect(c,tone,x,h,1,H-h);
        if(x%5)rect(c,'#fc987949',x,h,1,2+r()*2);
        for(j=0;j<5;j++) {
          if(r()>.52)line(c,'#1b17330e',x,h+j,x+(x>310?-15:15),h+20+j);
        }
      }
      fade(c,113+i*10,23,['#ffb57000','#ffb8725c']);
    }
    fade(c,134,130,['#71507700','#56416e','#2e2b52','#1f2448']);
    // Housing, switchback roads and tiny lights on the floor of the valley.
    for(i=0;i<1540;i++) {
      x=r()*W;y=137+r()*96;
      h=1+r()*(y-110)*.094;
      rect(c,i%3?'#2d294d':'#43375f',x,y-h,4+r()*5,h);
      rect(c,i%2?'#d88279':'#745b7b',x,y-h,3+r()*5);
      if(i%3)rect(c,i%4?gold:ice,x+2,y-h+2,1+r());
    }
    for(i=0;i<4;i++)for(x=0;x<W;x++) {
      y=141+i*21+sin(x*.022+i*5)*6;
      rect(c,blue,x,y,1,4);rect(c,'#fd8463',x,y+1);
      if(x%4)rect(c,gold,x,y+3);
    }
    glow(c,239,91,115,'#ffa16e69');
    return c.canvas;
  }
  function tower(x,y,w,h,delay,travel,kind,index) {
    var c=layer(w+8,h+25),r=random(index+31),j,k,p;
    c.translate(4,22);
    var side=x<240?-1:1;
    if(side<0){c.translate(w,0);c.scale(-1,1);}
    var edge=floor(w*.29);
    rect(c,ink,-1,0,w+2,h);rect(c,'#ba6365',0,0,edge,h);
    rect(c,['#453b6d','#234061','#2d3159'][kind],edge,0,w-edge,h);
    for(j=4;j<h-1;j+=4) {
      rect(c,'#eb8566',1,j,edge-2,2);rect(c,'#171f42',edge+1,j,w-edge-2,2);
      for(k=edge+2;k<w-2;k+=3) {
        if(r()>.36)rect(c,r()>.48?ice:gold,k,j,2,kind===1?2:1);
      }
      if(j%20===0) {
        rect(c,ink,0,j,w,2);rect(c,'#cf9ba3',1,j,edge);
      }
    }
    rect(c,gold,0,1,1,h);rect(c,'#735779',edge,0,1,h);
    rect(c,'#7e90a9',w-3,0,1,h);rect(c,ink,-1,0,w+2,3);
    rect(c,'#ffb479',-1,-1,w+2);rect(c,'#af6073',2,-3,w-4,2);
    if(kind===0) {
      rect(c,blue,4,-9,w-8,6);rect(c,ember,4,-9,2,7);
      rect(c,'#f6bc9f',4,-9,w-7);rect(c,ice,6,-7,w-13);
    } else if(kind===1) {
      for(j=1;j<=3;j++) {
        rect(c,blue,j*2,-j*4,w-j*4,4);rect(c,'#ec9a80',j*2,-j*4,w-j*4);
      }
    } else {
      for(j=1;j<w-4;j+=6)rect(c,blue,j,-6,4,5);
    }
    if(kind!==2)rect(c,ink,w*.5,-20,1,16);
    if(h>70) {
      // External service spine and counterweights.
      p=w-7;rect(c,blue,p,3,6,h-3);
      for(j=4;j<h-8;j+=9) {
        line(c,'#896781',p,j,p+5,j+4);line(c,'#896781',p+5,j+4,p,j+8);
      }
      rect(c,'#b7eff3',edge+2,2,1,h-5);
      rect(c,ink,-2,h*.6,w+4,5);rect(c,ember,-2,h*.6,w+4);
    }
    return function (ctx,progress,t) {
      var age=(progress-delay)/travel;
      var open=ease(age*7),up=ease((age-.14)/.84);
      var hider=round(w*open*.48);
      rect(ctx,'#141632',x-4,y-1,w+8,5);
      rect(ctx,'#977087',x-4,y-2,w+8);
      rect(ctx,'#645173',x-3,y,w+6,2);
      if(!open)return;
      if(hider)rect(ctx,ink,x+w/2-hider,y-1,2*hider,4);
      if(up>0) {
        var top=y-round((h+22)*up);
        ctx.drawImage(c.canvas,0,0,w+8,y-top,x-4,top,w+8,y-top);
        var tip=top+(kind===2?15:2);
        if(tip<y) {
          var lamp=x+round(w*.5);
          rect(ctx,'#ff474d',lamp-1,tip,3,2);
          glow(ctx,lamp,tip,4+sin(t*4+index),'#ff343cbb');
        }
      }
      for(j=-1;j<=1;j+=2) {
        p=j<0?x-3:x+w+1;
        rect(ctx,up===1?ice:ember,p,y,3,2);
        if(age<1.06) {
          glow(ctx,p,y,7,'#ff9949b0');
          var steam=sin(Math.PI*clamp(age/1.06));
          for(k=0;k<7;k++) {
            var f=(k/7+age*2)%1;
            ctx.globalAlpha=.3*steam*(1-f);
            oval(ctx,'#ffe2b4',p+j*f*8,y-f*11,3+round(f*6),2+round(f*3));
          }
          ctx.globalAlpha=1;
        }
      }
    };
  }
  function road(y) {
    var n=(y-166)/134;
    return {x:314+sin(n*7.3-.9)*(30+50*n),w:4+58*n*n};
  }
  function tree(c,x,y,h,r) {
    rect(c,ink,x-1,y-h,2,h);
    for(var j=0;j<h;j+=2) {
      var span=round(j*.27*(.6+r()*.7));
      rect(c,ink,x-span,y-h+j,span*2+1,2);
      rect(c,'#283057',x-span+1,y-h+j,span,1);
      if(j%6===0)rect(c,'#aa5e68',x+span,y-h+j,1,2);
    }
  }
  function foreground() {
    var c=layer(),r=random(89),x,y,i,j,h;
    for(x=0;x<W;x++) {
      var slope=Math.abs(x-325)/325;
      h=round(280-Math.pow(slope,1.36)*154+8*sin(x*.07)+r()*6);
      rect(c,'#242446',x,h,1,H-h);
      if(x%3===0)tree(c,x,h,7+round(18*r()),r);
      for(i=0;i<46;i++) {
        y=h+r()*(H-h);
        rect(c,i%3?'#131632':'#32345a',x,y,2+r()*5,1+r()*2);
      }
    }
    for(i=0;i<36;i++) {
      x=i%2?r()*145:W-r()*120;
      tree(c,x,235+r()*70,46+round(r()*97),r);
    }
    // The second road joins from the left at the turnout.
    for(x=0;x<256;x++) {
      y=round(252+x*.056+5*cos(x*.025));
      rect(c,ink,x,y-7,1,32);rect(c,'#4a384d',x,y-5,1,26);
      rect(c,'#e1a075',x,y-4);rect(c,'#da8e6b',x,y+18);
      if(x%12<7)rect(c,'#ffd89a',x,y+5,1,2);
    }
    // The viaduct curls into the centre, gradually widening into the lookout road.
    for(y=166;y<H;y++) {
      var roadAt=road(y),u=roadAt.x,w=roadAt.w;
      h=2+w*.28;
      rect(c,ink,u-w-4,y,2*w+8,h+2);
      rect(c,'#5a3e56',u-w-2,y,2*w+4,h);
      rect(c,'#352d49',u-w,y,w*2);
      for(j=-1;j<=1;j+=2) {
        if(j<0&&y>258&&y<289) {
          rect(c,'#352d49',u-w-6,y,10);
          continue;
        }
        rect(c,'#ee9563',u+j*(w+2),y,3);
        rect(c,'#ffd491',u+j*w,y,2);
        if(y%9===0)rect(c,ink,u+j*(w+3),y-3,1,4);
      }
      if(y%8<4)rect(c,'#ffc97e',u,y,1+round(w/24));
      if(y%5===0)rect(c,'#a96861',u-w*.6,y,w*.4);
    }
    for(i=0;i<3;i++) {
      var p=441+i*88,b=222-i*19;
      rect(c,ink,p,b-15,4,78);rect(c,'#9c5264',p,b-14,1,72);
      line(c,ink,p-12,b-7,p+15,b-7,3);
      for(j=0;j<88;j++) {
        for(var k=0;k<3;k++)rect(c,ink,p+j,b-9+k*4+sin(j/88*Math.PI)*12-j*.215);
      }
    }
    for(i=0;i<910;i++) {
      x=r()*W;
      if(x>199&&x<458)continue;
      y=293+r()*19;
      line(c,i%3?ink:'#2e284b',x,y,x-3,y-4-r()*17,2);
      if(r()<.09)rect(c,'#ce796a',x-2,y-10,3,2);
    }
    // Blue turn sign on a galvanized post, painted without lettering.
    rect(c,ink,146,232,8,68);rect(c,'#767398',147,232,4,65);
    rect(c,'#d99477',147,236,1,60);
    rect(c,ink,116,196,68,48);rect(c,'#efceaf',117,197,66,44);
    rect(c,'#265ab0',119,199,62,40);rect(c,'#174288',119,232,62,7);
    rect(c,'#688bcc',119,199,62,2);
    rect(c,'#ffedce',132,216,28,6);
    line(c,'#ffedce',151,206,162,217,5);line(c,'#ffedce',162,217,151,228,5);
    rect(c,'#715875',121,217,2,2);rect(c,'#715875',177,217,2,2);
    return c.canvas;
  }
  window.afValley=function(canvas) {
    canvas.width=W;canvas.height=H;
    var c=canvas.getContext('2d'),sky=landscape(),front=foreground();
    var blocks=[],r=random(921);
    function add(x,y,w,h,start,duration,kind) {
      blocks.push(tower(x,y,w,h,start,duration,kind,blocks.length));
    }
    for(var i=0;i<15;i++) {
      add(129+i*26,145+round(4*r()),13+round(10*r()),15+round(29*r()),.02+i*.011,.38+ r()*.12,i%3);
    }
    add(256,156,28,52,.14,.55,0);
    add(289,161,31,69,.21,.56,2);
    add(339,163,39,105,.13,.8,1);
    add(382,165,26,61,.23,.61,0);
    add(432,169,33,72,.24,.59,1);
    add(198,173,32,68,.28,.53,0);
    add(149,177,39,42,.21,.57,2);
    add(467,182,33,48,.36,.56,0);
    add(236,188,24,42,.32,.49,1);
    add(398,192,39,44,.42,.56,2);
    add(168,197,43,38,.43,.55,2);
    add(442,206,34,32,.52,.44,1);
    add(276,212,32,31,.54,.46,0);
    c.imageSmoothingEnabled=false;
    return function draw(progress,t,still) {
      progress=clamp(progress);
      if(still)t=0;
      c.drawImage(sky,0,0);
      for(var i=0;i<28;i++) {
        var x=(i*317+t*1.1)%750-90,y=58+i*29%81;
        rect(c,'#ffc89852',x,y,23+i%13*3);rect(c,'#f3ab965a',x+13,y+2,12+i%8*3);
      }
      for(i=0;i<blocks.length;i++)blocks[i](c,progress,t);
      c.drawImage(front,0,0);
      for(i=0;i<22;i++) {
        var d=i%2?1:-1,n=(i*43+d*t*15+134)%134;
        if(n<0)n+=134;
        y=166+n;
        if(y>265&&y<297)continue;
        var on=road(y);
        x=on.x+d*on.w*.45;
        rect(c,d>0?gold:'#fa5855',x,y,n<73?2:4,2);
        glow(c,x,y,4+n*.04,d>0?'#ffb85b72':'#f93c415f');
      }
    };
  };
}());
