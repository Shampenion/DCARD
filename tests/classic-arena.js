// Standalone staging study. It simulates one exchange, with no profile, network or match writes.
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const listen = (...args) => MatchCleanup.trackDom(...args);
  const scene = window.DCARD_SCENE, stage = $('stage'), menu = $('menu');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
  const mix = (a,b,t) => a+(b-a)*t;
  const lerp = (u,v,t) => u.map((x,i)=>mix(x,v[i],t));
  const unit = v => v.map(x=>x/Math.hypot(...v));
  const times = (v,s) => v.map(x=>x*s);
  const plus = (u,v) => u.map((x,i)=>x+v[i]);
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const smooth = t => t*t*(3-2*t);
  const ramp = (t,a,b) => smooth(clamp((t-a)/(b-a)));
  const transform = (node,x,y,extra='') => { node.style.transform='translate3d('+x+'px,'+y+'px,0) '+extra; };
  const opacity = (node,v) => {node.style.opacity=v;};
  function add(parent, cls, content='',tag='div'){
    const el=document.createElement(tag);
    el.className=cls;
    el.innerHTML=content;
    parent.appendChild(el);
    return el;
  }
  const pi=Math.PI;
  const opponentRelease=660, opponentLand=1110;
  const choiceAt=2720, release=3010, land=3440;
  const revealStart=3530, reveal=3750, hit=3990, answer=4630;
  const clearStart=5580, clearEnd=5870, end=6350;
  let time=choiceAt, count=2, selected=3, scroll=0, loop=null, watch=false;
  let w,h,portrait,compact,badge,plate,cardW,spacing,view,draw,camKey='',fixed=false;
  let players=[], placements=[], audio=null, sound=false, resumeAfterMenu=false;
  let pickFrom=-1,pickTime=0,pickBlend=1,pickLoop=null;
  const roster=[
    ['Вайбкод',2,4,86],['Вартовий Акрополя',1,5,72],['Селена',0,8,94],
    ['Оракул Дельфів',5,3,55],['Кассандра',4,2,83],['Кібер',3,1,78]
  ];
  // Card faces and costs use the same entries as the isolated card studies.
  window.DCARD_RANKED={getCardCost:entry=>entry.sp?5:entry.r+1,getCardCategory:entry=>entry.cat};
  function card(t,r,value){
    const cat=t==='m'?'spec':t==='h'?'heal':'dmg';
    const label=cat==='spec'?'100%':cat==='heal'?'+'+R[r].h:'−'+(value||R[r].d);
    const entry={t,r,sp:cat==='spec',key:t==='m'?'sp:m':t+':'+r,cat,
      name:Array.isArray(NAMES[t])?NAMES[t][r]:NAMES[t],labelHtml:label};
    return {...entry,html:DCARD_CARDS.face(entry),amount:value||R[r][t]||0};
  }
  const cards=[card('I',0,12),card('d',0),card('d',1),card('d',2),card('d',3),card('Z',2,23),
    card('h',0),card('h',1),card('h',2),card('m',3)];
  const attack=cards[2];
  const hand=cards.map((item,i)=>{
    const el=add($('hand'),'card',item.html,'button');
    el.setAttribute('aria-label',item.name+' '+item.labelHtml);
    el.dataset.index=i;
    return el;
  });
  const played=[0,1].map(i=>{
    const root=$('table'), shadow=add(root,'shadow'), edge=add(root,'tc edge'), plate=add(root,'tc');
    const front=add(plate,'front'), back=add(plate,'back');
    const label=add($('vfx-layer'),'caption');
    return {shadow,edge,plate,front,back,label};
  });
  const result=add($('vfx-layer'),'result');
  function setCard(slot,c) {
    slot.front.innerHTML=c.html;
    slot.back.innerHTML=DCARD_CARDS.categoryIcon(c);
    slot.back.className='back '+c.cat;
    slot.label.textContent=c.name+'  '+c.labelHtml;
  }
  setCard(played[0],attack);
  setCard(played[1],cards[selected]);

  function buildSeats() {
    $('seats').replaceChildren();
    players=Array.from({length:count},(_,i)=>{
      const [name,av,b,hp]=roster[i===count-1?5:i], banner=PL_BANNERS[b];
      const frame=DCARD_SHIELDS.render({shape:banner.shape,colors:banner.shieldColors,
        rarIdx:['common','rare','epic','mythic','legendary'].indexOf(banner.rarity)},id=>'seat'+i+id);
      const root=add($('seats'),'pl');
      root.setAttribute('aria-label',name);
      const theme={shapeClass:'hp-shape-pill',animClass:'',styleAttr:''};
      root.innerHTML=DCARD_SANCTUARY.seatReadout(name,theme);
      root.querySelector('.sn-legend').classList.add('vitals');
      add(root,'crest',frame+uniquifySvgIds(AV_SVG[av]));
      const condition=add(root,'condition',(i%2?UI_IC.plus:UI_IC.shield)+' '+(1+i%2));
      condition.setAttribute('aria-label',i%2?'Відновлення, 2 кола':'Захист, 1 коло');
      const timer=add(root,'turn',UI_IC.timer+'<span></span>');
      return {root,timer,hp,name};
    });
  }
  function resize() {
    w=stage.clientWidth;
    h=stage.clientHeight;
    portrait=w<h*0.99;
    compact=matchMedia('(max-aspect-ratio:1/1),(max-height:580px)').matches;
    badge=compact?clamp(Math.min(w*.137,h*.093),40,66):clamp(Math.min(w*.065,h*.096),56,110);
    plate=compact?clamp(w*.242,86,128):clamp(Math.min(w*.14,h*.214),130,205);
    cardW=clamp(Math.min(h*(portrait ? .135 : .148),w*(portrait ? .248:.109)),48,168);
    spacing=portrait?cardW*.82:Math.min(cardW*.89,(w*.88-cardW)/9);
    stage.style.setProperty('--badge',badge+'px');
    stage.style.setProperty('--plate',plate+'px');
    for(const el of hand){
      el.style.width=cardW+'px';
      el.style.height=cardW*1.4+'px';
    }
    scroll=scrollFor(selected);
    camKey='';
    render();
  }
  function anchor(i) {
    const angle=i*2*pi/count;
    const diagonal=count===3||count>=5;
    const scale=portrait?(diagonal?1.19:1.12):1.015;
    return [Math.sin(angle)*scene.rx*scale,0.27,Math.cos(angle)*scene.rz*scale];
  }
  function scores(t) {
    const c=cards[selected], reflected=c.t==='m';
    const local=players[0].hp-(t>=hit&&!reflected?attack.amount:0);
    const remote=players[count-1].hp-(reflected&&t>=hit?attack.amount:0);
    return [Math.min(100,local+(t>=answer&&c.cat==='heal'?c.amount:0)),
      remote-(t>=answer&&c.cat==='dmg'?c.amount:0)];
  }
  function seatPositions(t) {
    const [local,opponent]=scores(t);
    const active=t<opponentLand?count-1:t<release?0:t>=clearEnd?0:-1;
    return players.map((p,i)=>{
      const near=i===0, far=i===count-1;
      const [x,y]=view.project(anchor(i));
      const side=Math.abs(Math.sin(i*2*pi/count))>.25;
      const outward=side&&w>h*1.51;
      const flip=near||(side&&(outward?x<w/2:x>w/2));
      p.root.classList.toggle('side',side);
      const left=compact?plate/2+6:flip?plate+badge*.55+8:badge*.5+12;
      const right=compact?plate/2+6:flip?badge*.5+12:plate+badge*.55+8;
      const pad=compact ? badge*.34+58 : badge*.5;
      const raised=watch ? 0 : fixed ? 1 : ramp(t,1430,2010)-ramp(t,release,release+350);
      // Clamp only the readable billboard. The orbital anchor remains fixed in space.
      const sx=portrait&&side ? (x<w/2?left:w-right) : clamp(x,left,w-right);
      const reach=compact ? 1.64+raised*.36 : 1.76+raised*.24;
      const limit=near ? h-cardW*reach-pad-8 : h-pad-5;
      const sy=clamp(y-(portrait&&!side&&!near?badge*.46:0),Math.min(58,h*.135)+badge/2+4,limit);
      p.root.classList.toggle('left',flip);
      p.root.classList.toggle('active',active===i);
      transform(p.root,sx-badge/2,sy-badge/2);
      const hp=near?local:far?opponent:p.hp;
      const cardsLeft=10-Number(near?t>=release:far&&t>=opponentRelease);
      DCARD_SANCTUARY.updateSeat(p.root,hp,100,cardsLeft,0);
      p.root.style.setProperty('--life',hp/100);
      p.timer.hidden=active!==i;
      if(active===i) {
        const seconds=25-Math.floor((t<opponentLand?t:t<release?t-opponentLand:t-clearEnd)/1000);
        const clock=p.timer.lastElementChild;
        if(clock.textContent!==seconds+' с')clock.textContent=seconds+' с';
      }
      return [sx,sy];
    });
  }
  function scrollFor(i) {
    const max=Math.max(0,(9*spacing+cardW*1.15-w)/2+9);
    return clamp((i-4.5)*spacing,-max,max);
  }
  function fan(i,choice,close,emphasis) {
    const index=i-4.5+(i<selected ? .5:-.5)*close;
    const angle=(index*0.031)*(1-emphasis);
    const scale=1+emphasis*.095;
    const x=w/2+index*spacing-scroll;
    const y=h-cardW*(.81+choice*.085+emphasis*.31-index*index*.005);
    return {x,y,angle,scale};
  }
  function drawHand(t) {
    const choice=fixed ? Number(t>=2000&&t<release) : ramp(t,1430,2010)-ramp(t,release,release+350);
    const close=fixed ? Number(t>=release) : ramp(t,release,release+300);
    const lift=fixed ? Number(t>=2000) : ramp(t,2060,2430);
    const ready=!watch&&t>=2000&&t<release;
    $('hand').hidden=watch;
    opacity($('hand'),.73+choice*.27);
    hand.forEach((el,i)=>{
      const isPick=i===selected;
      el.hidden=isPick&&t>=release;
      el.classList.toggle('ready',ready);
      el.tabIndex=ready?0:-1;
      el.setAttribute('aria-disabled',String(!ready));
      const highlight=lift*(isPick?pickBlend:i===pickFrom?1-pickBlend:0);
      const {x,y,angle,scale}=fan(i,choice,close,highlight);
      el.style.zIndex=String(highlight>.45?20:i+1);
      transform(el,x-cardW/2,y+cardW*.7-h,'rotate('+angle+'rad) scale('+scale+')');
    });
  }

  // The hand is a screen plane. Only the release frame is unprojected, so
  // subsequent camera movements cannot drag a flying card with the screen.
  function launch(second) {
    const camera=scene.view(w,h,second&&!watch&&!fixed?1:0,0);
    const fromHand=second&&!watch;
    const pose=fan(selected,1,0,1);
    const [sx,sy]=placements[second?0:count-1];
    const start=fromHand?[pose.x,pose.y]:[mix(sx,w/2,.14),mix(sy,camera.cy,.14)];
    const pixels=fromHand?cardW*pose.scale:badge*.75;
    // Intersect the bottom of the tilted card with a plane just above the rim.
    const floorDepth=(camera.eye[1]-.24)/(camera.back[1]-(start[1]+pixels*.7-camera.cy)*camera.down[1]/camera.lens);
    const depth=fromHand?floorDepth:Math.min(floorDepth,camera.project(anchor(second?0:count-1))[2]-.45);
    return {point:camera.unproject(...start,depth),width:pixels*depth/camera.lens,
      right:camera.right,down:camera.down};
  }
  function drawCard(t,idx) {
    const second=idx===1, obj=played[idx], from=second?release:opponentRelease, to=second?land:opponentLand;
    const u=clamp((t-from)/(to-from));
    const visible=t>=from && t<clearEnd;
    const fade=(1-ramp(t,clearStart,clearEnd))*(fixed?ramp(u,0,.4):1);
    for(const node of [obj.plate,obj.edge,obj.shadow]) node.hidden=!visible;
    obj.label.hidden=!visible||t<reveal||(!compact&&w>=900&&h>550);
    if(!visible)return;
    const width=portrait?1.69:1.64, yaw=second ? .096:-.086;
    const slot=[(second?1:-1)*width*.65,.038,second ? .24:-.24];
    const targetX=[Math.cos(yaw),0,Math.sin(yaw)],targetY=[-Math.sin(yaw),0,Math.cos(yaw)];
    // The response stays face-up. Only the hidden attack turns over.
    const roll=second ? Math.sin(pi*u)*.24 : pi*(1-ramp(t,revealStart,reveal));
    const start=u>=1||fixed ? {point:slot,width,right:targetX,down:targetY} : launch(second);
    const travel=fixed?1:1-Math.pow(1-u,2.45);
    const pitch=fixed?1:ramp(u,.07,.99);
    let center=lerp(start.point,slot,travel);
    const size=mix(start.width,width,ramp(travel,0,.84));
    const tangent=unit(lerp(start.down,targetY,pitch));
    const normal=unit(cross(tangent,lerp(start.right,targetX,pitch)));
    const across=cross(normal,tangent);
    const angle=fixed ? 0 : roll;
    const rotated=plus(times(across,Math.cos(angle)),times(normal,Math.sin(angle)));
    const face=second||(fixed?t>=reveal:Math.cos(angle)>=0);
    const axisX=times(rotated,(face?1:-1)*size),axisY=times(tangent,size*1.4);
    // Keep the lowest corner on or above the stone, then settle and slide.
    const clearance=(Math.abs(axisX[1])+Math.abs(axisY[1]))/2;
    if(!fixed) {
      center[0]+=Math.sin(pi*u)*(second ? .25:-.15);
      center[1]+=Math.sin(pi*Math.min(1,u/.78))*(second ? .69 : .66);
      center[2]+=Math.sin(pi*u)*(second ? .29:-.17);
    }
    center[1]=Math.max(center[1],slot[1]+clearance);
    const matrix=p=>view.plane(p,axisX,axisY,160,224);
    obj.plate.style.transform=matrix(center);
    obj.edge.style.transform=matrix(plus(center,[.002,-.036,.008]));
    obj.front.hidden=!face;
    obj.back.hidden=face;
    opacity(obj.plate,fade);
    opacity(obj.edge,fade);
    const shadowAt=[center[0]+center[1]*.17,.005,center[2]+center[1]*.1];
    const onStone=1-ramp(Math.hypot(shadowAt[0]/scene.rx,shadowAt[2]/scene.rz),.67,.95);
    const projectShadow=([x,y,z])=>[x+.17*y,0,z+.1*y];
    const shadowX=projectShadow(axisX);
    const shadowY=projectShadow(axisY);
    obj.shadow.style.transform=view.plane(shadowAt,shadowX,shadowY,160,224);
    opacity(obj.shadow,onStone*fade*clamp(.91-center[1]*.73,.11,.9));
    if(!obj.label.hidden){
      const [x,y]=view.project(plus(slot,times(targetY,width*.82)));
      const c=second?cards[selected]:attack;
      const text=w<460?c.labelHtml:c.name+'  '+c.labelHtml;
      if(obj.label.textContent!==text)obj.label.textContent=text;
      transform(obj.label,x,y,'translateX(-50%)');
      opacity(obj.label,fade);
    }
  }
  function drawResult(t) {
    const c=cards[selected], second=t>=answer, mirror=c.t==='m';
    const when=second?answer:hit;
    const heal=second&&c.cat==='heal';
    const who=mirror||(second&&!heal)?count-1:0;
    result.hidden=t<hit||t>when+885||(second&&mirror);
    if(result.hidden)return;
    result.classList.toggle('heal',heal);
    const message=mirror?'Відбиття  −'+attack.amount:second?c.labelHtml:'−'+attack.amount;
    if(result.textContent!==message)result.textContent=message;
    const [x,y]=placements[who];
    const yDir=who===0?-1:1;
    const lift=fixed?0:10*ramp(t,when,when+760);
    const dy=yDir*(badge*.52+lift+(compact&&who!==0?50:0)+20);
    const central=Math.abs(x-w/2)<badge;
    const dx=central&&compact?(x<w/2?1:-1)*(badge*.5+(mirror?62:34)):0;
    const resultY=compact?(central?y:y+badge*.38+62):y+dy;
    transform(result,clamp(x+dx,mirror?58:26,w-(mirror?58:26)),resultY,'translate(-50%,-50%)');
    opacity(result,ramp(t,when,when+90)-ramp(t,when+680,when+885));
  }
  function render() {
    fixed=motion.matches||$('still').checked||document.body.matches('.gfx-no-particles,.perf-no-arena-anim');
    const t=time;
    const choice=watch||fixed?0:ramp(t,1420,2010)-ramp(t,release+65,revealStart+145);
    const duel=watch||fixed?0:ramp(t,release+65,revealStart+145)-ramp(t,clearEnd,end);
    const key=choice+'|'+duel;
    if(camKey!==key){
      view=scene.view(w,h,choice,duel);
      draw(view);
      camKey=key;
    }
    placements=seatPositions(t);
    drawHand(t);
    drawCard(t,0);
    drawCard(t,1);
    drawResult(t);
    $('time').value=t;
    const phase=t<1420||t>=clearEnd?0:t<release?1:2;
    Array.from($('angles').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===phase)));
  }
  function playIcon() {
    $('play').innerHTML=loop?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg>':UI_IC.play;
    $('play').setAttribute('aria-label',loop?'Зупинити':'Відтворити');
  }
  function stop() {
    loop?.stop();
    loop=null;
    playIcon();
  }
  function tone() {
    if(!sound)return;
    audio ||= new AudioContext();
    if(audio.state==='suspended')audio.resume();
    const t=audio.currentTime, osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.setValueAtTime(185,t);
    osc.frequency.exponentialRampToValueAtTime(62,t+.12);
    gain.gain.setValueAtTime(.16,t);
    gain.gain.exponentialRampToValueAtTime(.001,t+.16);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t+.18);
  }
  function play() {
    if(time>=end)time=0;
    if(portrait&&time<2000)scroll=scrollFor(selected);
    if(loop)return;
    loop=FrameLimiter.loop((now,dt)=>{
      const last=time;
      time=Math.min(end,time+dt*1000);
      if([opponentLand,land,hit,answer].some(cue=>cue>last&&cue<=time&&!(cue===answer&&cards[selected].t==='m')))tone();
      render();
      if(time===end)stop();
    });
    playIcon();
  }
  function seek(ms) {
    stop();
    time=clamp(ms,0,end);
    render();
  }
  function select(i,center=false) {
    if(time<2000||time>=release||watch)return;
    if(center)scroll=scrollFor(i);
    if(selected!==i){
      pickFrom=selected;
      selected=i;
      setCard(played[1],cards[i]);
      pickTime=0;
      pickLoop?.stop();
      pickBlend=fixed?1:0;
      if(!fixed)pickLoop=FrameLimiter.loop((now,dt)=>{
        pickTime+=dt*1000;
        pickBlend=ramp(pickTime,0,150);
        render();
        return pickBlend<1;
      });
    }
    render();
  }
  function confirm(i) {
    if(time<2000||time>=release||watch)return;
    select(i);
    stop();
    time=choiceAt+100;
    play();
  }
  let drag=null, moved=false;
  hand.forEach((el,i)=>{
    listen(el,'pointerenter',e=>{
      if(e.pointerType==='mouse'&&!drag&&!loop)select(i);
    });
    listen(el,'click',e=>{
      if(moved&&e.detail)return;
      if(e.detail&&portrait&&i!==selected)select(i,true);
      else confirm(i);
    });
    listen(el,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const next=clamp(i+(e.key==='ArrowLeft'?-1:1),0,9);
      select(next,true);
      hand[next].focus({preventScroll:true});
    });
    listen(el,'focus',()=>{if(el.matches(':focus-visible'))select(i,true);});
    listen(el,'pointerdown',e=>{
      moved=false;
      if(!portrait||watch)return;
      drag={x:e.clientX,offset:scroll};
      el.setPointerCapture(e.pointerId);
    });
    listen(el,'pointermove',e=>{
      if(!drag)return;
      const dx=drag.x-e.clientX;
      if(Math.abs(dx)>6)moved=true;
      if(moved){
        scroll=clamp(drag.offset+dx,scrollFor(0),scrollFor(9));
        render();
      }
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(el,event,()=>{drag=null;});
  });
  listen($('time'),'input',()=>seek(+$('time').value));
  listen($('play'),'click',()=>loop?stop():play());
  listen($('replay'),'click',()=>{seek(0);play();});
  listen($('count'),'change',()=>{
    count=+$('count').value;
    buildSeats();
    render();
  });
  listen($('hud'),'click',()=>{
    const full=document.body.classList.toggle('full');
    $('hud').setAttribute('aria-pressed',String(full));
  });
  for(const btn of $('angles').children)listen(btn,'click',()=>seek(+btn.dataset.time));

  function panel(which) {
    const settings=which==='Налаштування';
    $('settings').hidden=!settings;
    $('info').hidden=settings;
    $('menu-title').textContent=which;
    if(which==='Лог'){
      const events=['Кібер починає дуель.'];
      if(time>=opponentLand)events.push('Карта атаки лежить сорочкою догори.');
      if(time>=land)events.push('Відповідь на столі.');
      if(time>=reveal)events.push(attack.name+' проти карти «'+cards[selected].name+'».');
      const [local,other]=scores(time);
      if(time>=hit)events.push('Здоров’я після удару. Вайбкод — '+local+', Кібер — '+other+'.');
      $('info').textContent=events.join(' ');
    } else if(which==='Кодекс'){
      $('info').textContent='Карти цієї дуелі';
      for(const c of cards) add($('info'),'entry',c.name+' · '+c.labelHtml+' · '+
        (c.t==='m'?'відбиває вхідну атаку':c.cat==='heal'?'відновлення здоров’я':'пряма шкода'));
    } else {
      $('info').textContent='Виберіть ракурс під сценою або перетягніть повзунок. У фазі вибору натисніть карту для відповіді. На телефоні гортайте руку, торкніться карти й підтвердьте повторним дотиком. На клавіатурі використовуйте стрілки й Enter.';
    }
    menu.querySelectorAll('nav button:not(.sound)').forEach(el=>el.setAttribute('aria-pressed',String(el.title===which)));
  }
  function pause(section='Пауза') {
    if(!menu.open){
      resumeAfterMenu=!!loop;
      stop();
      menu.showModal();
    }
    panel(section);
  }
  for(const nav of document.querySelectorAll('nav')){
    for(const [title,icon] of [['Лог','menu'],['Кодекс','book'],['Налаштування','gear'],['Звук','sndOff']]){
      const audioButton=title==='Звук';
      const el=add(nav,audioButton?'sound':'',UI_IC[icon]+(nav.closest('dialog')||!audioButton?'<span>'+title+'</span>':''),'button');
      el.title=title;
      el.setAttribute('aria-label',title);
      if(audioButton)el.setAttribute('aria-pressed','false');
      listen(el,'click',()=>{
        if(!audioButton)return pause(title);
        sound=!sound;
        for(const b of document.querySelectorAll('.sound')){
          b.firstElementChild.outerHTML=sound?UI_IC.sndOn:UI_IC.sndOff;
          b.setAttribute('aria-pressed',String(sound));
        }
        tone();
      });
    }
  }
  listen($('pause'),'click',()=>pause());
  listen($('resume'),'click',()=>menu.close());
  listen(menu,'close',()=>{if(resumeAfterMenu)play();});
  listen($('still'),'change',render);
  listen(motion,'change',render);
  listen($('watch'),'change',()=>{watch=$('watch').checked; render();});
  listen($('fps'),'change',()=>FrameLimiter.setTargetFps(+$('fps').value));
  listen(document,'keydown',e=>{
    if(e.key==='Escape'&&!menu.open){e.preventDefault();pause();}
    if(e.code==='Space'&&e.target===document.body){e.preventDefault();loop?stop():play();}
  });
  listen(document,'visibilitychange',()=>{if(document.hidden&&loop)pause();});
  listen(window,'resize',resize);
  function setup() {
    try {
      draw=scene.create($('temple'));
      buildSeats();
      resize();
      playIcon();
      $('error').hidden=true;
    } catch(err) {
      $('error').hidden=false;
      $('error').textContent=err.message;
      console.error(err);
    }
  }
  listen($('temple'),'webglcontextlost',e=>{e.preventDefault();stop();});
  listen($('temple'),'webglcontextrestored',setup);
  setup();
})();
