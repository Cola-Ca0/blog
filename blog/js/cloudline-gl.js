/* Small dedicated WebGL 2 renderer. The sky, typography and controls stay in the DOM.
   One depth map for the sun, one lit pass, and a single-pixel ID pass on demand. */
(function () {
  'use strict';
  var M=window.CloudlineMesh, cross=M.cross,norm=M.norm;
  var vertex=`#version 300 es
    layout(location=0) in vec3 pos;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec4 tint;
    uniform mat4 model, view, lightVP;
    out vec4 col;
    out vec3 N, world, light;
    void main(){
      vec4 p=model*vec4(pos,1.);
      N=mat3(model)*normal;
      world=p.xyz;
      light=(lightVP*p).xyz*.5+.5;
      col=tint;
      gl_Position=view*p;
    }`;
  var pixel=`#version 300 es
    precision highp float;
    precision highp sampler2DShadow;
    in vec4 col;
    in vec3 N,world,light;
    uniform sampler2DShadow shadow;
    uniform vec3 sun,eye;
    uniform float night,hovering,trainX;
    uniform int pick;
    out vec4 color;
    float shade(float bias){
      if(any(greaterThan(abs(light.xy-.5),vec2(.499))))return 1.;
      vec3 p=light-vec3(0.,0.,bias);
      return .25*(textureOffset(shadow,p,ivec2(-1,-1))+textureOffset(shadow,p,ivec2(1,-1))
                 +textureOffset(shadow,p,ivec2(-1,1))+textureOffset(shadow,p,ivec2(1,1)));
    }
    float lamp(vec3 v){return 1./(1.+dot(v,v)*2.25);}
    void main(){
      float fog=smoothstep(6.7,12.85,abs(world.x));
      if(fog>=1.)discard;
      if(pick!=0){color=vec4(float(pick)/255.,0.,0.,1.);return;}
      vec3 n=gl_FrontFacing?N:-N;
      float d=dot(n,sun);
      float radiance=max(d,0.)*shade(.00058+.0016*(1.-d));
      float sky=.5+.5*n.y;
      vec3 c=col.rgb;
      vec3 lightColor=mix(vec3(.48,.5,.55),vec3(.74,.84,.94),sky);
      vec3 day=c*(lightColor+vec3(.56,.406,.218)*radiance)+vec3(.031,.045,.073)*(1.-radiance);
      day=mix(vec3(.5),day,1.089);
      vec3 midnight=c*(vec3(.13,.205,.338)+sky*vec3(.103,.186,.278)+vec3(.202,.216,.28)*radiance);
      midnight+=vec3(.012,.032,.108);
      float rim=pow(1.-clamp(dot(n,normalize(eye-world)),0.,1.),3.);
      midnight+=vec3(.095,.18,.292)*rim*sky;
      float glow=lamp(world-vec3(.68,3.64,-.86))+lamp(world-vec3(3.19,1.74,.04))
        +lamp(world-vec3(-2.52,2.,-1.16))+lamp(world-vec3(trainX-2.95,.98,1.41));
      vec3 warm=col.g<.44?vec3(1.,.19,.07):vec3(1.,.58,.166)+.28*col.rgb;
      if(col.g>.75&&col.r<.39) warm=vec3(.3,1.,.68);
      midnight+=glow*vec3(1.,.45,.107)*(.11+c*.59);
      midnight=mix(midnight,warm,col.a);
      vec3 ink=mix(day,midnight,night);
      ink+=hovering*vec3(.08,.083,.063)*(1.+2.2*rim);
      ink=mix(ink,mix(vec3(.8,.92,1.),vec3(.18,.25,.5),night),.55*fog);
      color=vec4(ink,1.-fog);
    }`;
  var depthVertex=`#version 300 es
    layout(location=0) in vec3 p;
    uniform mat4 model,lightVP;
    void main(){gl_Position=lightVP*model*vec4(p,1.);}`;
  var depthPixel=`#version 300 es
    precision mediump float;
    void main(){}`;
  // Point sprites use the same depth buffer as the station. A lamp behind the
  // train or a tree cannot shine through it. Fireflies move in world space.
  var sparksVS=`#version 300 es
    uniform mat4 view;
    uniform float t,trainX,pixels;
    out float strength;
    flat out int dust;
    float hash(float x){return fract(sin(x)*1153.19);}
    void main(){
      float id=float(gl_VertexID);
      vec3 p;
      dust=0;
      strength=1.;
      if(id<2.) p=vec3(trainX-2.779,.92,1.393+(id-.5)*.868);
      else if(id<4.) p=vec3(.26+(id-2.)*3.01,1.96,.16);
      else if(id==4.) p=vec3(.97,3.67,-.714);
      else if(id==5.) p=vec3(-2.84,4.73,-1.837);
      else {
        dust=1;
        float s=hash(id*2.5),a=id*5.399+t*.092;
        float r=3.5+3.12*hash(id*7.4);
        p=vec3(cos(a)*r,.74+3.7*s+.48*sin(id+t*.9),sin(a)*r*.746);
        strength=pow(.5+.5*sin(t*(.6+s)+id),3.);
      }
      gl_Position=view*vec4(p,1.);
      gl_PointSize=clamp((dust==1?.23:1.76)*pixels/gl_Position.w,1.,182.);
      strength*=1.-smoothstep(7.,11.,abs(p.x));
    }`;
  var sparksFS=`#version 300 es
    precision highp float;
    in float strength;
    flat in int dust;
    uniform float night;
    out vec4 color;
    void main(){
      float r=length(gl_PointCoord-.5)*2.;
      float bloom=pow(max(0.,1.-r),3.);
      float shine=dust==1?bloom+.73*(1.-smoothstep(.0,.21,r)):bloom*.59;
      color=vec4(dust==1?vec3(1.,.92,.46):vec3(1.,.52,.12),strength*night*shine);
    }`;
  // Off-axis frustum keeps the entire scene in perspective beside the masthead.
  function camera(eye,at,scaleX,scaleY,shiftX,shiftY,ortho) {
    var back=norm(M.sub(eye,at)),side=norm(cross([0,1,0],back)),up=cross(back,side);
    var vp=[],k;
    for(var i=0;i<4;i++){
      var x=i===3?-M.dot(eye,side):side[i], y=i===3?-M.dot(eye,up):up[i];
      var z=i===3?M.dot(eye,back):-back[i];
      k=ortho?Number(i===3):z;
      vp.push(scaleX*x+shiftX*k,scaleY*y+shiftY*k,ortho?z/24-k:1.005*z-(i===3?.4:0),k);
    }
    return vp;
  }
  window.CloudlineGL=function(canvas,g) {
    function program(vs,fs){
      var p=g.createProgram();
      [vs,fs].forEach(function(source,i){
        var s=g.createShader(i?g.FRAGMENT_SHADER:g.VERTEX_SHADER);
        g.shaderSource(s,source); g.compileShader(s);
        if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
        g.attachShader(p,s); g.deleteShader(s);
      });
      g.linkProgram(p);
      if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
      var u={program:p};
      for(var i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){
        var name=g.getActiveUniform(p,i).name;
        u[name]=g.getUniformLocation(p,name);
      }
      return u;
    }
    var lit=program(vertex,pixel),depth=program(depthVertex,depthPixel),sparks=program(sparksVS,sparksFS);
    var batches=[],byName={};
    window.CloudlineWorld(function(id,make,x,y,z,rx,ry,rz){
      var m=M.Mesh(); make(m);
      var data=m.finish(), vao=g.createVertexArray();
      g.bindVertexArray(vao);
      var buffer=g.createBuffer();
      g.bindBuffer(g.ARRAY_BUFFER,buffer);
      g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
      [3,3,4].forEach(function(size,i){
        g.enableVertexAttribArray(i); g.vertexAttribPointer(i,size,g.FLOAT,false,40,i*12);
      });
      byName[id]={name:id,count:data.length/10,vao:vao,buffer:buffer,build:make,x:x||0,y:y||0,z:z||0,rx:rx||0,ry:ry||0,rz:rz||0};
      batches.push(byName[id]);
    });
    var res=matchMedia('(pointer:coarse)').matches?1024:2048;
    var fb=g.createFramebuffer(), tex=g.createTexture();
    g.bindTexture(g.TEXTURE_2D,tex);
    g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,res,res);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);
    g.bindFramebuffer(g.FRAMEBUFFER,fb);
    g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tex,0);
    g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
    if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Shadow target unavailable');
    g.bindFramebuffer(g.FRAMEBUFFER,null);
    g.enable(g.DEPTH_TEST);
    var sun=norm([-.64,1,.49]), shadow=camera(sun.map(function(n){return n*24;}),[0,0,0],.106,.126,0,0,true);
    g.useProgram(depth.program);
    g.uniformMatrix4fv(depth.lightVP,false,shadow);
    g.useProgram(lit.program);g.uniformMatrix4fv(lit.lightVP,false,shadow);g.uniform3fv(lit.sun,sun);
    var last=-1, minute=Math.floor(Date.now()/60000);
    function draw(p,selected,idPass){
      g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      batches.forEach(function(obj,i){
        g.bindVertexArray(obj.vao);
        if(p===lit){
          var name=obj.name==='rotor'?'projects':obj.name;
          g.uniform1i(lit.pick,idPass?i+1:0);
          g.uniform1f(lit.hovering,selected===name?1:0);
        }
        g.uniformMatrix4fv(p.model,false,obj.pose);
        g.drawArrays(g.TRIANGLES,0,obj.count);
      });
    }
    function render(state,pointer) {
      var w=canvas.width,h=canvas.height,r=state.radius,yaw=state.yaw,pitch=state.pitch,at=state.at;
      var eye=[at[0]+r*Math.sin(yaw)*Math.cos(pitch),at[1]+r*Math.sin(pitch),at[2]+r*Math.cos(yaw)*Math.cos(pitch)];
      var view=camera(eye,at,state.lens*h/w,state.lens,state.sx,state.sy,false);
      var now=Math.floor(Date.now()/60000);
      if(now!==minute){
        // Refresh clock hands even if this tab slept overnight.
        var m=M.Mesh(),clock=byName.journal;
        clock.build(m);g.bindBuffer(g.ARRAY_BUFFER,clock.buffer);
        g.bufferSubData(g.ARRAY_BUFFER,0,m.finish());minute=now;last=-1;
      }
      byName.rotor.rz=.66+state.time*.33;
      byName.train.x=state.train;
      batches.forEach(function(o){o.pose=M.model(o.x,o.y,o.z,o.rx,o.ry,o.rz);});
      if(last<0 || state.time-last>.084 || state.moving){
        g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,res,res);g.useProgram(depth.program);
        draw(depth); g.bindFramebuffer(g.FRAMEBUFFER,null);last=state.time;
      }
      g.viewport(0,0,w,h);
      g.useProgram(lit.program);
      g.uniform3fv(lit.eye,eye);g.uniform1f(lit.night,state.night);g.uniform1f(lit.trainX,state.train);
      g.uniformMatrix4fv(lit.view,false,view);
      if(pointer){
        var x=Math.floor(w*pointer.x),y=Math.floor(h*(1-pointer.y)),out=new Uint8Array(4);
        g.enable(g.SCISSOR_TEST); g.scissor(x,y,1,1);
        draw(lit,'',true);
        g.readPixels(x,y,1,1,g.RGBA,g.UNSIGNED_BYTE,out); g.disable(g.SCISSOR_TEST);
        var hit=batches[out[0]-1],id=hit?hit.name:'';
        state.over=id==='rotor'?'projects':id==='earth'||id==='bridge'?'':id;
      }
      draw(lit,state.over);
      if(state.night>0){
        g.bindVertexArray(null);
        g.useProgram(sparks.program);
        g.uniformMatrix4fv(sparks.view,false,view);
        g.uniform1f(sparks.t,state.time);g.uniform1f(sparks.night,state.night);
        g.uniform1f(sparks.trainX,state.train);g.uniform1f(sparks.pixels,state.lens*h*.5);
        g.depthMask(false);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE,g.ONE,g.ONE_MINUS_SRC_ALPHA);
        g.drawArrays(g.POINTS,0,74);
        g.disable(g.BLEND);g.depthMask(true);
      }
    }
    return render;
  };
})();
