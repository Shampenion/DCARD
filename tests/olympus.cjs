// Автономна перевірка зі свіжим профілем, без Firebase та зовнішніх шрифтів.
const fs = require("node:fs"), path = require("node:path"), {spawnSync} = require("node:child_process");
const root = path.resolve(__dirname, "..");
const browser = process.env.DCARD_BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const temp = path.resolve(require("node:os").tmpdir());
const dir = fs.mkdtempSync(path.join(temp,"ol-test-"));
process.on("exit",()=>{
  if(path.dirname(dir)===temp && /^ol-test-[A-Za-z0-9]{6}$/.test(path.basename(dir))) {
    try { fs.rmSync(dir,{recursive:true,force:true,maxRetries:3}) }
    catch(err){console.warn("Тимчасовий профіль зайнято",dir,err.code)}
  }
});
const [mode="home", width="1366", height="768"] = process.argv.slice(2);
if(!/^[a-z0-9-]+$/.test(mode)) throw Error(mode);
const full = ["final","replay","return"].includes(mode);
const budget = mode==="draft-six" ? 32000 : full ? 150000 : mode==="duel" ? 20000 : 4800;
console.log(mode,width,height);
const concept=["oracle","vault"].includes(mode);
const html = fs.readFileSync(path.join(root,"index.html"),"utf8")
  .replace(/<script src="https:[^>]+><\/script>|<link [^>]*https:[^>]*>/g,"")
  .replace("<head>",full||mode==="draft-six" ? '<head><script>window.requestAnimationFrame=fn=>setTimeout(()=>fn(performance.now()),40);window.cancelAnimationFrame=clearTimeout;</script>' : '<head>')
  .replace("<head>",'<head><base href="'+require("node:url").pathToFileURL(root+path.sep).href+'"><script>window.errors=[];onerror=(m,s,l)=>errors.push(m+" "+s+":"+l);onunhandledrejection=e=>errors.push(String(e.reason));</script>')
  .replace("</head>",concept ? "<style>"+fs.readFileSync(path.join(__dirname,"concepts.css"),"utf8")+"</style></head>" : "</head>")
  .replace("</body>", mode.startsWith("cards-") ?
    '<script src="tests/card-study.js?v=5"></script></body>' : "</body>")
  .replace("</body>",`<script>
  const mode="${mode}", q=s=>document.querySelector(s), click=s=>q(s).click();
  if(${concept})document.documentElement.classList.add(mode);
  let checked=0, ended=false, initialGames;
  const full=${full};
  if(full||mode==="draft-six"){
    // Віртуальний годинник Edge не просуває всі анімації разом із таймерами.
    let seed=427;
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    setInterval(()=>{
      for(const anim of document.getAnimations()){
        if(anim.playState==="running"&&anim.effect?.getTiming().iterations===1) anim.finish();
      }
      if(!full)return;
      const exit=q("#btn-pm-exit");
      if(ended||!exit)return;
      ended=true;
      check(PROFILE.games===initialGames+1,"game count");
      check(alive().length<=1&&turn>1,"end state");
      if(mode==="return")exit.click();
      if(mode==="replay")click("#btn-pm-play-again");
    },160);
  }
  function check(cond,label){if(!cond)errors.push(label);checked++}
  setTimeout(()=>{
    check(innerWidth===${Number(width)},"width "+innerWidth);
    check(!!q(".ol-home")&&!q("#ol-load"),"home");
    check(document.body.scrollWidth<=innerWidth,"width");
    for(const el of document.querySelectorAll(".ol-home button")){
      const b=el.getBoundingClientRect();
      if(b.width)check(b.left>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1,"overflow "+el.id)
    }
    check(!document.querySelector(".ol-home img,.ol-realm,.ol-disc") && !getComputedStyle(q(".ol-home")).backgroundImage.includes("url("),"raster lobby");
    if(mode.startsWith("cards-")){
      DCARD_STUDY.show(mode.slice(6),check);
      return;
    }
    if(mode==="prefs"){
      click("#card-settings");
      for(const [preset,fps] of [["high",60],["med",45],["low",30]]){
        click("[data-preset='"+preset+"']");
        check(SETTINGS.fps===fps,preset+" fps");
      }
      check(!SETTINGS.blurGlow && SETTINGS.vfxLevel==="minimal","low effects");
      click("[data-stab=audio]");
      const initial=mute;
      click("#set-mute-btn");
      check(initial!==mute && SoundEngine.isMuted()===mute,"mute");
      click("#set-mute-btn");
      check(initial===mute && SoundEngine.isMuted()===mute,"unmute");
      check(!!MU?.mg && !!SoundEngine.getContext(),"audio context");
      return;
    }
    if(mode.startsWith("map")){
      click(".ol-play");
      click("#btn-campaign-open");
      const chapter=Number(mode[3])||1;
      if(chapter!==1) click("#btn-cf-ch"+chapter);
      const style=Number(mode[4])||0;
      for(let i=0;i<style;i++)click("#at-style");
      check(document.querySelectorAll(".cf-ow-node").length===12,"node count");
      check(q(".cf-ow-root").dataset.atlas===String(style),"atlas style");
      check(document.querySelectorAll(".cf-routes-svg g").length>=11,"routes");
      check(q(".at-head").scrollWidth<=innerWidth,"header width");
      if(mode.includes("select"))click(".cf-ow-node[data-cfnode='1']");
      if(mode.includes("loot"))click("#btn-cf-chests-mob");
      return;
    }
    if(mode.startsWith("deck")){
      click("#btn-ranked-deck");
      setTimeout(()=>{
        const keys=()=>Array.from(document.querySelectorAll("#db-tray .is-filled"),t=>t.dataset.key).join(" ");
        const initial=keys();
        const point=el=>{const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]};
        const emit=(el,type,[x,y])=>el.dispatchEvent(new PointerEvent("pointer"+type,{pointerId:8,isPrimary:true,button:0,clientX:x,clientY:y,pointerType:innerWidth<830?"touch":"mouse",bubbles:true}));
        const start=()=>{
          for(const card of document.querySelectorAll("#db-catalog .db-card-tile")){
            const grip=innerWidth<830?card.querySelector(".db-grip"):card;
            const pos=point(grip);
            emit(grip,"down",pos);
            emit(grip,"move",[pos[0]+15,pos[1]-35]);
            const eligible=q(".db-allow");
            if(eligible)return eligible;
            emit(grip,"cancel",pos);
          }
        };
        if(mode==="deck")return;
        if(innerWidth<=800){
          const modal=q(".db-modal");
          const counts=()=>q("#db-summary").textContent;
          const spent=()=>parseInt(q("#db-budget-val").textContent,10);
          const original=spent();
          click("#db-browse");
          click("#db-filters");
          click("[data-cat=heal]");
          const input=q("#db-search");
          input.value="а";
          input.dispatchEvent(new Event("input"));
          modal.scrollTop=220;
          const scroll=modal.scrollTop;
          click("#db-mine");
          click("#db-tray .is-filled");
          check(q(".db-picking")&&q("#db-target").textContent.includes("Заміна"),"slot target");
          click("#db-mine");
          check(keys()===initial,"cancel");
          click("#db-browse");
          check(input.value==="а"&&q("[data-cat=heal]").classList.contains("is-active")&&modal.scrollTop===scroll,"restore filters and position");
          click("#db-mine");
          const first=q("#db-tray .is-filled");
          const cost=first.querySelectorAll(".da-cost i").length;
          first.click();
          for(const tile of document.querySelectorAll("#db-catalog button")){
            if(tile.dataset.key===first.dataset.key || Number(tile.dataset.r)!==0)continue;
            tile.click();
            if(!q(".db-picking"))break;
          }
          check(keys()!==initial&&spent()===original-cost+1,"replace and recalculate");
          check(q("#db-tray .db-changed")&&counts().includes("6/6"),"changed slot");
          const saved=keys().split(" ").sort().join();
          click("#db-save-btn");
          check(!q("#deckbuilder-ov.open"),"save");
          click("#btn-ranked-deck");
          check(keys().split(" ").sort().join()===saved,"reopen saved deck");
          click("#db-clear-btn");
          const empty=q("#db-tray .is-dmg .is-empty:nth-child(5)");
          empty.click();
          const tile=q("#db-catalog button");
          tile.click();
          tile.click();
          check(q("#db-tray .is-dmg .is-filled:nth-child(5)")&&counts().includes("1/6")&&spent()===1,"add once to exact slot");
          click("#db-auto-btn");
          check(counts().includes("6/6")&&spent()<=25,"auto");
          return;
        }
        const first=start();
        check(!!first&&!!q(".db-flight"),"drag");
        emit(window,"cancel",[0,0]);
        check(keys()===initial&&!q(".db-flight"),"cancel");
        const allowed=start();
        const bad=q("#db-tray .db-tray-slot:not(.db-allow)");
        emit(window,"up",point(bad));
        check(keys()===initial,"reject invalid");
        const target=start();
        emit(window,"move",point(target));
        emit(window,"up",point(target));
        check(keys()!==initial&&!q(".db-flight"),"drop");
        click("#db-clear-btn");
        const empty=start();
        emit(window,"up",point(empty));
        check(document.querySelectorAll("#db-tray .is-filled").length===1,"empty slot");
      },1350);
      return;
    }
    if(mode==="agora"||mode==="shop"){
      click("#btn-market-open");
      check(q(".mkt-daily-card")&&q("#market-ov").classList.contains("open"),"showcase");
      return;
    }
    if(mode==="rules"){
      click("#card-codex");
      click(".cx-tips summary");
      check(!!q(".cx-tips[open]"),"tactics");
      click("#cx-tabs [data-cat=rules]");
      click(".cx-md-nav-btn[data-id=ranked]");
      check(q(".cx-md-detail").textContent.includes("Перетягни"),"deck rules");
      click(".cx-md-nav-btn[data-id=moirai]");
      check(q(".cx-md-detail").textContent.includes("10 секунд"),"draft rules");
      return;
    }
    if(mode==="journey"){
      click(".ol-play");
      click("#btn-campaign-open");
      const pose=q("#cf-world").style.transform;
      for(let i=1;i<=3;i++){
        click("#at-style");
        check(q(".cf-ow-root").dataset.atlas===String(i%3)&&q("#cf-world").style.transform===pose,"position");
      }
      click(".cf-ow-node[data-cfnode='1']");
      click("#btn-cf-fight");
      check(CAMPAIGN?.lvl===1&&P.length===2,"campaign launch");
      return;
    }
    if(mode==="arenas"){
      for(const ar of ARENAS){
        applyArena(ar);
        check(q("#sn-scene").dataset.scene===ar.id && document.querySelectorAll("#sn-scene>svg").length===2, ar.id);
        check(document.querySelectorAll("#arena-bg .ar-layer").length===1 && !!q("#arena-bg .ar-art"),"single arena "+ar.id);
      }
      check(ARENAS.length===10,"arena count");
      applyArena(null);
      check(!q("#arena-bg").childElementCount,"arena cleanup");
      check(!q("#sn-scene").childElementCount && !q("#sn-scene").dataset.scene,"scene cleanup");
      return;
    }
    if(mode==="lookup"){
      const card=q(".ol-relic");
      card.click();
      click(".ol-caption");
      check(q("#cx-search").value===card.getAttribute("aria-label") && !!q(".cx-item .da-face"),"card lookup");
      click("#cx-close");
      check(q("#codex-ov").getAttribute("aria-hidden")==="true","codex close");
      check(!q("#cx-grid").childElementCount && !q("#cx-folio").childElementCount,"codex cleanup");
      return;
    }
    if(mode==="fan"||mode==="home"||${concept}){
      const cards=document.querySelectorAll(".ol-relic");
      check(cards.length===5,"fan");
      for(const button of cards){
        button.click();
        check(button.getAttribute("aria-pressed")==="true"&&q(".ol-caption").textContent===button.getAttribute("aria-label")&&button.getAttribute("aria-label")!=="undefined"&&!!button.querySelector("svg"),"relic");
      }
      cards[2].click();
      return;
    }
    if(mode==="single"){
      let calls=0;
      openProfileModal=()=>calls++;
      click("#btn-open-profile");
      check(calls===1,"profile opened "+calls+" times");
      return;
    }
    if(mode.startsWith("open-")){
      const id=mode.slice(5);
      if(id==="btn-campaign-open"||id==="btn-online-open"||id==="btn-ranked-play")click(".ol-play");
      click("#"+id);
      const panel={"btn-online-open":"net","btn-open-glory":"glory","btn-open-profile":"profile","btn-campaign-open":"campaign","card-settings":"settings","card-codex":"codex","btn-ranked-play":"ranked-setup","btn-ranked-deck":"deckbuilder"}[id];
      if(panel)check(q("#"+panel+"-ov").getBoundingClientRect().height>20,"invisible "+panel);
      if(id==="btn-open-profile")check(!getFavoriteCard() && q(".pst-fav-name")?.textContent==="Ще немає","empty profile");
      if(id==="card-codex"){
        const faces=[...document.querySelectorAll(".cx-item .da-face")];
        check(faces.length>120,"card gallery");
        for(const cost of [3,4,5]){
          const face=faces.find(el=>el.classList.contains("da-special") && el.dataset.cost===String(cost));
          check(face && getComputedStyle(face).backgroundImage.includes("special-"+cost+".svg") &&
            face.querySelectorAll(".da-cost i").length===cost,"special frame "+cost);
        }
      }
      return;
    }
    click(".ol-play");
    check(!q("#ol-modes").hidden,"drawer");
    if(mode==="tour"){
      click("[data-tcount='3']");
      click("#btn-tour-start");
      check(TOUR?.n===3&&P.length===3,"tournament size");
      return;
    }
    if(mode==="draft"||mode==="draft-six"){
      const more=q("[data-step='1']"),less=q("[data-step='-1']");
      check(less.disabled,"minimum participants");
      for(let i=3;i<=6;i++){more.click();check(BENTO_MOIRAI_PLAYERS===i,"draft count "+i)}
      check(more.disabled,"maximum participants");
      less.click(); more.click();
      click("#btn-moirai-open");
      check(DraftEngine.isActive() && q("#draft-ov").classList.contains("open"),"draft start");
      if(mode==="draft-six"){
        const picker=setInterval(()=>{
          q(".dr-card-btn:not(:disabled)")?.click();
          if(!DraftEngine.isActive()&&P.length===6){
            clearInterval(picker);
            check(P.every(p=>p.hand.length===10),"draft deal");
          }
        },150);
      }
      return;
    }
    if(mode==="modes")return;
    if(mode==="exit"){
      q("#btn-quick-fight").dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
      check(q("#ol-modes").hidden,"Escape");return
    }
    click("[data-pcount='"+(mode==="four"?4:2)+"']");
    initialGames=PROFILE.games;
    click("#btn-quick-fight");
    check(P.length===(mode==="four"?4:2),"player count");
    check(P.every(p=>[10,12].includes(p.hand.length)),"initial hands");
    if(mode==="battle"){
      for(const card of [{t:"d",r:0},{t:"h",r:1},{t:"m",r:3}]){
        const face=cardEl(card,0).querySelector(".da-face");
        check(face?.querySelector(".fx-pill .da-"+DCARD_RANKED.getCardCategory(card)) &&
          face.querySelectorAll(".da-cost i").length===DCARD_RANKED.getCardCost(card),"battle header "+card.t);
      }
    }
    if(mode==="hud"){
      const statuses=q("#p1 .pl-side-sts");
      const mark=document.createElement("span");
      mark.className="st";
      mark.textContent="+15";
      statuses.appendChild(mark);
      const bounds=mark.getBoundingClientRect(),panel=q("#p1 .sn-legend").getBoundingClientRect();
      check(panel.width>0 && panel.left>=bounds.right,"status obscures name");
      mark.remove();
    }
    if(mode==="ring"){
      const ring=q("#ring"), rotor=q(".ring-rotor"), paths=[...ring.querySelectorAll("path")];
      const S=ring.viewBox.baseVal.width;
      check(paths.length===16 && rotor.querySelectorAll("animateTransform").length===1,"single ring");
      check(getComputedStyle(rotor).animationName==="none","no CSS rotation");
      ring.pauseAnimations();
      for(const t of [0,5.5,11,22,600,1799]){
        ring.setCurrentTime(t);
        const base=ring.getCTM().inverse();
        const ok=paths.every((path,i)=>{
          const m=base.multiply(path.getCTM()), theta=(i/16+t/22)*Math.PI*2;
          return Math.hypot(m.e-S/2-.3*S*Math.cos(theta),m.f-S/2-.3*S*Math.sin(theta))<.05;
        });
        check(ok,"ring position at "+t);
      }
      place();
      check(q(".ring-rotor")===rotor,"rotor retained");
      SETTINGS.arenaBgAnim=false;
      syncArenaRingAnimation();
      check(ring.animationsPaused(),"disabled ring");
      abortMatchToMenu();
      check(FrameLimiter.getActiveLoopCount()===0 && Object.values(MatchCleanup.getStats()).every(x=>!x),"cleanup");
    }
    if(mode==="restart"){abortMatchToMenu();click(".ol-play");click("#btn-quick-fight")}
    if(mode==="effects"){
      const idle=q(".ol-play").animate([{opacity:0},{opacity:1}],{duration:5000});
      bigImpact(40);
      setTimeout(()=>check(idle.playState!=="paused","unrelated animation paused"),25);
      setTimeout(()=>{
        abortMatchToMenu();
        check(!document.body.classList.contains("cine")&&HS===0,"stale impact");
      },55);
    }

    if(mode.startsWith("scene-")){
      const arena=ARENAS.find(a=>a.id===mode.slice(6));
      applyArena(arena);
      check(q("#sn-scene").dataset.scene===arena.id,"scene");
    }
    if(mode==="duel"||full)setInterval(()=>{
      if(!ended&&res&&P[0]?.alive){const card=q("#hand .card:not(.stone):not(.time-locked-card)");card?.click();if(res)card?.click()}
    },300);
  },150);
  setTimeout(()=>{
    if(mode.startsWith("map")){
      const pic=q(".at-land canvas");
      const sky=q(".cf-viewport > .at-sky");
      const bounds=sky.getBoundingClientRect();
      const top=document.body.dataset.hall ? q("#ov").getBoundingClientRect().bottom : 0;
      const nav=q(".ol-header nav")?.getBoundingClientRect();
      const bottom=nav && nav.top>=top && nav.bottom>=innerHeight-1 ? nav.top : innerHeight;
      check(bounds.left<=0 && bounds.right>=innerWidth && bounds.top<=top && bounds.bottom>=bottom,"full bleed background between navigation bars");
      const chapter=Number(mode[3])||1;
      const nodes=getCampaignNodes(chapter);
      check(pic?.width===2000 && nodes.every(n=>pic.getContext("2d").getImageData(n.x,n.y,1,1).data[3]===255),"painted nodes");
      for(const path of document.querySelectorAll(".cf-routes-svg g path:first-child")){
        const d=path.getAttribute("d");
        const points=Array.from(d.matchAll(/([0-9]+) ([0-9]+)/g),m=>[Number(m[1]),Number(m[2])]);
        check(d.includes("Q")===(chapter===1),"chapter route shape");
        const matches=([x,y])=>nodes.find(n=>n.x===x&&n.y===y);
        check(matches(points[0])?.next.includes(matches(points.at(-1))?.id),"connected levels");
      }
      if(mode.includes("select"))check(!!q(".cf-duel-card"),"select level");
    }
    if(mode==="duel")check(turn>1||P.some(p=>p.hand.length<(CUR_ARENA.id==="pantheon"?12:10)),"no card played");
    if(["battle","restart","four"].includes(mode))check(q("#hand .card")&&q(".ol-medal"),"missing HUD");
    if(mode==="draft-six")check(!DraftEngine.isActive()&&P.length===6&&q("#hand .card"),"six player draft");
    if(full)check(ended,"result not reached");
    if(mode==="return")check(q("#ov").style.display!=="none"&&!P.length,"return to menu");
    if(mode==="return")check(!q("#hand .card,#seats .pl,#arena-bg .ar-layer"),"battle cleanup");
    if(mode==="replay")check(P.length===2&&gameId>1,"replay");
    document.documentElement.setAttribute("data-report",JSON.stringify({checked,errors,mode,turn:typeof turn==="number"?turn:0}));
  },${budget-300});
  </script></body>`);
const page=path.join(dir,"test.html");
fs.writeFileSync(page, `<!doctype html><body style="margin:0;background:#060a11;overflow:${mode.startsWith("cards-")?"hidden":"auto"}"><iframe style="border:none" width="${width}" height="${height}"></iframe><script>const frame=document.querySelector("iframe");frame.srcdoc=${JSON.stringify(html).replaceAll("<","\\u003c")};setInterval(()=>{let report=frame.contentDocument.documentElement.dataset.report;if(report)document.documentElement.dataset.report=report},50)</script>`);
const proc=spawnSync(browser,["--headless=new","--no-first-run","--disable-extensions","--disable-background-networking",
  "--user-data-dir="+path.join(dir,"profile"),"--window-size="+(Number(width)+(mode.startsWith("cards-")?0:30))+","+(Number(height)+(mode.startsWith("cards-")?0:30)),"--force-device-scale-factor=1",
  "--virtual-time-budget="+budget,"--dump-dom","--screenshot="+path.join(dir,"screen.png"),
  require("node:url").pathToFileURL(page).href],{encoding:"utf8",maxBuffer:24*1024*1024,timeout:100000,windowsHide:true});
const result=proc.stdout?.match(/data-report="([^"]+)"/)?.[1].replaceAll("&quot;",'"');
if(proc.status===0 && process.env.DCARD_PREVIEW)fs.copyFileSync(path.join(dir,"screen.png"),path.join(root,"../preview-"+mode+((mode.startsWith("cards-")||mode==="battle")?"-"+width:"")+".png"));
console.log(result||proc.error||proc.stderr.slice(-900));
if(!result||JSON.parse(result).errors.length)process.exitCode=1;
