(function () {
  "use strict";

  // Coordinates are local to the reading pane, or viewport pixels in #vfx-layer.
  const enabled = () => SETTINGS.vfxLevel !== "minimal" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches && !!Element.prototype.animate;
  const svg = body => `<svg width="100%" height="100%" viewBox="-50 -50 100 100" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
  const transform = (x,y,angle=0,scale=1) => `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${angle}deg) scale(${scale})`;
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
      node.style.opacity = "0";
      const anim = node.animate(frames, {duration, delay, fill:"forwards", easing:"linear"});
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
    const distance=Math.hypot(dx,dy);
    const width=Math.min(size*(bolt ? .52:.79), Math.max(42,distance*(bolt ? .36:.56)));
    if(bow||bolt){
      const limb=bow?"M-9 -45C-12 -27 22 -26 17 0C22 26 -12 27 -9 45":"M-9 -45L10 -32 17 0 10 32 -9 45M-37 0H26";
      draw(svg(`<path d="${limb}" stroke="#613931" stroke-width="8"/><path d="${limb}" stroke="${color}" stroke-width="4"/>`),size*.79,[
        {transform:at(0,.7),opacity:0},{transform:at(0),opacity:1,offset:.32},
        {transform:at(0),opacity:1,offset:.54},{transform:at(-size*.07,.87),opacity:0}
      ],delay*1.85);
      // Anchor both ends to the limbs as the string draws and snaps back.
      const string = stretch => at(-.09*size*.79*(1-stretch))+" scaleX("+stretch+")";
      draw(svg('<path d="M-9 -44L-42 0 -9 44" stroke="#fff7d3" stroke-width="2.2" vector-effect="non-scaling-stroke"/>'),size*.79,[
        {transform:string(.05),opacity:0},
        {transform:string(.42),opacity:1,offset:.32},
        {transform:string(1),opacity:1,offset:.54},
        {transform:string(.08),opacity:1,offset:.74},
        {transform:string(.18),opacity:0}
      ],delay*1.85);

    }
    const arrow=svg(`<path d="M-48 -7L-29 -7 -19 0 -29 7H-48L-41 0Z" fill="${color}" stroke="#fff"/>
      <path d="M-41 0H35" stroke="#392340" stroke-width="6"/><path d="M-41 0H35" stroke="#fff6d2" stroke-width="3"/>
      <path d="M48 0L23 -10 29 0 23 10Z" fill="${color}" stroke="white" stroke-width="2"/><path d="M28 0H45" stroke="#8c5851" stroke-width="2"/>`);
    const duration=bolt?225:309;
    const end=at(distance-width*.46);
    const trailWidth=Math.min(size*.78,distance*.58);
    draw(svg(`<path d="M-50 0L45 -4 48 0 45 4Z" fill="${color}"/><path d="M-36 -8H38M-28 9H20" stroke="#fff"/>`),trailWidth,[
      {transform:at(-width*.36),opacity:0},{transform:at(distance*.52-width*.6),opacity:.95,offset:.65},{transform:at(distance-width*.85),opacity:0}
    ],duration,delay);
    return draw(arrow,width,[
      {transform:at(width*.41-size*.08,.85),opacity:0},{transform:at(width*.41-size*.33),opacity:1,offset:delay/(delay+duration),easing:"cubic-bezier(.36,0,.66,1)"},
      {transform:end,opacity:1}
    ],duration+delay);
  }
  const weapons = {
    sword: '<path d="M0 -49L8 -34 5 18 -5 18 -8 -34Z" fill="#acd3e7" stroke="#fff"/><path d="M0 -48L0 18 -5 18 -7 -34Z" fill="#fbffff"/><path d="M0 -39V12" stroke="#375577" stroke-width="2"/>',
    axe: '<path d="M-5 -40Q18 -31 35 -45Q47 -21 31 -5Q18 -20 -5 -16Z" fill="#8facbf" stroke="#ffc974" stroke-width="3"/><path d="M35 -45Q47 -21 31 -5" stroke="white" stroke-width="5"/>',
    hammer: '<path d="M-36 -42H36L42 -35V-18L35 -11H-35L-42 -18V-35Z" fill="#4d5260" stroke="#ffd585" stroke-width="3"/><path d="M-32 -40V-12M32 -40V-12M0 -39L13 -26 0 -13 -13 -26Z" stroke="#ffb64a" stroke-width="4"/>',
    club: '<path d="M-6 21L-15 -37 -9 -46H9L15 -37 6 21Z" fill="#894122" stroke="#f2b568" stroke-width="3"/><path d="M-13 -29H13M-11 -15H11" stroke="#eed59d" stroke-width="6"/>',
    mace: '<path d="M0 -49L8 -39 24 -41 21 -28 32 -19 18 -11 16 3 0 -5 -16 3 -18 -11 -32 -19 -21 -28 -24 -41 -8 -39Z" fill="#646579" stroke="#ffcd70" stroke-width="3"/><circle cy="-23" r="14" fill="#a36b2a" stroke="#fff3be"/>',
    shield: '<circle r="44" fill="#75381c" stroke="#ffdc8c" stroke-width="5"/><circle r="36" fill="#1a4a49" stroke="#de953d" stroke-width="3"/><path d="M-24 21L0 -26 24 21" stroke="#ffcf62" stroke-width="10"/><path d="M-38 0Q-33 -34 0 -38" stroke="#fff2cd" stroke-width="4"/>',
    fist: '<rect x="-41" y="-20" width="82" height="42" rx="12" fill="#b67129" stroke="#ffe399" stroke-width="4"/>'+[-27,-9,9,27].map(x=>`<circle cx="${x}" r="7" fill="#392718" stroke="#ffe39d"/>`).join("")
  };
  const grip = '<path d="M0 17V43" stroke="#7b3628" stroke-width="9"/><path d="M-20 21L-16 15H16L20 21 0 19Z" fill="#ffcf67" stroke="#fff0ae"/><circle cy="42" r="5" fill="#f5b63e"/>';
  const melee = {Y:"sword",J:"sword",M:"axe",X:"hammer",γ:"hammer",I:"club",V:"mace",Г:"shield",O:"fist"};
  function swing({draw,size},c,dx,dy,second) {
    const kind = melee[c.t] || "sword";
    const side = second || c.t==="J" ? -1 : 1;
    const bash = kind==="shield" || kind==="fist";
    const heavy = !bash && kind!=="sword";
    const duration = c.t==="Y" ? 247 : heavy ? 455 : 332;
    const width = size * (c.t==="J" ? .83 : bash ? .92 : 1.29);
    const body = bash ? weapons[kind] : heavy
      ? '<path d="M0 43V-36" stroke="#79492e" stroke-width="9"/><path d="M-2 40V-35" stroke="#ffca78" stroke-width="2"/>'+weapons[kind]
      : grip+weapons.sword;
    const angle = bash ? 0 : heavy ? 8 : 48;
    const point = (x,y,rotation,scale) => transform(x*side,y,rotation*side,scale);
    // Place the striking surface at the target, accounting for the handle.
    const hitX = kind==="axe" ? -.24 : heavy ? -.04 : -.2;
    const hitY = heavy ? .26 : .19;
    const end = bash ? transform(0,0,0,1.06) : point(width*hitX,width*hitY,angle,1);
    const distance = Math.hypot(dx,dy) || 1;
    const thrust = (d,scale) => transform(dx/distance*d,dy/distance*d,0,scale);
    const windup = bash ? thrust(size*.56,.72)+" scaleX(.65)"
      : heavy ? point(-size*.15,-size*.43,-36,1.06)
      : point(-size*.54,-size*.26,-84,1.11);
    const recovery = bash ? thrust(size*.32,.7)
      : heavy ? point(width*hitX,-size*.08,-10,.85)
      : point(size*.08,size*.28,angle+35,.85);
    if(!bash && !heavy) {
      const trail = svg('<path d="M-48 -43Q10 -47 48 44Q-6 -20 -48 -43" fill="#ffe192" stroke="#fff"/><path d="M-40 -48Q26 -32 45 27" stroke="#ffa342" stroke-width="2"/>');
      draw(trail,width,[
        {transform:point(-size*.28,-size*.15,-23,.3)+" scaleX("+side+")",opacity:0},
        {transform:point(0,0,0,1)+" scaleX("+side+")",opacity:1,offset:.42},
        {transform:point(size*.13,size*.13,4,1.14)+" scaleX("+side+")",opacity:0}
      ],270,duration-114);
    }
    draw(svg(body),width,[
      {transform:end,opacity:1},
      {transform:recovery,opacity:0}
    ],158,duration);
    return draw(svg(body),width,[
      {transform:transform(dx,dy,-65*side,.28),opacity:0},
      {transform:bash ? thrust(size*.34,.85) : point(-size*.43+dx*.25*side,dy*.25-size*.19,-55,.9),opacity:1,offset:.43},
      {transform:windup,opacity:1,offset:.68,easing:"cubic-bezier(.55,0,.92,.5)"},
      {transform:end,opacity:1}
    ],duration);
  }
  function restore({draw,size},c,dx,dy) {
    const [mode,count,,path] = DCARD_SIG(c);
    const color = ink(c,true);
    const petals = full() ? Math.min(count+1,6) : 2;
    const wrap = "гиΛ".includes(c.t);
    const wings = "υл".includes(c.t);
    const root = "πρσбймψΩ".includes(c.t) || c.t==="h" && c.r===0;
    const pulse = "Kфпr".includes(c.t);
    const liquid = mode==="rise" || "д45з".includes(c.t);
    const part = svg(`<path d="${path}" stroke="#fff6d7" stroke-width="2" fill="${color}" fill-opacity=".76"/>`);
    const jobs = [];
    for(let i=0;i<petals;i++){
      const angle = i*360/petals;
      const rad = angle*Math.PI/180;
      const side = Math.cos(rad)*size;
      const rise = Math.sin(rad)*size;
      const sign=i%2?1:-1;
      const from = root ? transform(side*.29,size*.46,0,.05)
        : wings ? transform(sign*size*.54,-size*.13,sign*85,.32)
        : pulse ? transform(0,0,0,1.46) : transform(dx,dy,angle,.17);
      const mid = wings ? transform(sign*size*.28,-size*.23,-sign*24,.94)
        : root ? transform(side*.29,rise*.2,-sign*23,.87)
        : pulse ? transform(0,0,0,.36)
        : wrap ? transform(side*.38,rise*.18,angle+90,1)
        : liquid ? transform(side*.28,-size*.52,0,.84)
        : transform(side*.42,rise*.39,angle-50,1);
      jobs.push(draw(part,size*.58,[
        {transform:from,opacity:0},
        {transform:mid,opacity:1,offset:.55},
        {transform:transform(0,0,wrap?angle+210:wings||pulse?0:angle,pulse?1:.53),opacity:.92}
      ],420-22*i,22*i));
    }
    return Promise.all(jobs);
  }
  function solarCharge({draw,size},dx,dy){
    const side=dx>0?-1:1;
    const poses=[[0,0,.5],[.24,-.09,.83],[.57,.38,1],[.83,.8,1.13],[1,1,.98]];
    function roll(mark,width,offset,spin){
      return draw(svg(mark),size*width,poses.map(([time,d,scale])=>({
        offset:time,opacity:time===0?0:1,
        transform:transform(dx*(1-d)+size*offset*side*scale,dy*(1-d)-Math.sin(d*Math.PI)*size*.45,spin*d*side,scale)+" scaleX("+side+")"
      })),460);
    }
    const wheel='<circle r="36" fill="#6d2414" stroke="#ff9b29" stroke-width="9"/><path d="M-36 0H36M0 -36V36M-25 -25L25 25M25 -25L-25 25" stroke="#ffdc5d" stroke-width="5"/><circle r="16" fill="#fff2a5"/>';
    const horse='<path d="M-46 5L-18 8Q-12 -21 12 -29L19 -41 24 -27 44 -7 38 1 23 -4 20 13 43 9 35 34 30 16 8 27H-27Z" fill="#e77a20" stroke="#fff3ae" stroke-width="4"/><path d="M6 -29L-25 -24 -12 -20 -42 -11 -17 -9 -34 0 -17 2ZM20 -19L30 -15 23 -13Z" fill="#ffdf65"/>';
    if(full()) roll('<path d="M41 28L-47 8 -22 25 -43 28 32 40Z" fill="#ff6330" stroke="#ffbb36" stroke-width="3"/>',1.04,-.49,0);
    return Promise.all([roll(horse,.86,0,0),roll(wheel,.55,-.29,515)]);
  }
  function fleece({draw,size},dx,dy) {
    const jobs=[];
    for(const side of [-1,1]){
      const curl=svg('<path d="M0 -18C48 -66 53 18 19 6C6 1 21 -22 27 -9" stroke="#dd8521" stroke-width="12"/><path d="M0 -21C48 -69 53 15 19 3C6 -2 21 -25 27 -12" stroke="#ffed9d" stroke-width="6"/>');
      jobs.push(draw(curl,size,[
        {transform:transform(dx,dy,side*110,.2)+" scaleX("+side+")",opacity:0},
        {transform:transform(side*size*.22,-size*.23,side*53,.94)+" scaleX("+side+")",opacity:1,offset:.55},
        {transform:transform(0,0,0,1)+" scaleX("+side+")",opacity:1}
      ],420));
    }
    jobs.push(draw(svg('<path d="M0 45Q-49 1 0 -23Q49 1 0 45" fill="#ffbc46" stroke="#fff6aa" stroke-width="5"/><path d="M0 -14V34M-16 12H16" stroke="#fff" stroke-width="7"/>'),size*.73,[
      {transform:transform(0,size*.24,0,.2),opacity:0},
      {transform:transform(0,0),opacity:1}
    ],215,205));
    return Promise.all(jobs);
  }
  function travel(ctx,c,dx,dy,heal,effects,second){
    if (!c._colHex && c.t==="G") return solarCharge(ctx,dx,dy);
    if (heal && c.t==="h" && c.r===4) return fleece(ctx,dx,dy);
    if(heal && DCARD_SIG(c)) return restore(ctx,c,dx,dy);
    if(!c._colHex && (melee[c.t] || c.t==="d" && c.r===1)) return swing(ctx,c,dx,dy,second);
    if(!heal && c.t==="Є")return pandora(ctx,c,dx,dy,effects);
    const {draw,size}=ctx;
    const angle=heal ? 0 : Math.atan2(-dy,-dx)*180/Math.PI;
    if(!heal && "URДη".includes(c.t))return shot(ctx,c,dx,dy,angle);
    const kind=school(c), color=ink(c,heal);
    if(!c._colHex && "ξz".includes(c.t)){
      const bolt=svg('<path d="M6 -50L-22 3 -5 0 -11 49 25 -12 5 -8 19 -50Z" fill="#8debff" stroke="#fff" stroke-width="3"/>');
      if(full()) for(const side of [-1,1]){
        draw(svg('<path d="M-40 5L-14 -7 -19 6 34 -9" stroke="#fff8b8" stroke-width="5"/>'),size*.54,[
          {transform:transform(side*size*.53,-size*.41,90,.36),opacity:0},
          {transform:transform(side*size*.26,-size*.36,0,.9),opacity:1},
          {transform:transform(0,-size*.39,0,.18),opacity:0}
        ],238);
      }
      return draw(bolt,size,[
        {transform:transform(0,-size*.53,14,.12),opacity:0},
        {transform:transform(0,-size*.58,0,.49),opacity:1,offset:.68},
        {transform:transform(0,-size*.21,0,1.18),opacity:1}
      ],344);
    }
    if(!c._colHex && "smiΣ".includes(c.t)){
      const jobs=[];
      for(const side of [-1,1]){
        const shape=svg(`<path d="M0 -39L36 -27Q36 19 0 42Z" fill="${color}" fill-opacity=".58" stroke="#fff5ce" stroke-width="3"/><path d="M4 -28L23 -22 4 19Z" fill="#ffffff" fill-opacity=".63"/>`);
        const pos=(x,r,k)=>transform(side*x*size,0,r*side,k)+" scaleX("+side+")";
        jobs.push(draw(shape,size,[
          {transform:pos(.63,55,.42),opacity:0},
          {transform:pos(.07,-8,1),opacity:1,offset:.52},
          {transform:pos(0,0,.87),opacity:1,offset:.72},
          {transform:pos(0,0,1.04),opacity:1}
        ],353));
      }
      return Promise.all(jobs);
    }
    const stone="ПαSD".includes(c.t)||c.t==="d"&&c.r===0;
    const point="БQδLЇZy".includes(c.t);
    const [mode,,,path]=DCARD_SIG(c)||[];
    const venom = [
      "M-32 0Q-10 -27 24 0Q-10 27 -32 0ZM-20 0H18",
      "M-33 0Q15 -33 23 0Q15 33 -33 0M3 -8Q14 -10 15 0",
      "M-42 -8Q-26 7 -12 -6T28 0L13 12Q-12 -6 -25 9Z",
      "M-42 0L-13 -4Q16 -30 31 0Q16 30 -13 4ZM-3 0H16",
      "M-46 5Q-22 -28 0 -10L17 -18 41 -4 12 0 36 8 12 16 -7 4Q-26 -6 -46 5Z"
    ];
    const glyph=c.t==="p"?venom[c.r]:
      c.t==="β"?"M-38 -19Q30 -42 41 19L10 3 -2 16Z":
      c.t==="ε"?"M-46 -3H46L-36 4ZM-15 -14V14M0 -15V15M15 -14V14":
      stone?"M-24 7L-17 -15 4 -23 22 -8 18 13 -2 23Z M-17 -15L9 -5 18 13M9 -5L4 -23":
      point?"M-46 -2H17L11 -10 46 0 11 10 17 2H-46Z":
      c.t==="Ю"?"M-45 -12Q24 -33 36 -13C48 7 16 6 26 -7M-32 6Q51 2 24 21Q9 27 13 14M-39 23L4 19":
      kind==="fire"?"M-45 -26L-10 -12 -28 -32Q43 -20 33 7Q31 36 -40 24L-9 7Z":
      kind==="tide"?"M-44 21Q-16 23 3 -14Q20 -37 42 -10Q20 -20 22 3T-44 21":
      kind==="storm"?"M-47 5L9 -23 2 -4 49 -11 -13 23 -8 4Z":
      mode==="bite"?"M-28 -32Q2 -38 40 -4L-16 -20ZM-28 32Q2 38 40 4L-16 20Z":
      mode==="cut"?"M-39 -30Q30 -43 43 32Q14 -22 -39 -30Z":
      mode==="spin"||mode==="bind"?path:"M-48 0L7 -7 45 0 7 7ZM-29 -13H4M-31 12H-6";
    const n=c.t==="p"?[3,1,2,1,4][c.r]:c.t==="Ю"?3:1;
    const duration=heal?360:stone?432:point?290:370;
    const tilt=heal ? 15 : stone?330:mode==="spin"?160:mode==="cut"?90:0;
    const jobs=[];
    for(let i=0;i<n;i++){
      const bend=(i-(n-1)/2)*size*.35+(mode==="cut"?(second?-.32:.32)*size:0);
      const arc=stone || c.t==="β" || c.t==="δ" ? -size*.65 : c.t==="p" ? -size*.18*(c.r+1) : 0;
      const rad=angle*Math.PI/180;
      const shape=svg(`<path d="${glyph}" fill="${c.t==="Ю"?"none":stone?"#6a5754":color}" fill-opacity=".86" stroke="${c.t==="Ю"?color:"#ffffec"}" stroke-width="${c.t==="Ю"?4:2}"/>`);
      jobs.push(draw(shape,size*(c.t==="p" ? .48 : stone ? .58 : .82),[
        {transform:transform(dx,dy,angle-tilt,.32),opacity:0},
        {transform:transform(dx*.9,dy*.9,angle-tilt,.83),opacity:1,offset:.21},
        {transform:transform(dx*.55-Math.sin(rad)*bend,dy*.55+arc+Math.cos(rad)*bend,angle-tilt*.45,1.14),opacity:1,offset:.62},
        {transform:transform(0,0,angle,.91),opacity:.9}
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
  // Напрямок, амплітуда і ритм руху окремих частин знака.
  function motion(c,mode,group,pieces,size,duration,heal) {
    const key=c.t;
    const phase=group*2*Math.PI/pieces;
    const x=Math.cos(phase), y=Math.sin(phase), side=group%2 ? -1:1;
    const distance=28+duration/42;
    const turn=duration*.29;
    const point=(at,dx,dy,deg,scale,alpha=1,stretch=1)=>({
      offset:at,opacity:alpha,
      transform:transform(size*dx/100,size*dy/100,deg,scale)+" scaleY("+stretch+")",
      easing:"cubic-bezier(.2,.65,.35,1)"
    });
    const center=(at,scale=1)=>point(at,0,0,0,scale);
    // Спеціальні рухи для випадків, де однаковий матеріал працює по-різному.
    if ("ξzц".includes(key)) return [
      point(0,0,-42,0,.9,0,.06),center(.13,1.12),point(.27,0,0,0,.9,.18),
      point(.36,0,-3,key==="ξ"?-9:8,1.13),point(1,0,7,0,.82,0,1.24)];
    if ("sГTиmΣ".includes(key)) return [
      point(0,side*23,0,side*54,.45,0,.48),center(.24,1.13),
      point(.37,0,4,0,.88,1,.78),center(.55),point(1,0,-8,0,1.15,0)];
    if ("HШ".includes(key)) return [
      point(0,-distance,17,-28,.51,0,.36),point(.34,-10,-12,14,1.11),
      point(.63,11,1,-5,.96),point(1,distance,16,-23,.85,0,.25)];
    if ("rKпф".includes(key)) return [
      point(0,0,0,0,.4,0),center(.17,1.15),center(.31,.87),center(.46,1.07),point(1,0,-14,0,.74,0)];
    if ("ΓΥb".includes(key)) return [
      point(0,0,0,0,.14,0,.36),point(.28,0,-3,0,.65,1,.7),
      point(1,0,key==="b"?0:-20,0,1.42,0,key==="Υ"?.65:1)];
    if ("GΠ7ιC".includes(key)) return [
      point(0,0,0,-turn,.24,0),center(.37),point(.64,0,0,turn*.5,.94),
      point(1,0,0,turn,key==="7"||key==="ι"?.16:1.34,0)];
    if ("Λг8".includes(key)) return [
      point(0,side*distance,22,-110,.46,0),point(.32,side*8,12,60,.88),
      point(.69,0,-3,181,1),point(1,0,-22,226,.58,0)];
    if ("ЮΞυлФ".includes(key) || key==="h" && c.r===4) return [
      point(0,0,14,side*40,.35,0,.44),point(.31,side*9,-4,-side*14,1.02),
      center(.55,.94),point(1,side*16,-38,side*18,1.14,0)];
    switch(mode){
      case "burst": return [point(0,0,0,-8,.09,.5),center(.2,.84),
        point(.52,x*12,y*12,side*13,1.06),point(1,x*distance,y*distance+21,side*distance,.69,0)];
      case "bite": return [point(0,0,0,0,1.41,0,1.24),center(.23,.59),
        center(.36,.82),point(.53,0,1,-6,.63),point(1,0,7,side*14,.89,0)];
      case "cut": return [point(0,-side*distance,-28,-side*51,.61,0,.25),
        center(.19,1.12),point(.45,side*7,6,side*9,1.02),point(1,side*distance,28,side*32,1.12,0,.28)];
      case "pierce": return [point(0,-y*distance,x*distance,0,.31,0,.34),
        point(.17,0,0,0,1.06,1,1.25),center(.36,.91),point(1,y*22,-x*22,0,1.18,0)];
      case "drop": return [point(0,0,-distance,side*17,.96,0,1.34),
        point(.23,0,5,0,1.15,1,.69),center(.45),point(1,0,12,side*10,.74,0)];
      case "grow": return [point(0,0,21,-side*32,.26,0,.32),
        point(.36,0,4,side*8,.92,1,1.08),center(.61),point(1,x*12,-18+y*9,side*18,1.1,0)];
      case "bind": return [point(0,x*25,y*25,-side*64,1.38,0),center(.36,.84),
        center(.57,1.02),point(1,0,0,side*13,.52,0)];
      case "spin": return [point(0,x*21,y*21,-turn*.6,.45,0),center(.47),
        point(1,0,-7,turn*.48,1.2,0)];
      case "rise": return [point(0,x*16,32,side*14,.35,0),
        point(.29,-x*11,9,-side*18,.76),center(.58),point(1,x*17,-distance,side*17,.79,0)];
      case "sink": return [point(0,x*15,-14,-side*25,1.24,0),center(.33),
        point(.6,0,9,side*9,.87),point(1,0,distance,side*28,.55,0,.32)];
      case "pulse": return [point(0,0,0,0,.32,0),center(.26,1.16),center(.49,.91),
        point(1,x*7,y*7,side*14,1.21,0)];
      default: return scores[mode].map(([dx,dy,r,s],i)=>point(i===0?0:i===1?(heal?.42:.25):1,dx,dy,r,s,i===1?1:0));
    }
  }
  function contact({draw,size},c,heal){
    const sig=DCARD_SIG(c);
    if(!sig)return;
    const [mode,count,duration,path]=sig;
    const color=ink(c,heal);
    // Stagger the individual parts without extending the turn or adding timers.
    const pieces = full() ? Math.min(count,4) : 1;
    const stagger = Math.min(65,duration*.32/pieces);
    for(let group=0;group<pieces;group++){
      let shape="";
      for(let i=group;i<count;i+=pieces){
        shape+=`<path transform="rotate(${i*360/count})" d="${path}"/>`;
      }
      const emblem=svg(`<g stroke="${color}" fill="${color}" fill-opacity=".27" stroke-width="4">${shape}</g><g stroke="#fffde6" stroke-width="1.25">${shape}</g>`);
      const frames=full() ? motion(c,mode,group,pieces,size,duration,heal) : scores[mode].map(([x,y,r,s],i)=>({
        transform:transform(size*x/100,size*y/100,r,s),
        opacity:i===2?0:i===1?1:group?0:.36,offset:i===0?0:i===1?(heal ? .42:.25):1
      }));
      draw(emblem,size,frames,duration-group*stagger,group*stagger);
      if(mode==="echo" || (mode==="pulse" && group===0 && full()))draw(emblem,size*.77,frames,duration,110+group*stagger);
    }
    if (!full()) return;
    const kind = school(c);
    if (kind === "storm" || kind === "frost") {
      const lightning = kind === "storm";
      const trace = lightning
        ? "M-17 -49L-8 -28 -16 -21 5 0 -5 9 18 45M-8 -28L8 -32 18 -24 26 -26M5 0L24 -6 33 6"
        : "M0 0L-10 -18 0 -46 9 -20ZM0 -46V0M-10 -18L0 -11 9 -20";
      for(let i=0;i<(lightning?2:6);i++){
        const angle = lightning ? i*32-16 : i*60;
        draw(svg(`<path d="${trace}" stroke="#54cfff" stroke-width="5" fill="#97eaff" fill-opacity=".3"/><path d="${trace}" stroke="white" stroke-width="2"/>`),size,[
          {transform:transform(0,0,angle,.18),opacity:0},
          {transform:transform(0,0,angle,1.08),opacity:1,offset:.23},
          {transform:transform(0,0,angle,lightning?.96:1.26),opacity:0}
        ],lightning?170:420,i*(lightning?87:19));
      }
      return;
    }
    const liquid = c.t==="p" || kind==="vial" || kind==="tide";
    const ember = kind==="fire";
    const green = heal && kind==="leaf";
    const shape = liquid ? "M0 -38Q-37 14 0 21Q37 14 0 -38Z" :
      ember ? "M0 40Q-40 8 -13 -18L-9 -6 6 -46Q37 21 0 40Z" :
      green ? "M-31 31Q-39 -20 32 -35Q32 26 -31 31L13 -17Z" :
      heal ? "M0 -44L7 -8 36 0 7 8 0 44 -7 8 -36 0 -7 -8Z" :
      kind==="stone" ? "M-28 -8L-10 -34 28 -17 32 9 0 30 -23 17Z" :
      "M-3 -42L6 16 0 47 -5 14Z";
    const part=svg(`<path d="${shape}" fill="${color}" stroke="#fff4d2" stroke-width="3"/>`);
    const number = Math.min(6,count+2);
    for(let i=0;i<number;i++){
      const angle = i*360/number + duration%45;
      const x = size*.5*Math.cos(angle*Math.PI/180);
      const y = size*.5*Math.sin(angle*Math.PI/180);
      const rise = heal || ember || c.t==="p";
      const start = rise ? transform(x*.7,size*.2,0,.2) : transform(0,0,angle,.2);
      const peak = rise ? transform(x,0,green?angle:0,1) : transform(x*.64,y*.64,angle+90,1);
      const end = rise ? transform(x*.8,-size*.53,green?angle+65:0,.4)
        : transform(x*1.35,y*1.35+(kind==="stone"?size*.33:0),angle+90,.45);
      draw(part,size*(ember?.26:liquid?.16:.14),[
        {transform:start,opacity:0},{transform:peak,opacity:1,offset:.32},{transform:end,opacity:0}
      ],rise?490:310,i*(rise?39:9));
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
    const sound = beat => snd("cardMotif",{card:c,heal,beat,preview:true,power:!heal && c.cat==="dmg" && c.t!=="p"?18:0});
    if (!enabled()) {
      sound(0);
      return;
    }
    for (const node of button.querySelectorAll(".rite-vfx")) node.getAnimations().forEach(a=>a.cancel());
    const token = Symbol();
    button.previewToken = token;
    const size = button.clientWidth;
    const ctx = scene(button,{x:size*.5,y:size*.6},size*.96,false);
    function show(beat){
      const second=beat>0;
      travel(ctx,c,-size*.25,size*.56,heal,["poison","burn","freeze"],second).then(()=>{
        if(!button.isConnected || token!==button.previewToken) return;
        sound(beat);
        contact(ctx,c,heal);
        if((c.t==="Y" && !second) || (c.t==="Χ" && beat<2)) show(beat+1);
      });
    }
    show(0);
  }
  window.DCARD_RITES = {cast,impact,preview,color:(c,heal=false)=>ink(c,heal)};
})();
