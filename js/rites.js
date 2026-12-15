(function () {
  "use strict";

  // Coordinates are local to the reading pane, or viewport pixels in #vfx-layer.
  const enabled = () => SETTINGS.vfxLevel !== "minimal" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches && !!Element.prototype.animate;
  const svg = body => `<svg width="100%" height="100%" viewBox="-50 -50 100 100" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
  const transform = (x,y,angle=0,scale=1) => `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${angle}deg) scale(${scale})`;
  const sparks = (count,body) => Array.from({length:count},(_,i)=>`<g transform="rotate(${i*360/count})">${body}</g>`).join("");
  const full = () => SETTINGS.vfxLevel === "full";
  const school = c => c._colHex ? "shade" : DCARD_RELICS.school(c);
  function scene(parent, target, size, live) {
    function draw(html, width, frames, duration, delay = 0) {
      const node = document.createElement("div");
      node.className = "rite-vfx";
      node.style.cssText = `position:absolute;pointer-events:none;left:${target.x}px;top:${target.y}px;width:${width}px;height:${width}px;z-index:8;`;
      node.innerHTML = html;
      parent.append(node);
      if (live) MatchCleanup.trackVfx(node);
      const anim = node.animate(frames, {duration, delay, fill:"both", easing:"linear"});
      function dispose() {
        if (live) MatchCleanup.untrackVfx(node);
        node.remove();
      }
      return anim.finished.then(dispose,dispose);
    }
    return {draw,size};
  }
  function battleScene(i) {
    return scene(getVfxLayer(),seatC(i),Math.min(154,innerWidth*.34,innerHeight*.22),true);
  }
  const spirits = {
    poison:["#c2ff63","M0 -26Q-28 9 0 15Q28 9 0 -26"],
    burn:["#ff773c","M0 19Q-20 12 -13 -11L-6 -3 3 -26Q26 10 0 19"],
    freeze:["#7eeaff","M0 -25 14 0 0 25 -14 0Z"],
    vamp:["#ff4269","M-19 -16 -4 -4 0 -13 5 -4 19 -16 10 8 0 19 -10 8Z"],
    purge:["#d5a3ff","M0 -24 6 -6 22 0 6 6 0 24 -6 6 -22 0 -6 -6Z"]
  };
  function pandora({draw,size},c,dx,dy,effects) {
    const box = draw(iconFor(c),size*.95,[
      {transform:transform(dx,dy,10,.45),opacity:0},
      {transform:transform(dx,dy,0,1.15),opacity:1,offset:.24},
      {transform:transform(dx,dy,0,1),opacity:1,offset:.75},
      {transform:transform(dx,dy,0,.7),opacity:0}
    ],880);
    const flights = effects.map((key,i)=>{
      const [color,path] = spirits[key];
      const side = (i-1)*size*.62;
      return draw(svg(`<path d="M0 8Q-34 20 -11 49L0 17 15 39 9 9Z" fill="${color}" opacity=".6"/><path d="${path}" fill="${color}" stroke="#fff" stroke-width="3"/>`),size*.42,[
        {transform:transform(dx,dy,0,.15),opacity:0},
        {transform:transform(dx+side*.72,dy*.84-14,side*.5,1.24),opacity:1,offset:.31},
        {transform:transform(dx*.51+side,dy*.48-9,-side*.26,1.1),offset:.62},
        {transform:transform(0,0,-side*.6,.72),opacity:1}
      ],500,220+i*120);
    });
    return Promise.all([box,...flights]);
  }
  // Motion ends at the recipient, then the engine applies the real result.
  const colors = {stone:"#ffd293",steel:"#b6e3ff",dart:"#ffcf79",fang:"#ff775b",tide:"#52eaff",frost:"#b6f8ff",fire:"#ff8739",leaf:"#9af382",vial:"#55ffba",guard:"#71e7cc",wing:"#ffe0b9",storm:"#ffdf54",shade:"#c180ff",orbit:"#cea6ff",song:"#88fff2",sun:"#ffd561"};
  function ink(c,heal){
    if(c.t==="p")return ["#c8f231","#8af949","#6affcc","#cb67ff","#87ef42"][c.r];
    if(heal)return ({ψ:"#ff86be",ф:"#ff8070",ц:"#ffdc73",B:"#ffce72",м:"#de81ff",t:"#ff7a9e"})[c.t]||colors[school(c)]||"#75ffc0";
    return colors[school(c)]||"#ffe9b3";
  }
  function shot({draw,size},c,dx,dy,angle){
    const bow=c.t==="U", bolt=c.t==="R";
    const color=bolt?"#7bdfff":bow?"#ffa955":c.t==="Д"?"#c3ffeb":"#fbebba";
    const delay=bow?165:bolt?90:32;
    const at=(d,s=1)=>transform(dx+Math.cos(angle*Math.PI/180)*d,dy+Math.sin(angle*Math.PI/180)*d,angle,s);
    if(bow||bolt){
      const limb=bow?"M-9 -45C-12 -27 22 -26 17 0C22 26 -12 27 -9 45":"M-9 -45L10 -32 17 0 10 32 -9 45M-37 0H26";
      draw(svg(`<path d="${limb}" stroke="#613931" stroke-width="8"/><path d="${limb}" stroke="${color}" stroke-width="4"/><path d="M-9 -44L-30 0 -9 44" stroke="#fff7d3" stroke-width="2"/>`),size*.79,[
        {transform:at(0,.7),opacity:0},{transform:at(0),opacity:1,offset:.32},
        {transform:at(0),opacity:1,offset:.54},{transform:at(-size*.07,.87),opacity:0}
      ],delay*1.85);
    }
    const arrow=svg(`<path d="M-48 -7L-29 -7 -19 0 -29 7H-48L-41 0Z" fill="${color}" stroke="#fff"/>
      <path d="M-41 0H35" stroke="#392340" stroke-width="6"/><path d="M-41 0H35" stroke="#fff6d2" stroke-width="3"/>
      <path d="M48 0L23 -10 29 0 23 10Z" fill="${color}" stroke="white" stroke-width="2"/><path d="M28 0H45" stroke="#8c5851" stroke-width="2"/>`);
    const width=size*(bolt?.52:.82);
    const duration=bolt?215:276;
    const end=at(Math.hypot(dx,dy)-width*.42);
    draw(svg(`<path d="M-50 0L45 -4 48 0 45 4Z" fill="${color}"/><path d="M-36 -8H38M-28 9H20" stroke="#fff"/>`),size,[
      {transform:at(-width*.36),opacity:0},{transform:at(Math.hypot(dx,dy)*.54-width*.6),opacity:.95,offset:.65},{transform:end,opacity:0}
    ],duration,delay);
    return draw(arrow,width,[
      {transform:at(width*.25,.85),opacity:0},{transform:at(0),opacity:1,offset:delay/(delay+duration),easing:"cubic-bezier(.36,0,.66,1)"},
      {transform:end,opacity:1}
    ],duration+delay);
  }
  function travel(ctx,c,dx,dy,heal,effects,second){
    if(!heal && c.t==="Є")return pandora(ctx,c,dx,dy,effects);
    const {draw,size}=ctx;
    const angle=Math.atan2(-dy,-dx)*180/Math.PI;
    if(!heal && "URДη".includes(c.t))return shot(ctx,c,dx,dy,angle);
    const kind=school(c), color=ink(c,heal);
    const stone="ПαSD".includes(c.t)||c.t==="d"&&c.r===0;
    const point="БQδLЇZy".includes(c.t);
    const [mode,,path]=DCARD_SIG(c)||[];
    const glyph=heal||c.t==="p"?"M-19 0Q-14 -28 18 0Q-14 28 -19 0Z":
      stone?"M-24 7L-17 -15 4 -23 22 -8 18 13 -2 23Z M-17 -15L9 -5 18 13M9 -5L4 -23":
      point?"M-46 -2H17L11 -10 46 0 11 10 17 2H-46Z":
      c.t==="Ю"?"M-45 -12Q24 -33 36 -13C48 7 16 6 26 -7M-32 6Q51 2 24 21Q9 27 13 14M-39 23L4 19":
      kind==="fire"?"M-45 -26L-10 -12 -28 -32Q43 -20 33 7Q31 36 -40 24L-9 7Z":
      kind==="tide"?"M-44 21Q-16 23 3 -14Q20 -37 42 -10Q20 -20 22 3T-44 21":
      kind==="storm"?"M-47 5L9 -23 2 -4 49 -11 -13 23 -8 4Z":
      mode==="bite"?"M-28 -32Q2 -38 40 -4L-16 -20ZM-28 32Q2 38 40 4L-16 20Z":
      mode==="cut"?"M-39 -30Q30 -43 43 32Q14 -22 -39 -30Z":
      mode==="spin"||mode==="bind"?path:"M-48 0L7 -7 45 0 7 7ZM-29 -13H4M-31 12H-6";
    const n=heal||c.t==="p"||c.t==="Ю"?3:1;
    const duration=heal?360:stone?432:point?290:370;
    const tilt=stone?330:mode==="spin"?160:mode==="cut"?90:0;
    const jobs=[];
    for(let i=0;i<n;i++){
      const bend=(i-(n-1)/2)*size*.35+(mode==="cut"?(second?-.32:.32)*size:0);
      const arc=stone?-size*.65:heal?-size*.24:0;
      const rad=angle*Math.PI/180;
      const shape=svg(`<path d="${glyph}" fill="${c.t==="Ю"?"none":stone?"#6a5754":color}" fill-opacity=".86" stroke="${c.t==="Ю"?color:"#ffffec"}" stroke-width="${c.t==="Ю"?4:2}"/>`);
      jobs.push(draw(shape,size*(heal||c.t==="p"?.48:stone?.58:.82),[
        {transform:transform(dx,dy,angle-tilt,.32),opacity:0},
        {transform:transform(dx*.9,dy*.9,angle-tilt,.83),opacity:1,offset:.21},
        {transform:transform(dx*.55-Math.sin(rad)*bend,dy*.55+arc+Math.cos(rad)*bend,angle-tilt*.45,1.14),opacity:1,offset:.62},
        {transform:transform(0,0,angle,heal?.36:.91),opacity:.9}
      ],duration-i*42,i*42));
    }
    return Promise.all(jobs);
  }

  const scores={
    burst:[[0,0,-9,.2],[0,0,0,.82],[0,0,14,1.37]],
    grow:[[0,18,-14,.18],[0,2,0,.98],[0,-9,5,1.14]],
    rise:[[0,27,0,.66],[0,0,0,1],[0,-28,12,1.08]],
    bite:[[0,0,0,1.28],[0,0,0,.68],[0,0,-4,.93]],
    spin:[[0,0,-93,.48],[0,0,12,1],[0,0,169,1.08]],
    pulse:[[0,0,0,.4],[0,0,0,1.14],[0,0,0,.92]],
    cut:[[-25,-22,-34,.6],[0,0,0,1.12],[21,18,27,1.25]],
    pierce:[[0,15,0,.36],[0,0,0,1],[0,-12,0,1.22]],
    bind:[[0,0,-40,1.4],[0,0,0,.96],[0,0,5,.58]],
    drop:[[0,-27,0,.96],[0,0,0,1.14],[0,10,0,.84]],
    sink:[[0,-8,0,1.1],[0,0,0,1],[0,23,-8,.42]],
    echo:[[0,0,0,.14],[0,0,0,.7],[0,0,0,1.4]]
  };
  function contact({draw,size},c,heal){
    const sig=DCARD_SIG(c);
    if(!sig)return;
    const [mode,count,path]=sig;
    const color=ink(c,heal);
    const shape=sparks(count,`<path d="${path}"/>`);
    const emblem=svg(`<g stroke="${color}" fill="${color}" fill-opacity=".23" stroke-width="4">${shape}</g><g stroke="#fffde6" stroke-width="1.25">${shape}</g>`);
    const duration=heal?730:mode==="cut"?410:mode==="spin"?720:560;
    const frames=scores[mode].map(([x,y,r,s],i)=>({
      transform:transform(size*x/100,size*y/100,r,s),
      opacity:i===2?0:i===1?1:.36,offset:i===0?0:i===1?(heal?.42:.25):1
    }));
    draw(emblem,size,frames,duration);
    if(mode==="echo"||mode==="pulse")draw(emblem,size*.77,frames,duration,110);
    if (!heal) {
      draw(svg(`<circle cx="0" cy="0" r="36" stroke="${color}" stroke-width="5" fill="none"/>`),size*.88,[
        {transform:transform(0,0,0,.32),opacity:.92},
        {transform:transform(0,0,0,1.38),opacity:0}
      ],260);
      if (!full()) {
        draw(svg('<path d="M-40 3 -8 -3 -16 -18 -2 -8 3 -34 7 -8 27 -15 12 -1 40 2 8 5 2 31 -3 6Z" fill="#fff9d5"/>'),size*.64,[
          {transform:transform(0,0,12,.38),opacity:.95},
          {transform:transform(0,0,18,1.08),opacity:0}
        ],165);
      }
    }
    if (!full()) return;
    if (heal) { 
      const cross=svg('<path d="M-9 -33H9V-9H33V9H9V33H-9V9H-33V-9H-9Z" fill="#49f8ab" stroke="#effff9" stroke-width="5"/>');
      for(let i=-1;i<=1;i++) draw(cross,size*.21,[
        {transform:transform(i*size*.23,size*.25,0,.6),opacity:0},
        {transform:transform(i*size*.27,0,0,1),opacity:1,offset:.35},
        {transform:transform(i*size*.29,-size*.39,0,.8),opacity:0}
      ],510,Math.abs(i)*92);
    } else {
      draw(svg('<path d="M-48 4 -9 -4 -20 -22 -3 -10 4 -42 9 -9 33 -18 15 -1 48 2 9 6 3 38 -4 7Z" fill="#fff9d5"/>'),size*.92,[
        {transform:transform(0,0,18,.36),opacity:1},
        {transform:transform(0,0,25,1.22),opacity:0}
      ],210);
    }
  }
  function cast(act,def,c,heal=false,effects=[],second=false) {
    if (!enabled()) return Promise.resolve();
    const target = seatC(def);
    const rect = T[act]?.e?.getBoundingClientRect();
    const origin = rect?.width ? {x:rect.left+rect.width/2,y:rect.top+rect.height/2} : seatC(act);
    return travel(battleScene(def),c,origin.x-target.x,origin.y-target.y,heal,effects,second);
  }
  function impact(index,c,heal=false) {
    if (enabled() && c && document.getElementById("p"+index)) contact(battleScene(index),c,heal);
  }
  function preview(button,c,heal) {
    if (!enabled()) return;
    for (const node of button.querySelectorAll(".rite-vfx")) node.getAnimations().forEach(a=>a.cancel());
    const token = Symbol();
    button.previewToken = token;
    const size = button.clientWidth;
    const ctx = scene(button,{x:size*.5,y:size*.6},size*.96,false);
    travel(ctx,c,-size*.25,size*.56,heal,["poison","burn","freeze"],false).then(()=>{
      if (button.isConnected && token===button.previewToken) contact(ctx,c,heal);
    });
  }
  window.DCARD_RITES = {cast,impact,preview,color:(c,heal=false)=>ink(c,heal)};
})();
