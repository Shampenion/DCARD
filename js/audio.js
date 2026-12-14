// ==========================================
// DCARD V75 — АУДІО-РУШІЙ ТА САУНДТРЕК (js/audio.js)
// Делегує всі SFX процедурному модулю SoundEngine (Foley) та керує музикою
// ==========================================

function snd(t, v) {
  if (!window.SoundEngine) return;
  if (typeof mute !== "undefined") SoundEngine.setMuted(!!mute);
  if (typeof VOL !== "undefined" && VOL && typeof VOL.s === "number") {
    SoundEngine.setMasterVolume(VOL.s);
  }
  if (t === "init") {
    SoundEngine.unlock();
    AC = SoundEngine.getContext();
    window.AC = AC;
    return;
  }
  if (mute || document.hidden || (typeof VOL !== "undefined" && VOL.s <= 0.005)) return;
  const opts = (v !== undefined && v !== null && typeof v === "object")
    ? v
    : (v !== undefined ? { intensity: v } : undefined);
  SoundEngine.play(t, opts);
}

function setVol() {
  if (window.SoundEngine) {
    SoundEngine.setMuted(!!mute);
    if (typeof VOL !== "undefined" && VOL && typeof VOL.s === "number") {
      SoundEngine.setMasterVolume(VOL.s);
    }
  }
  if (MU && MU.mg) {
    const target = mute ? 0 : (VOL ? VOL.m : 0.5) * 0.3;
    if (AC && AC.currentTime) {
      MU.mg.gain.setTargetAtTime(target, AC.currentTime, 0.02);
    } else {
      MU.mg.gain.value = target;
    }
  }
}

function musicStart() {
  snd("init");
  if (!window.SoundEngine) return;
  const ctx = SoundEngine.getContext();
  const comp = SoundEngine.getCompressor();
  const rev = SoundEngine.getReverb();
  if (!ctx || !comp || MU) return;
  AC = ctx;
  window.AC = ctx;

  const mg = ctx.createGain();
  mg.gain.value = mute ? 0 : VOL.m * 0.3;
  mg.connect(comp);
  if (rev) {
    const mRev = ctx.createGain();
    mRev.gain.value = 0.25;
    mg.connect(mRev);
    mRev.connect(rev);
  }
  MU = { mg, tense: false };

  // Ре мінор з відкритими квінтами й низьким педальним тоном.
  const prog = [
    [146.83, 220, 349.23],
    [116.54, 174.61, 293.66],
    [130.81, 196, 329.63],
    [110, 164.81, 293.66]
  ];

  const voice = (f, ty, vol, atk, dur, fq) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(), t0 = ctx.currentTime;
    o.type = ty;
    o.frequency.value = f;
    fl.type = "lowpass";
    fl.frequency.value = fq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    o.connect(fl);
    fl.connect(g);
    g.connect(mg);
    o.onended = () => { try { o.disconnect(); fl.disconnect(); g.disconnect(); } catch (e) {} };
    o.start(t0);
    o.stop(t0 + dur + 0.1);
  };

  const kick = () => {
    const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), t0 = ctx.currentTime;
    o.type = "triangle";
    o.frequency.setValueAtTime(92, t0);
    o.frequency.exponentialRampToValueAtTime(42, t0 + 0.14);
    fl.type = "lowpass";
    fl.frequency.setValueAtTime(220, t0);
    g.gain.setValueAtTime(0.45, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
    o.connect(fl);
    fl.connect(g);
    g.connect(mg);
    o.onended = () => { try { o.disconnect(); fl.disconnect(); g.disconnect(); } catch (e) {} };
    o.start(t0);
    o.stop(t0 + 0.22);
  };

  let ci = 0, st = 0;
  const tick = () => {
    if (!MU) return;
    if (document.hidden || mute || VOL.m <= 0.005 || (ctx && ctx.state === "suspended")) {
      MU._tm = setTimeout(tick, 650);
      return;
    }
    const lobby = document.getElementById("ov").style.display !== "none";
    const ch = prog[ci], tn = !lobby && MU.tense;
    if (st % 8 === 0) {
      ch.forEach((f, k) => voice(f, k ? "triangle" : "sine", 0.07, 0.8, 4.2, 1800));
      voice(ch[0] / 2, "sine", 0.12, 0.3, 4.0, 380);
      voice(73.42, "triangle", 0.052, 0.55, 4.6, 290);
    }
    if (!lobby || st % 2 === 0) voice(ch[[0,1,2,1,1,0,2,1][st%8]] * 2, "triangle", 0.045, 0.03, 1.7, 1650);
    if (st % 8 === 6) voice(ch[2] * 4, "triangle", 0.028, 0.02, 1.6, 4000);
    if (tn && st % 2 === 0) kick();
    if (++st % 8 === 0) ci = (ci + 1) % prog.length;
    MU._tm = setTimeout(tick, tn ? 310 : lobby ? 570 : 460);
  };
  tick();
}

const WHEEL_PX = 46; // пікселів свайпу на одну карту у віялі (тільки для телефону)
const isDesktopHand = () => matchMedia("(min-width: 768px)").matches;

function bell() {
  snd("bell");
}
