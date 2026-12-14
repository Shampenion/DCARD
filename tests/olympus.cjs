// Автономна перевірка зі свіжим профілем, без Firebase та зовнішніх шрифтів.
const fs = require("node:fs"), path = require("node:path"), {spawnSync} = require("node:child_process");
const root = path.resolve(__dirname, "..");
const browser = process.env.DCARD_BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(),"ol-test-"));
const [mode="home", width="1366", height="768"] = process.argv.slice(2);
if(!/^[a-z0-9-]+$/.test(mode)) throw Error(mode);
console.log(dir);
const html = fs.readFileSync(path.join(root,"index.html"),"utf8")
  .replace(/<script src="https:[^>]+><\/script>|<link [^>]*https:[^>]*>/g,"")
  .replace("<head>",'<head><base href="'+require("node:url").pathToFileURL(root+path.sep).href+'"><script>window.errors=[];onerror=(m,s,l)=>errors.push(m+" "+s+":"+l);onunhandledrejection=e=>errors.push(String(e.reason));</script>')
  .replace("</body>",`<script>
  const mode="${mode}", q=s=>document.querySelector(s), click=s=>q(s).click();
  let checked=0;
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
    if(mode==="fan"||mode==="home"){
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
    if(mode.startsWith("open-")){click("#"+mode.slice(5));return}
    click(".ol-play");
    check(!q("#ol-modes").hidden,"drawer");
    if(mode==="modes")return;
    if(mode==="exit"){
      q("#btn-quick-fight").dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
      check(q("#ol-modes").hidden,"Escape");return
    }
    click("[data-pcount='"+(mode==="four"?4:2)+"']");
    click("#btn-quick-fight");
    check(P.length===(mode==="four"?4:2),"player count");
    check(P.every(p=>[10,12].includes(p.hand.length)),"initial hands");
    if(mode==="restart"){abortMatchToMenu();click(".ol-play");click("#btn-quick-fight")}
    
    if(mode==="duel")setInterval(()=>{
      if(res&&P[0]?.alive){const card=q("#hand .card:not(.stone):not(.time-locked-card)");card?.click();if(res)card?.click()}
    },300);
  },150);
  setTimeout(()=>{
    if(mode==="duel")check(turn>1||P.some(p=>p.hand.length<(CUR_ARENA.id==="pantheon"?12:10)),"no card played");
    if(["battle","restart","four"].includes(mode))check(q("#hand .card")&&q(".ol-medal"),"missing HUD");
    document.documentElement.setAttribute("data-report",JSON.stringify({checked,errors,mode,turn:typeof turn==="number"?turn:0}));
  },${mode==="duel"?19500:3200});
  </script></body>`);
const page=path.join(dir,"test.html");
fs.writeFileSync(page, `<!doctype html><body style="margin:0;background:#060a11"><iframe style="border:none" width="${width}" height="${height}"></iframe><script>const frame=document.querySelector("iframe");frame.srcdoc=${JSON.stringify(html).replaceAll("<","\\u003c")};setInterval(()=>{let report=frame.contentDocument.documentElement.dataset.report;if(report)document.documentElement.dataset.report=report},50)</script>`);
const proc=spawnSync(browser,["--headless=new","--no-first-run","--disable-extensions","--disable-background-networking",
  "--user-data-dir="+path.join(dir,"profile"),"--window-size="+(Number(width)+30)+","+(Number(height)+30),"--force-device-scale-factor=1",
  "--virtual-time-budget="+(mode==="duel"?20000:3500),"--dump-dom","--screenshot="+path.join(dir,"screen.png"),
  require("node:url").pathToFileURL(page).href],{encoding:"utf8",maxBuffer:24*1024*1024,timeout:45000,windowsHide:true});
const result=proc.stdout?.match(/data-report="([^"]+)"/)?.[1].replaceAll("&quot;",'"');
if(proc.status===0 && process.env.DCARD_PREVIEW)fs.copyFileSync(path.join(dir,"screen.png"),path.join(root,"../preview-"+mode+".png"));
console.log(result||proc.error||proc.stderr.slice(-900));
if(!result||JSON.parse(result).errors.length)process.exitCode=1;
