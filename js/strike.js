// Удар Олімпу. Усі фази, звук та ефекти відраховуються від одного старту.
(function () {
  "use strict";

  const TIERS = {
    common:    { beam: .10, sparks: 28, shake:  4, pause:  0, pulses: 0, rings: 1, end: 1470, seam: .614, lid: .38 },
    rare:      { beam: .13, sparks: 38, shake:  5, pause:  0, pulses: 0, rings: 1, end: 1510, seam: .600, lid: .33 },
    epic:      { beam: .16, sparks: 50, shake:  7, pause: 45, pulses: 1, rings: 2, end: 1560, seam: .580, lid: .29 },
    mythic:    { beam: .20, sparks: 64, shake:  9, pause: 60, pulses: 2, rings: 2, end: 1620, seam: .564, lid: .27 },
    legendary: { beam: .25, sparks: 84, shake: 11, pause: 75, pulses: 2, rings: 3, end: 1700, seam: .576, lid: .33 }
  };
  const IMPACT = 360, CHARGE = 520, BREACH = 940, REVEAL = 1340;
  const clamp = n => Math.max(0, Math.min(1, n));
  const progress = (t, from, to) => clamp((t - from) / (to - from));
  const out = n => 1 - (1 - n) ** 3;
  const mix = (a, b, p) => a + (b - a) * p;
  const TAU = 2 * Math.PI;
  const sheets = new Map();
  const sprites = new Map();

  // Аркуш 4×4 — кадри 11–26 вихідного ролика, 480×432 кожен.
  // Один декодований аркуш займає ~13 МБ. Тримаємо останній використаний.
  function prepare(key) {
    if (!TIERS[key]) return;
    if (sheets.has(key)) return sheets.get(key);
    const sheet = new Image();
    sheet.src = "assets/vaults/" + key + "-hinge.webp";
    sheet.decode().catch(() => {});
    sheets.clear();
    sheets.set(key, sheet);
    return sheet;
  }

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
    for (const radius of [305,348,360,430,440,458]) {
      c.strokeStyle = radius === 440 ? "#ffe3a6" : "#ad7541";
      c.lineWidth = radius === 440 ? 6 : 3;
      c.beginPath();
      c.arc(0,0,radius,0,TAU);
      c.stroke();
    }
    c.strokeStyle = "#edc580";
    c.lineWidth = 6;
    for (let i = 0; i < 40; i++) {
      c.rotate(TAU/40);
      c.beginPath();
      if (i%5) {
        c.moveTo(-31,374); c.lineTo(22,374); c.lineTo(22,414);
        c.lineTo(-16,414); c.lineTo(-16,392); c.lineTo(4,392);
      } else {
        c.moveTo(-20,396); c.lineTo(0,365); c.lineTo(20,396); c.lineTo(0,425); c.closePath();
      }
      c.stroke();
    }
    return seal;
  }

  // Час є аргументом кривої Безьє по X, падіння — її значенням по Y.
  function fall(p) {
    const cubic = (u, a, b) => 3*u*(1-u)*((1-u)*a + u*b) + u*u*u;
    let lo=0, hi=1;
    for (let i=0; i<12; i++) {
      const mid = (lo+hi)/2;
      if (cubic(mid,.55,.85) < p) lo=mid;
      else hi=mid;
    }
    return cubic((lo+hi)/2,.05,.25);
  }

  // Кожна іскра має власну траєкторію. Пул однаковий для всіх рівнів і запусків.
  const particles = Array.from({length:84}, (_,i) => {
    const a = i*2.39996;
    return {x:Math.cos(a),y:Math.sin(a),speed:.38+(i*47%83)/110,
      delay:(i*13%23)*2,life:240+(i*43%315),radius:.0025+(i*17%9)*.00064};
  });

  function effects(canvas, rarity, cfg) {
    const c = canvas.getContext("2d");
    const noDust = document.body.matches(".gfx-no-particles");
    const lite = document.body.matches(".perf-vfx-reduced,.perf-no-blur,.gfx-no-glow");
    const count = noDust ? 0 : Math.round(cfg.sparks*(lite ? .5 : 1));
    const hue = rarity.bright;
    const gold = sprite("#f4a339"), light = sprite(hue);
    const base = pedestal();
    const {seam,lid}=cfg;
    let width, height, size, top, floor, mouth, beam, trail;

    function resize(w,h,s,y) {
      width=w; height=h; size=s; top=y;
      floor = top + s*.79;
      mouth = top + s*seam*.9;
      const ratio = Math.min(devicePixelRatio || 1, lite ? 1 : 1.6, Math.sqrt(2100000/(w*h)));
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
      c.setTransform(ratio,0,0,ratio,w*ratio/2,0);
      c.globalCompositeOperation = "lighter";
      beam = c.createLinearGradient(-1,0,1,0);
      beam.addColorStop(0,hue+"00");
      beam.addColorStop(.32,hue+"66");
      beam.addColorStop(.48,"#fff6cc");
      beam.addColorStop(.52,"#fffefa");
      beam.addColorStop(.68,hue+"66");
      beam.addColorStop(1,hue+"00");
      trail = c.createLinearGradient(0,-s,0,0);
      trail.addColorStop(0,hue+"00");
      trail.addColorStop(.78,hue+"98");
      trail.addColorStop(1,"#fff2c500");
    }
    function glow(img,x,y,rx,ry,alpha) {
      c.globalAlpha = clamp(alpha);
      c.drawImage(img,x-rx,y-ry,2*rx,2*ry);
    }
    function burst(age, ground) {
      if (age<0 || age>610) return;
      for (let i=0; i<count; i++) {
        const b=particles[i], p=(age-b.delay)/b.life;
        if (p<=0 || p>=1) continue;
        const d = size*b.speed*(.08+.65*out(p));
        const x=b.x*d;
        const y=ground ? floor+b.y*d*.18-size*.32*p*(1-p) :
          mouth-d*(.43+.86*b.y)+size*.17*p*p;
        const r=size*b.radius*(1-.7*p);
        if (ground && i%4===0) {
          glow(gold,x,y,size*.09,size*.042,.27*(1-p));
        } else {
          glow(i%3===0 ? gold : light,x,y,3*r,3*r,1-p);
          c.globalAlpha=1-p;
          c.fillStyle=i%2 ? "#fff3be" : hue;
          c.fillRect(x-r*.45,y-r,.9*r,r*(ground?1.1:2.8));
        }
      }
    }
    function charge(t, intensity) {
      const p=out(progress(t,CHARGE,BREACH-cfg.pause));
      const lockX=-size*.106, lockY=mouth+size*.046;
      c.save();
      c.translate(lockX,lockY);
      // Лінія стику огинає передню та бічну грані скрині.
      c.scale(size,size);
      c.strokeStyle=hue;
      c.lineWidth=.004;
      c.globalAlpha=intensity;
      c.beginPath();
      c.moveTo(-.20,-.068); c.lineTo(.29,.033); c.lineTo(.399,-.112);
      c.stroke();
      c.beginPath();
      c.lineWidth=.0026;
      const rise = (seam-lid)*.77;
      for(let i=0;i<5;i++){
        const dx = (i-2)*.072;
        c.moveTo(0,-.018);
        c.lineTo(dx*p*.56,-.04-.34*rise*p);
        c.lineTo(dx*p*.43,-.04-.53*rise*p);
        c.lineTo(dx*p,-.04-rise*p*(.6+i%2*.22));
      }
      c.stroke();
      c.restore();
      glow(light,lockX,lockY,.119*size,.119*size,intensity);
      glow(light,lockX,lockY,.36*size,.025*size,intensity);
      glow(light,0,mouth,.53*size,.28*size,intensity*.38);
    }
    function draw(t,drop,pulse) {
      c.clearRect(-width/2,0,width,height);
      const fade=1-progress(t,1160,REVEAL);
      if (t>=REVEAL) return;
      if (t<IMPACT) {
        c.save();
        const tail = mouth - .23*size - 1.1*height*(1-drop);
        // Перед падінням вузькі смуги позначають траєкторію до п'єдесталу.
        c.save();
        c.translate(0,mouth*progress(t,70,IMPACT));
        c.fillStyle=trail;
        c.globalAlpha=.46*Math.sin(Math.PI*progress(t,70,IMPACT));
        for(let i=-4;i<=4;i++) c.fillRect(i*size*.074,-size*(1+Math.abs(i%3)*.08),1.8,size*1.2);
        c.restore();
        c.translate(0,tail);
        glow(light,0,0,size*.43,size*.94,.64*drop);
        c.fillStyle=trail;
        for (let i=0; i<19; i++){
          c.globalAlpha=drop*(.42+i%3*.27);
          c.fillRect((i-9)*size*.033,-size*(1+i%4*.07),i%3+1,1.29*size);
        }
        c.restore();
      }
      for(let i=0;i<cfg.rings;i++){
        const p=(t-IMPACT-i*67)/465;
        if(p<=0 || p>=1)continue;
        const r=size*(.24+out(p)*.66);
        c.strokeStyle=i===0?"#ffd68c":hue;
        c.globalAlpha=(1-p)**2;
        c.lineWidth=size*(.002+.01*(1-p)**3);
        c.beginPath(); c.ellipse(0,floor,r,.195*r,0,0,TAU); c.stroke();
      }
      const hit=1-progress(t,IMPACT,CHARGE);
      if(t>=IMPACT && hit>0)glow(gold,0,floor,size*.61,size*.12,hit);
      burst(t-IMPACT,true);
      if(t>=CHARGE && t<BREACH)charge(t,.2+.54*progress(t,CHARGE,BREACH)+pulse*.38);
      if(t<BREACH)return;
      const p=progress(t,BREACH,REVEAL);
      const up=out(clamp(p*3.4));
      c.save();
      c.globalAlpha=up*fade;
      c.translate(0,mouth);
      c.scale(size*cfg.beam*(.65+.4*up),1);
      c.fillStyle=beam;
      c.fillRect(-1,-mouth*up,2,mouth*up);
      c.restore();
      glow(light,0,mouth,size*.47,size*.39,up*fade);
      glow(gold,0,mouth,size*.75,size*.048,Math.sin(Math.PI*p));
      burst(t-BREACH,false);
    }
    return {draw,resize,base};
  }

  function play(ov, result, opts, finish) {
    const {caseDef,dropRarityKey}=result;
    const rarity=DCARD_MARKET.RARITY_BY_KEY[dropRarityKey];
    const cfg=TIERS[caseDef.key];
    const shake=document.body.classList.contains("no-shake") ? 0 : cfg.shake;
    const frameMs=window.FrameLimiter?.getFrameMs() || 1000/60;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const lifetime=new AbortController();
    const audio=new AbortController();
    const listen=(el,event,fn,capture=false)=>el.addEventListener(event,fn,{signal:lifetime.signal,capture});
    const get=s=>ov.querySelector(s);
    const scene=get(".vault-scene"), chest=get(".vault-stage"), dim=get(".vault-veil");
    const base=get(".vault-pedestal"), layer=get(".vault-particles"), lid=get(".vault-hinge");
    const shut=get(".vault-closed"), still=get(".vault-open"), glint=get(".vault-glint");
    const prize=get(".vault-prize"), art=get(".vault-item"), panel=get(".vault-details");
    const skip=get("#btn-co-skip"), close=get("#btn-co-claim"), equip=get("#btn-co-equip");
    const hooks = name => {
      try { opts[name]?.(result); } catch (e) { console.error(e); }
    };
    let width,height,size,top,origin;
    let frame=0,started=null,previous=-1,hingeFrame=-1,lastStep=-1;
    let finished=false,closed=false,useStill=false;
    let fx,sheet,ctx;

    function setPhase(name) { ov.dataset.phase=name; }
    function measure() {
      width=ov.clientWidth; height=ov.clientHeight;
      size=chest.offsetWidth;
      top=chest.offsetTop;
      const mouth=top+size*.9*cfg.seam;
      origin=mouth-(prize.offsetTop+art.offsetTop+art.offsetHeight/2);
      fx.resize(width,height,size,top);
    }
    function reveal(skipped, animate=false) {
      if(finished || closed)return;
      finished=true;
      cancelAnimationFrame(frame);
      if(skipped) {
        audio.abort();
        hooks("onSkip");
      }
      setPhase("reveal");
      dim.style.opacity="1";
      scene.hidden=true;
      skip.hidden=true;
      glint.style.opacity="0";
      art.style.transform=panel.style.transform="none";
      prize.style.opacity=art.style.opacity=panel.style.opacity="1";
      prize.inert=false;
      prize.removeAttribute("aria-hidden");
      ov.setAttribute("aria-labelledby","vault-name");
      close.focus({preventScroll:true});
      // Звільняємо великі буфери ще до вибору дії на картці.
      layer.width=lid.width=1;
      fx=ctx=sheet=null;
      if(animate) panel.animate?.([
        {opacity:0,transform:"translateY(10px)"}, {opacity:1,transform:"translateY(0)"}
      ],{duration:cfg.end-REVEAL,easing:"cubic-bezier(.333,1,.667,1)"});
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
    function hinge(t) {
      // Падіння та удар використовують нерухомий кадр 11 з тієї самої камери.
      const index=Math.floor(progress(t,CHARGE,BREACH-cfg.pause)*6);
      const next=t<BREACH ? Math.min(5,index) : Math.min(15,6+Math.floor((t-BREACH)/23));
      if(next===hingeFrame)return;
      if(!useStill && sheet.naturalWidth && sheet.complete) {
        ctx.clearRect(0,0,480,432);
        ctx.drawImage(sheet,(next%4)*480,Math.floor(next/4)*432,480,432,0,0,480,432);
        lid.style.opacity="1";
        shut.style.opacity="0";
        hingeFrame=next;
      } else if(t>=BREACH) {
        // Миттєве відкриття після холодного старту або недоступності атласу.
        const p=out(progress(t,BREACH,BREACH+190));
        useStill=true;
        shut.style.opacity=1-p;
        still.style.opacity=p;
        still.style.transform="perspective(600px) rotateX("+(-55*(1-p))+"deg)";
      }
    }
    function render(t) {
      if (closed || finished) return;
      if(previous<IMPACT && t>=IMPACT) {
        setPhase("impact");
        hooks("onImpact");
      }
      if(previous<CHARGE && t>=CHARGE)setPhase("charge");
      if(previous<BREACH && t>=BREACH)setPhase("breach");
      if(t>=REVEAL){reveal(false,t<cfg.end);return;}
      previous=t;
      const drop=t<IMPACT ? fall(t/IMPACT) : 1;
      const landed=progress(t,IMPACT,CHARGE);
      const breach=progress(t,BREACH,REVEAL);
      const stop=BREACH-cfg.pause;
      const wind=progress(t,CHARGE,stop);
      const pulse=cfg.pulses ? Math.sin(Math.PI*cfg.pulses*wind)**4 : 0;
      const jolt=progress(t,IMPACT,IMPACT+58);
      const kick=(jolt<1 ? Math.sin(TAU*jolt)*(1-jolt) : 0)
        + (wind<1 ? .23*pulse*Math.sin(t*.152) : 0)
        + Math.sin(breach*TAU*3)*.22*(1-breach)**6;
      scene.style.transform="translate3d("+kick*shake+"px,"+(-kick*shake*.62)+"px,0)";
      dim.style.opacity=out(progress(t,0,320));
      base.style.opacity=.84*progress(t,20,330)*(1-progress(t,1080,REVEAL));
      hinge(t);
      let sx=1, sy=1, y=0;
      if(t<IMPACT){
        y=-1.1*height*(1-drop);
        sx=sy=mix(1.28,1,drop);
      } else if (t<CHARGE) {
        const squash=out(clamp(landed/.17));
        const bounce=out(progress(landed,.17,.62));
        const settle=out(progress(landed,.62,1));
        sx+=.18*squash-.23*bounce+.05*settle;
        sy+=-.24*squash+.29*bounce-.05*settle;
        y=6*(squash-bounce);
      } else {
        sx=sy=1+.014*pulse-.12*out(breach);
      }
      chest.style.transform="translate3d(0,"+y+"px,0) scale("+sx+","+sy+")";
      chest.style.opacity=1-progress(t,1110,REVEAL);
      fx.draw(t<BREACH ? Math.min(t,stop) : t,drop,pulse);
      if(t>=BREACH){
        const lift=progress(t,BREACH,REVEAL);
        const rise=out(progress(lift,.09,.65));
        const settle=out(progress(lift,.65,1));
        const scale=.32+.83*rise-.15*settle;
        // На малих екранах компенсуємо відстань до фактичного отвору скрині.
        const offset=mix(Math.max(48,origin),-14,rise)+14*settle;
        art.style.transform="translate3d(0,"+offset+"px,0) scale("+scale+")";
        art.style.opacity=progress(lift,.085,.27);
        glint.style.opacity=Math.sin(Math.PI*lift);
      }
    }
    function tick(now) {
      if(started===null) {
        started=now;
        if(typeof snd==="function")snd("vaultSequence",{
          tier:caseDef.idx,prizeTier:rarity.idx,position:0,signal:audio.signal,
          cues:{land:IMPACT/1000,latch:.74,lift:BREACH/1000,stop:1.13,prize:REVEAL/1000}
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
    setPhase("descent");
    skip.focus({preventScroll:true});
    hooks("onStart");
    if(finished)return;
    if(reduced.matches) {
      reveal(false);
      prize.animate?.([{opacity:0},{opacity:1}],{duration:90});
      return;
    }
    ctx=lid.getContext("2d");
    if(!ctx || !layer.getContext("2d")) {reveal(false);return;}
    sheet=prepare(caseDef.key);
    fx=effects(layer,rarity,cfg);
    base.getContext("2d").drawImage(fx.base,0,0);
    measure();
    frame=requestAnimationFrame(tick);
  }
  window.DCARD_STRIKE={prepare,play};
})();
