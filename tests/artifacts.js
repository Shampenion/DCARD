// Static vector masters for the approval sheet. All coordinates share a 100-unit stage.
(function () {
  "use strict";
  const materials = {
    gold:["#fff6ca","#e5ad54","#975026","#f6cc78"],
    bronze:["#ffe6af","#d99055","#783425","#b56432"],
    steel:["#ffffff","#c5deef","#466486","#94adcb"],
    night:["#8299bb","#384866","#111529","#39324b"],
    ice:["#f1ffff","#78e8ff","#2658a6","#5ab6fb"],
    leaf:["#deffa0","#71bc67","#176554","#358673"],
    wine:["#ffdac1","#ed5250","#810f39","#be3354"],
    iris:["#ffd6ff","#c08dff","#61329d","#ab5fc4"],
    ember:["#fffbc2","#ffba36","#f04b16","#8d152a"]
  };
  const paint = color => materials[color] ? "url(#da-"+color+")" : color;
  const path = (color,d,edge="none",width=1) =>
    `<path fill="${paint(color)}" d="${d}" stroke="${paint(edge)}" stroke-width="${width}"/>`;
  const line = (color,d,width=1.5) => path("none",d,color,width);
  const oval = (color,x,y,rx,ry=rx) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint(color)}"/>`;
  const group = (transform,body) => `<g transform="${transform}">${body}</g>`;
  const pair = body => body + group("translate(100 0) scale(-1 1)",body);
  const radial = (n,body) => Array.from({length:n},(_,i)=>group("rotate("+i*360/n+" 50 50)",body)).join("");
  const shaft = path("bronze","M47 36H53V95L50 99L47 95Z") +
    line("#ffde9f","M48 43V94",1) + path("gold","M45 85H55V91H45Z");
  const leaf = path("leaf","M0 0Q-15 -17 0 -38Q15 -12 0 0Z") +
    path("#103b424f","M0 0V-38Q16 -11 0 0Z") + line("#d8e99a","M0 0V-28",.9);
  const gem = path("ice","M50 38L60 50L50 62L40 50Z","#ffe6a1",2)+path("#d9ffff","M50 39V51L42 50Z");
  const mask = (smile,material) =>
    path(material,"M-24 -26Q0 -16 24 -26L22 3Q20 22 0 31Q-20 23 -22 3Z","#ffe1ab",1.6)+
    path("#2b142f55","M0 -20Q15 -21 24 -26L22 4Q16 26 0 31L9 11L3 7Z")+
    path("#201932","M-18 -10Q-8 -12 -4 -4Q-15 0 -18 -10ZM18 -10Q8 -12 4 -4Q15 0 18 -10Z")+
    path("#fff3cb","M0 -9L4 5H-2Z")+
    path("#251b32",smile?"M-13 8Q0 15 13 8Q0 32 -13 8Z":"M-12 17Q0 -1 12 17Q0 12 -12 17Z");
  const sunray=path("gold","M46 27L50 4L54 27L50 33Z")+path("#fff5ad","M46 27L50 4V30Z");
  const wing=path("gold","M47 49Q27 50 4 29Q12 64 40 68L48 62Z")+
    path("#243249","M40 58L10 39L20 53L36 63Z")+
    line("#f9d684","M18 47L23 42M24 52L29 47M31 56L35 51",2);
  const art = {
    "Б:0":group("rotate(42 50 50)",shaft+
      path("gold","M50 -5L64 30L55 45H45L36 30Z","#ffd79a")+
      path("#89432e","M50 -5L64 30L50 37Z")+path("#fff2c2","M50 -5L50 37L44 29Z")+
      path("bronze","M42 39H58V48H42Z")+line("#ffdf98","M42 40H58M43 46H57")+
      path("wine","M46 46Q26 42 22 68L30 61L34 66Q33 52 46 46Z")),
    "d:1":group("rotate(39 50 50)",
      path("steel","M50 -5L65 22L58 64H42L35 22Z","#e7fcff")+
      path("#3f5676","M50 -5L61 24L54 61H50Z")+path("#ffffff","M50 -4L42 26L46 56Z")+
      path("night","M43 63H57L55 94H45Z","gold",2)+line("#bb9155","M45 71L55 76M45 78L55 83M45 85L55 90")+
      path("gold","M23 53L42 58H58L77 53L71 64L50 68L29 64ZM42 92H58L50 102Z")+
      group("translate(15 27) scale(.7)",gem)),
    "d:2":group("rotate(32 50 50)",shaft+
      path("gold","M50 -5L59 17L54 13V41Q71 37 71 21L65 24L79 6L81 29L76 24Q75 43 54 51V61H46V51Q25 43 24 24L19 29L21 6L35 24L29 21Q29 37 46 41V13L41 17Z","#ffdf9a")+
      line("#fff3bf","M50 2V38M24 16Q24 40 43 43")+gem),
    "a:3":path("ember","M6 94Q4 57 39 41L31 56Q53 51 66 19L68 49L84 36Q79 69 52 81L59 71Q29 93 6 94Z")+
      path("#ffd459","M15 85Q35 46 66 44Q59 76 15 85Z")+
      group("rotate(44 50 50)",shaft+path("gold","M50 -7L71 36L55 31L50 46L45 31L29 36Z","#fff4bd",2)+
        path("#fffadc","M50 -6V31L33 34Z")+line("#fff7cb","M50 37V89",2)),
    "o:4":group("rotate(32 50 50)",shaft+
      path("night","M44 37H56V88H44Z","gold",2)+line("#c89859","M45 52L55 58M45 62L55 68M45 72L55 78",3)+
      path("steel","M10 15L19 6H81L90 15V42L81 51H19L10 42Z","#fff1ca",1.5)+
      path("night","M18 15H82V42H18Z")+path("#c5ddfa","M11 15L19 6H81L89 15Z")+
      pair(path("gold","M19 6H28V51H19L15 43V14Z")+line("#fff1bb","M20 8V48"))+
      path("gold","M55 12L34 32H47L42 46L66 23H53Z")),
    "h:0":line("bronze","M20 90Q44 50 79 12",4)+
      group("translate(49 50) rotate(-21) scale(1.2)",leaf)+group("translate(55 43) rotate(62) scale(1.14)",leaf)+
      group("translate(39 67) rotate(-55)",leaf)+group("translate(66 28) rotate(26) scale(.66)",leaf)+
      group("rotate(30 55 67)",oval("leaf",56,67,14,21)+oval("#eeffc7",50,60,3,6))+
      group("rotate(38 72 65)",oval("night",73,63,12,19)+oval("#b2bad7",68,59,2,5)),
    "h:1":pair(line("gold","M38 28Q7 4 16 39Q20 55 34 57",5))+
      path("bronze","M33 12H67Q58 26 71 35C96 56 57 73 58 86L66 92H34L42 86C43 73 4 56 29 35Q42 26 33 12Z","#ffcf84")+
      path("night","M26 40Q50 46 74 40Q82 50 70 63Q50 68 30 63Q18 50 26 40Z")+
      line("gold","M31 10H69M36 29H64M34 91H66",5)+pair(group("translate(50 61) rotate(-49) scale(.58)",leaf))+
      line("#ffe0a2","M28 37Q50 42 72 37M34 67Q50 71 66 67"),
    "ψ:2":pair(group("translate(50 86) rotate(-61) scale(1.28)",leaf)+group("translate(50 90) rotate(-84) scale(.9)",leaf))+
      group("translate(0 -7)",radial(7,path("wine","M50 54Q20 35 50 11Q80 35 50 54Z","#ff99a7"))+
      radial(5,path("iris","M50 54Q32 33 50 22Q68 33 50 54Z","#ffe1f5"))+
      oval("gold",50,50,12)+radial(8,oval("#ffed9e",50,42,2.4))),
    "Δ:3":pair(line("gold","M27 30C-4 10 9 59 39 53",4))+
      path("gold","M20 21H80Q78 54 55 60L54 76L74 88V92H26V88L46 76L45 60Q22 52 20 21Z","#ffe09b")+
      path("night","M24 30Q50 37 76 30Q70 53 50 57Q30 53 24 30Z")+
      oval("gold",50,21,31,9)+oval("wine",50,21,27,6)+
      path("wine","M50 32Q32 53 50 55Q68 53 50 32Z","#ffde8a",2)+line("#ffe397","M32 87H68",2),
    "n:4":group("translate(0 -12)",radial(12,group("translate(10 10) scale(.8)",sunray))+oval("gold",50,50,20)+oval("ember",50,50,16))+
      pair(wing)+path("gold","M50 41L65 58L51 94L35 58Z","#ffe9a7")+
      path("#187977","M50 48L60 59L51 83L40 59Z")+path("#88f1dc","M50 48V70L40 59Z"),
    "sp:c":group("translate(34 39) rotate(-22)",mask(false,"iris"))+group("translate(65 59) rotate(17)",mask(true,"gold")),
    "sp:i":path("ice","M50 5L88 22L81 61L66 82L50 96L23 73L12 22Z","#d9ffff",2)+
      path("#203860","M50 11L81 25L76 59L50 87L25 61L18 25Z")+
      path("ice","M50 16L77 28L69 61L50 81L29 54L23 28Z")+
      path("#1e519a","M50 16V81L69 61L77 28Z")+
      group("translate(0 -5)",radial(6,line("#e4ffff","M50 50V28M42 34L50 40L58 34",2.7))),
    "sp:m":oval("gold",50,50,37,44)+oval("night",50,50,32,39)+oval("steel",50,50,28,35)+
      path("#ffffff99","M26 32Q40 7 59 18L29 73L25 65L49 20Z")+
      path("#4a617c","M72 30Q86 63 57 83L43 84Z")+
      pair(path("gold","M10 30L25 50L10 66L15 49Z"))+gem,
    "P:0":path("iris","M18 74Q5 36 39 16Q75 -2 87 37L74 39Q63 13 40 30Q16 48 34 67Z","#ecc4ff")+
      line("#412552","M16 52L30 54M23 34L34 40M36 21L45 30M55 13V24M71 18L65 27",3)+
      path("gold","M69 31L90 29Q94 61 59 69Q79 51 69 31ZM19 56L39 62L48 82L21 94L9 78Z")+
      path("leaf","M70 67Q52 91 70 94Q88 91 70 67Z","#d7ff92"),
    "v:4":pair(path("gold","M34 39Q3 36 10 4Q21 24 38 17Z")+path("wine","M26 37L8 45L26 72Z"))+
      path("night","M17 33Q50 0 83 33L78 62L64 68L62 81H38L36 68L22 62Z","#cf9c79",2)+
      pair(path("wine","M23 40L45 50Q21 68 23 40Z","#ff9163")+path("steel","M32 65L44 69L37 94Z"))+
      path("#090d18","M50 52L56 63H44Z")+path("wine","M50 72Q36 92 50 94Q64 92 50 72Z")
  };

  function install(){
    if(document.getElementById("da-masters"))return;
    const defs=Object.entries(materials).map(([name,colors])=>
      `<linearGradient id="da-${name}" x2=".84" y2="1">${colors.map((color,i)=>`<stop offset="${[0,.34,.78,1][i]}" stop-color="${color}"/>`).join("")}</linearGradient>`).join("");
    document.body.insertAdjacentHTML("afterbegin",`<svg id="da-masters" width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${defs}${Object.entries(art).map(([key,body],i)=>`<symbol id="da-art-${i}" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round">${body}</symbol>`).join("")}</defs></svg>`);
  }
  window.DCARD_ARTIFACTS={install, keys:Object.keys(art)};
})();
