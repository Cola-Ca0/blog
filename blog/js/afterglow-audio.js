/* Afterglow · 屋顶三台、磁带 B 面和午夜台。首次收听时才在本机合成。 */
(function () {
  'use strict';

  // 每小节：低音、和弦转位、八分音符旋律（0 留白）。第二遍换配器和应答句。
  var scores = [
    [
      [41, [57,60,64,67], [76,0,72,0,0,69,72,74]],
      [40, [55,59,62,67], [0,71,0,67,0,0,0,0]],
      [38, [53,57,60,64], [76,0,72,0,0,69,72,77]],
      [43, [53,59,62,64], [0,76,74,0,0,0,71,0]],
      [36, [52,55,59,62], [72,0,76,79,0,0,0,76]],
      [33, [52,55,59,60], [0,72,71,0,69,0,67,0]],
      [38, [53,57,60,64], [65,0,0,69,72,0,76,0]],
      [43, [53,57,60,62], [74,0,0,0,0,0,67,0]]
    ],
    [
      [38, [54,57,61,64], [0,0,81,0,0,0,76,0]],
      [37, [52,57,59,64], [0,0,0,73,0,71,0,0]],
      [35, [50,54,57,64], [69,0,0,0,0,0,0,0]],
      [31, [50,54,57,59], [0,0,71,0,74,0,78,0]],
      [40, [55,59,62,66], [0,0,83,0,0,0,78,0]],
      [42, [52,57,61,64], [0,0,0,76,0,73,0,0]],
      [43, [50,57,59,62], [71,0,0,0,0,69,0,0]],
      [33, [52,57,59,62], [0,0,64,0,0,0,0,0]]
    ],
    [
      [43, [55,59,62,69], [71,74,0,79,0,74,76,0]],
      [42, [54,57,62,64], [69,74,0,78,0,0,0,0]],
      [40, [55,59,62,64], [67,71,0,76,0,79,78,74]],
      [35, [54,57,59,62], [71,0,0,0,66,0,0,0]],
      [36, [52,55,59,62], [67,71,0,76,0,71,74,0]],
      [38, [54,57,60,64], [69,74,0,78,0,81,0,78]],
      [40, [55,59,62,64], [79,0,76,0,71,74,0,76]],
      [38, [55,57,60,64], [74,0,0,0,0,0,67,69]]
    ],
    [
      [38, [54,57,61,64], [78,0,0,76,74,0,0,69]],
      [37, [52,57,59,64], [73,0,0,0,0,0,69,73]],
      [35, [54,57,62,66], [74,0,0,78,81,0,0,0]],
      [33, [54,57,62,64], [76,0,0,0,0,0,0,0]],
      [31, [55,59,62,66], [71,0,0,74,78,0,0,0]],
      [30, [54,57,62,66], [81,0,78,0,76,0,74,0]],
      [28, [52,55,59,62], [71,0,0,0,69,0,0,67]],
      [33, [52,57,61,64], [69,0,0,0,0,0,73,76]]
    ],
    [
      [39, [55,58,62,65], [77,0,0,74,0,0,70,0]],
      [38, [53,57,60,65], [0,0,69,0,72,0,0,0]],
      [36, [51,55,58,62], [67,0,0,0,0,70,74,0]],
      [34, [50,55,57,62], [0,0,0,0,69,0,0,0]],
      [32, [51,55,58,60], [72,0,0,0,79,0,77,0]],
      [31, [53,58,62,65], [0,0,74,0,70,0,0,0]],
      [36, [51,55,58,65], [67,0,0,70,0,72,0,0]],
      [34, [50,56,60,65], [0,0,0,0,0,0,0,0]]
    ]
  ];

  function render(id) {
    var late = id === 4, sideB = id === 3, night = id === 1 || sideB || late, sea = id === 2;
    var beat = 60 / [80,64,112,72,56][id], rate = 24000;
    var frames = Math.round(64 * beat * rate);
    var track = context.createBuffer(2, frames, rate);
    var left = track.getChannelData(0), right = track.getChannelData(1);

    // 只计算一周期的泛音。高音保留轻柔的奇次谐波。
    function timbre(partials) {
      var wave = new Float32Array(4096), peak = 0;
      for (var k = 0; k < wave.length; k++) {
        for (var h = 1; h < partials.length; h++) {
          wave[k] += partials[h] * Math.sin(2 * Math.PI * k * h / wave.length);
        }
        peak = Math.max(peak, Math.abs(wave[k]));
      }
      for (var j = 0; j < wave.length; j++) wave[j] /= peak;
      return wave;
    }
    var bass = timbre([0,1,.27,.1]);
    var keys = timbre([0,1,.17,.045,.09,0,.025]);
    var bell = timbre([0,1,.06,0,.15,0,0,.065]);
    var chip = timbre([0,1,0,.25,0,.12,0,.055]);
    var noise = new Float32Array(rate / 4), kick = new Float32Array(rate / 2);
    var prev = 0, phase = 0;
    for (var i = 0; i < kick.length; i++) {
      var rand = Math.random() - .5;
      if (i < noise.length) noise[i] = rand - prev;
      prev = rand;
      phase += Math.max(48, 129 * Math.pow(.372, i / (.087 * rate))) * 2 * Math.PI / rate;
      kick[i] = Math.sin(phase);
    }

    // 直接混到环形缓冲区。最后一小节的释放和延迟会落回第一小节。
    function voice(wave, step, time, attack, length, volume, pan) {
      var pos = Math.round(time * rate), end = Math.round(length * rate);
      var rise = attack * rate, decay = Math.pow(.0001 / volume, 1 / (end - rise));
      var l = Math.cos((pan + 1) * Math.PI / 4), r = Math.sin((pan + 1) * Math.PI / 4);
      var env = 0, p = 0;
      for (var k = 0; k < end; k++) {
        env = k < rise ? volume * k / rise : env * decay;
        var out = wave[p | 0] * env;
        left[pos] += l * out;
        right[pos] += r * out;
        p += step;
        if (p >= wave.length) p -= wave.length;
        if (++pos === frames) pos = 0;
      }
    }

    function note(wave, pitch, at, length, volume, pan) {
      var freq = 440 * Math.pow(2, (pitch - 69) / 12);
      var attack = sideB ? (wave === bell ? .006 : .07) : night && wave !== bell ? .52 : wave === chip ? .012 : .024;
      voice(wave, freq * wave.length / rate, at * beat, attack, length * beat, volume, pan);
    }

    function rhythm(bar) {
      var hits = sea ? [0,2] : [0,1.77,2.56];
      hits.forEach(function (at, n) {
        voice(kick, 1, (bar + at) * beat, .004, .43, n ? .24 : .32, 0);
      });
      for (var n = 0; n < 8; n++) {
        var snare = n === 2 || n === 6;
        var t = (bar + n / 2 + (!sea && n % 2 ? .066 : 0)) * beat;
        voice(noise, snare ? .43 : 1, t, .002, snare ? .21 : .087, snare ? .17 : n % 2 ? .065 : .035, snare ? -.17 : .33);
      }
    }

    function measure(bar) {
      var start = bar * 4, part = scores[id][bar % 8], chord = part[1];
      note(bass, part[0], start, night ? 6 : 3.6, night ? .19 : .25, 0);
      if (!night) {
        note(bass, part[0] + (bar % 2 ? 12 : 0), start + (sea ? 2 : 2.56), 1.6, .17, 0);
        if (bar !== 15) rhythm(start);
      }
      chord.forEach(function (pitch, n) {
        var side = (n - 1.5) * .32;
        note(keys, pitch, start + n * (night ? .21 : .025), night ? 6.5 : 4.5, .102, side);
        if (sideB) note(keys, pitch + 12, start + n + .5, 2.6, .062, -side);
        else if (night && (!late || n === 2)) note(bell, pitch + 12, start + n + .5, 3.1, .055, -side);
        if (sea) note(chip, pitch + 12, start + 2 + n / 4, 1.2, .046, -side);
        if (id === 0) note(keys, pitch, start + 2.55 + n * .019, 1.6, .064, -side);
      });
      part[2].forEach(function (pitch, n) {
        if (!pitch) return;
        var at = start + n / 2 + (id === 0 && n % 2 ? .066 : 0);
        var answer = bar >= 8 && bar % 4 >= 2;
        var lead = night ? bell : sea || answer ? chip : keys;
        note(lead, pitch, at, night ? 3.8 : sea ? 1.5 : 2.1, .145, -.08);
        if (bar >= 8) note(keys, pitch - 12, at + .025, 2.7, .071, .17);
        if (answer && n % 2 === 0) note(bell, chord[n / 2] + 12, at + .75, 1.8, .061, .46);
      });
    }
    var wet = night ? .29 : .14;
    var delay = Math.round(.75 * beat * rate);
    var damping = 1 - Math.exp(-2 * Math.PI * [2800,4100,4800,3500,2200][id] / rate);
    function filter(samples) {
      var v = samples[frames - 1];
      for (var i = 0; i < frames; i++) {
        // B 面窗外的底噪与旋律一起循环。
        if (sideB) samples[i] += (Math.random() - .5) * .015;
        if (late) samples[i] += (Math.random() - .5) * (.016 + .006 * Math.cos(i * 12 * Math.PI / frames));
        v += damping * (samples[i] - v);
        samples[i] = v;
      }
      var tail = samples.slice(frames - delay);
      for (var n = frames - 1; n >= 0; n--) {
        samples[n] += wet * (n < delay ? tail[n] : samples[n - delay]);
      }
    }
    // 每两小节让主线程处理输入。合成完成后没有后台调度或计时器。
    function batch(start) {
      measure(start);
      measure(start + 1);
      if (start === 14) {
        filter(left);
        filter(right);
        return track;
      }
      var next = window.scheduler && window.scheduler.yield
        ? window.scheduler.yield()
        : new Promise(function (resolve) { setTimeout(resolve, 0); });
      return next.then(function () { return batch(start + 2); });
    }
    return batch(0);
  }

  var context, master, current, volume = .4, generation = 0;
  var tracks = [], offsets = [0,0,0,0,0], voices = 0, listening = false;

  function idle() {
    if (!listening && !voices && context) context.suspend().catch(function () {});
  }

  function fadeOut(seconds) {
    if (!current) return;
    var prev = current, now = context.currentTime;
    current = null;
    offsets[prev.id] = (now - prev.start) % prev.source.loopEnd;
    prev.level.gain.setTargetAtTime(0, now, seconds / 6);
    prev.source.stop(now + seconds);
  }

  function play(id) {
    if (!Number.isInteger(id) || !scores[id]) return Promise.reject(new RangeError('Unknown channel'));
    var token = ++generation;
    listening = true;
    try {
      if (!context) {
        var Audio = window.AudioContext || window.webkitAudioContext;
        context = new Audio();
        master = context.createGain();
        master.gain.value = volume;
        master.connect(context.destination);
      }
      return context.resume().then(function () {
        if (token !== generation || (current && current.id === id)) return;
        if (!tracks[id]) tracks[id] = render(id).catch(function (err) { tracks[id] = null; throw err; });
        return tracks[id].then(function (track) {
          if (token !== generation) return;
          var source = context.createBufferSource(), level = context.createGain();
          source.buffer = track;
          source.loop = true;
          source.loopEnd = track.duration;
          source.connect(level).connect(master);
          fadeOut(.34);
          var now = context.currentTime;
          level.gain.setValueAtTime(0, now);
          level.gain.setTargetAtTime(1, now, .06);
          source.onended = function () { voices--; idle(); };
          source.start(now, offsets[id]);
          voices++;
          current = { id: id, level: level, source: source, start: now - offsets[id] };
        });
      }).catch(function (err) {
        if (token === generation) pause();
        throw err;
      });
    } catch (err) { pause(); return Promise.reject(err); }
  }

  function pause() {
    generation++;
    listening = false;
    fadeOut(.16);
    idle();
  }

  function setVolume(v) {
    if (!isFinite(v)) return;
    volume = Math.max(0, Math.min(1, v));
    if (master) master.gain.setTargetAtTime(volume, context.currentTime, .02);
  }

  window.AfterglowAudio = { play: play, pause: pause, setVolume: setVolume };
}());
