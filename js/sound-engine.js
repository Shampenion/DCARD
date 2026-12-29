// ==========================================
// DCARD — МОДУЛЬ ПРОЦЕДУРНОГО ФОЛІ-ЗВУКУ (js/sound-engine.js)
// Web Audio API: Master Gain -> DynamicsCompressorNode -> Destination
// Генерація текстурних шумів (White / Pink / Brown), гуманізація та Foley-рецепти
// ==========================================
(function (global) {
  "use strict";

  const AudioCtx = global.AudioContext || global.webkitAudioContext;

  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let dryBus = null;
  let reverbNode = null;
  let reverbWet = null;
  let satCurve = null;

  const noiseBuffers = {
    white: null,
    pink: null,
    brown: null
  };

  let muted = false;
  let masterVolume = 1.0;
  let unlocked = false;
  let uiBound = false;

  const lastPlayTime = Object.create(null);

  // ---------- Допоміжні функції ----------

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function clampFreq(f) {
    const nyq = ctx ? ctx.sampleRate * 0.45 : 18000;
    return clamp(f, 28, Math.min(18000, nyq));
  }

  // Органічна варіативність (Humanization):
  // pitch ±7% (0.93..1.07), volume ±10% (0.90..1.10), filter ±100 Hz
  function humanize() {
    return {
      pitch: 0.93 + Math.random() * 0.14,
      vol: 0.90 + Math.random() * 0.20,
      fShift: (Math.random() * 2 - 1) * 100
    };
  }

  function canPlayThrottled(key, minMs) {
    const now = performance.now();
    const prev = lastPlayTime[key] || 0;
    if (now - prev < minMs) return false;
    lastPlayTime[key] = now;
    return true;
  }

  function makeSaturationCurve(drive) {
    const n = 1024;
    const curve = new Float32Array(n);
    const k = drive || 2.4;
    const norm = Math.tanh(k);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(x * k) / norm;
    }
    return curve;
  }

  function buildNoiseBuffers(audioCtx) {
    const sr = audioCtx.sampleRate;
    const len = Math.floor(sr * 2.0);

    // 1. Білий шум (різке тертя, іскри, UI-кліки)
    const wBuf = audioCtx.createBuffer(1, len, sr);
    const wd = wBuf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wd[i] = Math.random() * 2 - 1;
    }
    noiseBuffers.white = wBuf;

    // 2. Рожевий шум (Paul Kellet 7-pole — папір, картон, шелест карт)
    const pBuf = audioCtx.createBuffer(1, len, sr);
    const pd = pBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let pPeak = 0.001;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const sample = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      pd[i] = sample;
      const a = Math.abs(sample);
      if (a > pPeak) pPeak = a;
    }
    const pNorm = 0.94 / pPeak;
    for (let i = 0; i < len; i++) pd[i] *= pNorm;
    noiseBuffers.pink = pBuf;

    // 3. Коричневий шум (глухі удари об стіл, саб-текстура)
    const brBuf = audioCtx.createBuffer(1, len, sr);
    const brd = brBuf.getChannelData(0);
    let last = 0;
    let brPeak = 0.001;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.024 * white) / 1.024;
      brd[i] = last;
      const a = Math.abs(last);
      if (a > brPeak) brPeak = a;
    }
    const brNorm = 0.94 / brPeak;
    for (let i = 0; i < len; i++) brd[i] *= brNorm;
    noiseBuffers.brown = brBuf;
  }

  function buildReverbBuffer(audioCtx) {
    const isMob = typeof global.innerWidth === "number" && global.innerWidth <= 767;
    const irSec = isMob ? 0.52 : 0.88;
    const irCh = isMob ? 1 : 2;
    const sr = audioCtx.sampleRate;
    const len = Math.max(1, Math.floor(sr * irSec));
    const buf = audioCtx.createBuffer(irCh, len, sr);
    for (let c = 0; c < irCh; c++) {
      const d = buf.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 2.7);
        const w = (Math.random() * 2 - 1) * decay;
        lp = lp * 0.55 + w * 0.45;
        d[i] = lp;
      }
    }
    return buf;
  }

  function ensureContext() {
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch (e) {
        return null;
      }
      // Глобальний ланцюг: Master Gain -> DynamicsCompressorNode -> Destination
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : masterVolume * 0.92;

      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(8, ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, ctx.currentTime);
      compressor.release.setValueAtTime(0.12, ctx.currentTime);

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      reverbNode = ctx.createConvolver();
      reverbNode.buffer = buildReverbBuffer(ctx);

      reverbWet = ctx.createGain();
      const isMob = typeof global.innerWidth === "number" && global.innerWidth <= 767;
      reverbWet.gain.value = isMob ? 0.18 : 0.24;
      reverbNode.connect(reverbWet);
      reverbWet.connect(masterGain);

      dryBus = ctx.createGain();
      dryBus.gain.value = 1.0;
      dryBus.connect(masterGain);

      buildNoiseBuffers(ctx);
      satCurve = makeSaturationCurve(2.4);

      // Зворотна сумісність із глобальним AC у DCARD
      ctx.master = masterGain;
      ctx.compressor = compressor;
      ctx.cv = reverbNode;
      ctx.bus = dryBus;
      ctx.nbuf = noiseBuffers.white;
      global.AC = ctx;
    }
    if (ctx.state === "suspended") {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function isAudible() {
    if (muted || masterVolume <= 0.005) return false;
    if (typeof document !== "undefined" && document.hidden) return false;
    return true;
  }

  // ---------- Будівельні блоки синтезу (завжди фільтровані!) ----------

  function playNoise(opts) {
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + (opts.delay || 0);
    const dur = Math.max(0.008, opts.dur || 0.08);
    const atk = clamp(opts.attack ?? 0.015, 0.001, dur * 0.7);
    const vol = Math.max(0.0005, opts.vol || 0.15);

    const buf = noiseBuffers[opts.color || "pink"] || noiseBuffers.pink;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    // Випадкове зміщення в буфері для унікальної текстури щоразу
    const offset = Math.random() * Math.max(0.1, buf.duration - dur - 0.1);

    const flt = c.createBiquadFilter();
    flt.type = opts.filter || "bandpass";
    flt.Q.setValueAtTime(opts.q ?? 1.8, t0);
    const f1 = clampFreq(opts.f1 || 1400);
    const f2 = clampFreq(opts.f2 ?? f1);
    flt.frequency.setValueAtTime(f1, t0);
    if (Math.abs(f2 - f1) > 1) {
      flt.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    }

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

    src.connect(flt);
    flt.connect(g);
    const dest = opts.dest || dryBus;
    g.connect(dest);
    if (opts.reverb && reverbNode) {
      const rv = c.createGain();
      rv.gain.value = opts.reverb;
      g.connect(rv);
      rv.connect(reverbNode);
      src.onended = () => { try { src.disconnect(); flt.disconnect(); g.disconnect(); rv.disconnect(); } catch (e) {} };
    } else {
      src.onended = () => { try { src.disconnect(); flt.disconnect(); g.disconnect(); } catch (e) {} };
    }

    src.start(t0, offset, dur + 0.03);
  }

  function playFilteredTone(opts) {
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + (opts.delay || 0);
    const dur = Math.max(0.012, opts.dur || 0.12);
    const atk = clamp(opts.attack ?? 0.005, 0.001, dur * 0.65);
    const vol = Math.max(0.0005, opts.vol || 0.15);

    const osc = c.createOscillator();
    osc.type = opts.type || "triangle";
    const f1 = clampFreq(opts.f1 || 220);
    const f2 = clampFreq(opts.f2 ?? f1);
    osc.frequency.setValueAtTime(f1, t0);
    if (Math.abs(f2 - f1) > 0.5) {
      osc.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    }
    if (opts.detune) osc.detune.setValueAtTime(opts.detune, t0);

    const flt = c.createBiquadFilter();
    flt.type = opts.filter || "lowpass";
    flt.Q.setValueAtTime(opts.q ?? 1.0, t0);
    const cf1 = clampFreq(opts.cutoff1 || Math.max(600, f1 * 2.5));
    const cf2 = clampFreq(opts.cutoff2 ?? cf1);
    flt.frequency.setValueAtTime(cf1, t0);
    if (Math.abs(cf2 - cf1) > 1) {
      flt.frequency.exponentialRampToValueAtTime(cf2, t0 + dur);
    }

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

    let tail = osc;
    if (opts.saturate && satCurve) {
      const ws = c.createWaveShaper();
      ws.curve = satCurve;
      ws.oversample = "2x";
      tail.connect(ws);
      tail = ws;
    }
    tail.connect(flt);
    flt.connect(g);

    const dest = opts.dest || dryBus;
    g.connect(dest);

    let rv = null;
    if (opts.reverb && reverbNode) {
      rv = c.createGain();
      rv.gain.value = opts.reverb;
      g.connect(rv);
      rv.connect(reverbNode);
    }

    osc.onended = () => {
      try {
        osc.disconnect();
        if (tail !== osc) tail.disconnect();
        flt.disconnect();
        g.disconnect();
        if (rv) rv.disconnect();
      } catch (e) {}
    };

    osc.start(t0);
    osc.stop(t0 + dur + 0.025);
  }

  // Коротке відлуння з фіксованим зворотним зв'язком (для ударів/магії)
  function createEchoSend(delaySec, feedbackVal, lpFreq) {
    const c = ensureContext();
    const input = c.createGain();
    const dly = c.createDelay(0.5);
    dly.delayTime.setValueAtTime(clamp(delaySec, 0.02, 0.3), c.currentTime);

    const fb = c.createGain();
    fb.gain.setValueAtTime(clamp(feedbackVal, 0.05, 0.45), c.currentTime);

    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(clampFreq(lpFreq || 1600), c.currentTime);

    const wet = c.createGain();
    wet.gain.setValueAtTime(0.45, c.currentTime);

    input.connect(dryBus);
    input.connect(dly);
    dly.connect(lp);
    lp.connect(fb);
    fb.connect(dly);
    lp.connect(wet);
    wet.connect(dryBus);

    // Автоочищення тимчасового ехо-ланцюга
    setTimeout(() => {
      try {
        input.disconnect();
        dly.disconnect();
        fb.disconnect();
        lp.disconnect();
        wet.disconnect();
      } catch (e) {}
    }, 900);

    return input;
  }

  // ---------- РЕЦЕПТИ ФОЛІ-СИНТЕЗУ (Foley Recipes) ----------

  const samples = {};
  let loading;
  function loadSamples() {
    if (!loading) {
      const queue = Object.entries(global.DCARD_FOLEY || {}).values();
      async function decodeNext() {
        for (const [name, data] of queue) {
          try {
            let bytes;
            if (Uint8Array.fromBase64) {
              bytes = Uint8Array.fromBase64(data);
            } else {
              const raw = atob(data);
              bytes = new Uint8Array(raw.length);
              for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
            }
            samples[name] = await ctx.decodeAudioData(bytes.buffer);
          } catch {
            console.warn("Не вдалося декодувати запис", name);
          }
        }
      }
      // Після першого дотику не запускаємо весь звуковий банк одночасно.
      loading = Promise.all([decodeNext(), decodeNext(), decodeNext()]);
    }
    return loading;
  }

  // Матеріал, основна частота, інтервал між акцентами в мілісекундах.
  const motifs = {
    d0:["rock",178,54], d1:["blade",1540,31], d2:["wave",370,52], d3:["blade",1120,86], d4:["blade",840,125],
    h0:["leaf",392,73], h1:["water",330,89], h2:["light",440,94], h3:["water",523,67], h4:["choir",392,120],
    p0:["poison",240,51], p1:["poison",192,92], p2:["poison",278,68], p3:["poison",165,110], p4:["poison",130,47],
    g0:["leaf",330,100], g1:["water",392,112], g2:["light",523,118], g3:["choir",440,108], g4:["light",659,94],
    s:["shield",352,55], v:["blood",148,84], f:["fire",230,47], m:["mirror",740,73], z:["storm",125,39],
    x:["void",135,120], u:["blood",104,65], w:["mirror",392,113], k:["shield",702,81], b:["drum",160,99],
    r:["blood",174,156], i:["ice",925,94], o:["storm",93,70], a:["fire",160,73], t:["leaf",587,42],
    e:["spin",523,48], n:["light",587,82], q:["rock",220,96], y:["ice",1700,33], j:["fang",220,52],
    l:["lock",1040,55], c:["mirror",622,95], H:["wave",294,97], D:["rock",132,62], A:["void",187,93],
    C:["blade",1210,44], S:["rock",98,130], P:["poison",347,36], F:["water",659,56], T:["shield",244,97],
    W:["snap",940,28], G:["fire",320,66], L:["dart",860,57], E:["void",233,144], B:["light",494,71],
    K:["blood",204,134], N:["mirror",494,140], I:["wood",218,54], J:["blade",1650,42], M:["blade",914,67],
    O:["drum",210,40], Q:["dart",985,42], R:["dart",632,37], U:["dart",780,78], V:["rock",123,75],
    X:["shield",190,67], Y:["blade",1440,56], Z:["blade",1040,32],
    1:["leaf",494,48], 2:["wood",392,80], 3:["leaf",440,95], 4:["water",294,79], 5:["water",494,64],
    6:["light",330,53], 7:["wave",207,68], 8:["leaf",349,122], 9:["rock",84,48], 0:["spin",784,65],
    α:["rock",201,41], β:["snap",670,39], γ:["drum",136,75], δ:["dart",1180,32], ε:["blade",1270,71],
    ζ:["ice",1220,60], η:["dart",1320,94], θ:["void",311,62], ι:["wave",247,46], κ:["blade",980,106],
    λ:["storm",78,98], μ:["rock",156,95], ν:["fire",112,39], ξ:["storm",154,54], ω:["void",98,156],
    π:["leaf",294,68], ρ:["leaf",523,116], σ:["wood",330,106], τ:["water",587,103], υ:["wind",440,74],
    φ:["mirror",659,112], χ:["fire",392,80], ψ:["leaf",659,83], Γ:["choir",523,146], Δ:["blood",247,110],
    Φ:["fire",294,113], Ω:["choir",330,157], Σ:["mirror",988,53], Θ:["lock",740,132], Λ:["light",740,70],
    Ψ:["void",164,59], Π:["spin",440,83], Б:["dart",702,63], Д:["dart",1046,75], Г:["shield",294,43],
    П:["rock",255,48], Ц:["fang",167,97], Ж:["fire",440,36], Ш:["wave",162,127], Ю:["ice",770,115],
    Ф:["fire",264,98], Й:["poison",132,86], И:["shield",466,90], Ч:["wood",294,42], Щ:["drum",94,141],
    Я:["fire",137,122], Ї:["dart",920,85], Л:["spin",294,104], Є:["spin",370,33], Ґ:["light",784,44],
    Н:["dart",1046,46], е:["mirror",880,90], А:["shield",175,65], Т:["spin",620,88],
    Ξ:["wind",294,42], Υ:["choir",370,126], Χ:["fang",130,70],
    б:["leaf",370,64], г:["wind",349,53], д:["water",262,61], ж:["wood",440,75], з:["water",784,83],
    и:["shield",523,63], й:["leaf",262,124], л:["choir",494,86], м:["leaf",740,102], п:["rock",196,125],
    ф:["blood",220,92], ц:["storm",196,76], ч:["leaf",784,124], ш:["spin",587,97], щ:["water",698,140]
  };

  // Основний запис, опорна висота, другий шар і його відносна гучність.
  const layers = {
    blade:["sword-clash",1250,"slash",.47], ice:["ice-crack",1180,"glass",.31],
    storm:["thunder",125,"heavy",.38], fire:["flame",240,"air",.37],
    shield:["heavy",390,"steel",.46], lock:["links",950,"ring",.72],
    dart:["pierce",900,"arrow",.61], snap:["slash",820,"punch",.65],
    wood:["wood",335,"hide",.56], rock:["stone",160,"body",.68],
    drum:["snare",140,"pipe",.56], fang:["beast",170,"body",.77],
    void:["roar",180,"air",.58], blood:["heart",190,"hide",.54],
    water:["splash",485,"drop",.65], wave:["pour",265,"air",.53],
    poison:["hiss",220,"pierce",.52], leaf:["chimes",480,"hide",.36],
    wind:["air",365,"slash",.32], mirror:["glass",685,"chimes",.49],
    spin:["links",500,"chimes",.61], light:["harp",540,"chimes",.46],
    choir:["chimes",420,"harp",.71]
  };
  const cues = {
    forgeChain:["links",1.32],forgeFlame:["flame",1.12],forgeStrike:["ring",.85],
    shatter:["glass",1.16],slice:["slash",1.28],shield:["steel",.91],
    poison:["hiss",1.22],wind:["air",.95],whoosh:["slash",.88],thud:["body",.88],
    bloom:["chimes",1.17],water:["splash",1.03],ice:["ice-crack",1.14],
    hit:["punch",1],damage:["body",1],anvil:["heavy",.98],clang:["steel",1.19],
    thunder:["thunder",1.1],heal:["harp",1.19],stun:["pipe",.94],bell:["chimes",1.26],
    cardMove:["hide",1.16,.13],cardShuffle:["cards",1.04],
    throw:["hide",1.29,.18],swap:["cards",1.65,.16],
    turnChange:["hide",.98,.11],coins:["coin",1.05,.16],wheelTick:["click",1.05,.075],
    draftIntro:["horn",1.36],draftDeal:["cards",1.43],draftPick:["click",.92],
    draftPass:["hide",1.32],draftBurn:["embers",1.58],draftDone:["chimes",1.28],
    win:["crowd",1.06,.19],tartarus:["pipe",.69,.12],lose:["snare",.68,.11],
    matchStart:["horn",1.04,.18]
  };
  // Одне коротке приглушене торкання на дію, включно з клавіатурою.
  const menuCues = {
    uiClick:["click",.88,.095], uiTab:["hide",1.16,.086],
    uiBack:["hide",.96,.07], uiPlay:["hide",.84,.115],
    relicTone:["hide",1.06,.08]
  };
  let lastMenuSound=-Infinity;
  function menuFeedback(cue) {
    const now=performance.now();
    if (now-lastMenuSound<120) return;
    lastMenuSound=now;
    const [name,rate,volume]=cue;
    loadSamples().then(()=>{
      if (!isAudible() || !samples[name] || now!==lastMenuSound || performance.now()-now>250) return;
      const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), level=ctx.createGain();
      const start=ctx.currentTime;
      source.buffer=samples[name];
      source.playbackRate.value=rate;
      filter.type="lowpass";
      filter.frequency.value=1450;
      filter.Q.value=-3;
      level.gain.setValueAtTime(0,start);
      level.gain.linearRampToValueAtTime(volume,start+.012);
      level.gain.setValueAtTime(volume,start+.052);
      level.gain.exponentialRampToValueAtTime(.0001,start+.15);
      source.connect(filter).connect(level).connect(dryBus);
      source.start(start);
      source.stop(start+.16);
    });
  }
  const arenas = {
    classic:["wood",.85,"snare"],permafrost:["ice-crack",.8,"air"],
    forest:["wood",.73,"chimes"],swamp:["hiss",.8,"beast"],
    colosseum:["crowd",1,"snare"],mirror:["glass",.82,"spell"],
    forge:["heavy",.89,"embers"],eclipse:["roar",.75,"chimes"],
    pantheon:["thunder",1.06,"harp"],astral:["spell",.92,"chimes"]
  };
  const dryReplacements = {
    d2:["steel","pierce"],g1:["chimes","spell"],h1:["wood","chimes"],h3:["harp","spell"],
    "4":["wood","hide"],"5":["glass","chimes"],F:["spell","chimes"],ι:["slash","whip"],
    W:["whip","hide"],G:["embers","wood"],Ч:["wood","click"],"0":["coin","ring"],
    θ:["spell","heart"],μ:["stone","hiss"],q:["hiss","stone"],j:["roar","pierce"],
    Ц:["beast","punch"],β:["whip","pierce"],Л:["stone","click"],Π:["coin","wood"],
    Λ:["harp","cards"],Ξ:["air","hide"],e:["cards","coin"],Я:["embers","stone"],
    S:["stone","stone"],J:["slash","pierce"],I:["wood","body"],O:["punch","hide"],
    u:["heart","beast"],r:["heart","spell"],Ψ:["spell","heart"],ω:["air","heart"],
    "6":["hide","click"],г:["cards","hide"],п:["heart","stone"],ш:["spell","coin"]
  };

  // Одна карта: короткий шелест краю і приглушений дотик до дерева.
  function cardContact(landing) {
    const now=ctx.currentTime;
    function layer(name,offset,rate,volume,cutoff,length) {
      if (!samples[name]) return;
      const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), level=ctx.createGain();
      source.buffer=samples[name];
      source.playbackRate.value=rate;
      filter.type="lowpass";
      filter.frequency.value=cutoff;
      filter.Q.value=-4;
      level.gain.setValueAtTime(0,now);
      level.gain.linearRampToValueAtTime(volume,now+.005);
      level.gain.setValueAtTime(volume,now+.024);
      level.gain.exponentialRampToValueAtTime(.0001,now+length);
      source.connect(filter).connect(level).connect(dryBus);
      source.onended=()=>{source.disconnect();filter.disconnect();level.disconnect();};
      source.start(now,offset);
      source.stop(now+length);
    }
    if (landing) layer("cards",.12,.92,.105,3200,.115);
    else layer("cards",.31,1.1,.075,3200,.115);
    if (landing) layer("wood",0,.72,.115,980,.14);
  }

  function clip(name,rate,volume,delay=0) {
    const buffer=samples[name];
    if (!buffer) return;
    const source=ctx.createBufferSource(), gain=ctx.createGain();
    source.buffer=buffer;
    source.playbackRate.value=rate;
    gain.gain.value=volume*.8;
    source.connect(gain).connect(dryBus);
    let release;
    if (global.MatchCleanup && document.body.classList.contains("in-active-match")) {
      release=MatchCleanup.onDestroy(()=>source.stop());
    }
    source.onended=()=>{ release?.(); source.disconnect(); gain.disconnect(); };
    source.start(ctx.currentTime+delay);
  }

  function playMotif({card,beat=0,heal=false,power=0,preview=false}) {
    const key=card.t;
    const [kind,base,ms]=motifs[key+(card.r??0)] || motifs[key] || ["drum",165,75];
    const [primary,root,secondary,mix]=layers[kind];
    const [main,accent]=dryReplacements[key+(card.r??0)] || dryReplacements[key] || [primary,secondary];
    const gap=ms/1000;
    const rate=Math.pow(base/root,.36)*(beat===1 ? .81 : beat===2 ? .72 : 1);
    if (card._colHex) {
      clip("air",.77,.39);
      clip("body",.85,.55,.03);
      return;
    }
    const attack=power>0;
    const level=attack ? .43+.003*Math.min(power,40) : .39;
    const material=key==="R" ? "bolt" : key==="k" ? "pipe" : main;
    clip(material,rate,level);
    if (key==="Н") clip("steel",1.32,.19);
    if (key==="е") clip("splash",1.2,.23,gap);
    if (key==="А") clip("stone",.74,.42);
    if (key==="Т") clip("heavy",.84,.32);
    if (key==="S") clip("stone",1.46,.085,gap);
    else clip(accent,Math.sqrt(rate),level*mix,gap);
    if (key==="Ш" || key==="7") clip("splash",.74,.28,gap);
    if (key==="ζ") clip("sword-clash",1.13,.29);
    if (key==="Ю") clip("air",.89,.32);
    if (key==="i" || key==="o" || key==="λ") clip("steel",.76,.25);
    if (key==="G" || key==="Ф") clip("slash",.83,.18,gap);
    if (key==="ф") clip("roar",1.12,.23);
    if (key==="Ω") clip("spell",.87,.16,gap);
    if (key==="G") {clip("wood",.85,.25);clip("wood",1.25,.23,.16);clip("flame",1.18,.3);}
    if (key==="h" && card.r===4) clip("spell",1.21,.28,.09);
    if (key==="Ч") clip("wood",1.34,.23,.13);
    if (key==="b") {clip("snare",1.1,.24,.13);clip("snare",.83,.31,.255);}
    if (attack && !["body","punch","pierce"].includes(material) && accent!=="body")
      clip("punch",beat ? .82:1.04,.23);
    if (heal && main!=="harp" && accent!=="harp")
      clip("harp",1.04+.16*rate,.24,gap+.045);
    if (kind==="poison") clip("hiss",rate*.78,.19,gap*2);
    if (kind==="storm") clip("ice-crack",1.58,.19);
    if (key==="Θ" || key==="l") clip("heavy",1.2,.28,preview ? .35:.12);
    if (key==="Υ" || key==="Γ") clip("harp",.83,.17,.23);
    if (key==="ц" || key==="ξ") clip("thunder",.74,.19,.22);
    if (key==="Y" && preview && !beat && (matchMedia("(prefers-reduced-motion: reduce)").matches ||
        (typeof SETTINGS!=="undefined" && SETTINGS.vfxLevel==="minimal"))) {
      clip("sword-clash",rate*.81,level,.25);
      clip("slash",.87,.23,.25+gap);
    }
  }
  const RECIPES = {
    cardMotif: playMotif,
    forgeChain() {
      for (const [i,freq] of [1520,2120,1490,1860,1120,2250].entries()) {
        const delay = i*.059;
        playNoise({color:"white",filter:"highpass",f1:3200,attack:.002,dur:.031,delay,vol:.056});
        playFilteredTone({type:"triangle",f1:freq,f2:freq*.95,filter:"bandpass",
          cutoff1:freq,q:1.5,attack:.002,dur:.104,delay,vol:.088,reverb:.14});
      }
    },
    forgeFlame() {
      playNoise({color:"brown",filter:"lowpass",f1:920,f2:90,attack:.025,dur:.59,vol:.32});
      playNoise({color:"pink",filter:"bandpass",f1:1900,f2:410,q:.8,attack:.014,dur:.34,vol:.18});
      for(const delay of [.038,.096,.21,.245,.34]){
        playNoise({color:"white",filter:"highpass",f1:2300,attack:.001,dur:.024,delay,vol:.061});
      }
    },
    forgeStrike({material, pitch = 1}) {
      if (material === "steel" && samples["sword-clash"]) {
        const source = ctx.createBufferSource();
        const level = ctx.createGain();
        source.buffer = samples["sword-clash"];
        source.playbackRate.value = pitch;
        level.gain.value = .36;
        source.connect(level).connect(dryBus);
        source.start();
        return;
      }
      const [base, end, length, color, ratio] = {
        steel:[1380,1100,.34,"white",1.49],
        guard:[440,305,.39,"pink",2.65],
        stone:[147,48,.25,"brown",1.72],
        dart:[870,210,.14,"pink",1.31],
        fang:[320,78,.18,"brown",1.21],
        fire:[210,65,.32,"pink",1.4],
        leaf:[520,660,.29,"pink",1.5],
        vial:[760,1030,.24,"white",1.33],
        tide:[380,550,.36,"pink",1.5],
        shade:[290,140,.4,"brown",1.07],
        venom:[260,93,.23,"pink",1.09],
        wing:[442,884,.5,"pink",1.25],
        sun:[523,784,.48,"white",1.5],
        song:[587,698,.42,"pink",1.33],
        orbit:[622,415,.39,"pink",1.5]
      }[material] || [660,880,.32,"pink",1.5];
      const rising = end > base;
      playNoise({color,filter:"bandpass",f1:base*3*pitch,f2:end*2,q:1.3,
        attack:.004,dur:length*.6,vol:rising?.045:.12});
      for (const partial of [1,ratio]) {
        playFilteredTone({type:"sine",f1:base*pitch*partial,f2:end*pitch*partial,
          filter:"lowpass",cutoff1:4600,attack:rising?.025:.003,dur:length,
          delay:partial===1?0:rising?.075:.009,vol:.09/partial,reverb:.21});
      }
    },
    // 1. Наведення на карту: легкий шовковистий шелест картону
    cardHover() {
      if (!canPlayThrottled("cardHover", 48)) return;
      const h = humanize();
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 1750 * h.pitch + h.fShift,
        f2: 2150 * h.pitch + h.fShift,
        q: 2.1,
        attack: 0.016,
        dur: 0.068,
        vol: 0.085 * h.vol,
        reverb: 0.05
      });
    },

    // 2. Взяття / рух карти: рожевий шум через bandpass (1200-2200Hz, Q 1.5-2.5), атака 15-25мс, спад 60-110мс
    cardPickup() {
      const h = humanize();
      const atk = 0.015 + Math.random() * 0.010;
      const dur = 0.065 + Math.random() * 0.042;
      const q = 1.5 + Math.random() * 1.0;
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 1320 * h.pitch + h.fShift,
        f2: 2080 * h.pitch + h.fShift,
        q,
        attack: atk,
        dur,
        vol: 0.24 * h.vol,
        reverb: 0.1
      });
      // Мікро-щічок краю картону
      playNoise({
        color: "white",
        filter: "highpass",
        f1: 3100 * h.pitch,
        q: 0.9,
        attack: 0.002,
        dur: 0.015,
        vol: 0.055 * h.vol
      });
    },

    cardMove() {
      if (!canPlayThrottled("cardMove", 42)) return;
      const h = humanize();
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 1450 * h.pitch + h.fShift,
        f2: 1950 * h.pitch + h.fShift,
        q: 1.9,
        attack: 0.018,
        dur: 0.075,
        vol: 0.15 * h.vol
      });
    },

    // 3. Перетасовка / перероздача: серія з 4-6 імпульсів із затримкою 25-40мс
    cardShuffle(opts) {
      if (!canPlayThrottled("cardShuffle", 160)) return;
      const count = clamp((opts && opts.count) || (4 + Math.floor(Math.random() * 3)), 4, 6);
      let cursor = 0;
      for (let i = 0; i < count; i++) {
        const h = humanize();
        const atk = 0.015 + Math.random() * 0.008;
        const dur = 0.062 + Math.random() * 0.042;
        const q = 1.6 + Math.random() * 0.85;
        playNoise({
          color: "pink",
          filter: "bandpass",
          f1: (1250 + i * 110) * h.pitch + h.fShift,
          f2: (1850 + i * 95) * h.pitch + h.fShift,
          q,
          attack: atk,
          dur,
          delay: cursor,
          vol: (0.19 + (i / count) * 0.06) * h.vol,
          reverb: 0.12
        });
        cursor += 0.025 + Math.random() * 0.015;
      }
      // Фінальне глухе вирівнювання колоди на столі
      const hEnd = humanize();
      playNoise({
        color: "brown",
        filter: "lowpass",
        f1: 280 * hEnd.pitch,
        q: 0.9,
        attack: 0.004,
        dur: 0.06,
        delay: cursor + 0.02,
        vol: 0.18 * hEnd.vol
      });
    },

    // 4. Кидок карти на стіл (Card Slam):
    // Шар 1: рожевий шум 40мс bandpass 2500 -> 600Hz
    // Шар 2: triangle/sine 140 -> 45Hz за 35мс + lowpass шум 300Hz
    cardSlam(opts) {
      const heavy = !!(opts && opts.heavy);
      const h = humanize();
      const boost = heavy ? 1.25 : 1.0;

      // Шар 1: бавовна повітря і картону
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 2500 * h.pitch + h.fShift,
        f2: 600 * h.pitch,
        q: 1.5,
        attack: 0.003,
        dur: heavy ? 0.055 : 0.042,
        vol: 0.34 * boost * h.vol,
        reverb: heavy ? 0.22 : 0.12
      });

      // Шар 2а: швидкий спад корпусу столу (140Hz -> 45Hz за 35мс)
      playFilteredTone({
        type: "triangle",
        f1: 140 * h.pitch,
        f2: 45 * h.pitch,
        filter: "lowpass",
        cutoff1: 360,
        cutoff2: 140,
        attack: 0.002,
        dur: heavy ? 0.065 : 0.038,
        vol: 0.32 * boost * h.vol,
        saturate: heavy,
        reverb: heavy ? 0.16 : 0.06
      });

      // Шар 2б: низькочастотний шум (lowpass 300Hz)
      playNoise({
        color: "brown",
        filter: "lowpass",
        f1: 300 * h.pitch,
        f2: 120 * h.pitch,
        q: 0.8,
        attack: 0.003,
        dur: heavy ? 0.085 : 0.055,
        vol: 0.30 * boost * h.vol
      });

      // Додатковий резонанс для спецкарт / важких карт
      if (heavy) {
        playNoise({
          color: "white",
          filter: "bandpass",
          f1: 1800 * h.pitch,
          f2: 700 * h.pitch,
          q: 2.2,
          attack: 0.004,
          dur: 0.09,
          vol: 0.12 * h.vol,
          reverb: 0.25
        });
      }
    },

    // Перевертання / розкриття карти на столі
    cardFlip() {
      const h = humanize();
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 1350 * h.pitch + h.fShift,
        f2: 2450 * h.pitch + h.fShift,
        q: 2.0,
        attack: 0.012,
        dur: 0.065,
        vol: 0.20 * h.vol,
        reverb: 0.1
      });
      playNoise({
        color: "white",
        filter: "highpass",
        f1: 3200 * h.pitch,
        q: 1.0,
        attack: 0.002,
        dur: 0.014,
        delay: 0.018,
        vol: 0.06 * h.vol
      });
    },

    // 5. Кнопки UI — Hover: тихий імпульс (8-12мс) білого шуму (highpass 3000Hz) на 15% гучності
    uiHover() {
      if (!canPlayThrottled("uiHover", 46)) return;
      const h = humanize();
      const dur = 0.008 + Math.random() * 0.004;
      playNoise({
        color: "white",
        filter: "highpass",
        f1: 3000 * h.pitch + h.fShift,
        q: 0.85,
        attack: 0.0015,
        dur,
        vol: 0.15 * 0.45 * h.vol
      });
    },

    // 6. Кнопки UI — Click: клацання (2200Hz, 12мс) + глухий корпус (180Hz -> 90Hz за 25мс)
    uiClick() {
      if (!canPlayThrottled("uiClick", 35)) return;
      const h = humanize();
      // Тактильне клацання 2200Hz, 12мс
      playNoise({
        color: "white",
        filter: "bandpass",
        f1: 2200 * h.pitch + h.fShift,
        f2: 1850 * h.pitch,
        q: 2.6,
        attack: 0.001,
        dur: 0.012,
        vol: 0.18 * h.vol
      });
      // Глухий корпус 180Hz -> 90Hz за 25мс із експоненціальним спадом
      playFilteredTone({
        type: "triangle",
        f1: 180 * h.pitch,
        f2: 90 * h.pitch,
        filter: "lowpass",
        cutoff1: 420,
        cutoff2: 180,
        attack: 0.0015,
        dur: 0.026,
        vol: 0.22 * h.vol
      });
    },

    // 7. Карта шкоди / Удар (Damage / Impact):
    // Шар 1: саб-удар triangle/sine (180Hz -> 32Hz за 150мс) через WaveShaperNode
    // Шар 2: тріск білий шум bandpass (900Hz -> 300Hz за 200мс)
    // Шар 3: відлуння DelayNode 40-60мс, feedback 0.2
    damage(opts) {
      const rawVal = (opts && typeof opts.intensity === "number") ? opts.intensity : 22;
      const p = clamp(rawVal / 50, 0.25, 1.0);
      const isSelf = !!(opts && opts.isSelf);
      const h = humanize();

      const echoBus = createEchoSend(0.04 + Math.random() * 0.02, 0.2, 1500);

      // Шар 1: Саб-удар через сатуратор
      playFilteredTone({
        type: "triangle",
        f1: (isSelf ? 162 : 180) * h.pitch,
        f2: (isSelf ? 28 : 32) * h.pitch,
        filter: "lowpass",
        cutoff1: 420 + p * 260,
        cutoff2: 110,
        attack: 0.003,
        dur: 0.15 + p * 0.08,
        vol: (0.28 + p * 0.22) * h.vol,
        saturate: true,
        dest: echoBus,
        reverb: 0.18
      });
      playFilteredTone({
        type: "sine",
        f1: 120 * h.pitch,
        f2: 32 * h.pitch,
        filter: "lowpass",
        cutoff1: 240,
        attack: 0.004,
        dur: 0.16 + p * 0.09,
        vol: (0.22 + p * 0.18) * h.vol,
        saturate: true,
        dest: echoBus
      });

      // Шар 2: Тріск — білий шум через bandpass (900Hz -> 300Hz за 200мс)
      playNoise({
        color: "white",
        filter: "bandpass",
        f1: 900 * h.pitch + h.fShift,
        f2: 300 * h.pitch,
        q: 1.35,
        attack: 0.003,
        dur: 0.19 + p * 0.07,
        vol: (0.22 + p * 0.16) * h.vol,
        dest: echoBus,
        reverb: 0.22
      });

      // Глухий каркас удару (коричневий шум)
      playNoise({
        color: "brown",
        filter: "lowpass",
        f1: 280 * h.pitch,
        f2: 95,
        q: 0.85,
        attack: 0.004,
        dur: 0.15 + p * 0.06,
        vol: (0.20 + p * 0.12) * h.vol,
        dest: echoBus
      });
    },

    // 8. Лікування / Баф:
    // Гармонійний мажорний акорд (3 осцилятори), повільна атака 80мс, тремоло 6Hz, lowpass 1200Hz
    heal() {
      const c = ensureContext();
      if (!c) return;
      const h = humanize();
      const t0 = c.currentTime;
      const dur = 0.72;

      const chordBus = c.createGain();
      chordBus.gain.setValueAtTime(0.0001, t0);
      chordBus.gain.linearRampToValueAtTime(0.24 * h.vol, t0 + 0.08);
      chordBus.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      // Тремоло 6Hz (LFO модулює підсилення)
      const tremGain = c.createGain();
      tremGain.gain.setValueAtTime(0.86, t0);
      const lfo = c.createOscillator();
      const lfoDepth = c.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(6 * h.pitch, t0);
      lfoDepth.gain.setValueAtTime(0.14, t0);
      lfo.connect(lfoDepth);
      lfoDepth.connect(tremGain.gain);

      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(clampFreq(1200 + h.fShift), t0);
      lp.Q.setValueAtTime(0.9, t0);

      chordBus.connect(tremGain);
      tremGain.connect(lp);
      lp.connect(dryBus);

      const rv = c.createGain();
      rv.gain.value = 0.34;
      lp.connect(rv);
      rv.connect(reverbNode);

      // Мажорний тризвук (C5 - E5 - G5 з м'яким тембром)
      const freqs = [523.25, 659.25, 783.99];
      const oscs = freqs.map((f, idx) => {
        const o = c.createOscillator();
        o.type = idx === 1 ? "triangle" : "sine";
        o.frequency.setValueAtTime(clampFreq(f * h.pitch), t0);
        o.detune.setValueAtTime((idx - 1) * 4, t0);
        o.connect(chordBus);
        o.start(t0 + idx * 0.018);
        o.stop(t0 + dur + 0.04);
        return o;
      });

      lfo.start(t0);
      lfo.stop(t0 + dur + 0.05);
      lfo.onended = () => {
        try {
          oscs.forEach(o => o.disconnect());
          lfo.disconnect();
          lfoDepth.disconnect();
          chordBus.disconnect();
          tremGain.disconnect();
          lp.disconnect();
          rv.disconnect();
        } catch (e) {}
      };

      // Легкий повітряний шелест для органічності
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 1350 * h.pitch,
        f2: 1950 * h.pitch,
        q: 1.8,
        attack: 0.08,
        dur: 0.42,
        vol: 0.06 * h.vol,
        reverb: 0.25
      });
    },

    // 9. Зміна ходу (Turn Change): тактильний зсув фішки + м'який дерев'яно-бронзовий резонанс
    turnChange(opts) {
      if (!canPlayThrottled("turnChange", 180)) return;
      const isMyTurn = !!(opts && opts.isMyTurn);
      const h = humanize();

      // Шар 1: тактильний шелест переходу ходу
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: (isMyTurn ? 950 : 720) * h.pitch + h.fShift,
        f2: (isMyTurn ? 1750 : 1250) * h.pitch,
        q: 1.9,
        attack: 0.014,
        dur: 0.095,
        vol: (isMyTurn ? 0.16 : 0.11) * h.vol,
        reverb: 0.16
      });

      // Шар 2: м'який фільтрований квінтовий акцент (більш виразний для ходу гравця)
      const root = isMyTurn ? 392 : 330;
      playFilteredTone({
        type: "triangle",
        f1: root * h.pitch,
        f2: root * 1.008 * h.pitch,
        filter: "lowpass",
        cutoff1: isMyTurn ? 1350 : 950,
        cutoff2: 520,
        attack: 0.012,
        dur: 0.22,
        vol: (isMyTurn ? 0.11 : 0.07) * h.vol,
        reverb: 0.28
      });
      if (isMyTurn) {
        playFilteredTone({
          type: "sine",
          f1: root * 1.5 * h.pitch,
          f2: root * 1.5 * h.pitch,
          filter: "lowpass",
          cutoff1: 1400,
          attack: 0.018,
          dur: 0.26,
          delay: 0.055,
          vol: 0.085 * h.vol,
          reverb: 0.30
        });
      }
    },

    // ---------- Розширені Foley-рецепти для сумісності з усіма подіями DCARD ----------

    throw() {
      const h = humanize();
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 680 * h.pitch + h.fShift,
        f2: 2400 * h.pitch,
        q: 1.6,
        attack: 0.018,
        dur: 0.13,
        vol: 0.22 * h.vol,
        reverb: 0.12
      });
      playFilteredTone({
        type: "triangle",
        f1: 280 * h.pitch,
        f2: 125 * h.pitch,
        filter: "lowpass",
        cutoff1: 520,
        attack: 0.005,
        dur: 0.075,
        vol: 0.09 * h.vol
      });
    },

    whoosh() {
      const h = humanize();
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 420 * h.pitch,
        f2: 2200 * h.pitch + h.fShift,
        q: 1.4,
        attack: 0.035,
        dur: 0.22,
        vol: 0.22 * h.vol,
        reverb: 0.2
      });
    },

    wheelTick() {
      if (!canPlayThrottled("wheelTick", 32)) return;
      const h = humanize();
      playNoise({
        color: "pink",
        filter: "bandpass",
        f1: 1950 * h.pitch + h.fShift,
        f2: 1250 * h.pitch,
        q: 2.3,
        attack: 0.004,
        dur: 0.032,
        vol: 0.14 * h.vol
      });
      playFilteredTone({
        type: "triangle",
        f1: 620 * h.pitch,
        f2: 310 * h.pitch,
        filter: "lowpass",
        cutoff1: 1100,
        attack: 0.002,
        dur: 0.025,
        vol: 0.07 * h.vol
      });
    },

    thud() {
      RECIPES.cardSlam({ heavy: false });
    },

    vaultSequence({ tier, prizeTier, position, signal, cues }) {
      // Спільний вихід дозволяє вимкнути всі заплановані шари при пропуску чи буферизації.
      const dest = ctx.createGain();
      dest.connect(dryBus);
      signal.addEventListener("abort", () => dest.disconnect(), { once: true });
      const h = humanize();
      const pitch = h.pitch * [1, 1.3, 1.13, .72, .92][tier];
      const at = (time, play, opts) => {
        if (time >= position) play({ ...opts, delay: time - position, dest });
      };

      at(cues.land, playNoise, { color: "pink", filter: "lowpass", f1: 950 + h.fShift, f2: 160, attack: .003, dur: .12, vol: .33 * h.vol });
      at(cues.land, playFilteredTone, { f1: 155 * h.pitch, f2: 51, cutoff1: 405, attack: .003, dur: .17, vol: .24 * h.vol });
      at(cues.land, playNoise, {color:"white", f1:3200, f2:410, attack:.001, dur:.035, vol:.14 * h.vol});
      for (const [time, strength] of [[cues.seat,.13], [cues.tap,.07], [cues.jump,.15]]) {
        at(time, playFilteredTone, {f1:184, f2:65, cutoff1:560, attack:.002, dur:.095, vol:strength});
        at(time, playNoise, {color:"pink", f1:1600, f2:300, attack:.002, dur:.06, vol:strength});
      }
      for (const time of [cues.pressure, cues.surge, cues.tension]) {
        at(time, playFilteredTone, {type:"sine", f1:98, f2:175, cutoff1:480, attack:.085, dur:.22, vol:.09});
        at(time, playNoise, {color:"pink", f1:340, f2:1530, q:3, attack:.09, dur:.2, vol:.1});
      }

      at(cues.latch, playNoise, { color: "white", f1: 4600 + h.fShift, f2: 1700, q: .9, attack: .001, dur: .041, vol: .32 * h.vol });
      at(cues.latch, playFilteredTone, { f1: 492 * pitch, f2: 208 * pitch, cutoff1: 1360, attack: .002, dur: .078, vol: .20 * h.vol });
      at(cues.latch, playFilteredTone, { type: "sine", f1: 1980 * pitch, cutoff1: 3400, attack: .001, dur: .098, vol: .067 * h.vol });

      at(cues.lift, playNoise, { color: "pink", f1: 370 + h.fShift, f2: 2980, q: .76, attack: .085, dur: .258, vol: .4 * h.vol });
      at(cues.lift, playNoise, { color: "white", f1: 720 * h.pitch, f2: 4850, q: 2, attack: .109, dur: .255, vol: .11 * h.vol });
      at(cues.beam, playFilteredTone, {type:"sine",f1:210,f2:1250,cutoff1:2100,attack:.025,dur:.32,vol:.075});
      at(cues.beam, playNoise, {color:"pink",f1:630,f2:4900,q:1.4,attack:.035,dur:.42,vol:.15});

      at(cues.stop, playNoise, { color: "white", f1: 1820 + h.fShift, f2: 540, attack: .002, dur: .068, vol: .14 * h.vol });
      at(cues.stop, playFilteredTone, { f1: 301 * h.pitch, f2: 116, cutoff1: 920, attack: .002, dur: .105, vol: .17 * h.vol });

      [1, 1.5, 2.01, 3.02].forEach((ratio, i) => {
        at(cues.prize, playFilteredTone, {
          type: "sine", f1: 523.25 * h.pitch * ratio, cutoff1: 2950 + h.fShift,
          attack: .008 + .012 * i, dur: .38 + .075 * prizeTier - .057 * i,
          vol: .13 * h.vol / (i + 1)
        });
      });
    },

    anvil() {
      const h = humanize();
      const echo = createEchoSend(0.052, 0.2, 2200);
      playNoise({ color: "white", filter: "highpass", f1: 3600 * h.pitch, attack: 0.002, dur: 0.065, vol: 0.22 * h.vol, dest: echo });
      playFilteredTone({ type: "triangle", f1: 1480 * h.pitch, f2: 1445 * h.pitch, filter: "bandpass", cutoff1: 2200, q: 1.5, attack: 0.002, dur: 0.42, vol: 0.15 * h.vol, dest: echo, reverb: 0.35 });
      playFilteredTone({ type: "sine", f1: 2960 * h.pitch, f2: 2920 * h.pitch, filter: "lowpass", cutoff1: 3800, attack: 0.003, dur: 0.34, delay: 0.008, vol: 0.08 * h.vol, dest: echo, reverb: 0.3 });
      playFilteredTone({ type: "triangle", f1: 175 * h.pitch, f2: 52 * h.pitch, filter: "lowpass", cutoff1: 340, attack: 0.002, dur: 0.22, vol: 0.28 * h.vol, saturate: true, dest: echo });
    },

    clang() {
      const h = humanize();
      const echo = createEchoSend(0.048, 0.22, 2400);
      playNoise({ color: "white", filter: "bandpass", f1: 4200 * h.pitch, f2: 1400 * h.pitch, q: 1.6, attack: 0.002, dur: 0.095, vol: 0.25 * h.vol, dest: echo });
      [1180, 2360, 3540].forEach((f, idx) => {
        playFilteredTone({
          type: idx === 0 ? "triangle" : "sine",
          f1: f * h.pitch,
          f2: f * 0.97 * h.pitch,
          filter: "lowpass",
          cutoff1: 4200,
          attack: 0.002,
          dur: 0.52 - idx * 0.1,
          delay: idx * 0.008,
          vol: (0.14 - idx * 0.035) * h.vol,
          dest: echo,
          reverb: 0.35
        });
      });
      playFilteredTone({ type: "triangle", f1: 140 * h.pitch, f2: 40 * h.pitch, filter: "lowpass", cutoff1: 300, attack: 0.003, dur: 0.26, vol: 0.3 * h.vol, saturate: true, dest: echo });
    },

    coins() {
      [2093, 2637, 3136, 3520, 4186].forEach((f, i) => {
        const h = humanize();
        const dl = i * 0.052;
        playNoise({ color: "white", filter: "highpass", f1: 4500 * h.pitch, attack: 0.001, dur: 0.018, delay: dl, vol: 0.05 * h.vol });
        playFilteredTone({ type: "sine", f1: f * h.pitch, f2: f * 1.008 * h.pitch, filter: "lowpass", cutoff1: 5200, attack: 0.003, dur: 0.28, delay: dl, vol: 0.075 * h.vol, reverb: 0.28 });
        playFilteredTone({ type: "triangle", f1: f * 1.5 * h.pitch, f2: f * 1.48 * h.pitch, filter: "lowpass", cutoff1: 6000, attack: 0.004, dur: 0.2, delay: dl + 0.01, vol: 0.03 * h.vol, reverb: 0.24 });
      });
    },

    poison() {
      const h = humanize();
      playNoise({ color: "white", filter: "bandpass", f1: 2800 * h.pitch, f2: 5200 * h.pitch, q: 2.4, attack: 0.04, dur: 0.65, vol: 0.11 * h.vol, reverb: 0.22 });
      playNoise({ color: "pink", filter: "bandpass", f1: 680 * h.pitch, f2: 260 * h.pitch, q: 3.2, attack: 0.05, dur: 0.42, delay: 0.14, vol: 0.12 * h.vol });
      playFilteredTone({ type: "triangle", f1: 210 * h.pitch, f2: 88 * h.pitch, filter: "lowpass", cutoff1: 480, cutoff2: 180, attack: 0.03, dur: 0.44, vol: 0.11 * h.vol, saturate: true });
    },

    water() {
      const h = humanize();
      playNoise({ color: "pink", filter: "bandpass", f1: 900 * h.pitch, f2: 2400 * h.pitch, q: 2.2, attack: 0.025, dur: 0.30, vol: 0.14 * h.vol, reverb: 0.28 });
      [740, 988, 1319, 1480].forEach((f, i) => {
        playFilteredTone({ type: "sine", f1: f * h.pitch, f2: f * 1.05 * h.pitch, filter: "lowpass", cutoff1: 2200, attack: 0.015, dur: 0.36, delay: i * 0.06, vol: 0.075 * h.vol, reverb: 0.32 });
      });
    },

    wind() {
      const h = humanize();
      playNoise({ color: "pink", filter: "bandpass", f1: 480 * h.pitch, f2: 1850 * h.pitch, q: 1.9, attack: 0.06, dur: 0.52, vol: 0.16 * h.vol, reverb: 0.28 });
      [659, 880, 1175].forEach((f, i) => {
        playFilteredTone({ type: "triangle", f1: f * h.pitch, f2: f * 1.03 * h.pitch, filter: "lowpass", cutoff1: 1400, attack: 0.05, dur: 0.42, delay: i * 0.065, vol: 0.048 * h.vol, reverb: 0.3 });
      });
    },

    bloom() {
      const h = humanize();
      playNoise({ color: "pink", filter: "bandpass", f1: 1200 * h.pitch, f2: 2400 * h.pitch, q: 1.8, attack: 0.06, dur: 0.45, vol: 0.08 * h.vol, reverb: 0.26 });
      [587, 740, 880, 1175, 1480].forEach((f, i) => {
        playFilteredTone({ type: "sine", f1: f * h.pitch, f2: f * 1.01 * h.pitch, filter: "lowpass", cutoff1: 1800, attack: 0.04, dur: 0.58, delay: i * 0.05, vol: 0.068 * h.vol, reverb: 0.32 });
      });
    },

    thunder() {
      const h = humanize();
      const echo = createEchoSend(0.058, 0.25, 1100);
      playNoise({ color: "white", filter: "bandpass", f1: 4200 * h.pitch, f2: 900 * h.pitch, q: 1.1, attack: 0.004, dur: 0.14, vol: 0.28 * h.vol, dest: echo, reverb: 0.35 });
      playNoise({ color: "brown", filter: "lowpass", f1: 460 * h.pitch, f2: 65, q: 0.75, attack: 0.025, dur: 1.35, delay: 0.04, vol: 0.38 * h.vol, dest: echo, reverb: 0.38 });
      playFilteredTone({ type: "triangle", f1: 88 * h.pitch, f2: 28 * h.pitch, filter: "lowpass", cutoff1: 220, attack: 0.02, dur: 1.15, delay: 0.04, vol: 0.34 * h.vol, saturate: true, dest: echo });
    },

    shield() {
      const h = humanize();
      const echo = createEchoSend(0.045, 0.2, 2400);
      playNoise({ color: "white", filter: "highpass", f1: 3200 * h.pitch, attack: 0.002, dur: 0.07, vol: 0.20 * h.vol, dest: echo });
      playFilteredTone({ type: "triangle", f1: 1180 * h.pitch, f2: 1120 * h.pitch, filter: "bandpass", cutoff1: 1800, q: 1.6, attack: 0.004, dur: 0.44, vol: 0.12 * h.vol, dest: echo, reverb: 0.3 });
      playFilteredTone({ type: "sine", f1: 1770 * h.pitch, f2: 1750 * h.pitch, filter: "lowpass", cutoff1: 2800, attack: 0.005, dur: 0.52, vol: 0.08 * h.vol, dest: echo, reverb: 0.3 });
      playFilteredTone({ type: "triangle", f1: 290 * h.pitch, f2: 165 * h.pitch, filter: "lowpass", cutoff1: 520, attack: 0.004, dur: 0.24, vol: 0.16 * h.vol, dest: echo });
    },

    stun() {
      const h = humanize();
      playNoise({ color: "pink", filter: "bandpass", f1: 920 * h.pitch, f2: 340 * h.pitch, q: 2.1, attack: 0.004, dur: 0.14, vol: 0.18 * h.vol });
      playFilteredTone({ type: "triangle", f1: 420 * h.pitch, f2: 145 * h.pitch, filter: "lowpass", cutoff1: 880, cutoff2: 240, attack: 0.004, dur: 0.18, vol: 0.18 * h.vol, saturate: true });
      playFilteredTone({ type: "triangle", f1: 610 * h.pitch, f2: 195 * h.pitch, filter: "lowpass", cutoff1: 1050, cutoff2: 280, attack: 0.005, dur: 0.19, delay: 0.055, vol: 0.14 * h.vol });
    },

    swap() {
      const h = humanize();
      playNoise({ color: "pink", filter: "bandpass", f1: 1100 * h.pitch, f2: 2100 * h.pitch, q: 1.8, attack: 0.015, dur: 0.14, vol: 0.14 * h.vol, reverb: 0.18 });
      [330, 495, 660].forEach((f, i) => {
        playFilteredTone({ type: "triangle", f1: f * h.pitch, f2: f * 1.18 * h.pitch, filter: "lowpass", cutoff1: 1500, attack: 0.012, dur: 0.24, delay: i * 0.055, vol: 0.085 * h.vol, reverb: 0.26 });
      });
    },

    slice() {
      const h = humanize();
      const echo = createEchoSend(0.042, 0.18, 2200);
      playNoise({ color: "white", filter: "bandpass", f1: 5200 * h.pitch, f2: 1100 * h.pitch, q: 1.6, attack: 0.004, dur: 0.18, vol: 0.26 * h.vol, dest: echo, reverb: 0.22 });
      playFilteredTone({ type: "triangle", f1: 1650 * h.pitch, f2: 680 * h.pitch, filter: "bandpass", cutoff1: 2200, q: 1.4, attack: 0.005, dur: 0.22, delay: 0.03, vol: 0.09 * h.vol, dest: echo });
      playFilteredTone({ type: "sine", f1: 130 * h.pitch, f2: 34 * h.pitch, filter: "lowpass", cutoff1: 280, attack: 0.005, dur: 0.28, delay: 0.06, vol: 0.26 * h.vol, saturate: true, dest: echo });
    },

    ice() {
      const h = humanize();
      playNoise({ color: "white", filter: "highpass", f1: 4200 * h.pitch, attack: 0.01, dur: 0.22, vol: 0.14 * h.vol, reverb: 0.3 });
      [2093, 2637, 3136, 4186].forEach((f, i) => {
        playFilteredTone({ type: "sine", f1: f * h.pitch, f2: f * 0.985 * h.pitch, filter: "lowpass", cutoff1: 5500, attack: 0.006, dur: 0.42, delay: i * 0.045, vol: 0.055 * h.vol, reverb: 0.34 });
      });
      playFilteredTone({ type: "triangle", f1: 185 * h.pitch, f2: 78 * h.pitch, filter: "lowpass", cutoff1: 380, attack: 0.006, dur: 0.24, vol: 0.14 * h.vol });
    },

    shatter() {
      const h = humanize();
      const echo = createEchoSend(0.045, 0.2, 2800);
      playNoise({ color: "white", filter: "bandpass", f1: 5400 * h.pitch, f2: 1400 * h.pitch, q: 1.4, attack: 0.002, dur: 0.20, vol: 0.28 * h.vol, dest: echo, reverb: 0.28 });
      [3520, 2794, 4186].forEach((f, i) => {
        playFilteredTone({ type: "triangle", f1: f * h.pitch, f2: f * 0.65 * h.pitch, filter: "highpass", cutoff1: 1600, attack: 0.002, dur: 0.13, delay: i * 0.026, vol: 0.055 * h.vol, dest: echo });
      });
      playNoise({ color: "brown", filter: "lowpass", f1: 320 * h.pitch, attack: 0.003, dur: 0.14, vol: 0.18 * h.vol, dest: echo });
    },

    win() {
      const h = humanize();
      playNoise({ color: "pink", filter: "bandpass", f1: 1400, f2: 2600, q: 1.5, attack: 0.05, dur: 0.4, vol: 0.08 * h.vol, reverb: 0.3 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playFilteredTone({ type: "triangle", f1: f * h.pitch, f2: f * 1.004 * h.pitch, filter: "lowpass", cutoff1: 2200, attack: 0.025, dur: 0.56, delay: i * 0.11, vol: 0.12 * h.vol, reverb: 0.36 });
        playFilteredTone({ type: "sine", f1: f * 2 * h.pitch, f2: f * 2 * h.pitch, filter: "lowpass", cutoff1: 3200, attack: 0.03, dur: 0.42, delay: i * 0.11 + 0.01, vol: 0.04 * h.vol, reverb: 0.32 });
      });
    },

    lose() {
      const h = humanize();
      playNoise({ color: "brown", filter: "lowpass", f1: 320, f2: 110, attack: 0.04, dur: 0.7, vol: 0.18 * h.vol, reverb: 0.3 });
      [392, 330, 261.63, 196].forEach((f, i) => {
        playFilteredTone({ type: "triangle", f1: f * h.pitch, f2: f * 0.92 * h.pitch, filter: "lowpass", cutoff1: 900, cutoff2: 340, attack: 0.03, dur: 0.52, delay: i * 0.14, vol: 0.11 * h.vol, saturate: true, reverb: 0.34 });
      });
    },

    draftIntro() {
      RECIPES.cardShuffle({ count: 5 });
      const h = humanize();
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        playFilteredTone({ type: "triangle", f1: f * h.pitch, f2: f * 1.005 * h.pitch, filter: "lowpass", cutoff1: 1800, attack: 0.04, dur: 0.55, delay: i * 0.065, vol: 0.075 * h.vol, reverb: 0.34 });
      });
    },

    draftDeal(opts) {
      const step = Number(opts && opts.intensity) || 0;
      const h = humanize();
      playNoise({ color: "pink", filter: "bandpass", f1: (1100 + step * 180) * h.pitch, f2: (2200 + step * 240) * h.pitch, q: 1.8, attack: 0.014, dur: 0.10, vol: 0.20 * h.vol, reverb: 0.14 });
      playFilteredTone({ type: "triangle", f1: (480 + step * 85) * h.pitch, f2: (680 + step * 100) * h.pitch, filter: "lowpass", cutoff1: 1500, attack: 0.01, dur: 0.14, delay: 0.025, vol: 0.065 * h.vol, reverb: 0.22 });
    },

    draftPick() {
      RECIPES.cardPickup();
      const h = humanize();
      playFilteredTone({ type: "triangle", f1: 784 * h.pitch, f2: 1047 * h.pitch, filter: "lowpass", cutoff1: 2000, attack: 0.01, dur: 0.20, vol: 0.095 * h.vol, reverb: 0.26 });
    },

    draftPass() {
      RECIPES.cardFlip();
      const h = humanize();
      playFilteredTone({ type: "triangle", f1: 440 * h.pitch, f2: 294 * h.pitch, filter: "lowpass", cutoff1: 1100, attack: 0.012, dur: 0.16, delay: 0.02, vol: 0.07 * h.vol, reverb: 0.2 });
    },

    draftBurn() {
      const h = humanize();
      playNoise({ color: "pink", filter: "bandpass", f1: 2400 * h.pitch, f2: 420 * h.pitch, q: 1.2, attack: 0.01, dur: 0.28, vol: 0.20 * h.vol, reverb: 0.22 });
      playFilteredTone({ type: "triangle", f1: 190 * h.pitch, f2: 72 * h.pitch, filter: "lowpass", cutoff1: 480, attack: 0.008, dur: 0.24, vol: 0.12 * h.vol, saturate: true });
    },

    draftDone() {
      const h = humanize();
      [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) => {
        playFilteredTone({ type: "triangle", f1: f * h.pitch, f2: f * 1.006 * h.pitch, filter: "lowpass", cutoff1: 2200, attack: 0.02, dur: 0.58, delay: i * 0.055, vol: 0.085 * h.vol, reverb: 0.34 });
      });
    },

    tartarus() {
      const h = humanize();
      const echo = createEchoSend(0.055, 0.25, 950);
      playNoise({ color: "pink", filter: "bandpass", f1: 3200 * h.pitch, f2: 680 * h.pitch, q: 1.5, attack: 0.006, dur: 0.22, vol: 0.24 * h.vol, dest: echo, reverb: 0.3 });
      playFilteredTone({ type: "triangle", f1: 165 * h.pitch, f2: 48 * h.pitch, filter: "lowpass", cutoff1: 360, attack: 0.006, dur: 0.30, vol: 0.28 * h.vol, saturate: true, dest: echo });
      playFilteredTone({ type: "sine", f1: 92 * h.pitch, f2: 32 * h.pitch, filter: "lowpass", cutoff1: 220, attack: 0.015, dur: 0.65, delay: 0.20, vol: 0.36 * h.vol, saturate: true, dest: echo });
      playNoise({ color: "brown", filter: "lowpass", f1: 320 * h.pitch, f2: 52, attack: 0.04, dur: 2.1, delay: 0.08, vol: 0.28 * h.vol, dest: echo, reverb: 0.38 });
      playFilteredTone({ type: "triangle", f1: 62 * h.pitch, f2: 30 * h.pitch, filter: "lowpass", cutoff1: 180, attack: 0.08, dur: 2.2, delay: 0.06, vol: 0.24 * h.vol, saturate: true, dest: echo });
    },

    // Звук віяла. П'ять нот спільної пентатоніки меню.
    relicTone({index=0}) {
      if (!canPlayThrottled("relicTone",65)) return;
      const pitch=[293.66,349.23,440,523.25,587.33][index] || 293.66;
      playNoise({color:"brown",filter:"bandpass",f1:750,f2:190,attack:.005,dur:.075,vol:.13});
      [1,2,3.01].forEach((ratio,i)=>playFilteredTone({
        type:i?"sine":"triangle",f1:pitch*ratio,f2:pitch*ratio*.997,
        cutoff1:2300,filter:"lowpass",attack:.009,dur:.75-i*.16,
        delay:i*.012,vol:.09/(1+i*2),reverb:.22
      }));
    },
    gates() {
      if (!canPlayThrottled("gates",150)) return;
      playNoise({color:"brown",filter:"lowpass",f1:630,f2:100,attack:.015,dur:.42,vol:.24});
      [110,164.81,220].forEach((f,i)=>playFilteredTone({
        type:"triangle",f1:f*1.04,f2:f,filter:"lowpass",cutoff1:1100,
        attack:.025,delay:i*.047,dur:.78,vol:.10,reverb:.23
      }));
    },
    bell() {
      const h = humanize();
      const echo = createEchoSend(0.05, 0.22, 2600);
      playNoise({ color: "white", filter: "highpass", f1: 4200 * h.pitch, attack: 0.001, dur: 0.016, vol: 0.08 * h.vol, dest: echo });
      [[1, 0.14], [2.76, 0.065], [5.4, 0.03]].forEach(([m, g]) => {
        playFilteredTone({
          type: "sine",
          f1: 1568 * m * h.pitch,
          f2: 1564 * m * h.pitch,
          filter: "lowpass",
          cutoff1: 6800,
          attack: 0.003,
          dur: 1.5,
          vol: g * h.vol,
          dest: echo,
          reverb: 0.36
        });
      });
    }
  };

  // Аліаси для зручності
  RECIPES.hit = RECIPES.damage;
  RECIPES.impact = RECIPES.damage;
  RECIPES.buff = RECIPES.heal;

  // ---------- Авто-розблокування AudioContext та глобальна делегація UI ----------

  function unlock() {
    const c = ensureContext();
    if (!c) return false;
    if (c.state === "suspended") {
      try { c.resume(); } catch (e) {}
    }
    unlocked = true;
    loadSamples();
    return true;
  }

  function installAutoUnlock() {
    if (typeof document === "undefined") return;
    const onGesture = () => {
      unlock();
      if (ctx && ctx.state === "running") {
        document.removeEventListener("pointerdown", onGesture, true);
        document.removeEventListener("keydown", onGesture, true);
        document.removeEventListener("touchstart", onGesture, true);
        document.removeEventListener("click", onGesture, true);
      }
    };
    document.addEventListener("pointerdown", onGesture, true);
    document.addEventListener("keydown", onGesture, true);
    document.addEventListener("touchstart", onGesture, true);
    document.addEventListener("click", onGesture, true);
  }

  const UI_BTN_SELECTOR = [
    "button",
    "[role='button']",
    ".icon-btn",
    ".gm-btn",
    ".mkt-btn",
    ".mkt-tab",
    ".tab-btn",
    ".mode-card",
    ".arena-card",
    ".cmp-node",
    ".em-btn",
    ".codex-tab",
    ".glory-claim-btn",
    ".net-btn",
    ".reforge-btn",
    ".set-pill",
    ".set-seg-btn",
    ".prof-tab"
  ].join(",");

  function findInteractiveButton(target) {
    if (!target || typeof target.closest !== "function") return null;
    if (target.closest(".card, .ol-relic, .ol-play")) return null; // У карт власні Foley-події
    const btn = target.closest(UI_BTN_SELECTOR);
    if (!btn) return null;
    if (btn.disabled || btn.classList.contains("disabled") || btn.getAttribute("aria-disabled") === "true") {
      return null;
    }
    return btn;
  }

  function bindUIEvents() {
    if (uiBound || typeof document === "undefined") return;
    uiBound = true;
    document.addEventListener("click", (ev) => {
      const btn = findInteractiveButton(ev.target);
      if (!btn) return;
      unlock();
      if (isAudible()) {
        SoundEngine.play(btn.matches("[role=tab],nav button,[data-stab],[data-cat],[data-mtab],[data-ntab],[data-pwtab]") ?
          "uiTab" : btn.matches('[id*="close"],[class*="close"],[data-home]') ? "uiBack" : "uiClick");
      }
    }, true);
  }

  // ---------- Публічний API ----------

  const SoundEngine = {
    unlock,

    play(name, opts) {
      if (name === "init") {
        unlock();
        return;
      }
      if (name==="uiHover" || name==="cardHover" || name==="cardPickup" || !isAudible()) return;
      const c = ensureContext();
      // Не накопичуємо звуки, доки системний аудіогодинник зупинено.
      if (!c || c.state !== "running") return;
      if (Object.prototype.hasOwnProperty.call(menuCues,name)) return menuFeedback(menuCues[name]);
      if (name==="throw" || name==="swap") {
        if (performance.now()-lastMenuSound<120) return;
        if (!document.body.classList.contains("in-active-match") || document.body.classList.contains("settings-open"))
          return menuFeedback(menuCues.uiTab);
      }
      const fn = RECIPES[name];
      const cue = Object.prototype.hasOwnProperty.call(cues,name) ? cues[name] : null;
      const contact=name==="cardSlam" || name==="cardFlip";
      if (cue || contact || name==="cardMotif") {
        if (name==="cardMove" && !canPlayThrottled(name,105)) return;
        const match=typeof gameId==="undefined"?null:gameId;
        const playRecorded=()=>{
          if (c.state !== "running" || !isAudible() || (match!==null && match!==gameId)) return;
          if (contact) return cardContact(name==="cardSlam");
          if (cue) {
            if (samples[cue[0]]) clip(cue[0],cue[1],cue[2]??.28);
            else if (fn) fn(opts||{});
            if (name==="matchStart") {
              const [intro,pitch,tail]=arenas[opts?.arena] || arenas.classic;
              clip(intro,pitch,.22,.13);
              clip(tail,1,.15,.51);
            }
            if (name==="win") clip("horn",1.24,.16,.13);
            if (name==="coins") clip("coin",1.23,.09,.12);
          } else if (Object.keys(samples).length) playMotif(opts);
          else RECIPES.forgeStrike({material:opts.heal?"leaf":"stone"});
        };
        loadSamples().then(playRecorded);
        return;
      }
      if (typeof fn === "function") {
        fn(opts || {});
      }
    },

    setMuted(val) {
      muted = !!val;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : masterVolume * 0.92, ctx.currentTime, 0.015);
      }
    },

    isMuted() {
      return muted;
    },

    toggleMute() {
      SoundEngine.setMuted(!muted);
      return muted;
    },

    setMasterVolume(vol) {
      const v = Number(vol);
      if (!Number.isFinite(v)) return;
      masterVolume = clamp(v, 0, 1);
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : masterVolume * 0.92, ctx.currentTime, 0.015);
      }
    },

    getMasterVolume() {
      return masterVolume;
    },

    getContext() {
      return ensureContext();
    },

    getCompressor() {
      ensureContext();
      return compressor;
    },

    getReverb() {
      ensureContext();
      return reverbNode;
    },

    bindUIEvents
  };

  installAutoUnlock();
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bindUIEvents, { once: true });
    } else {
      bindUIEvents();
    }
  }

  global.SoundEngine = SoundEngine;
  global.DCARD_SOUND = SoundEngine;
})(typeof window !== "undefined" ? window : globalThis);
