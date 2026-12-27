(function(){
  function show(mode,check){
    const catalog=DCARD_RANKED.buildCatalog();
    if(mode==="collection"){
      document.getElementById("card-codex").click();
      check(document.querySelectorAll("#cx-grid .da-face").length===catalog.length,"catalog "+catalog.length);
    }else if(mode==="workshop"){
      document.getElementById("btn-ranked-deck").click();
      if(innerWidth<=800)document.getElementById("db-browse").click();
    }else if(["sheet","detail","picks"].includes(mode)){
      const sheet=document.createElement("main");
      sheet.style.cssText="position:fixed;inset:0;z-index:99999;background:#111825;display:grid;grid-template-columns:repeat(12,1fr);gap:8px;padding:12px;align-content:start";
      const entries=mode==="picks"?["Ґ","z","u","q","Л","6","d","p","y","a","c","Λ"].map(t=>catalog.find(c=>c.t===t&&(t!=="d"||c.r===3)&&(t!=="p"||c.r===1))):mode==="detail" ? ["Є:4","h:4","sp:z"].map(key=>catalog.find(c=>c.key===key)) : catalog;
      if(mode==="detail")sheet.style.cssText+=";grid-template-columns:repeat(3,1fr);gap:24px;padding:24px;align-content:center";
      if(mode==="picks")sheet.style.cssText+=";grid-template-columns:repeat(4,1fr);gap:16px;padding:20px;align-content:center";
      sheet.innerHTML=entries.map(c=>DCARD_CARDS.face(c)).join("");
      document.body.append(sheet);
      const probe=document.createElementNS("http://www.w3.org/2000/svg","g");
      document.getElementById("da-masters").append(probe);
      for(const face of sheet.children){
        const symbol=document.querySelector(face.querySelector("use").getAttribute("href"));
        probe.innerHTML=symbol.innerHTML;
        const points=[];
        for(const shape of probe.querySelectorAll("path,circle,ellipse,rect")){
          if(shape.closest("defs"))continue;
          const length=shape.getTotalLength(), transform=shape.getCTM();
          for(let i=0;i<=80;i++)points.push(shape.getPointAtLength(i*length/80).matrixTransform(transform));
        }
        const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
        const bounds=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
        check(points.length && bounds[0]>=-6 && bounds[1]>=-6 && bounds[2]<=106 && bounds[3]<=106,face.dataset.key+" "+bounds.map(Math.round).join(","));
      }
      probe.remove();
      check(document.querySelector("#da-masters .box-lid"),"Pandora uses the relic chest");
    }
    for(const el of document.querySelectorAll(".da-face")){
      const card=catalog.find(c=>c.key===el.dataset.key);
      check(el.querySelectorAll(".da-cost i").length===card.cost,"budget "+card.name);
      check(document.querySelector(el.querySelector("use").getAttribute("href"))?.querySelector("path,ellipse,circle,rect,polygon"),"missing "+card.name);
      const label=document.createElement("template");
      label.innerHTML=card.labelHtml;
      label.content.querySelectorAll("svg").forEach(node=>node.replaceWith(" "));
      const digits=text=>(text.match(/\d+/g)||[]).join(",");
      const visible=el.querySelector(".da-effect").cloneNode(true);
      visible.querySelectorAll("svg").forEach(node=>node.replaceWith(" "));
      check(digits(visible.textContent)===digits(label.content.textContent),"values "+card.name);
      check(!el.textContent.includes("undefined"),"effect "+card.name);
      for(const part of el.querySelectorAll(".da-name,.da-effect")){
        check(part.scrollWidth<=part.clientWidth+1 && part.scrollHeight<=part.clientHeight+1,"overflow "+card.name+" "+part.className);
      }
    }
  }
  window.DCARD_STUDY={show};
})();
