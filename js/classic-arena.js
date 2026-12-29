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

  function createMatch(stage,players) {
    const canvas=document.createElement("canvas");
    canvas.id="classic-hall";
    canvas.setAttribute("aria-hidden","true");
    let renderer=scene.create(canvas,quality()===0);
    stage.prepend(canvas);
    const seats=players.map((_,i)=>$("p"+i));
    const cards=new Map(), positions=[], waves=new Set(), strikes=new Set();
    let selected=null;
    const hand=$("hand");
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
      if(quiet())return null;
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
      node.style.setProperty("--tip-y",((clamp((ev.clientX-r.left)/r.width)-.5)*7).toFixed(1)+"deg");
      node.style.setProperty("--tip-x",(6-clamp((ev.clientY-r.top)/r.height)*5).toFixed(1)+"deg");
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
    let camera, width, height, mobile, handHeight, tween, frame, lost=false;
    let angles=[0,0], target="overview", elapsed=0;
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
    function layout(){
      camera=scene.view(width,height,...angles);
      if(!lost)renderer(camera,quality());
      atmosphere?.project(camera);
      const count=seats.length;
      const compact=width<=520;
      const small=height<570;
      const factor=small ? .62:compact?(count>=5 ? .76:.84):clamp(height/890,.73,1);
      stage.style.setProperty("--seat-size",factor);
      const margin=compact?Math.min(55,width*.14):80;
      const nearLimit=height-handHeight-(compact?80:89)*factor;
      seats.forEach((seat,i)=>{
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
        const centerTop=compact?76:small?52:80;
        x=clamp(x,margin,width-margin);
        y=clamp(y,side?centerTop+10:centerTop,nearLimit);
        positions[i]=[x,y];
        seat.style.translate=x+"px "+y+"px";
      });
      for(const beam of strikes)projectStrike(beam);
      for(const wave of waves)wave.style.transform=camera.plane([0,.01,0],[8.2,0,0],[0,0,6.8],200,200);
    }
    function resize(){
      width=stage.clientWidth;
      height=stage.clientHeight;
      mobile=width<height*.99;
      handHeight=hand.offsetHeight;
      selected=null;
      $("arrows").setAttribute("viewBox","0 0 "+width+" "+height);
      if(quiet()){tween=null; angles=[0,0];}
      layout();
    }
    function pose(item) {
      const {slot,element,shadow,source}=item;
      const u=clamp((elapsed-item.start)/item.duration);
      const progress=quiet()?1:u;
      const yaw=slot ? .096:-.086;
      const size=mobile?1.64:height<600?1.26:1.56;
      const sign=slot?1:-1;
      const dest=[sign*size*.65,.032,sign*.24];
      const right=[Math.cos(yaw),0,Math.sin(yaw)], down=[-Math.sin(yaw),0,Math.cos(yaw)];
      const fly=1-Math.pow(1-progress,2.05);
      const pitch=smooth(clamp((progress-.07)/.92));
      const tangent=unit(mix(source.down,down,pitch));
      const normal=unit(cross(tangent,mix(source.right,right,pitch)));
      const across=cross(normal,tangent);
      const flip=item.flipStart==null?0:clamp((elapsed-item.flipStart)/220);
      if(flip>=.5&&item.swap){item.swap();item.swap=null;}
      const roll=quiet()?0:Math.sin(Math.PI*progress)*.22+Math.PI*(smooth(flip)-(flip>=.5?1:0));
      const axis=add(scale(across,Math.cos(roll)),scale(normal,Math.sin(roll)));
      const cardWidth=source.width+(size-source.width)*smooth(fly);
      const ax=scale(axis,cardWidth), ay=scale(tangent,cardWidth*1.4);
      const center=mix(source.point,dest,fly);
      const arc=Math.sin(Math.PI*progress);
      const slide=1-smooth(clamp((progress-.84)/.16));
      center[0]+=sign*(.18*arc-.06*slide*fly);
      center[1]+=Math.sin(Math.PI*Math.min(1,progress/.79))*.72;
      center[2]+=sign*.18*arc;
      center[1]=Math.max(center[1],.032+(Math.abs(ax[1])+Math.abs(ay[1]))/2);
      element.style.transform=camera.plane(center,ax,ay,140,196);
      const ground=([x,y,z])=>[x+.18*y,0,z+.11*y];
      shadow.style.transform=camera.plane(ground(center),ground(ax),ground(ay),140,196);
      shadow.style.opacity=clamp((1-center[1]*.7)*clamp((progress-.24)*3));
      if(item.trail){
        const ghost=mix(source.point,center,.91);
        item.trail.style.transform=camera.plane(ghost,ax,ay,140,196);
        item.trail.style.opacity=.22*arc;
        if(progress===1){item.trail.remove();item.trail=null;}
      }
      if(!item.landed&&progress===1){
        item.landed=true;
        item.land();
        atmosphere?.spark(dest);
      }
      if(flip===1&&item.done){item.done();item.done=null;}
      return !item.landed||!!item.done;
    }
    function tick(now,dt) {
      if(isPaused)return;
      elapsed+=dt*1000;
      if(tween){
        const t=clamp((elapsed-tween.start)/tween.duration);
        angles=mix(tween.from,tween.to,smooth(t));
        if(t===1)tween=null;
        layout();
      }
      let moving=!!tween;
      for(const [node,item] of cards){
        if(!node.isConnected){item.shadow.remove();cards.delete(node);continue;}
        if(pose(item))moving=true;
      }
      if(!moving){frame=null;return false;}
    }
    function wake(){if(!frame)frame=FrameLimiter.loop(tick);}
    function focus(phase){
      target=phase;
      const to=quiet()||tourSpectating||document.body.classList.contains("gfx-no-cine")?[0,0]:
        [Number(phase==="choice"),Number(phase==="duel")];
      if(tween&&tween.to.every((v,i)=>v===to[i]))return;
      if(!tween&&angles.every((x,i)=>x===to[i]))return;
      tween={from:angles,to,start:elapsed,duration:quiet()?1:phase==="duel"?405:495};
      wake();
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
      const item={slot,element,source,shadow,land,start:elapsed,duration:rect?385:410};
      if(!quiet()&&quality()===2&&SETTINGS.blurGlow&&!document.body.matches(".perf-no-blur,.gfx-no-glow")){
        item.trail=document.createElement("div");
        item.trail.className="classic-shadow classic-trail";
        element.before(item.trail);
      }
      cards.set(element,item);
      pose(item);
      wake();
    }
    function reveal(element,swap){
      const item=cards.get(element);
      if(!item||quiet()){swap();return Promise.resolve();}
      return new Promise(resolve=>{
        item.flipStart=elapsed;
        item.swap=swap;
        item.done=resolve;
        wake();
      });
    }
    function clear(){
      for(const {shadow,trail,done} of cards.values()){shadow.remove();trail?.remove();done?.();}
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
      focus(target);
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
      renderer.dispose();
      canvas.remove();
      seats.forEach(el=>el.style.removeProperty("translate"));
      notice.remove();
      stage.style.removeProperty("--seat-size");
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
    MatchCleanup.onDestroy(destroy);
    return {round,resize,refresh,focus,fly,reveal,clear,pulse,positions,wake,select,takeoff,captureHand,strike};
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

