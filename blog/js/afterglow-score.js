/* 风切变 / Wind Shear. Original 120 BPM cue for the observation deck.
   Render once, away from the animation thread. All timbres are generated
   here: no samples, external player, or connection to the visitor's audio. */
(function () {
  'use strict';
  var sr=24000, samples=sr*68, tau=Math.PI*2, seed=421219;
  var L=new Float32Array(samples),R=new Float32Array(samples);
  var sin=Math.sin,exp=Math.exp,round=Math.round;
  function rand() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2147483648-1;
  }
  function sat(x) {return x/(1+Math.abs(x));}
  function rise(x) {return x<0?0:x>1?1:x*x*(3-2*x);}
  function hz(note) {return 440*Math.pow(2,(note-69)/12);}
  // Airy and overblown versions of the same reed, with narrow resonances.
  function pipe(n,bright) {
    var wave=new Float32Array(4096);
    for(var j=1;j<=n;j++) {
      var a=(j%2?1:.74)*(bright?1.47:1.24)/Math.pow(j,bright?.85:1.48);
      if(j===5||j===9||j===14)a*=bright?1.95:1;
      for(var k=0;k<wave.length;k++)wave[k]+=a*sin(tau*k*j/4096+.16*sin(j*4));
    }
    for(k=0;k<wave.length;k++)wave[k]=sat(wave[k]);
    return wave;
  }
  var soft=pipe(10,false),brass=pipe(27,true),bow=pipe(14,true);
  // Each desk has its own intonation, breath, vibrato and stereo position.
  function desk(time,note,duration,gain,tone,bend,pan) {
    var f=hz(note),table=f>300?bow:brass,voices=tone===0?2:4;
    for(var j=0;j<voices;j++) {
      var offset=round((time+j*.005+rand()*.003)*sr),length=round((duration+.13)*sr);
      var p=rand()*2096,rate=f*4096/sr*(1+[-.007,.006,-.002,.002][j]);
      var place=pan+.49*(j%2?1:-1),left=gain*(.83-place*.45)/Math.sqrt(voices),right=gain*(.83+place*.45)/Math.sqrt(voices);
      var attack=Math.min(duration*(tone===0?.29:.23),tone===0?.36:tone===1?.036:.16);
      var step=0,env=0,shine=0,drift=rand(),strain=0;
      for(var i=0;i<length;i++) {
        var k=offset+i;
        if(k<0||k>=samples)continue;
        if((i&31)===0) {
          var t=i/sr,u=t/duration;
          strain+=.24*(rand()-strain);
          var slide=bend*rise((u-.37)/.66);
          var sag=1-.044*exp(-t*24)+slide+.004*sin(29*t+drift)+.002*strain+.0037*sin(5*t+j);
          step=rate*sag;
          env=rise(t/attack)*rise((duration+.13-t)/Math.min(duration*.6+.08,.42));
          env*=tone===1?.56+.71*exp(-t*8):.64+.36*rise(u*1.64);
          shine=(tone===0?.16:tone===1?.94:.79)*(.58+.39*env+.06*sin(t*11+j));
        }
        p+=step*(1+.0018*rand());
        var a=(p|0)&4095,amount=soft[a]+(table[a]-soft[a])*shine;
        var s=env*amount;
        L[k]+=left*s;R[k]+=right*s;
      }
    }
  }
  // Pitched membrane, dry attack and a tail of loose metal.
  function drum(at,power,size,pan) {
    var from=round(at*sr),a=0,b=0,lo=0,mid=0,phase=0,drop=0,body=0,tail=0;
    var pitch=[45,73,131][size],length=round([1,.58,.31][size]*sr);
    for(var i=0;i<length;i++) {
      if((i&15)===0) {
        var t=i/sr;
        drop=(pitch*(1+.5*exp(-15*t))+128*exp(-82*t))*tau/sr;
        body=rise(t*230)*exp(-t*[5.7,9.6,18][size]);
        tail=exp(-t*(size===2?23:11))*.58+exp(-t*112)*1.75;
      }
      var n=rand();lo+=.081*(n-lo);mid+=.41*(n-mid);
      phase+=drop;a+=.033*(n-a);b+=.045*(mid-b);
      var slap=(size===2?.6*(mid-b):.31*(lo-a))+.069*n;
      var v=sin(phase)+.33*sin(phase*1.47)+.22*sin(phase*2.12);
      var k=from+i,s=power*sat(v*body*1.53+slap*tail*2.87);
      L[k]+=s*(1-pan);R[k]+=s*(1+pan);
    }
  }
  // Abrasive, uneven double strokes. Resonant bands scatter across the sides.
  function scrape(at,gain,len,pan,reverse) {
    var start=round(at*sr),n=round(len*sr),a=0,b=0,w=0,st=0;
    var prev=0,v=0,m=0,lp=0,env=0,step=0;
    for(var i=0;i<n;i++) {
      if((i&31)===0) {
        var u=i/n;
        env=rise(u*25)*rise((1-u)*3.2)*(.45+.55*exp(-u*7));
        step=.32+.13*sin(8*u)+.42*u;
      }
      var noise=rand();a+=.67*(noise-a);b+=.074*(a-b);
      lp+=.14*(b-lp);
      st+=step*(a-b-w-.19*st);w+=step*st;
      m+=.34*(a-w-m);
      var rough=.34*(a-b)+.47*st+2.4*(b-lp);
      v+=.52*(sat(rough*4)-v);
      var y=(v-.32*prev)*env*(.72+.27*sin(i*.018+13*lp))*gain;
      prev=v;
      var k=start+(reverse?n-1-i:i);
      L[k]+=y*(1-pan);R[k]+=y*(1+pan);
    }
  }
  function boom(t,weight) {
    drum(t,weight,0,0);drum(t+.032,weight*.47,1,.19);
    scrape(t+.005,weight*.78,.74,-.13,false);
  }

  function rhythm(t,bar,amount) {
    var cut=bar===6||bar===11||bar===19||bar===27;
    var pattern=bar%2?[0,2,5,7,9,11]:[0,3,4,6,8,10,11];
    var accents=bar%2?[1,.44,.73,.49,.78,.36]:[1,.48,.42,.82,.56,.46,.64];
    pattern.forEach(function (beat,i) {
      if(cut&&beat>=7)return;
      var at=t+beat/6,hit=amount*accents[i];
      if(i===0||beat===6||beat===9)drum(at,.88*hit,0,0);
      else drum(at,.63*hit,i%3===0?2:1,.12*rand());
      if (i>0||bar%2===0) {
        var pan=.26*rand();
        scrape(at+.009,hit*(i%2?.92:1.24),.18+.09*rand(),pan,false);
        if(i===2) scrape(at+.065,hit*.54,.1,-pan,false);
      }
    });
    if (!cut) {
      drum(t+1.501,amount*.42,1,.12);
      scrape(t+1.53,.48*amount,.44,-.23,true);
    }
  }
  function arrange() {
    // The downbeats sit on the bridge, the first roof fall and the ignition.
    var roots=[26,26,25,24,26,29,25,26,26,29,24,25,26,26,22,25,
      26,29,24,25,26,22,24,25,26,29,22,25,26,26,26,26];
    roots.forEach(function (key,bar) {
      var t=bar*2,weight=bar<2?.83:bar<4?.43:bar<7?.8:bar<8?.3:bar<12?.79:bar<16?.49:bar<20?.35:bar<28?.92:1;
      if(bar!==12&&bar!==19)rhythm(t,bar,weight);
      if(bar===7||bar===12||bar===19)return;
      desk(t,key,1.91,.43,0,-.017,0);
      if(bar%2===0)desk(t,key+7,1.54,.18,0,-.044,-.14);
      if(bar>2 && bar<28) {
        desk(t+.051,key+12,.45,.26,1,-.025,.12);
        if(bar!==6)desk(t+1.15,key+19,.4,.17,1,-.041,-.08);
      }
    });
    [0,8,16,24,32,40,48,56,62].forEach(function (t) {
      boom(t+.057,t===32?.34:.77);
      if(t)scrape(t-.72,.52,.68,.07,true);
    });
    // Two melodic lines tug in opposite directions, answered in a wider register.
    function call(at,amount,shift) {
      [[0,50,.91,1],[1.16,53,.38,.68],[1.67,52,1.34,.93],[3.33,45,.58,.72],
        [4,46,.96,1],[5.01,48,.46,.73],[5.65,45,.73,.9],[6.57,41,1.27,.93]].forEach(function (e,i) {
        var t=at+e[0],n=e[1]+shift;
        desk(t,n,e[2],amount*e[3],e[2]<.59?1:2,i%2?-.035:.014,-.04);
        if(i===0||i===2||i===4||i===7)desk(t+.035,n-12,e[2]*.93,amount*.71,2,-.038,.2);
      });
    }
    desk(0,38,3.82,.22,0,-.145,-.2);
    desk(.36,69,3.5,.09,0,-.074,.21);
    call(4,.354,0);
    desk(8.15,69,4.82,.145,0,-.047,.21);
    desk(10.55,65,2.89,.15,0,.087,-.21);
    desk(11.94,38,1.79,.45,2,.06,0);
    scrape(12.11,.58,1.87,-.07,true);
    // Space for the launch / tower collapse and its low-frequency tail.
    desk(14.1,26,1.82,.3,0,-.09,.09);
    desk(14.35,62,1.96,.15,0,-.059,-.13);
    call(16,.39,0);
    desk(19.83,57,3.3,.22,2,.017,.21);
    desk(21.74,65,2.16,.12,0,-.082,-.22);
    desk(24.2,64,2.47,.12,0,-.16,.18);
    for(var j=0;j<7;j++) {
      var t=26+j*2;
      desk(t,roots[13+j]+12,.83,.39,2,.062,-.14);
      desk(t+.88,roots[13+j]+19,.32,.26,1,-.074,.13);
      if (j>1)desk(t+.72,64-j,1.2,.192,0,.06,.21);
    }
    desk(32,74,5.7,.121,0,-.115,-.18);
    desk(36.16,60,3.52,.175,0,.143,.1);
    for(j=0;j<15;j++) {
      drum(38+j/8,j*.029,2,rand()*.4);
    }
    call(40,.46,0);call(48,.38,12);
    [62,57,58,61,62,65,64,69].forEach(function (n,i) {
      var at=40+i*2;
      desk(at,n,1.95,.212,2,i%2?-.012:.019,.22);
      desk(at+.06,n-12,1.87,.26,2,-.033,-.24);
      desk(at+1.48,n-5,.44,.14,1,.018,.18);
    });
    desk(48.04,69,7.75,.122,0,.049,-.14);
    desk(51.37,74,4.43,.105,0,-.068,.2);
    desk(56,38,7.48,.211,0,-.16,.15);
    desk(56.15,61,6.52,.12,0,-.047,-.24);
    desk(59,45,4.43,.186,0,-.25,.04);
    boom(63,.83);boom(63.67,.62);
  }
  // A recirculating four-path room. The bass stays centred as the upper
  // harmonics scatter. Keep the final seconds to let the hall decay naturally.
  function mix() {
    var a=new Float32Array(1499),b=new Float32Array(1859),c=new Float32Array(2267),d=new Float32Array(2617);
    var p=0,q=0,m=0,n=0,al=0,bl=0,cl=0,dl=0,dcL=0,dcR=0,avg=0;
    for(var i=0;i<samples;i++) {
      var x=L[i],y=R[i];
      al+=.48*(a[p]-al);bl+=.54*(b[q]-bl);cl+=.59*(c[m]-cl);dl+=.43*(d[n]-dl);
      a[p]=.21*x+.377*(al+bl+cl+dl);
      b[q]=.19*y+.377*(al-bl+cl-dl);
      c[m]=.18*x+.377*(al+bl-cl-dl);
      d[n]=-.18*y+.377*(al-bl-cl+dl);
      if(++p===a.length)p=0;if(++q===b.length)q=0;
      if(++m===c.length)m=0;if(++n===d.length)n=0;
      x+=al-cl+.24*bl;y+=bl+dl-.24*al;
      dcL+=.008*(x-dcL);dcR+=.008*(y-dcR);
      x-=dcL;y-=dcR;
      avg+=.002*((x*x+y*y)*.5-avg);
      var scale=1.6/Math.sqrt(1+5.9*avg)*rise((samples-i)/sr);
      L[i]=.9*Math.tanh(x*scale);
      R[i]=.9*Math.tanh(y*scale);
    }
  }
  arrange();mix();
  self.postMessage({rate:sr,left:L,right:R},[L.buffer,R.buffer]);
}());
