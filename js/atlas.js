// Оформлення кампанії. Координати беруться тільки з даних глави.
(function(){
  "use strict";
  const plates = ["","polis-twilight","boreas","hydropolis"];
  const names = ["Живопис","Діорама","Пергамент"];
  let style = 0;
  function route(nodes, done, dims) {
    const paths = [];
    for (const a of nodes) for (const id of a.next || []) {
      const b = nodes.find(n=>n.id===id);
      if (!b) continue;
      const bend = b.isSide ? 46 : 22;
      const x=(a.x+b.x)/2 + (Math.abs(b.y-a.y)>100?bend:0);
      const y=(a.y+b.y)/2 - (Math.abs(b.x-a.x)>90?bend:0);
      const d="M"+a.x+" "+a.y+" Q"+x+" "+y+" "+b.x+" "+b.y;
      const open=done.includes(a.lvl);
      paths.push(`<g class="${open?"at-travelled":"at-pending"}">
        <path d="${d}" stroke="#151426" opacity=".72" stroke-width="12"/>
        <path d="${d}" stroke="${b.isSide?"#e3b7ff":open?"#ffbb44":"#fff0c6"}" stroke-width="${open?7:5}" ${open?"":'stroke-dasharray="1 16"'}/>
        </g>`);
    }
    return `<svg class="cf-routes-svg" aria-hidden="true" viewBox="0 0 ${dims.w} ${dims.h}" fill="none" stroke-linecap="round">${paths.join("")}</svg>`;
  }
  function terrain(ch,nodes,dims,mode){
    if(mode===0)return '<img class="at-paint" src="assets/maps/'+plates[ch]+'.png" alt="" draggable="false" decoding="async">';
    const ink=mode===2;
    const [sea,coast,land,edge,shade,roof,stone]=ink ?
      ["#b89964","#735135","#f5d598","#664127","#815236","#9e4528","#ffe7ae"] :
      [["#10263b","#64c7bd","#55925f","#284344","#192435","#c34e34","#ffdeb1"],
       ["#102044","#8fe5ef","#a1c6e9","#486ba1","#283953","#4d75ae","#fff5d9"],
       ["#0b3039","#62b897","#587949","#28453c","#192734","#7f4198","#e0cf91"]][ch-1];
    const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
    const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
    const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
    const tree=(x,y,h)=>`<g transform="translate(${x} ${y}) scale(${h})">
      ${rect(-4,-24,8,24,edge)}
      ${path("M0-99 18-27 10-12H-11L-17-27Z",ink?"#886136":ch===2?"#33628a":"#114043")}
      ${path("M0-99 0-15-11-12-17-27Z",ink?"#b69055":ch===2?"#d4f3ff":"#29715a")}</g>`;
    const temple=path("M-68-3H68L84 7H-84Z",stone)+rect(-84,7,168,6,edge)+
      rect(-54,-60,108,56,shade)+many(5,i=>rect(-61+28*i,-62,12,60,stone)+rect(-53+28*i,-59,4,56,coast))+
      path("M-74-58H74V-69L0-104-74-69Z",roof)+path("M-58-69 0-96 58-69Z",stone)+path("M-33-73 0-87 33-73Z",roof);
    const island=(n)=>{
      const x=n.x,y=n.y,w=n.isSide?123:n.isBoss?188:155;
      const top="M-"+w+" 0L-"+(w-48)+" -67 -12 -98 "+(w-34)+" -68 "+w+" 3 "+(w-45)+" 66 18 87 -"+(w-59)+" 66Z";
      const landmark=n.isBoss||n.isSide||n.id%3===1 ?
        '<g transform="translate(0 -50) scale('+(n.isBoss?1.06:.73)+')">'+temple+'</g>' :
        ch===2 ? path("M-96-44-38-136 12-69 49-143 108-44Z",edge)+path("M-66-91-38-136-7-95-41-104ZM21-89 49-143 82-88 46-105Z",stone) :
        tree(-49,-44,1.05)+tree(-15,-50,1.3)+tree(32,-52,.9);
      return `<g transform="translate(${x} ${y})">
        <ellipse cy="38" rx="${w+16}" ry="97" fill="none" stroke="${coast}" opacity=".6" stroke-width="2"/>
        <g transform="translate(0 33)" stroke="${coast}" stroke-width="5">${path(top,shade)}</g>
        ${path(top,edge)}${path("M-"+w+" 0l48-67V-29L-"+w+" 34ZM18 87l"+(w-63)+" -21v32l-"+(w-63)+" 21Z",shade)}
        <g transform="translate(0 -10)" stroke="${edge}" stroke-width="3">${path(top,land)}</g>
        ${tree(-w+39,-12,.62)+tree(w-43,-13,.72)+tree(w-25,3,.44)}
        ${landmark}
        ${many(5,i=>rect(-40+i*14,-31+6*i,80-i*10,5,stone))}
      </g>`;
    };
    const waves=many(320,i=>`<path d="M${(i*137)%dims.w} ${(i*i*37+i*3)%dims.h}q12 10 24 0t24 0" stroke="${coast}" stroke-width="2" opacity=".33" fill="none"/>`);
    const rose=ink?`<g transform="translate(${ch===2?730:780} 260)" fill="none" stroke="${edge}" opacity=".7">
      <circle r="104"/><circle r="119" stroke-dasharray="2 6" stroke-width="10"/>
      ${many(8,i=>'<g transform="rotate('+i*45+')">'+path("M0 0-17-17 0-"+(i%2?80:142)+"Z",edge)+path("M0 0 17-17 0-"+(i%2?80:142)+"Z",stone)+'</g>')}
      <circle r="18" fill="${roof}"/></g>`:"";
    const shapes=nodes.slice().sort((a,b)=>a.y-b.y).map(island).join("");
    return `<svg class="at-paint" viewBox="0 0 ${dims.w} ${dims.h}" aria-hidden="true">${rect(0,0,dims.w,dims.h,sea)+waves+rose+shapes}</svg>`;
  }
  function mount(root,ch,nodes,dims) {
    const control=root.querySelector("#at-style");
    const layer=root.querySelector(".at-land");
    function draw(){
      root.dataset.atlas=String(style);
      control.textContent=names[style];
      control.setAttribute("aria-label","Оформлення карти — "+names[style]+". Змінити на "+names[(style+1)%names.length]);
      layer.innerHTML=terrain(ch,nodes,dims,style);
      const image=layer.querySelector("img");
      if(image)image.onerror=()=>{if(image.isConnected){style=1;draw()}};
    }
    control.onclick=()=>{style=(style+1)%names.length;draw();snd("swap")};
    draw();
  }
  window.DCARD_ATLAS={mount,route};
})();
