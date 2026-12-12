/* 云线 07 号。车头在 -X，轨面为 Y=0。所有部件使用同一套局部坐标。 */
window.CloudlineTrain = function (m) {
  'use strict';

  var red = '#e84835', oxblood = '#a62829', ivory = '#fff0cf', gold = '#edb460';
  var iron = '#374452', rubber = '#202e40', silver = '#bbc4c7', rim = '#e0dfd2';
  var glass = '#42839b', sky = '#72b6c7', cab = '#316078', glint = '#b8e8eb';
  var lamp = '#fff1af', tail = '#ff6448';
  var ends = [-1, 1], halfLength = 2.60, halfWidth = .743;

  // 一圈圆角矩形截面。相邻色带共享边，车肩逐步收窄形成拱顶。
  function ring(length, width, r, y) {
    var points = [];
    for (var corner = 0; corner < 4; corner++) {
      var cx = (corner === 0 || corner === 3 ? 1 : -1) * (length - r);
      var cz = (corner < 2 ? 1 : -1) * (width - r);
      for (var step = 0; step <= 4; step++) {
        var a = (corner + step / 4) * Math.PI / 2;
        points.push([cx + r * Math.cos(a), y, cz + r * Math.sin(a)]);
      }
    }
    return points;
  }

  var lower = ring(2.54, .69, .14, .349);
  function band(y, color, length, width, r) {
    var upper = ring(length || halfLength, width || halfWidth, r || .145, y);
    for (var i = 0; i < lower.length; i++) {
      var j = (i + 1) % lower.length;
      m.tri(lower[i], upper[i], upper[j], color);
      m.tri(lower[i], upper[j], lower[j], color);
    }
    lower = upper;
  }
  function cap(up, color) {
    var origin = [0, lower[0][1], 0];
    for (var i = 0; i < lower.length; i++) {
      var j = (i + 1) % lower.length;
      m.tri(origin, lower[up ? j : i], lower[up ? i : j], color);
    }
  }
  cap(false, rubber);
  band(.4, oxblood);
  band(.46, '#c1312d');
  band(.853, red);
  band(.872, '#ffd88e');
  band(.915, red);
  band(1.555, ivory);
  band(1.647, red);
  band(1.674, oxblood, 2.62, .765);
  band(1.698, iron, 2.62, .765);
  band(1.739, '#8b979e', 2.61, .749);
  band(1.784, '#a1acb2', 2.59, .681);
  band(1.826, '#b2bbc0', 2.56, .53);
  band(1.85, '#c0c8c9', 2.51, .31, .12);
  cap(true, '#c7cece');

  // 面向车身或端面绘制。u 始终向观察者右手边，d 是离车皮的距离。
  function panel(end, sign) {
    function point(u, y, d) {
      return end ? [sign * (halfLength + d), y, -sign * u] :
        [sign * u, y, sign * (halfWidth + d)];
    }
    function patch(shape, d, color) {
      var first = point(shape[0], shape[1], d);
      for (var i = 2; i < shape.length - 2; i += 2) {
        m.tri(first, point(shape[i], shape[i+1], d), point(shape[i+2], shape[i+3], d), color);
      }
    }
    function rect(u, y, w, h, d, color, r) {
      var l = u - w/2, b = y - h/2, t = y + h/2, a = u + w/2;
      if (!r) return patch([l,b, a,b, a,t, l,t], d, color);
      patch([l+r,b, a-r,b, a,b+r, a,t-r, a-r,t, l+r,t, l,t-r, l,b+r], d, color);
    }
    function solid(u, y, w, h, d, depth, color) {
      var p = point(u, y, d);
      m.box(p[0], y, p[2], end ? depth : w, h, end ? w : depth, color);
    }
    function disc(u, y, d, depth, r, color, n) {
      var p = point(u, y, d), q = point(u, y, d + depth);
      m.tube(p[0], y, p[2], q[0], y, q[2], r, color, n || 12);
    }
    function rod(u, y, v, h, d, r, color) {
      var p = point(u, y, d), q = point(v, h, d);
      m.tube(p[0], y, p[2], q[0], h, q[2], r, color, 6);
    }
    function pane(u, w, h, d) {
      var y = 1.238, x = w / 2 - .035, b = y - h / 2 + .035, t = y + h / 2 - .035;
      var slope = end ? .04 : -.027;
      rect(u, y, w, h, d, '#a69075', .05);
      rect(u, y, w-.018, h-.018, d+.003, rubber, .044);
      rect(u, y, 2*x, t-b, d+.006, end ? cab : glass, .027);
      patch([u-x,1.181-slope, u+x,1.181+slope, u+x,t-.027, u+x-.027,t,
        u-x+.027,t, u-x,t-.027], d+.009, sky);
      // 反射被窗框截断，每扇窗上的光带稍有偏移。
      var a = u - x * (u < 0 ? .86 : .61);
      patch([a,1.225, a+.37*x,1.225, a+1.06*x,t, a+.69*x,t], d+.012, glint);
      if (w > .4) {
        patch([a+.46*x,1.225, a+.54*x,1.225, a+1.23*x,t, a+1.15*x,t], d+.012, glint);
        if (!end) {
          rect(u, 1.357, 2*x, .022, d+.014, iron);
          rect(u, 1.363, 2*x, .007, d+.016, silver);
        }
      }
      rect(u, b+.013, 2*x-.031, .016, d+.012, '#26475a');
    }
    // 珐琅云翼徽记，圆心上方的白云用三个小圆组成。
    function badge(y) {
      ends.forEach(function (s) {
        for (var i = 0; i < 3; i++) {
          rect(s * (.184 - i*.017), y+.041-i*.04, .21-i*.034, .018, .008, gold);
        }
      });
      disc(0, y, .001, .018, .123, gold, 16);
      disc(0, y, .019, .008, .103, '#236074', 16);
      disc(-.046, y-.007, .027, .004, .03, ivory);
      disc(.019, y+.012, .027, .004, .046, ivory);
      rect(0, y-.024, .14, .032, .032, ivory, .01);
      rect(0, y-.056, .091, .009, .032, glint);
    }
    if (!end) {
      [-.891,-.297,.297,.891].forEach(function (u) {
        pane(u, .543, .546, .004);
      });
      solid(0, .934, 2.374, .022, .009, .022, rim);
      solid(0, 1.547, 2.38, .019, .015, .031, oxblood);
      ends.forEach(function (s) {
        var u = 1.596 * s;
        rect(u, .986, .707, 1.145, .003, oxblood, .019);
        rect(u, .986, .67, 1.111, .006, '#d13931', .014);
        rect(u, 1.226, .67, .607, .008, '#f4dcb1');
        rect(u, .864, .67, .019, .009, gold);
        rect(u, .983, .018, 1.106, .013, rubber);
        ends.forEach(function (leaf) {
          pane(u+.167*leaf, .27, .505, .011);
          rect(u+.167*leaf, .65, .224, .28, .011, '#b4322a', .014);
          rect(u+.167*leaf, .644, .207, .26, .014, red, .012);
          rect(u+.052*leaf, .953, .023, .093, .016, iron, .01);
        });
        solid(u, .401, .723, .041, .006, .05, silver);
        solid(u, 1.55, .732, .03, .01, .036, oxblood);
        pane(2.212*s, .376, .546, .005);
        rect(2.205*s, .674, .437, .016, .01, oxblood);
        for (var i = 0; i < 4; i++) {
          rect(2.209*s, .617-.033*i, .229, .017, .008, oxblood);
        }
        rod(2.414*s,.741, 2.414*s,1.117, .02, .011, rim);
        solid(2.414*s, .748, .032, .03, .01, .034, iron);
        solid(2.414*s, 1.112, .032, .03, .01, .034, iron);
      });
      badge(.672);
      return;
    }

    // 两面驾驶室，车头亮暖灯，另一端亮红色尾灯。
    ends.forEach(function (s) {
      var u = s * .29;
      pane(u, .552, .558, .004);
      rect(u, 1.02, .43, .047, .019, iron, .018);
      rect(u+s*.075, 1.058, .136, .052, .021, rubber, .012);
      rect(u+s*.075, 1.064, .094, .016, .024, '#648e8c');
      rod(u-.153, .982, u+.027, 1.223, .036, .009, rubber);
      rod(u-.006, 1.106, u+.058, 1.342, .041, .012, rubber);
      disc(u-.153, .982, .027, .017, .02, silver, 8);
      disc(s*.434, .696, 0, .037, .117, oxblood, 16);
      disc(s*.434, .696, .037, .027, .102, rim, 16);
      disc(s*.434, .696, .064, .009, .083, iron, 16);
      disc(s*.434, .696, .073, .014, .072, sign < 0 ? lamp : tail, 16);
      disc(s*.434, .517, .001, .021, .04, rubber);
      disc(s*.434, .517, .022, .01, .027, sign < 0 ? '#912420' : tail, 10);
      solid(s*.489, .342, .198, .073, .011, .078, iron);
    });
    solid(0, .939, 1.188, .023, .018, .04, rim);
    badge(.689);
    // 车次牌 07，七段式笔画。
    solid(0, 1.603, .467, .157, .016, .068, rim);
    rect(0, 1.603, .435, .135, .052, rubber, .012);
    rect(-.065, 1.603, .07, .1, .055, lamp);
    rect(-.065, 1.603, .04, .07, .058, rubber);
    rect(.059, 1.645, .08, .016, .055, lamp);
    patch([.035,1.553, .054,1.553, .099,1.637, .08,1.637], .055, lamp);
    solid(0, .319, 1.176, .105, -.027, .121, rubber);
    solid(0, .239, .148, .126, -.026, .168, iron);
    solid(0, .237, .256, .107, .073, .054, rubber);
  }

  // 两个双轴转向架，轮心与两条钢轨对齐。
  m.box(0,.334,0, 4.866,.143,1.303, rubber);
  m.box(0,.219,0, 1.907,.231,.958, iron);
  ends.forEach(function (s) {
    panel(true, s);
    panel(false, s);
    m.box(0,.233,s*.488, 1.655,.139,.035, rubber);
    for (var i = -4; i <= 4; i++) {
      m.box(i*.164,.234,s*.511, .082,.115,.02, iron);
    }
    ends.forEach(function (z) {
      m.box(s*1.746,.192,z*.564, .984,.125,.092, iron);
      m.box(s*1.746,.257,z*.584, .357,.097,.091, rubber);
    });
    [1.433,2.059].forEach(function (x) {
      m.tube(s*x,.17,-.502, s*x,.17,.502, .056, rubber, 8);
      ends.forEach(function (z) {
        m.tube(s*x,.17,z*.429, s*x,.17,z*.542, .17, rubber, 16);
        m.tube(s*x,.17,z*.542, s*x,.17,z*.556, .134, '#52616c', 12);
        m.box(s*x,.17,z*.616, .162,.155,.089, rubber);
        m.tube(s*x,.17,z*.661, s*x,.17,z*.681, .052, silver, 8);
      });
    });
    // 车顶通风器。
    m.box(s*1.727,1.851,0, .81,.06,.644, '#7f9099');
    m.box(s*1.727,1.906,0, .713,.057,.557, silver);
    for (var j = -3; j <= 3; j++) {
      m.box(s*1.727+j*.081,1.938,0, .032,.013,.416, '#6d7c88');
    }
  });

  // 菱形受电弓。两侧铰点之间留空，便于从低角度读清轮廓。
  ends.forEach(function (s) {
    m.box(0,1.919,s*.21, 1.28,.046,.054, iron);
    m.box(s*.523,1.914,0, .063,.04,.567, iron);
    ends.forEach(function (z) {
      m.tube(s*.523,1.85,z*.21, s*.523,1.902,z*.21, .044, ivory, 8);
      m.tube(0,1.942,z*.181, s*.523,2.123,z*.181, .019, iron, 6);
      m.tube(s*.523,2.123,z*.181, 0,2.311,z*.091, .016, iron, 6);
    });
    m.tube(s*.523,2.123,-.198, s*.523,2.123,.198, .024, rubber, 6);
    m.tube(0,2.346,s*.385, 0,2.271,s*.534, .014, rubber, 6);
  });
  m.box(0,2.317,0, .078,.049,.342, iron);
  m.box(0,2.345,0, .055,.03,.79, rubber);
};
