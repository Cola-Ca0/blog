/* Cloudline · right-handed, metres. Y up, tracks run along X. One batch per moving part. */
(function () {
  'use strict';
  var tau = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  function cross(a,b) { return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
  function sub(a,b) { return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]; }
  function norm(a) { var d = Math.hypot(a[0],a[1],a[2]) || 1; return [a[0]/d,a[1]/d,a[2]/d]; }
  function dot(a,b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
  function model(x,y,z,rx,ry,rz) {
    var a=sin(rx||0),b=cos(rx||0),c=sin(ry||0),d=cos(ry||0),e=sin(rz||0),f=cos(rz||0);
    return [f*d,e*d,-c,0, f*c*a-e*b,e*c*a+f*b,d*a,0, f*c*b+e*a,e*c*b-f*a,d*b,0,x,y,z,1];
  }
  function point(m,x,y,z) {
    return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
  }
  var lit = {'#fff1af':1,'#ff6448':1,'#42839b':.61,'#72b6c7':.85,'#316078':.5,'#ffc663':1,'#ffe4a1':.92,'#85bdc1':.77,'#afdbd2':.99,'#5fc59a':1};
  var colors = Object.create(null);
  // Values >1 are self-lit materials in Relay 08, independent of the sun.
  ['#65fff1','#24dffa','#819aff','#ff699a','#ffb553','#edfaff','#bc8cff'].forEach(function(c){lit[c]=2;});
  lit['#1759a0']=3;
  function colour(hex) {
    var n = parseInt(hex.slice(1),16);
    return colors[hex] = [(n>>16)/255,((n>>8)&255)/255,(n&255)/255,lit[hex] || 0];
  }
  function Mesh() {
    var data = [];
    function vertex(p,n,c) { data.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],c[3]); }
    function tri(a,b,c,color) {
      var n=norm(cross(sub(b,a),sub(c,a))), col=colors[color] || colour(color);
      vertex(a,n,col); vertex(b,n,col); vertex(c,n,col);
    }
    function quad(a,b,c,d,color) { tri(a,b,c,color); tri(a,c,d,color); }
    function box(x,y,z,w,h,d,color,rx,ry,rz) {
      var m=model(x,y,z,rx,ry,rz), p=[];
      for(var i=0;i<8;i++) p.push(point(m,(i&1?w:-w)*.5,(i&2?h:-h)*.5,(i&4?d:-d)*.5));
      quad(p[4],p[5],p[7],p[6],color); quad(p[1],p[0],p[2],p[3],color);
      quad(p[2],p[6],p[7],p[3],color); quad(p[0],p[1],p[5],p[4],color);
      quad(p[0],p[4],p[6],p[2],color); quad(p[5],p[1],p[3],p[7],color);
    }
    function tube(x,y,z,X,Y,Z,r,col,count,top) {
      var a=[x,y,z],b=[X,Y,Z],v=norm(sub(b,a)),u=norm(cross(v,Math.abs(v[1])>.9?[0,0,1]:[0,1,0])),w=cross(v,u);
      var last1,last2;
      count=count||8; if (top===undefined) top=r;
      for(var i=0;i<=count;i++) {
        var t=tau*i/count, s=sin(t),c=cos(t),p=[],q=[];
        for(var j=0;j<3;j++) {
          var k=u[j]*c+w[j]*s;
          p.push(a[j]+r*k); q.push(b[j]+top*k);
        }
        if(i) {
          tri(a,p,last1,col); tri(last1,p,last2,col);
          if(top) { tri(p,q,last2,col); tri(b,last2,q,col); }
        }
        last1=p; last2=q;
      }
    }
    function ball(x,y,z,rx,ry,rz,col,count) {
      count=count||8;
      var rings=Math.max(3,Math.ceil(count*.5)), row=[];
      for(var i=0;i<=rings;i++) {
        var t=Math.PI*i/rings, next=[];
        for(var j=0;j<=count;j++) {
          var a=tau*j/count+.32*(i%2);
          next.push([x+rx*sin(t)*cos(a),y-ry*cos(t),z+rz*sin(t)*sin(a)]);
          if(j) {
            if(i>1) tri(row[j-1],next[j-1],row[j],col);
            if(i && i<rings) tri(row[j],next[j-1],next[j],col);
          }
        }
        row=next;
      }
    }
    return {tri:tri,quad:quad,box:box,tube:tube,ball:ball,finish:function(){var out=new Float32Array(data);data=null;return out;}};
  }
  window.CloudlineMesh = {model:model, point:point, sub:sub, cross:cross, norm:norm, dot:dot, Mesh:Mesh};
})();
