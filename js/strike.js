// Удар Олімпу. Усі фази, звук та ефекти відраховуються від одного старту.
(function () {
  "use strict";

  const IMPACT = 420, SEAT = 500, REST = 650, TAP = 1130, JUMP = 1720;
  const OPEN = 2000, BEAM = 2050, STOP = 2140, EXIT = 2160, RISE = 2350;
  const GONE = 2550, DETAIL = 2580, STILL = 2870, REVEAL = 3200;
  const cues = {
    land: IMPACT / 1000, seat: SEAT / 1000, pressure: .9, tap: TAP / 1000,
    surge: 1.48, jump: JUMP / 1000, tension: 1.78, latch: OPEN / 1000,
    lift: OPEN / 1000, beam: BEAM / 1000, stop: STOP / 1000, prize: DETAIL / 1000
  };
  const clamp = n => Math.max(0, Math.min(1, n));
  const progress = (t, from, to) => clamp((t - from) / (to - from));
  const out = n => 1 - (1 - n) ** 3;
  const mix = (a, b, p) => a + (b - a) * p;
  const TAU = 2 * Math.PI;
  const sprites = new Map();

  function sprite(color) {
    if (!sprites.has(color)) {
      const img = document.createElement("canvas");
      img.width = img.height = 96;
      const c = img.getContext("2d");
      const glow = c.createRadialGradient(48,48,0,48,48,48);
      glow.addColorStop(0,"#ffffec");
      glow.addColorStop(.12,color);
      glow.addColorStop(.43,color + "66");
      glow.addColorStop(1,color + "00");
      c.fillStyle = glow;
      c.fillRect(0,0,96,96);
      sprites.set(color,img);
    }
    return sprites.get(color);
  }

  // Різьблення п'єдесталу готується один раз, у кадрі змінюється лише прозорість.
  let seal;
  function pedestal() {
    if (seal) return seal;
    seal = document.createElement("canvas");
    seal.width = 960;
    seal.height = 234;
    const c = seal.getContext("2d");
    c.translate(480,117);
    c.scale(1,.24);
    const bg = c.createRadialGradient(0,0,0,0,0,476);
    bg.addColorStop(0,"#050508");
    bg.addColorStop(.72,"#341f1a");
    bg.addColorStop(.95,"#20181d");
    bg.addColorStop(1,"#0a0a0a00");
    c.fillStyle = bg;
    c.fillRect(-480,-480,960,960);
    c.save();
    c.beginPath();
    c.arc(0,0,458,0,TAU);
    c.clip();
    function polish(colors) {
      const g = c.createLinearGradient(-432,-100,432,100);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    }
    c.fillStyle = polish(["#524456","#191522","#362631","#191320","#191621","#604239","#18141d","#383249"]);
    c.fillRect(-480,-480,960,960);
    for(let i=0;i<940;i++){
      c.strokeStyle = i%3 ? "#08051030" : "#e5ccb915";
      c.lineWidth = 1.3;
      c.beginPath();
      c.arc(0,0,i*.49,i*2.4,i*2.4+1.4);
      c.stroke();
    }
    c.restore();
    const gold = polish(["#87522b","#fff4c9","#b5793c","#653a21","#d09a52","#fff2ba","#9c5925","#ffe8a7","#7e492b"]);
    c.shadowColor = "#000b";
    c.shadowOffsetY = 1.4;
    c.shadowBlur = 1;
    for (const radius of [305,348,360,430,440,458]) {
      c.strokeStyle = gold;
      c.lineWidth = radius === 440 ? 6 : 3;
      c.beginPath();
      c.arc(0,0,radius,0,TAU);
      c.stroke();
    }
    c.strokeStyle = gold;
    c.beginPath();
    c.lineWidth = 6;
    for (let i = 0; i < 40; i++) {
      c.rotate(TAU/40);
      if (i%5) {
        c.moveTo(-31,374); c.lineTo(22,374); c.lineTo(22,414);
        c.lineTo(-16,414); c.lineTo(-16,392); c.lineTo(4,392);
      } else {
        c.moveTo(-20,396); c.lineTo(0,365); c.lineTo(20,396); c.lineTo(0,425); c.closePath();
      }
    }
    c.setTransform(1,0,0,.24,480,117);
    c.stroke();
    return seal;
  }

  const pulse = (t, start, end) => Math.sin(Math.PI * progress(t, start, end));
  const arc = p => 4 * p * (1 - p);
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  function poseAt(t, model, view) {
    const fall = clamp(t / IMPACT);
    const seat = progress(t, IMPACT, SEAT);
    const rock = pulse(t, SEAT, REST);
    const tap = arc(progress(t, 965, TAP));
    const hop = arc(progress(t, 1540, JUMP));
    const recoil = arc(progress(t, OPEN, EXIT));
    const lift = (hop * .039 + recoil * .055) * model.height * view.scale;
    const leave = progress(t, EXIT, GONE);
    const drop = view.distance * (1 - .46 * fall - .54 * fall * fall);
    const pitch = (8 + 4 * (1 - fall)) * (1 - seat * seat) + 1.18 * rock + 2.2 * tap;
    const opening = progress(t, OPEN, STOP);
    const angle = 101 * Math.sin(opening * Math.PI / 2) - 6 * out(progress(t, STOP, 2230))
      + .95 * tap + 1.65 * hop + .75 * pulse(t, 1770, OPEN);
    const power = .34 * progress(t, REST, 930) + .25 * progress(t, 1160, 1780)
      + .45 * pulse(t, 900, TAP) + .58 * pulse(t, 1450, JUMP) + .54 * progress(t, 1730, 1980);
    return {
      fall, lift, leave, pitch:pitch * Math.PI/180, angle:angle * Math.PI/180,
      yaw:.44 + .31 * (1 - fall) ** 2,
      offset:2 * (drop + lift - view.height * 1.12 * leave * leave) / view.height,
      release:out(progress(t, OPEN - 26, OPEN + 78)),
      wave:mix(-.3, 3.9, progress(t, 1320, 1730)),
      power:power * (1 - progress(t, OPEN, STOP)),
      flash:progress(t, OPEN, BEAM) * (1 - progress(t, EXIT, GONE))
    };
  }

  function effects(canvas, rarity, tier, lite) {
    const ctx = canvas.getContext("2d");
    const hue = rarity.bright;
    const light = sprite(hue);
    let painted = false;
    function glow(img, x, y, rx, ry, alpha) {
      ctx.globalAlpha = clamp(alpha);
      ctx.drawImage(img, x-rx, y-ry, 2*rx, 2*ry);
    }
    function beam(t, view, pose) {
      const s = view.scale;
      const y = view.mouth - pose.lift + (view.floor - view.mouth) * out(progress(t, EXIT, 2460));
      const length = (y + 60) * out(progress(t, BEAM, 2250));
      const fade = 1 - progress(t, 2440, 2980);
      const width = s * (.12 + .38 * out(progress(t, BEAM, 2220)) + .42 * progress(t, EXIT, 2650));
      ctx.save();
      ctx.translate(view.width/2, y);
      // Промені згасають біля вістря та по краях, усі сходяться в отворі.
      const rays = lite ? 5 : 16;
      for (let i=0; i<rays; i++) {
        const d = (i%2 ? -1 : 1) * (i+1) / rays;
        const reach = out(progress(t, BEAM + i*5, 2260 + i*6));
        const tip = (y + 90) * reach;
        if (!tip) continue;
        const x = d * s * (1.47 + .32*Math.sin(i*13)) * reach;
        const spread = s * (.017 + (i%4)*.024);
        const streak = ctx.createLinearGradient(0,0,0,-tip);
        streak.addColorStop(0, "#fffde2");
        streak.addColorStop(.35, i%3 ? hue : "#fff6c8");
        streak.addColorStop(1, hue+"00");
        ctx.beginPath();
        ctx.moveTo(d * width * .36, 0);
        ctx.lineTo(x - spread, -tip);
        ctx.lineTo(x + spread, -tip);
        ctx.closePath();
        ctx.fillStyle = streak;
        ctx.globalAlpha = (.24 + .18 * Math.cos(i*13 + t*.014)) * fade * fade;
        ctx.fill();
      }
      if (length > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-width*.4,0);
        ctx.lineTo(-width,-length);
        ctx.lineTo(width,-length);
        ctx.lineTo(width*.4,0);
        ctx.closePath();
        ctx.clip();
        const shaft = ctx.createLinearGradient(-width,0,width,0);
        shaft.addColorStop(0,hue+"00");
        shaft.addColorStop(.23,hue+"55");
        shaft.addColorStop(.45,hue+"cc");
        shaft.addColorStop(.5,"#fffee4");
        shaft.addColorStop(.55,hue+"cc");
        shaft.addColorStop(.77,hue+"55");
        shaft.addColorStop(1,hue+"00");
        ctx.globalAlpha = fade;
        ctx.fillStyle = shaft;
        ctx.fillRect(-width, -length, width*2, length);
        ctx.restore();
        glow(light,0,-length,width*.9,s*.52,fade*.76);
        glow(light,0,0,s*1.45,s*.33,.85*fade);
        if (!lite) {
          glow(light,0,-length*.48,s*1.65,length*.85,.56*fade);
          glow(light,0,0,s*1.95,s*.88,.44*fade);
        }
      }
      ctx.restore();
    }
    return (t, view, pose) => {
      if (painted) ctx.clearRect(0,0,view.width,view.height);
      painted = t >= IMPACT && t < 3050;
      if (!painted) return;
      if (t >= BEAM) beam(t,view,pose);
      if (t >= RISE && !lite) {
        glow(light,view.width/2,view.target,view.scale*1.5,view.scale*.62,.78*pulse(t,2440,2710));
      }
    };
  }

  function play(ov, result, opts, finish) {
    const {caseDef,dropRarityKey}=result;
    const rarity=DCARD_MARKET.RARITY_BY_KEY[dropRarityKey];
    const shake = document.body.matches(".no-shake,.gfx-no-particles") ? 0 : 7;
    const frameMs=window.FrameLimiter?.getFrameMs() || 1000/60;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const lifetime=new AbortController();
    const audio=new AbortController();
    const listen=(el,event,fn,capture=false)=>el.addEventListener(event,fn,{signal:lifetime.signal,capture});
    const get=s=>ov.querySelector(s);
    const scene = get(".vault-scene"), stage = get(".vault-stage"), dim = get(".vault-veil");
    const base = get(".vault-pedestal"), layer = get(".vault-particles");
    const reflection = get(".vault-reflection"), shadow = get(".vault-shadow");
    const lite = document.body.matches(".perf-vfx-reduced,.perf-no-blur,.gfx-no-glow,.gfx-no-particles");
    const glint = get(".vault-glint"), artPreview = get(".vault-artwork");
    const prize=get(".vault-prize"), art=get(".vault-item"), panel=get(".vault-details");
    const skip=get("#btn-co-skip"), close=get("#btn-co-claim"), equip=get("#btn-co-equip");
    const hooks = name => {
      try { opts[name]?.(result); } catch (e) { console.error(e); }
    };
    const feet = Array.from({length:4},()=>shadow.appendChild(document.createElement("i")));
    function ground(pose) {
      const s = view.scale, cy = Math.cos(pose.yaw), sy = Math.sin(pose.yaw);
      const air = clamp((1-pose.fall)*4+pose.lift/s*4);
      const spread = 1+.48*air;
      shadow.style.transform = "translate(-50%,-50%) scale("+spread+")";
      shadow.style.opacity = (1-.83*air)*(1-clamp(pose.leave*2.5));
      feet.forEach((foot,i)=>{
        const x = (i%2 ? 1 : -1)*(model.width/2-.25), y = i<2 ? -.88 : .88;
        const depth = x*sy-y*cy, k = s/(1-.96*depth/11)/spread;
        const h = clamp((y-model.foot)*pose.pitch*4+air);
        foot.style.opacity = 1-h;
        foot.style.transform = "translate(-50%,-50%) translate("+((x*cy+y*sy)*k)+"px,"+(.28*depth*k)+"px) rotate(7deg) scale("+(1+h)+")";
      });
    }
    let model, renderer, view, fx;
    let frame = 0, started = null, previous = -1, lastStep = -1;
    let finished = false, closed = false;

    function setPhase(name) { ov.dataset.phase = name; }
    function measure() {
      if (!renderer || finished) return;
      const width = ov.clientWidth, height = ov.clientHeight;
      const floor = base.offsetTop;
      const scale = Math.min(base.offsetWidth / 6.1, height * .155);
      const mouth = floor - scale * (model.hinge[2] - model.bottom) * .96;
      const target = prize.offsetTop + art.offsetTop + art.offsetHeight/2;
      const ratio = Math.min(devicePixelRatio || 1, lite ? 1 : 1.7, Math.sqrt(2200000 / (width*height)));
      view = {width, height, floor, scale, mouth, target, distance:floor + scale * .88};
      for(const foot of feet) {
        foot.style.width = scale*.84+"px";
        foot.style.height = scale*.27+"px";
      }
      renderer.resize(width, height, floor, scale, ratio);
      layer.width = Math.round(width*ratio);
      layer.height = Math.round(height*ratio);
      const ctx = layer.getContext("2d");
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.globalCompositeOperation = "lighter";
    }
    function reveal(skipped) {
      if(finished || closed)return;
      finished=true;
      cancelAnimationFrame(frame);
      if(skipped) {
        audio.abort();
        hooks("onSkip");
      }
      setPhase("reveal");
      dim.style.opacity = "1";
      scene.style.opacity = ".16";
      scene.style.transform = "none";
      renderer?.release();
      renderer = null;
      skip.hidden=true;
      glint.style.opacity="0";
      artPreview.classList.remove("vault-silhouette");
      art.style.transform=panel.style.transform="none";
      prize.style.opacity=art.style.opacity=panel.style.opacity="1";
      prize.inert=false;
      prize.removeAttribute("aria-hidden");
      ov.setAttribute("aria-labelledby","vault-name");
      close.focus({preventScroll:true});
      // Звільняємо великі буфери ще до вибору дії на картці.
      layer.width = layer.height = 1;
      fx = null;
      hooks("onReveal");
    }
    function done(equipped) {
      if(!finished || closed)return;
      closed=true;
      lifetime.abort();
      audio.abort();
      finish(equipped);
      hooks("onComplete");
    }
    function render(t) {
      if (closed || finished) return;
      if (previous < IMPACT && t >= IMPACT) {
        setPhase("impact");
        hooks("onImpact");
      }
      if (previous < REST && t >= REST) setPhase("charge");
      if (previous < OPEN && t >= OPEN) setPhase("breach");
      if (previous < RISE && t >= RISE) {
        setPhase("rise");
        artPreview.classList.add("vault-silhouette");
      }
      if (previous < DETAIL && t >= DETAIL) artPreview.classList.remove("vault-silhouette");
      if (t >= REVEAL) return reveal(false);
      previous = t;
      const pose = poseAt(t, model, view);
      const jolt = progress(t, IMPACT, IMPACT + 128);
      const kick = shake * Math.sin(TAU * jolt) * (1 - jolt) ** 2;
      scene.style.transform = "translateY(" + kick + "px)";
      const blend = progress(t,1320,1730);
      dim.style.opacity = blend;
      reflection.style.opacity = (lite ? .23 : .57) * Math.max(pose.power,pose.flash,
        progress(t,BEAM,EXIT)*(1-progress(t,2440,2980)));
      reflection.firstElementChild.style.opacity = blend;
      ground(pose);
      renderer.draw(model,pose,t,lite);
      fx(t,view,pose);
      if (t >= RISE) {
        const lift = progress(t, RISE, STILL);
        const rise = out(lift);
        const offset = (view.mouth - view.target + view.scale*.23) * (1 - rise);
        art.style.transform = "translateY(" + offset + "px) scale(" + mix(.56, 1, rise) + ")";
        art.style.opacity = progress(t, RISE, 2510) * (.84 + .16 * progress(t, DETAIL, 2690));
        glint.style.opacity = .46 * pulse(t, RISE, STILL);
        scene.style.opacity = 1 - .84 * progress(t, 2590, 3040);
        panel.style.opacity = progress(t, STILL, REVEAL);
        panel.style.transform = "translateY(" + 10 * (1-out(progress(t,STILL,REVEAL))) + "px)";
      }
    }
    function tick(now) {
      if(started===null) {
        started=now;
        if(typeof snd==="function")snd("vaultSequence",{
          tier:caseDef.idx,prizeTier:rarity.idx,position:0,signal:audio.signal,
          cues
        });
      }
      const t=now-started, step=Math.floor((t+.75)/frameMs);
      if(step!==lastStep || t>=REVEAL) {
        lastStep=step;
        render(t);
      }
      if(!finished && !closed)frame=requestAnimationFrame(tick);
    }

    listen(ov,"click",e=>{
      if(!finished)reveal(true);
      else if(e.target.closest("#btn-co-equip"))done(true);
      else if(e.target.closest("#btn-co-claim"))done(false);
    });
    listen(window,"keydown",e=>{
      if(e.key==="Tab"){
        e.preventDefault();
        const target=!finished?skip:document.activeElement===close?equip:close;
        target.focus({preventScroll:true});
      } else if(e.key==="Escape" || ((!finished || e.repeat) && (e.key===" " || e.key==="Enter"))){
        e.preventDefault();
        if(!e.repeat) finished ? done(false) : reveal(true);
      }
      e.stopPropagation();
    },true);
    listen(reduced,"change",()=>{ if(reduced.matches)reveal(true); });
    listen(window,"resize",()=>{if(!finished)measure();});
    setPhase("loading");
    skip.focus({preventScroll:true});
    hooks("onStart");
    if(finished)return;
    if(reduced.matches) {
      reveal(false);
      prize.animate?.([{opacity:0},{opacity:1}],{duration:90});
      return;
    }
    if (!base.getContext("2d") || !layer.getContext("2d")) return reveal(false);
    base.getContext("2d").drawImage(pedestal(), 0, 0);
    DCARD_VAULT.prepare(caseDef.key).then(asset => {
      if (finished || closed) return;
      if (!asset) return reveal(false);
      model = asset;
      renderer = DCARD_VAULT.attach(stage, model, rgb(caseDef.color), rgb(rarity.color));
      if (!renderer) return reveal(false);
      listen(renderer.canvas, "webglcontextlost", () => reveal(true));
      fx = effects(layer, rarity, caseDef.idx, lite);
      measure();
      renderer.draw(model, poseAt(0, model, view));
      frame = requestAnimationFrame(() => {
        setPhase("descent");
        frame = requestAnimationFrame(tick);
      });
    }).catch(error => {
      console.warn("Помилка показу скрині", error);
      reveal(false);
    });
  }
  window.DCARD_STRIKE = {play};
})();
