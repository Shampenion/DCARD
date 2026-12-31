// The engine owns the match and the card nodes. This renderer owns only their projection.
(function () {
  "use strict";
  const scene=window.DCARD_CLASSIC_SCENE;
  const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
  const smooth=t=>t*t*(3-2*t);
  const scale=(v,k)=>v.map(x=>x*k);
  const add=(u,v)=>u.map((x,i)=>x+v[i]);
  const mix=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);
  const unit=v=>scale(v,1/Math.hypot(...v));
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const quiet=()=>reduced.matches||document.body.matches(".perf-no-arena-anim,.gfx-no-particles")||SETTINGS.vfxLevel==="minimal";
  const quality=()=>SETTINGS.preset==="low"||SETTINGS.vfxLevel==="minimal"?0:SETTINGS.gfx==="high"?2:1;
  let current=null;

  const svgNS = "http://www.w3.org/2000/svg";

  // Rotate the two light trails in a square, then project that square onto
  // the altar. Positive rotation follows the seat order from bottom to left.
  function makeOrbit(stage) {
    const plane = document.createElement("div");
    plane.id = "classic-orbit";
    plane.setAttribute("aria-hidden", "true");
    const rotor = document.createElementNS(svgNS, "svg");
    rotor.setAttribute("viewBox", "-360 -360 720 720");
    const paint = "turn-gold-" + gameId;
    const ribbon = "turn-ribbon-" + gameId;
    rotor.innerHTML = `
      <defs>
        <linearGradient id="${paint}" gradientUnits="userSpaceOnUse" x1="0" y1="-274" x2="0" y2="272">
          <stop stop-color="#dfa44c" stop-opacity="0"/>
          <stop offset=".32" stop-color="#efb558" stop-opacity=".20"/>
          <stop offset=".7" stop-color="#ffce75" stop-opacity=".53"/>
          <stop offset=".94" stop-color="#ffdf94" stop-opacity=".85"/>
          <stop offset="1" stop-color="#fff0bc" stop-opacity=".96"/>
        </linearGradient>
        <path id="${ribbon}" fill="url(#${paint})"
          d="M122 -274 C249 -220 309 -116 309 0
             A309 309 0 0 1 190.24 243.49
             L200.71 256.89 L136.2 270.4 L168.69 215.91 L179.16 229.31
             A291 291 0 0 0 291 0 C291 -114 232 -219 122 -274Z"/>
      </defs>
      <use href="#${ribbon}"/>
      <use href="#${ribbon}" transform="rotate(180)"/>`;
    plane.append(rotor);
    stage.insertBefore(plane, $("world"));

    const period = 8000;
    let phase = 0;
    let previous = null;
    let loop = null;
    function advance(now) {
      if (isPaused || document.hidden) {
        previous = null;
        return;
      }
      if (previous !== null) phase = (phase + now - previous) % period;
      previous = now;
      rotor.style.transform = "rotate(" + phase / period + "turn)";
    }
    function syncMotion() {
      if (quiet()) {
        loop?.stop();
        loop = null;
        rotor.style.transform = "";
        previous = null;
      } else if (!loop) {
        loop = FrameLimiter.loop(advance);
      }
    }
    MatchCleanup.trackDom(document, "visibilitychange", () => { previous = null; });
    function project(camera, span, narrow) {
      // Reserve space above the local crest on short displays.
      const diameter = narrow ? 6.3 : 7.18;
      const depth = camera.portrait ? 5.58 : 4.32 + .52*clamp((camera.h-740)/245);
      plane.style.transform = camera.plane([0,.009,0], [diameter*span,0,0], [0,0,depth*span], 720,720);
    }
    function dispose() {
      loop?.stop();
      plane.remove();
    }
    return {project, syncMotion, dispose};
  }

  function prepareShield(seat) {
    const base = seat.querySelector(".shield-bg-path");
    if (base) {
      const rim = document.createElementNS(svgNS, "path");
      rim.setAttribute("d", base.getAttribute("d"));
      rim.classList.add("chooser-rim");
      base.before(rim);
    }
    const pointer = document.createElementNS(svgNS, "svg");
    pointer.classList.add("chooser-pointer");
    pointer.setAttribute("viewBox", "0 0 40 20");
    pointer.setAttribute("aria-hidden", "true");
    pointer.innerHTML = '<path d="M2 3L20 18L38 3L20 8Z" fill="#ffce67" stroke="#502808" stroke-width="2"/><path d="M7 5L20 9L33 5L20 13Z" fill="#fffbcd"/>';
    seat.append(pointer);
  }

  function createMatch(stage,players) {
    const canvas=document.createElement("canvas");
    canvas.id="classic-hall";
    canvas.setAttribute("aria-hidden","true");
    let renderer=scene.create(canvas,quality()===0);
    stage.prepend(canvas);
    const seats=players.map((_,i)=>$("p"+i));
    const cards=new Map(), positions=[], waves=new Set(), strikes=new Set();
    let selected=null, lastFrame=null;
    const bubbles=new Map();
    function trackBubble(node,index,x,y){
      const anchor=positions[index];
      if(anchor)bubbles.set(index,{node,x,y,dx:x-anchor[0],dy:y-anchor[1]});
    }
    const hand=$("hand");
    MatchCleanup.trackDom($("seats"),"focusin",event=>{
      if (event.target.matches(".st:focus-visible")) window.showStTip(event.target);
    });
    MatchCleanup.trackDom($("seats"),"focusout",event=>{
      if (event.target.matches(".st")) window.hideStTip();
    });
    function select(node){
      selected={node,rect:node.getBoundingClientRect()};
    }
    function takeoff(node){
      const box=selected?.node===node&&node ? selected.rect : node?.getBoundingClientRect();
      selected=null;
      return box;
    }
    // Keep the existing DOM cards and interpolate the gap left by the played card.
    function captureHand(){
      if(reduced.matches)return null;
      const before=new Map(Array.from(hand.children,el=>[el,el.offsetLeft-hand.scrollLeft]));
      return ()=>{
        const shifts=Array.from(hand.children,el=>[el,before.get(el)-el.offsetLeft+hand.scrollLeft]);
        for(const [node,dx] of shifts){
          if(Math.abs(dx)>.5)node.animate([{translate:dx+"px 0"},{translate:"0px 0"}],
            {duration:195,easing:"cubic-bezier(.22,.75,.25,1)"});
        }
      };
    }
    MatchCleanup.trackDom(hand,"pointermove",ev=>{
      if(ev.pointerType!=="mouse"||hand.inert||quiet())return;
      const node=ev.target.closest(".card");
      if(!node)return;
      const r=node.getBoundingClientRect();
      node.style.setProperty("--tip-y", ((clamp((ev.clientX-r.left)/r.width)-.5)*4).toFixed(1)+"deg");
      node.style.setProperty("--tip-x", (2-clamp((ev.clientY-r.top)/r.height)*2).toFixed(1)+"deg");
    });
    function projectStrike(beam){
      const [x,y]=positions[beam.from], [tx,ty]=positions[beam.to];
      const span=Math.hypot(tx-x,ty-y);
      const gap=Math.min(span*.29,width<520?31:48);
      beam.node.style.transform="translate("+x+"px,"+y+"px) rotate("+Math.atan2(ty-y,tx-x)+"rad) translateX("+gap+"px) scaleX("+((span-2*gap)/100)+")";
    }
    function strike(from,to,color){
      if(quiet()||!positions[from]||!positions[to]||from===to)return;
      const node=document.createElementNS("http://www.w3.org/2000/svg","g");
      const path=document.createElementNS(node.namespaceURI,"path");
      path.setAttribute("d","M0 0 L20 -2 L18 -6 L28 0 L18 6 L20 2 Z");
      path.setAttribute("fill",color);
      node.append(path);
      $("arrows").append(node);
      const beam={from,to,node};
      strikes.add(beam);
      projectStrike(beam);
      const anim=path.animate([{transform:"translateX(0)",opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.85},{transform:"translateX(72px)",opacity:0}],{duration:275,easing:"ease-out"});
      anim.onfinish=()=>{node.remove();strikes.delete(beam);};
    }
    let camera, width, height, mobile, handHeight, handTop, shieldHeights, frame, lost = false;
    let paintWidth, impactMotion;
    let elapsed = 0;
    let approach = 0, velocity = 0, goal = 0;
    let chooser = null;
    const orbit = makeOrbit(stage);
    const label = document.createElement("div");
    label.id = "classic-turn";
    label.hidden = true;
    const turnText = document.createElement("span");
    turnText.setAttribute("role", "status");
    label.append(turnText);
    stage.append(label);
    seats.forEach(prepareShield);

    function endChoice() {
      if (!chooser) return;
      chooser.removeAttribute("data-choosing");
      chooser = null;
      turnText.textContent = "";
      label.hidden = true;
      for (const card of hand.children) card.removeAttribute("data-ready");
      focus("overview");
    }

    function beginChoice(index, local, legal, timer) {
      const seat = seats[index];
      if (!seat || !players[index].alive) return;
      chooser = seat;
      seat.setAttribute("data-choosing", "");
      const auto = !local && !tourSpectating && (players[index].tourIdx ?? index) === 0;
      turnText.textContent = local ? "Твій хід" : auto ? "Автохід" : "Хід суперника";
      label.hidden = false;
      label.append(timer);
      if (local) {
        Array.from(hand.children).forEach((node, i) => node.toggleAttribute("data-ready", legal[i]));
      }
      focus(local && legal.some(Boolean) ? "choice" : "overview");
    }
    let atmosphere=window.DCARD_CLASSIC_LIGHTS?.(stage);
    const notice=document.createElement("div");
    notice.id="classic-notice";
    notice.setAttribute("role","status");
    stage.appendChild(notice);
    function round(num){
      notice.textContent="Раунд "+num;
      notice.getAnimations().forEach(a=>a.cancel());
      notice.animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.72},{opacity:0}],{duration:1450});
    }
    let portrait = null;
    function portraitLayout() {
      const top = parseFloat(getComputedStyle(label).top) + 40;
      const room = handTop - top;
      const factor = clamp((room-125)/510,.56,.79);
      const local = handTop - 113*factor - 12;
      const far = top + 68*factor + 6;
      const cy = (far + local)/2 - 4*factor;
      const lens = Math.max(180,Math.min(width*1.44, (local-cy-76*factor)*3.28));
      const pixels = Math.min(width*.207, lens*.187, 116);
      return {factor,local,far,cy,lens,size:pixels*14.9/lens};
    }
    function portraitSeat(i) {
      const {local,far,cy,factor}=portrait;
      const count=seats.length;
      if (!i) return [width/2,local];
      if (i*2===count) return [width/2,far];
      const edge=Math.max(48,73*factor);
      const x=i<count/2 ? edge : width-edge;
      if (count===3) return [i===1 ? width*.24 : width*.76,far];
      if (count===4) return [x,cy-23*factor];
      const lower=i===1 || i===count-1;
      return [x,lower ? cy+(local-cy)*.55 : far+(cy-far)*.22];
    }
    function layout(){
      camera = scene.view(width, height, approach, portrait);
      orbit.project(camera, portrait ? cardSize()/1.85 : cardSize()/1.56, !!portrait);
      if(!lost)renderer(camera,quality());
      atmosphere?.project(camera);
      const count=seats.length;
      const compact=width<=520;
      const small=height<570;
      const shortWide = width>=560 && height<450;
      const factor=portrait ? portrait.factor : shortWide ? .55 : small ? .62:compact?(count>=5 ? .76:.84):clamp(height/890,.73,1);
      stage.style.setProperty("--seat-size",factor);
      const margin=compact?Math.min(55,width*.14):80;
      const nearLimit=height-handHeight-(compact?80:89)*factor;
      seats.forEach((seat,i)=>{
        if (portrait) {
          const [x,y]=positions[i]=portraitSeat(i);
          seat.style.translate=x+"px "+y+"px";
          return;
        }
        const a=-i*2*Math.PI/count;
        const side=Math.abs(Math.sin(a))>.1;
        const depth=mobile?1.24:1.02;
        const point=[Math.sin(a)*scene.rx*depth,.28,Math.cos(a)*scene.rz*depth];
        let [x,y]=camera.project(point);
        if(compact&&side)x=x<width/2?margin:width-margin;
        if(mobile&&!side&&i!==0)y-=24;
        if(compact&&side&&count>=5){
          y=clamp(y,100,nearLimit-30);
        }
        const centerTop=compact?99:small?61:Math.max(81,89*factor);
        x=clamp(x,margin,width-margin);
        // Side seats need a full timer and pointer above the equipped shield.
        const topLimit = side ? Math.max(centerTop+10, 133*factor) : centerTop;
        // The interactive hand includes transparent padding and rises when unlocked.
        // Keep the entire status row, including its hit area, above that boundary.
        const statusBottom = (shieldHeights[i]/2 + 29 + 32)*factor;
        const statusLimit = handTop - statusBottom - 16;
        y=clamp(y,topLimit,Math.max(topLimit,Math.min(nearLimit,statusLimit)));
        if (shortWide) {
          // Keep both central seats clear of the duel when the hand takes up a third of the screen.
          if (side) {
            x=x<width/2 ? 82 : width-82;
            y=Math.cos(a)>.1 ? handTop-72 : Math.cos(a)<-.1 ? 57 : handTop/2;
          } else {
            x=width/2+(i===0 ? -1 : 1)*Math.min(width*.205,150);
            y=i===0 ? handTop-72 : 57;
          }
        }
        positions[i]=[x,y];
        seat.style.translate=x+"px "+y+"px";
      });
      for(const beam of strikes)projectStrike(beam);
      for(const [index,bubble] of bubbles){
        if(!bubble.node.isConnected){bubbles.delete(index);continue;}
        const [x,y]=positions[index];
        const dx=clamp(x+bubble.dx,56,width-56)-bubble.x;
        const dy=clamp(y+bubble.dy,58,height-58)-bubble.y;
        bubble.node.style.translate=dx+"px "+dy+"px";
      }
      for(const wave of waves)wave.style.transform=camera.plane([0,.01,0],[8.2,0,0],[0,0,6.8],200,200);
    }
    function resize(){
      width=stage.clientWidth;
      height=stage.clientHeight;
      mobile=width<height*.99;
      const phone = mobile && width<=767;
      const changed=phone!==stage.hasAttribute("data-portrait");
      stage.toggleAttribute("data-portrait",phone);
      if (changed) seats.forEach((seat,i)=>{
        if (seat._refs?.sts) seat._refs.sts.innerHTML=seat._sig=stsHtml(i,players[i]);
      });
      handHeight=hand.offsetHeight;
      handTop=handHeight ? hand.offsetTop : height;
      portrait=phone ? portraitLayout() : null;
      // Paint the vector artwork above its projected size before perspective sampling.
      // devicePixelRatio is already applied by the browser to the DOM surface.
      const viewLens = scene.view(width,height,0,portrait).lens;
      paintWidth = clamp(Math.ceil(cardSize()*viewLens/14*2/16)*16, 144, 512);
      stage.style.setProperty("--card-paint-width", paintWidth+"px");
      shieldHeights=seats.map(seat=>seat.offsetHeight);
      selected=null;
      $("arrows").setAttribute("viewBox","0 0 "+width+" "+height);
      if (portrait || quiet() || document.body.classList.contains("gfx-no-cine")) {
        approach = velocity = goal = 0;
      }
      orbit.syncMotion();
      layout();
      if (cards.size) wake();
    }
    function cardSize() {
      if (portrait) return portrait.size;
      if (mobile) return width <= 520 && seats.length >= 4 ? 1.45 : 1.64;
      return height < 600 ? 1.26 : 1.56;
    }
    function settleSpecial(item) {
      if (item.liftStart != null || !item.element.firstElementChild?.classList.contains("spec")) return;
      item.liftStart = elapsed;
      if (quiet() || !SETTINGS.shake) return;
      impactMotion?.cancel();
      impactMotion = stage.animate([
        {translate:"0 0"}, {translate:"0 2px", offset:.27},
        {translate:"0 -.6px", offset:.67}, {translate:"0 0"}
      ], {id:"classic-special-impact", duration:155, easing:"ease-in-out"});
    }
    function pose(item) {
      const {slot,element,shadow,source}=item;
      const resting = item.landed && !item.done;
      const hover = item.liftStart != null && !quiet() && !document.body.classList.contains("gfx-no-card-idle");
      if (resting && item.view === camera && !hover && !item.hovering) return false;
      item.view = camera;
      item.hovering = hover;
      const u=clamp((elapsed-item.start)/item.duration);
      const progress=reduced.matches?1:u;
      const yaw=portrait ? (slot ? .045 : -.045) : slot ? .096:-.086;
      const size = cardSize();
      const sign=slot?1:-1;
      const dest=[sign*size*(portrait ? .57 : .65),.032,sign*(portrait ? .09 : .24)];
      const right=[Math.cos(yaw),0,Math.sin(yaw)], down=[-Math.sin(yaw),0,Math.cos(yaw)];
      const fly=smooth(progress);
      const pitch=smooth(clamp((progress-.07)/.92));
      const tangent=unit(mix(source.down,down,pitch));
      const normal=unit(cross(tangent,mix(source.right,right,pitch)));
      const across=cross(normal,tangent);
      const flip=item.flipStart==null?0:clamp((elapsed-item.flipStart)/item.flipDuration);
      if (reduced.matches) element.style.opacity=flip ? Math.abs(2*flip-1) : u;
      else element.style.removeProperty("opacity");
      if (flip >= .5 && item.swap) {
        item.swap();
        item.swap = null;
      }
      const roll=reduced.matches?0:Math.sin(Math.PI*progress)*.15+Math.PI*(smooth(flip)-(flip>=.5?1:0));
      const axis=add(scale(across,Math.cos(roll)),scale(normal,Math.sin(roll)));
      let cardWidth=source.width+(size-source.width)*smooth(fly);
      if (portrait && item.local && item.route) {
        const passage=smooth(clamp((progress-.12)/.26))*(1-smooth(clamp((progress-.70)/.30)));
        cardWidth*=1-.38*passage;
      }
      const ax=scale(axis,cardWidth), ay=scale(tangent,cardWidth*1.4);
      let center=mix(source.point,dest,fly);
      const arc=4*fly*(1-fly);
      center[0]+=sign*.14*arc;
      center[1]+=.68*arc;
      center[2]+=sign*.18*arc;
      center[1]=Math.max(center[1],.032+(Math.abs(ax[1])+Math.abs(ay[1]))/2);
      if (portrait && item.local && progress<1 && item.route) {
        // Move past the crest before converging on the duel slot.
        const [x,y,d]=camera.project(source.point);
        const [tx,ty,td]=camera.project(dest);
        const side=x<width/2 ? -1 : 1;
        const lane=width/2+side*width*(.19+.035*(1-smooth(clamp((progress-.4)/.2))));
        const exit=smooth(clamp((progress-.59)/.41));
        const enter=smooth(clamp(progress/.32));
        const px=x+(lane-x)*enter+(tx-lane)*exit;
        const py=y+(ty-y)*smooth(clamp((progress-.22)/.78));
        center=camera.unproject(px,py,d+(td-d)*fly);
      }
      if (hover) {
        const age = elapsed-item.liftStart;
        center[1] += smooth(clamp(age/320))*(.105+.028*Math.sin(age*2*Math.PI/2600));
      }
      element.style.transform=camera.plane(center,ax,ay,paintWidth,paintWidth*1.4);
      const ground=([x,y,z])=>[x+.18*y,0,z+.11*y];
      shadow.style.transform=camera.plane(ground(center),ground(ax),ground(ay),140,196);
      shadow.style.opacity=clamp((1-center[1]*.7)*clamp((progress-.24)*3))*(reduced.matches?u:1);
      if (item.trail) {
        if (progress===1) {
          item.trail.remove();
          item.trail=null;
        } else {
          const lag=fly-smooth(clamp(progress-9/item.duration));
          const behind=center.map((v,i)=>v-lag*(dest[i]-source.point[i]));
          item.trail.style.transform=camera.plane(behind,ax,ay,140,196);
          item.trail.style.opacity=arc*.19;
        }
      }
      if(!item.landed&&u===1){
        item.landed=true;
        item.land();
        settleSpecial(item);
        atmosphere?.spark(dest);
      }
      if(flip===1&&item.done){settleSpecial(item);item.done();item.done=null;}
      return !item.landed || !!item.done || hover || (!resting && item.liftStart != null);
    }
    function tick(now,dt) {
      if(isPaused||document.hidden){lastFrame=null;return;}
      const seconds = lastFrame === null ? dt : Math.max(0, now-lastFrame)/1000;
      elapsed += seconds*1000;
      lastFrame = now;
      // Hold the view through takeoff. Drawing the hall and its bloom can wait until contact.
      const inFlight = [...cards.values()].some(item => !item.landed || item.done);
      if (!inFlight && (goal !== approach || velocity !== 0)) {
        // Exact critically damped spring. A reversal changes only the destination.
        const omega = goal ? 13 : 10.5;
        const error = approach - goal;
        const rate = velocity + omega*error;
        const decay = Math.exp(-omega*seconds);
        approach = goal + (error + rate*seconds)*decay;
        velocity = (velocity - omega*rate*seconds)*decay;
        if (Math.abs(approach-goal) < .004 && Math.abs(velocity) < .05) {
          approach = goal;
          velocity = 0;
        }
        layout();
      }
      let moving = goal !== approach || velocity !== 0;
      for(const [node,item] of cards){
        if (!node.isConnected) {
          item.shadow.remove();
          item.trail?.remove();
          item.done?.();
          cards.delete(node);
          continue;
        }
        // Begin at the source on the first painted frame, even after a costly hand update.
        if (item.awaitTakeoff) {
          item.start=elapsed;
          item.awaitTakeoff=false;
        }
        if(pose(item))moving=true;
      }
      if(!moving){frame=null;return false;}
    }
    function wake(){
      if (!frame) {
        lastFrame = performance.now();
        frame = FrameLimiter.loop(tick);
      }
    }
    function focus(phase){
      const ready = phase === "choice" && !tourSpectating && chooser && hand.querySelector("[data-ready]");
      hand.inert = !ready;
      stage.dataset.camera = ready ? "choice" : "overview";
      const next = ready && !portrait && !quiet() && !document.body.classList.contains("gfx-no-cine") ? 1 : 0;
      if (goal !== next) {
        goal = next;
        wake();
      }
    }
    function fly(element,index,slot,rect,land){
      const [sx,sy]=positions[index];
      const x=rect?rect.left+rect.width/2:sx*.86+width*.07;
      const y=rect?rect.top+rect.height/2:sy*.86+camera.cy*.14;
      const pixels=rect?.width||Math.min(78,width*.13);
      const depth=(camera.eye[1]-.24)/(camera.back[1]-(y+pixels*.7-camera.cy)*camera.down[1]/camera.lens);
      const source={point:camera.unproject(x,y,depth),width:pixels*depth/camera.lens,right:camera.right,down:camera.down};
      const shadow=document.createElement("div");
      shadow.className="classic-shadow";
      element.before(shadow);
      let trail=null;
      if (!quiet() && quality()===2 && SETTINGS.blurGlow && !document.body.matches(".perf-no-blur,.gfx-no-glow")) {
        trail=document.createElement("div");
        trail.className="classic-exposure";
        element.before(trail);
      }
      const item={slot,element,source,shadow,trail,land,local:!!rect,start:elapsed,awaitTakeoff:true,duration:reduced.matches?110:quiet()?300:335};
      item.route = seats.length>=5 || Math.abs(x-width/2)<width*.29 || (x>width/2)!==!!slot;
      cards.set(element,item);
      pose(item);
      wake();
    }
    function reveal(element,swap){
      const item=cards.get(element);
      if(!item){
        swap();
        return Promise.resolve();
      }
      return new Promise(resolve=>{
        item.flipDuration=reduced.matches?130:quiet()?175:195;
        item.flipStart=Math.max(elapsed,item.start+item.duration);
        item.swap=swap;
        item.done=resolve;
        wake();
      });
    }
    function clear(){
      impactMotion?.cancel();
      impactMotion=null;
      for (const item of cards.values()) {
        item.shadow.remove();
        item.trail?.remove();
        item.done?.();
      }
      cards.clear();
      for(const {node} of strikes)node.remove();
      strikes.clear();
      selected=null;
    }
    function pulse(color,strong){
      if(quiet())return;
      const wave=document.createElement("div");
      wave.className="classic-wave";
      const ring=document.createElement("div");
      ring.className="tbl-ripple";
      ring.style.setProperty("--tr-c",color);
      wave.appendChild(ring);
      $("table").prepend(wave);
      waves.add(wave);
      wave.style.transform=camera.plane([0,.01,0],[8.2,0,0],[0,0,6.8],200,200);
      const animation=ring.animate([{transform:"scale(.13)",opacity:strong ? .8:.55},{transform:"scale(1)",opacity:0}],{duration:490,easing:"ease-out"});
      animation.onfinish=()=>{wave.remove();waves.delete(wave);};
    }
    function refresh(){
      resize();
      focus(stage.dataset.camera);
      wake();
    }
    function restoreLights(){
      atmosphere?.dispose();
      atmosphere=window.DCARD_CLASSIC_LIGHTS?.(stage);
      if(camera)atmosphere?.project(camera);
    }
    MatchCleanup.trackDom(stage,"webglcontextlost",ev=>{
      if(ev.target.id==="classic-lights")ev.preventDefault();
    },true);
    MatchCleanup.trackDom(stage,"webglcontextrestored",ev=>{
      if(ev.target.id==="classic-lights")restoreLights();
    },true);
    function destroy(){
      frame?.stop();
      atmosphere?.dispose();
      clear();
      waves.forEach(w=>w.remove());
      bubbles.clear();
      renderer.dispose();
      canvas.remove();
      orbit.dispose();
      label.remove();
      seats.forEach(el=>{
        el.style.removeProperty("translate");
        el.removeAttribute("data-choosing");
        el.querySelectorAll(".chooser-pointer,.chooser-rim").forEach(node=>node.remove());
      });
      notice.remove();
      stage.style.removeProperty("--seat-size");
      stage.removeAttribute("data-portrait");
      stage.style.removeProperty("--card-paint-width");
      document.body.classList.remove("classic-space","classic-lost");
      current=null;
    }
    MatchCleanup.trackDom(canvas,"webglcontextlost",ev=>{
      ev.preventDefault();
      lost=true;
      document.body.classList.add("classic-lost");
    });
    MatchCleanup.trackDom(canvas,"webglcontextrestored",()=>{
      renderer=scene.create(canvas,quality()===0);
      document.body.classList.remove("classic-lost");
      lost=false;
      refresh();
    });
    MatchCleanup.trackDom(reduced,"change",refresh);
    MatchCleanup.trackDom(document,"visibilitychange",()=>{lastFrame=null;});
    MatchCleanup.onDestroy(destroy);
    return {round,resize,refresh,focus,fly,reveal,clear,pulse,positions,select,takeoff,captureHand,strike,trackBubble,beginChoice,endChoice};
  }
  function init(stage,players) {
    try{
      current=createMatch(stage,players);
      document.body.classList.add("classic-space");
    } catch(error) {
      console.warn("Базове відображення арени",error);
    }
  }
  window.DCARD_CLASSIC={init,get active(){return current;}};
})();

