/* 《来得及看日出》 · a four-part nocturne for Afterglow
   Dedicated worker. The score also supplies the clock marks used by the projector.
   No recording, network soundfont or sample pack is required. */
(function () {
  'use strict';

  // One line per bar: bass to upper voicing, then [eighth-note offset, MIDI note].
  // The opening is the five keys the visitor plays in the music room.
  var bars=[
    // I. 放学铃 / quiet upright. Leave a breath after the first response.
    [[36,43,52,55], [0,60, 1.25,64, 2.5,67, 4,62, 5.25,60]],
    [[41,48,52,57], [1,64, 2,65, 3,69, 5.5,67, 7,64]],
    [[40,47,55,60], [0,62, 1,64, 2,67, 4,71, 6,72, 7,67]],
    [[45,52,55,60], [0,69, 3,64, 5,62, 6.5,60]],
    [[38,45,53,60], [0,65, 1,69, 2,72, 4,76, 5,74, 6,72]],
    [[35,43,50,55], [0,71, 2.5,67, 3.5,69, 5,71, 6,74]],
    [[36,43,52,59], [0,76, 1,74, 2,72, 3,67, 5,64, 6,67]],
    [[40,47,56,62], [0,71, 3,68, 4,64, 6.5,59, 7,62]],

    // II. 末班车 / A minor. Nylon strings alternate with the piano across the aisle.
    [[45,52,55,60], [0,60, 1,64, 2,67, 4,62, 5,60, 7,59]],
    [[41,48,55,57], [0,57, 2,60, 3,64, 4.5,67, 6,65]],
    [[43,50,55,59], [0,62, 1,67, 3,69, 4,71, 6,67, 7,62]],
    [[40,47,52,55], [0,64, 2.5,59, 4,55, 6,59, 7,60]],
    [[41,48,52,57], [0,65, 1,69, 2,72, 3.5,76, 5,72, 6,69]],
    [[36,43,52,59], [0,67, 1,64, 3,62, 4,64, 6,67, 7,71]],
    [[38,45,53,60], [0,69, 3,72, 4,74, 5,69, 6.5,65]],
    [[43,50,53,59], [0,62, 2,67, 3,69, 4,71, 6,74]],

    // III. 车顶星图 / the map unfolds. A high, sustained line over plucked bass.
    [[41,48,52,57], [0,76, 3,72, 4,69, 6,67, 7,69]],
    [[40,47,55,59], [0,71, 2,67, 3,64, 5,62, 6,67]],
    [[38,45,53,60], [0,65, 1,69, 2,72, 4.5,69, 6,74]],
    [[36,43,52,55], [0,72, 4,67, 5.5,64, 7,67]],
    [[34,41,50,57], [0,69, 2,70, 3,74, 5,77, 6,76, 7,74]],
    [[33,40,48,55], [0,72, 2,76, 4,79, 5,76, 6,72]],
    [[38,45,53,60], [0,69, 1,65, 2,62, 4,65, 6,69, 7,72]],
    [[31,38,50,55], [0,74, 2,72, 4,71, 5,67, 6.5,62]],

    // IV. 鲸与晨光 / return to C. Slow the final two bars down to let the sea in.
    [[36,43,52,59], [0,72, 1.25,76, 2.5,79, 4,74, 5.25,72, 7,71]],
    [[35,43,50,55], [0,74, 1,79, 2,81, 3.5,79, 5,74, 6,71]],
    [[33,40,48,55], [0,72, 2,76, 3,79, 4,83, 6,81, 7,79]],
    [[31,38,47,52], [0,76, 3,74, 4,71, 6,67]],
    [[41,48,52,57], [0,69, 1,72, 2,76, 4,81, 5.5,79, 6,76]],
    [[38,45,53,60], [0,77, 1,76, 2,74, 3.5,69, 5,65, 6,62]],
    [[31,38,47,53], [0,67, 1.25,71, 2.5,74, 4,69, 5,67, 6,62]],
    [[36,43,52,55], [0,60, 1.25,64, 2.5,67, 4,62, 5.25,60]]
  ];
  var bpm=[
    75,75,76,75,76,77,76,69, 84,84,85,84,86,85,84,77,
    73,73,74,72,74,75,74,68, 78,78,80,78,77,73,65,58
  ];
  var dynamic=[
    .78,.72,.79,.7,.83,.82,.85,.68, .8,.81,.86,.75,.88,.8,.84,.74,
    .77,.72,.82,.69,.91,.93,.89,.76, .96,.98,1,.88,.98,.87,.77,.59
  ];
  var rate=24000,tau=2*Math.PI,seed=14072026;
  function random() {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/2147483648-1;
  }
  function fade(x) {return x<0?0:x>1?1:x*x*(3-2*x);}
  function hz(m) {return 440*Math.pow(2,(m-69)/12);}

  var notes=[],hits=[],start=[],lines=[],now=0;
  function strike(kind,midi,at,hold,amp,pan) {
    notes.push({kind:kind,n:midi,at:at,hold:hold,amp:amp,pan:pan});
  }
  bars.forEach(function (bar,i) {
    var act=i>>3,k=i%8,dx=30/bpm[i],v=dynamic[i],chord=bar[0],melody=bar[1];
    if(!k)start.push(now);
    lines.push(now);
    function at(x) {return now+.115+x*dx+.010*random();}
    function part(kind,x,n,d,volume,pan) {
      strike(kind,n,at(x),dx*d,volume*v*(1+.04*random()),pan);
    }
    var pluck=act===1 && k%4<2;
    for(var j=0;j<melody.length;j+=2) {
      var x=melody[j],n=melody[j+1],gap=(j+2<melody.length?melody[j+2]:8)-x;
      var t=at(x);
      var accent=.963+.058*Math.cos(x*.98)+.04*random()+(x===0?.069:0)+(gap>1.7?.073:0)-(gap<1?.08:0);
      strike(pluck?'guitar':'piano',n,t,dx*(gap+1.24),v*(pluck?.234:.213)*accent,.02+.017*(n-66));
      hits.push([t,n]);
      if((act===2 && gap>=2) || (act===3 && (x===0||k===7)) || (i===6&&x===0))
        strike('glass',n+(n<75?12:0),t+.025,2.4,.058*v,.49);
      if(act===3 && k<6 && (x===0||gap>1.4))part('piano',x+.035,n-12,gap+.32,.108,-.35);
    }
    // A few rolled and suspended chords rather than a repeated accompaniment loop.
    var order=act===1?[0,2,1,3,0,2,1,3]:k%3===1?[0,1,2,3,1,2,3,2]:
      k%3===2?[0,1,3,2,1,3,2,1]:[0,1,2,1,3,2,1,2];
    order.forEach(function (slot,q) {
      if(i===0 && q!==0 && q!==3 && q!==5 || (k===7&&q>5) || (act===2&&q%3===1))return;
      var level=[.145,.077,.088,.075][slot]*(q===0?1.09:.89);
      var kind=act===2 || (act===1&&!pluck)?'guitar':'piano';
      if(kind==='guitar' && slot===0 && chord[0]<40)kind='piano';
      if(i===31) {if(q>3)return;q*=.21;}
      part(kind,q+(q%2?.034:0),chord[slot],slot===0?5.2:3.9,level,-.36+.076*slot);
    });
    if(i>2 && i!==31) {
      // Divisi: common tones overlap briefly across each change of bow.
      var a=[.049,.057,.064,.087][act];
      part('bow',.08,chord[0],7.55,a,-.13);
      part('bow',.21,chord[2],7.64,a*.73,.36);
      if(act>=2)part('bow',.34,chord[3],7.5,a*.64,-.47);
    }
    // A line under the held melody: the same response moves from viola to violin.
    if(i>=17 && i<=30) {
      var answer=[
        [59,55],[57,65],[64,60],[62,65],[64,67],[65,62],[60,59],
        [64,67],[62,67],[69,72],[71,67],[65,69],[65,60],[59,55]
      ][i-17];
      part('bow',.45,answer[0],3.45,i<24?.033:.057,.51);
      part('bow',3.96,answer[1],3.58,i<24?.041:.061,.46);
    }
    // A distant station chime, and three guitar harmonics before daybreak.
    if(i===7||i===15) {
      part('glass',2.29,83,4.5,.031,-.56);
      part('glass',3.4,76,4.5,.043,-.41);
    }
    if(i===23) [74,79,83].forEach(function (note,index) {
      part('guitar',5.99+.57*index,note,3,.101,.36);
    });
    if(act===1) {
      for(j=0;j<4;j++) {
        part('rail',j*2,46,1,.058,j%2?.34:-.27);
        part('rail',j*2+.42,40,1,.037,j%2?.23:-.46);
      }
    }
    if(act===2 && k%2===0) {
      // Answer her star lantern from the other side of the roof.
      part('guitar',4.15,chord[1]+12,2.6,.084,-.54);
      part('guitar',5.15,chord[2]+12,2.12,.081,-.44);
      part('guitar',6.28,chord[3]+12,1.92,.073,-.34);
    }
    if(act===3 && k<6) {
      part('guitar',3.25,chord[2]+12,2,.083,.56);
      part('guitar',5.25,chord[1]+12,2,.064,.54);
    }
    if(i===31)part('glass',5.25,84,6,.066,.18);
    now+=8*dx;
  });
  var size=Math.ceil((now+3.15)*rate);
  self.postMessage({starts:start,bars:lines,notes:hits,end:size/rate});

  var L=new Float32Array(size),R=new Float32Array(size);
  // A decaying resonator. Rotate two components instead of calling sin per sample.
  function partial(dst,freq,level,decay,phase) {
    if(freq>rate*.42)return;
    var r=Math.exp(-decay/rate),a=r*Math.cos(tau*freq/rate),b=r*Math.sin(tau*freq/rate);
    var x=level*Math.cos(phase),y=level*Math.sin(phase),m=Math.min(dst.length,Math.ceil(9*rate/decay));
    for(var i=0;i<m;i++) {
      dst[i]+=y;
      var next=x*a-y*b;
      y=x*b+y*a;x=next;
    }
  }
  function hammer(n) {
    var f=hz(n),w=new Float32Array(rate*4),stiff=.00019+.0003*Math.pow((n-48)/28,2);
    var low=fade((63-n)/26),detune=.07+f*.00072;
    for(var k=1;k<=17;k++) {
      var a=k*f*Math.sqrt(1+stiff*(k*k-1));
      if(a>rate*.42)break;
      // Hammer position, scale length and a pair of gently beating strings.
      var strength=Math.abs(Math.sin(Math.PI*k*.136))*2.12/Math.pow(k,1.86-.25*low);
      var decay=.51+f*.00146+Math.pow(k,1.19)*(.28+f*.00027);
      if(k===1)strength*=1-.25*low;
      if(k===2)strength*=.88+.32*low;
      var phase=random()*.83+.165*k;
      // The bridge sheds some of the higher modes almost immediately.
      partial(w,a,.23*strength,decay+12,phase-.11*k);
      partial(w,a-detune*k*.58,.54*strength,decay,phase);
      partial(w,a+detune*k*.55,.345*strength,decay*.91,phase+.24);
    }
    partial(w,111+random()*5,.093,40,.3);
    partial(w,294+random()*11,.066,48,.5);
    var felt=0;
    for(var i=0;i<.13*rate;i++) {
      felt+=.24*(random()-felt);
      w[i]+=.17*felt*Math.exp(-i/(.012*rate));
    }
    return w;
  }
  function nylon(n) {
    // A plucked string with a fractional round trip, a pick comb and a wooden body.
    var f=hz(n),pitch=rate/f-.46,lag=Math.floor(pitch),mix=pitch-lag;
    var w=new Float32Array(3*rate),finger=.18+.045*random(),s=Math.round(lag*finger);
    var z=0,i;
    for(i=0;i<lag;i++) {
      var p=i/lag;
      z+=.22*(random()-z);
      w[i]=1.92*((p<finger?p/finger:(1-p)/(1-finger))-.5)+z*.23;
    }
    var avg=0;
    for(i=0;i<lag;i++)avg+=w[i]/lag;
    var raw=w.slice(0,lag);
    for(i=0;i<lag;i++)w[i]=raw[i]-avg+.15*(raw[i]-raw[(i+lag-s)%lag]);
    var last=w[lag-1],damp=Math.exp(-1.6/f);
    for(i=lag;i<w.length;i++) {
      var v=w[i-lag]*(1-mix)+(i===lag?last:w[i-lag-1])*mix;
      w[i]=damp*(v*.54+last*.46);last=v;
    }
    partial(w,101+random()*3,.13,19,.2);
    partial(w,196+random()*4,.19,23,.65);
    partial(w,307+random()*8,.085,25,.5);
    return w;
  }
  function chime(n) {
    var w=new Float32Array(4*rate),f=hz(n);
    [1,.99914,2.006,2.737,4.093,5.218,6.61].forEach(function (h,i) {
      partial(w,f*h,[.66,.29,.34,.17,.12,.042,.015][i],[1.47,1.2,2.3,3.8,5,6,7][i],.03*i);
    });
    return w;
  }
  function joint() {
    var w=new Float32Array(Math.ceil(.2*rate)),a=0;
    partial(w,93+random()*11,.62,27,0);
    partial(w,215,.26,51,.05);
    for(var i=0;i<w.length;i++) {
      a+=.66*(random()-a);
      w[i]+=a*Math.exp(-i/(.016*rate));
    }
    return w;
  }
  var table=new Float32Array(4096);
  for(var h=1;h<=19;h++) {
    var strength=.7/Math.pow(h,1.27)*(h%3===2?.84:1);
    for(var k=0;k<4096;k++)table[k]+=strength*Math.sin(tau*h*k/4096+.13*h);
  }
  function strings(note,at,velocity) {
    // Three players. Independent vibrato and bow pressure avoid locked unisons.
    var gate=note.hold, f=hz(note.n),release=.82;
    var len=Math.min(size-at,Math.round(rate*(gate+release)));
    for(var j=-1;j<=1;j++) {
      var pan=note.pan+j*.28,g=.56*velocity;
      var l=Math.sqrt(.5-.5*pan)*g,r=Math.sqrt(.5+.5*pan)*g;
      var phase=2048+2048*random(),ratio=4096*f/rate*(1+.00252*j+.00055*random());
      var speed=4096*(4.74+random()*.54)/rate,vib=2048*random(),rise=.43+random()*.105;
      for(var i=0;i<len;i++) {
        var t=i/rate,pressure=fade(t/rise)*fade((gate+release-t)/release);
        vib+=speed;
        phase+=ratio*(1+.003*table[(vib|0)&4095]*pressure);
        var y=table[(phase|0)&4095]*pressure*(.89+.11*table[(vib*.14|0)&4095]);
        L[at+i]+=l*y;R[at+i]+=r*y;
      }
    }
  }
  // Only one sample at a time. Discard the instrument once all uses of that key are mixed.
  notes.sort(function (a,b) {return a.kind.localeCompare(b.kind)||a.n-b.n||a.at-b.at;});
  var key,sample;
  notes.forEach(function (note) {
    var at=Math.round(note.at*rate),velocity=note.amp;
    if(note.kind==='bow') {strings(note,at,velocity);return;}
    var voice=note.kind+note.n;
    if(voice!==key || note.kind==='rail') {
      key=voice;
      sample=({piano:hammer,glass:chime,guitar:nylon,rail:joint})[note.kind](note.n);
    }
    var l=velocity*Math.sqrt(.5-.5*note.pan),r=velocity*Math.sqrt(.5+.5*note.pan);
    var attack=rate*({piano:.006,glass:.008,guitar:.0026,rail:.0019})[note.kind];
    var decay=rate*(note.kind==='piano'?.62:.32),gate=rate*note.hold;
    var len=Math.min(size-at,sample.length,Math.ceil(gate+decay)),last=0;
    var cutoff=note.kind==='piano'?.31+velocity*1.66:.82;
    for(var i=0;i<len;i++) {
      last+=cutoff*(sample[i]-last);
      var y=last*fade(i/attack)*fade((len-i)/decay);
      L[at+i]+=l*y;R[at+i]+=r*y;
    }
  });

  // Soft shore wash, compartment air and the first swell of morning.
  function shore() {
    var a=0,b=0,c=0,d=0;
    for(var i=0;i<size;i++) {
      var t=i/rate,train=fade((t-start[1]+2)/3)*fade((start[2]-t+1)/3);
      var tide=.012+.009*Math.cos(t*.84+.33*Math.sin(t*.24));
      var level=(tide+.016*train)*(.47+.53*fade((t-start[3]+2)/3))*fade(t/.56);
      a+=.105*(random()-a);b+=.145*(random()-b);
      c+=.028*(a-c);d+=.023*(b-d);
      L[i]+=level*(a-c+.38*b+.72*train*c);
      R[i]+=level*(b-d+.38*a+.72*train*d);
    }
  }

  function room() {
    // Short early reflections into a damped orthogonal four-line reverb.
    var a=new Float32Array(1051),b=new Float32Array(1297);
    var c=new Float32Array(1597),d=new Float32Array(1871);
    var al=0,bl=0,cl=0,dl=0,dcL=0,dcR=0,p=0,q=0,m=0,n=0;
    var preL=new Float32Array(853),preR=new Float32Array(653),pl=0,pr=0,avg=0;
    for(var i=0;i<size;i++) {
      var l=L[i],r=R[i],left=preL[pl],right=preR[pr];
      preL[pl]=l;preR[pr]=r;
      if(++pl===preL.length)pl=0;if(++pr===preR.length)pr=0;
      al+=.61*(a[p]-al);bl+=.58*(b[q]-bl);cl+=.54*(c[m]-cl);dl+=.5*(d[n]-dl);
      a[p]=.179*left+.405*(al+bl+cl+dl);
      b[q]=.188*right+.405*(al-bl+cl-dl);
      c[m]=.164*left+.405*(al+bl-cl-dl);
      d[n]=-.176*right+.405*(al-bl-cl+dl);
      if(++p===a.length)p=0;if(++q===b.length)q=0;
      if(++m===c.length)m=0;if(++n===d.length)n=0;
      l+=al-cl+.23*bl+.098*right;r+=bl-dl-.22*cl+.096*left;
      dcL+=.006*(l-dcL);dcR+=.006*(r-dcR);
      l-=dcL;r-=dcR;
      var energy=.5*(l*l+r*r);
      avg+=(energy-avg)*(energy>avg?.0017:.00018);
      var gain=1.93*fade((size-i)/(rate*2.2))/Math.sqrt(1+10*avg);
      L[i]=.945*Math.tanh(l*gain);
      R[i]=.945*Math.tanh(r*gain);
    }
  }
  shore();room();
  self.postMessage({rate:rate,left:L,right:R},[L.buffer,R.buffer]);
}());
