/* Moonlight along the edges of three distant propeller silhouettes.
   The room supplies the window clip, image transform and elapsed time. */
(function () {
  'use strict';
  var sin=Math.sin,cos=Math.cos,pi=Math.PI;
  var ink='#080f1c',shade='#141e31',steel='#28364c',sun='#f5bf876b',cold='#8ba7c74a';
  var shapes={};
  function shape(c,path,color,edge) {
    var p=shapes[path]||(shapes[path]=new Path2D(path));
    c.fillStyle=color;c.fill(p);
    if(edge) { c.strokeStyle=edge;c.lineWidth=.82;c.stroke(p); }
  }
  function glint(c,path,color) {
    c.strokeStyle=color;c.lineWidth=1.24;
    c.stroke(shapes[path]||(shapes[path]=new Path2D(path)));
  }
  function prop(c,x,y,scale,t) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    shape(c,'M0 -4Q7 -5 18 -2L20 1Q8 5 0 4Z',ink);
    shape(c,'M0 -4Q6 -5 16 -2L2 -1Z',steel);
    glint(c,'M0 -4L8 -4',sun);
    c.beginPath();c.ellipse(0,0,3.2,4.1,0,0,2*pi);c.fillStyle=ink;c.fill();
    c.translate(-2,0);c.scale(.48,1);c.rotate(6.4*t+x);
    c.beginPath();c.arc(0,0,9,0,2*pi);c.fillStyle='#131b3652';c.fill();
    for(var j=0;j<3;j++) {
      c.rotate(2*pi/3);
      c.beginPath();c.arc(0,0,9,0,.93);c.strokeStyle='#ffe3ba94';c.lineWidth=.86;c.stroke();
      c.beginPath();c.moveTo(0,0);c.lineTo(8,2);c.lineTo(7,-1);c.fillStyle='#0f1b328f';c.fill();
    }
    c.beginPath();c.arc(0,0,2.3,0,2*pi);c.fillStyle=steel;c.fill();
    c.restore();
  }
  function single(c,t) {
    shape(c,'M-17 -1L-56 -28Q-59 -34 -42 -32L8 -2Z',shade,cold);
    shape(c,'M39 -5L44 -19Q48 -25 53 -22L55 -7L48 -3Z',shade,cold);
    shape(c,'M26 -6L15 -14L26 -15L47 -7L62 5L54 7Z',ink,cold);
    shape(c,'M-46 -3L-24 -7Q-15 -19 -5 -12L9 -7L54 -8L52 -3L-13 9L-46 7Z',ink,cold);
    glint(c,'M-46 -2L-24 -6Q-17 -17 -7 -12L2 -9',sun);
    shape(c,'M-22 2L33 32Q42 35 51 30L50 26L7 -1Z',ink,cold);
    glint(c,'M-20 4L33 32',sun);
    prop(c,-47,3,1.43,t);
  }
  function heavy(c,t) {
    // The far wing and far half of the tail disappear behind the body.
    shape(c,'M-20 -2L-66 -28Q-67 -32 -61 -32L-51 -31L11 -4Z',shade,cold);
    glint(c,'M-50 -31L-16 -16',sun);
    shape(c,'M34 -4L18 -16L26 -17L53 -7Z',shade,cold);
    prop(c,-57,-21,.79,t);prop(c,-42,-10,.89,t);
    shape(c,'M31 -7L43 -22Q45 -25 51 -24L56 -6L49 -1Z',shade,cold);
    glint(c,'M32 -8L44 -23L50 -24',sun);
    shape(c,'M-49 4Q-48 -2 -41 -4L-34 -5Q-31 -11 -24 -11L-15 -9L39 -7L55 -8L55 -4L2 6Q-31 12 -43 9Q-49 8 -49 4Z',ink,cold);
    shape(c,'M-47 2Q-43 -5 -35 -4Q-28 -11 -17 -8L39 -6L-17 -2Z',steel);
    shape(c,'M-32 -5Q-27 -12 -19 -9L-18 -6Z',ink);
    glint(c,'M-45 -1L-34 -4Q-29 -12 -20 -10L-9 -8',sun);
    shape(c,'M35 -4L55 6L62 5Q65 4 61 2L47 -6Z',ink,cold);
    shape(c,'M-18 2L47 33Q51 35 63 31L63 28L6 -1Z',ink,cold);
    shape(c,'M-16 3L48 32L51 32L6 7Z',shade);
    glint(c,'M-17 3L47 33',sun);
    prop(c,-14,10,1.06,t);prop(c,8,21,1.12,t);
  }
  function pass(c,t,start,y,speed,size,large) {
    // Loop only beyond the jambs. Apparent size and bank vary gently across the glass.
    var x=start-t*speed;
    x-=1400*Math.floor((x+100)/1400);
    var depth=1+.045*cos(x*.0045-2.8);
    c.save();
    c.translate(x,y+1.75*sin(x*.007+size));
    c.scale(size*depth,size*depth);
    c.rotate(.035+.052*sin(x*.008+y));
    c.globalAlpha*=large ? .98 : .84;
    if(large)heavy(c,t);else single(c,t);
    c.restore();
  }
  window.afFlyover=function(c,t) {
    pass(c,t,553,47,64,.39,false);
    pass(c,t,852,132,41,.43,false);
    pass(c,t,705,89,54,.86,true);
  };
}());
