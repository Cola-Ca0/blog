/* Cloudline · 07 号站与 08 号实验室。点播后才合成，两个地点各自保留进度。 */
(function () {
  'use strict';

  var rate = 24000, beat = 60 / 92;
  var chords = {
    G: [43,50,59,66], Df: [42,50,57,62], Em: [40,47,55,62], A: [33,52,57,61],
    Bm: [35,50,54,57], Fm: [42,52,57,61], Asus: [45,52,57,62], D: [38,45,54,62],
    C: [36,48,55,64], B: [35,47,54,63], Am: [33,48,55,64], Gm: [43,50,58,62]
  };
  // 每小节六个八分音符，0 为留白或让上一个音延续。
  var score = [
    ['G',74,0,69,71,74,0], ['Df',76,78,0,0,76,74], ['Em',71,0,0,66,67,69], ['A',73,0,0,0,69,73],
    ['Bm',74,0,78,76,74,0], ['Fm',73,0,69,0,0,66], ['G',67,0,71,74,0,78], ['Asus',76,0,0,0,0,0],
    ['G',74,0,69,71,74,0], ['Df',76,78,0,81,0,78], ['Em',79,0,76,0,71,0], ['A',73,0,0,69,73,76],
    ['Bm',78,0,0,76,74,73], ['A',69,0,0,64,66,69], ['D',74,0,0,0,0,0], ['D',0,0,0,0,69,74],
    ['C',76,0,79,0,0,76], ['G',74,0,71,0,0,69], ['Am',72,0,0,71,69,67], ['B',66,0,0,0,63,66],
    ['Em',67,0,71,0,74,0], ['Fm',73,0,76,0,78,0], ['G',79,0,0,78,76,74], ['Asus',81,0,0,0,0,0],
    ['G',74,0,69,71,74,0], ['Df',76,78,0,0,76,74], ['Em',71,0,76,0,0,78], ['A',76,0,73,0,69,0],
    ['G',67,0,71,74,0,78], ['Gm',77,0,0,74,0,70], ['D',69,0,66,0,62,0], ['D',0,0,0,0,0,0]
  ];

  var ctx, music, train, chime, arrivalBuffer, trainBuffers = [];
  var playing = false, nightMode = false, labMode = false;
  var tracks = [], positions = [0,0], ticket = 0, active = 0;

  // 波表只存一个周期。钢琴琴槌的亮音比琴弦主体衰减更快。
  function wave(partials) {
    var table = new Float32Array(4096);
    for (var i = 0; i < table.length; i++) {
      for (var n = 0; n < partials.length; n++) {
        table[i] += partials[n] * Math.sin(2 * Math.PI * (n + 1) * i / table.length);
      }
    }
    return table;
  }
  var string, hammer, bow, flute;
  function init() {
    if (ctx) return;
    var Audio = window.AudioContext || window.webkitAudioContext;
    ctx = new Audio();
    string = wave([1,.29,.094,.03]);
    hammer = wave([0,.41,.22,.066,.069,.045,.01,.03]);
    bow = wave([1,.41,.19,.16,.085,.06,.04]);
    flute = wave([1,.085,.12,.025]);
  }

  // 音尾跨过结尾时混回第一小节，不需要在播放过程中排程。
  function tone(buf, wave, hz, time, duration, attack, decay, amp, pan, glide) {
    var left = buf.getChannelData(0), right = buf.getChannelData(1);
    var a = amp * Math.sqrt(.5 - pan * .5), b = amp * Math.sqrt(.5 + pan * .5);
    var offset = Math.round(time * rate), count = Math.round(duration * rate), frames = buf.length;
    var phase = 0, speed = hz * wave.length / rate, bend = (glide || 0) * speed / count;
    var rise = attack * rate, tail = Math.min(count * .33, rate * .45);
    var env = 0, damp = Math.exp(-1 / (decay * rate));
    var slope = 1 / rise, release = count - tail, fade = 1 / tail;
    for (var i = 0; i < count; i++) {
      env = i < rise ? i * slope : env * damp;
      var value = wave[phase | 0] * env;
      if (i > release) value *= (count - i) * fade;
      left[offset] += value * a;
      right[offset] += value * b;
      phase += speed;
      speed += bend;
      if (phase >= wave.length) phase -= wave.length;
      if (++offset === frames) offset = 0;
    }
  }

  function pitch(key) { return 440 * Math.pow(2, (key - 69) / 12); }

  function yieldFrame() {
    return window.scheduler && window.scheduler.yield
      ? window.scheduler.yield()
      : new Promise(function (done) { setTimeout(done, 0); });
  }

  function compose(dark) {
    var buf = ctx.createBuffer(2, Math.round(beat * 3 * score.length * rate), rate);
    function piano(key, time, volume, pan) {
      var hz = pitch(key), strength = volume * (dark ? .66 : 1);
      tone(buf, string, hz, time, 2.87, .009, key < 55 ? .93 : .62, strength * .83, pan);
      tone(buf, hammer, hz * 1.0016, time, .92, .004, .14, strength * (dark ? .25 : .77), pan);
      if (volume > .12) tone(buf, flute, hz * .9986, time + .01, 2.35, .025, .72, strength * .26, -pan);
    }
    function bar(n) {
      var phrase = score[n], chord = chords[phrase[0]], t = n * beat * 3;
      var lift = n >= 20 && n < 29, soft = n === 15 || n >= 30;
      piano(chord[0], t, .11, -.23);
      for (var i = 1; i < 4; i++) {
        piano(chord[i], t + beat * i / 2 + .015, .066 - .005 * i, -.36 + .11 * i);
      }
      if (!soft && n % 4 !== 3) piano(chord[2], t + beat * 2.5, .035, -.24);
      for (var step = 0; step < 6; step++) {
        var key = phrase[step + 1];
        if (!key) continue;
        var at = t + beat * step / 2 + (step % 2 ? .024 : .008);
        piano(key, at, step % 2 ? .122 : .16, .13);
        if (dark && step === 0) {
          tone(buf, flute, pitch(key + 12), at + .1, 3.6, .035, .86, .029, .44);
          tone(buf, flute, pitch(chord[2] + 12), at + beat * 2, 2.9, .048, .61, .024, -.56);
        } else if (!dark && (lift || n >= 8 && n < 15) && step % 2 === 0) {
          tone(buf, flute, pitch(key) * .997, at + .04, 1.25, .15, .42, .066, .43, .005);
        }
      }
      if (n < 3 || soft) return;
      // 微小音差的左右弦乐组。夜间用更轻的长笛和低音弦。
      [1,2,3].forEach(function (index) {
        var hz = pitch(chord[index]), volume = dark ? .016 : lift ? .04 : .028;
        tone(buf, dark ? flute : bow, hz * .998, t, 2.85, .6, 1.7, volume, -.57);
        tone(buf, dark ? flute : bow, hz * 1.002, t, 2.85, .75, 1.6, volume, .57);
      });
    }

    // 轻风、稀疏的鸟鸣和两侧不同的早期反射。
    function air(channel) {
      var data = buf.getChannelData(channel), v = 0, gain = 0;
      var lag = Math.round(rate * (channel ? .173 : .117));
      var tail = data.slice(data.length - lag);
      for (var i = 0; i < data.length; i++) {
        if (!(i % 512)) {
          var edge = Math.min(1, i / rate, (data.length - i) / rate);
          gain = edge * (dark ? .009 : .022) * (1 + .54 * Math.sin(i / data.length * 38 + channel));
        }
        v += .063 * (Math.random() * 2 - 1 - v);
        data[i] += v * gain + .16 * (i < lag ? tail[i] : data[i - lag]);
      }
    }
    function batch(n) {
      if (n < score.length) {
        bar(n);
        bar(n + 1);
      } else {
        air((n - score.length) / 2);
        if (n > score.length) return buf;
      }
      return yieldFrame().then(function () { return batch(n + 2); });
    }
    if (!dark) [6.8,29.9,55.7].forEach(function (at, i) {
      var side = i === 1 ? .7 : -.62;
      tone(buf, flute, 1460, at, .19, .06, .075, .008, side, .38);
      tone(buf, flute, 1930, at + .26, .14, .04, .055, .006, side, -.24);
    });
    return batch(0);
  }

  // 08 · 低音、四声部合成器、八分音符主旋律。后半曲把星点般的琶音翻到高八度。
  function laboratory() {
    var lines = [
      [38, [54,57,61,64], [0,69,73,0,76,0,74,73]],
      [37, [52,57,59,64], [0,71,0,69,0,0,64,0]],
      [35, [50,54,57,64], [0,69,73,0,76,0,78,0]],
      [31, [50,54,57,59], [0,74,0,71,0,0,0,0]],
      [42, [50,57,61,64], [69,0,73,74,0,0,69,0]],
      [40, [52,55,59,62], [0,67,71,0,74,0,76,0]],
      [42, [52,57,61,64], [73,0,0,69,0,66,0,0]],
      [33, [50,55,59,64], [64,0,0,0,0,0,66,69]],
      [43, [54,57,59,62], [71,0,74,0,78,0,76,0]],
      [33, [52,57,61,66], [0,73,0,69,0,0,73,76]],
      [42, [52,57,61,64], [81,0,0,76,0,73,0,0]],
      [35, [50,54,57,61], [78,0,0,0,74,0,73,0]],
      [40, [55,59,62,66], [0,71,74,0,78,0,76,74]],
      [42, [50,57,61,64], [0,73,0,69,0,0,66,0]],
      [43, [54,57,59,62], [67,0,71,0,74,0,69,0]],
      [33, [52,57,59,62], [64,0,0,0,0,0,0,0]]
    ];
    var pulse = 60 / 72, buf = ctx.createBuffer(2, Math.round(rate * pulse * 4 * lines.length), rate);
    var pad = wave([1,.19,.14,.024,.028]), glass = wave([1,.037,.014,.068,0,0,.012]);
    var sub = wave([1,.28,.052]), lead = wave([1,.15,.026,.016]);
    var pattern = [0,2,1,3,2,1,3,1];
    function bar(n) {
      var row = lines[n], t = n * pulse * 4, rise = n >= 8 && n < 15;
      tone(buf, sub, pitch(row[0]), t, 3.64, .11, 2.15, .115, 0);
      if (rise) tone(buf, sub, pitch(row[0] + 12), t + 2.5 * pulse, 1.32, .04, .42, .063, 0);
      row[1].forEach(function (key, i) {
        var hz = pitch(key), level = rise ? .031 : .026;
        tone(buf, pad, hz * .997, t + i * .054, 4.22, .64, 2.16, level, -.64, .004);
        tone(buf, pad, hz * 1.003, t + i * .042, 4.46, .83, 1.94, level, .64, -.003);
      });
      row[2].forEach(function (key, i) {
        var at = t + i * pulse / 2;
        if (i !== 5 && (n % 4 !== 3 || i < 4)) {
          var note = row[1][pattern[i]] + (rise && i % 3 === 0 ? 24 : 12);
          var pan = i % 2 ? .56 : -.56;
          tone(buf, glass, pitch(note), at, 1.32, .019, .24, .036, pan);
          tone(buf, glass, pitch(note), at + pulse * .375, 1.72, .04, .37, .012, -pan);
        }
        if (!key) return;
        tone(buf, lead, pitch(key), at, 2.14, .076, .58, .116, -.08);
        tone(buf, lead, pitch(key) * 1.004, at + .037, 1.96, .11, .68, .039, .24, -.005);
        tone(buf, glass, pitch(key), at + pulse * .75, 1.75, .073, .41, .026, -.42);
      });
      if (n + 1 === lines.length) return buf;
      return yieldFrame().then(function () { return bar(n + 1); });
    }
    return bar(0);
  }

  function departure() {
    var buf = ctx.createBuffer(2, rate * 7, rate);
    [69,74,78,81].forEach(function (key, i) {
      var time = [.01,.29,.55,.98][i], hz = pitch(key);
      tone(buf, flute, hz, time, 2.4, .014, .47, .117, -.21);
      tone(buf, flute, hz * 2.01, time, 1.3, .011, .22, .032, .15);
    });
    [294,370,441].forEach(function (hz) {
      tone(buf, bow, hz, 1.63, 1.56, .23, .66, .048, -.19, -.046);
    });
    for (var t = 2.16; t < 6.3; t += .72 - t * .078) {
      var pan = (4 - t) * .34, level = .06 * (7 - t) / 5;
      tone(buf, bow, 122, t, .184, .009, .036, level, pan, -.29);
      tone(buf, bow, 171, t + .11, .14, .006, .03, level * .8, pan, -.26);
    }
    for (var side = 0; side < 2; side++) {
      var rail = buf.getChannelData(side), noise = 0;
      for (var i = rate; i < rail.length; i++) {
        var progress = (i - rate) / (rate * 6);
        noise += .094 * (Math.random() * 2 - 1 - noise);
        rail[i] += noise * Math.sin(progress * Math.PI) * .109 * (side ? progress : 1 - progress);
      }
    }
    return buf;
  }

  function idle() {
    if (!active && !playing && ctx) ctx.suspend().catch(function () {});
  }
  function start(buf, loop, offset, volume) {
    var source = ctx.createBufferSource(), level = ctx.createGain(), now = ctx.currentTime;
    source.buffer = buf;
    source.loop = loop;
    source.connect(level).connect(ctx.destination);
    level.gain.setValueAtTime(0, now);
    level.gain.setTargetAtTime(volume, now, loop ? .12 : .008);
    source.onended = function () {
      if (train && train.source === source) train = null;
      if (chime && chime.source === source) chime = null;
      active--;
      idle();
    };
    source.start(now, offset);
    active++;
    return { source: source, gain: level.gain, start: now - offset };
  }
  function stop(item, fade) {
    if (!item) return;
    item.gain.setTargetAtTime(0, ctx.currentTime, fade / 6);
    item.source.stop(ctx.currentTime + fade);
  }
  function remember() {
    if (music) positions[music.room] = (ctx.currentTime - music.start) % music.source.buffer.duration;
  }
  function pause() {
    playing = false;
    ticket++;
    remember();
    stop(music, .22);
    stop(train, .22);
    stop(chime, .22);
    music = train = chime = null;
    idle();
  }
  function play(dark) {
    var token = ++ticket;
    playing = true;
    nightMode = !!dark;
    try {
      init();
      return ctx.resume().then(function () {
        if (ticket !== token) return;
        var id = labMode ? 2 : nightMode ? 1 : 0;
        var room = labMode ? 1 : 0, volume = labMode && nightMode ? .46 : .66;
        if (!tracks[id]) {
          tracks[id] = (labMode ? laboratory() : compose(nightMode)).catch(function (e) {
            tracks[id] = null;
            throw e;
          });
        }
        return tracks[id].then(function (buf) {
          if (ticket !== token) return;
          if (music && music.source.buffer === buf) {
            music.gain.setTargetAtTime(volume, ctx.currentTime, .18);
            return;
          }
          remember();
          stop(music, .72);
          music = start(buf, true, positions[room], volume);
          music.room = room;
        });
      }).catch(function (e) {
        if (ticket === token) pause();
        throw e;
      });
    } catch (e) { pause(); return Promise.reject(e); }
  }
  function night(dark) {
    nightMode = !!dark;
    return playing ? play(nightMode) : Promise.resolve();
  }
  function lab(inside) {
    labMode = !!inside;
    return playing ? play(nightMode) : Promise.resolve();
  }
  function depart(reverse) {
    var direction = reverse ? 1 : 0;
    if (!playing || !music || (train && train.direction === direction)) return;
    if (!trainBuffers[0]) trainBuffers[0] = departure();
    if (reverse && !trainBuffers[1]) {
      var original = trainBuffers[0];
      trainBuffers[1] = ctx.createBuffer(2, original.length, rate);
      trainBuffers[1].copyToChannel(original.getChannelData(1), 0);
      trainBuffers[1].copyToChannel(original.getChannelData(0), 1);
    }
    stop(train, .16);
    train = start(trainBuffers[direction], false, 0, nightMode ? .44 : .68);
    train.direction = direction;
  }
  function arrive() {
    if (!playing || !music || chime) return;
    if (!arrivalBuffer) {
      arrivalBuffer = ctx.createBuffer(2, rate * 3, rate);
      [78,76,74].forEach(function (key, i) {
        var time = [.01,.25,.69][i];
        tone(arrivalBuffer, flute, pitch(key), time, 2.25, .028, .48, .086, .15 - i * .15);
        tone(arrivalBuffer, flute, pitch(key + 12), time, 1.76, .04, .32, .013, .13);
      });
    }
    chime = start(arrivalBuffer, false, 0, nightMode ? .4 : .56);
  }

  window.CloudlineAudio = {
    play: play, pause: pause, night: night, lab: lab, depart: depart, arrive: arrive
  };
}());
