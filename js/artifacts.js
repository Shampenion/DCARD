// Static vector masters for menu cards. All coordinates share a 100-unit stage.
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
  // Object-bounding-box gradients disappear on perfectly vertical or horizontal strokes.
  const solidStroke={"url(#da-edge)":"#c5d7eb","url(#da-hide)":"#95452e","url(#da-copper)":"#d7854b","url(#da-iron)":"#36405b"};
  const line = (color,d,width=1.5) => path("none",d,
    /^M[-.\d]+ [\d.-]+[VHvh][-\d.]+$/.test(d) ? materials[color]?.[1] || solidStroke[color] || color : color,width);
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

  function paintedMasters(){
    const face=(color,happy)=>path(color,"M-23 -23Q-17 -30 0 -22Q14 -28 23 -23L21 1Q19 21 3 30Q0 32 -4 30Q-21 19 -22 1Z","#321b32",2)+
      path("#42163866","M0 -21Q16 -28 23 -23L21 0Q18 24 0 31L8 15L4 5L1 -8Z")+
      line("#fff3ce","M-20 -18Q-14 -24 -3 -19M-19 -14L-17 1",2)+
      path("#2b132b","M-18 -9Q-9 -12 -4 -3Q-16 1 -18 -9ZM18 -9Q9 -12 4 -3Q16 1 18 -9Z")+
      line("#fff4ce","M-15 -2L-8 0M15 -2L8 0",1.6)+
      path("#fff2cc","M0 -9L4 4L-3 6Z")+path("#3c1733",happy?"M-12 8Q0 16 13 8Q0 33 -12 8Z":"M-12 17Q0 0 12 17Q0 12 -12 17Z");
    art["sp:c"]=group("translate(33 38) rotate(-22) scale(1.13)",face("iris",false))+
      group("translate(65 59) rotate(18) scale(1.1)",face("gold",true));
    art["h:1"]=pair(line("bronze","M37 28C3 -1 6 53 32 54",8)+line("#ffce93","M32 22C8 6 10 39 25 48",2))+
      path("bronze","M33 11H67C59 38 86 27 79 56Q76 69 58 82L65 91H35L42 82Q24 69 21 56C14 27 41 38 33 11Z","#431e21",2)+
      oval("gold",50,11,20,6)+oval("#532633",50,10,15,3)+
      path("night","M21 41Q50 51 79 41Q81 53 75 64Q50 72 25 64Q19 53 21 41Z")+
      line("#ffd397","M23 38Q50 48 77 38M27 67Q50 75 73 67M34 28Q50 33 66 28M35 90H65",2)+
      pair(group("translate(50 65) rotate(-55) scale(.55)",leaf))+
      path("#fff2cd77","M39 15L46 16Q46 30 38 36Q29 46 35 66Q17 45 34 33Q40 28 39 15Z");
    art["ψ:2"]=pair(group("translate(51 87) rotate(-62) scale(1.32)",leaf)+group("translate(50 89) rotate(-84) scale(.9)",leaf))+
      group("translate(0 -7)",radial(8,path("wine","M50 60Q19 36 50 8Q73 37 50 60Z","#70204e",1.3)+line("#ffb49c","M39 36Q37 26 49 12"))+
      radial(6,path("iris","M50 57Q26 34 50 20Q73 33 50 57Z","#782665")+line("#ffdce3","M41 36Q42 27 50 22"))+
      oval("gold",50,50,12)+radial(9,oval("#fff4b8",50,41,2.3)));
    art["d:1"]=group("rotate(39 50 50)",
      path("steel","M50 -6Q72 21 58 59H42Q28 21 50 -6Z","#182739",2)+
      path("#305578","M50 -4Q65 21 54 57H50Z")+path("#ffffff","M50 -4Q34 19 43 49L44 24Z")+
      path("wine","M44 60H56V95H44Z","#32162a",2)+line("#ffb783","M44 68L56 74M44 76L56 82M44 84L56 90",2)+
      path("bronze","M22 48Q50 63 78 48L72 62L50 68L28 62ZM41 91H59L50 102Z","#3c2021",1.5)+
      line("#ffdf9a","M26 52Q50 64 74 52",2)+group("translate(10 20) scale(.8)",gem));
    art["o:4"]+=group("rotate(32 50 50)",line("#ffffff88","M29 17H71M16 15V40",1.5)+
      path("#18122e66","M11 41H89L81 51H19Z")+line("#e6bd83","M29 44H71",1.4));
    art["P:0"]+=line("#ffe3bc","M18 43Q30 12 57 15M75 35L85 33",2)+
      path("#53223988","M12 78L42 73L48 82L21 94Z")+oval("#efffc6",66,84,2,4);
    const colors={
      gold:["#fff7bc","#f8c061","#af5930","#512331","#f4ac5c"],
      bronze:["#fff1c6","#e59459","#a34829","#4b2230","#ca6943"],
      steel:["#ffffff","#b8daee","#627997","#28334c","#86b6df"],
      leaf:["#f1ffae","#95c750","#438449","#123435","#49a772"],
      iris:["#ffe1fa","#cf87f5","#9044b2","#421658","#d775cd"],
      wine:["#ffa988","#f85556","#bf2248","#5a1332","#ff5d50"],
      ice:["#ffffff","#8ff5ff","#3582cc","#1e396a","#43c5ee"],
      night:["#8898bf","#49587d","#26213f","#0f1224","#535685"]
    };
    for(const [key,stops] of Object.entries(colors)){
      const gradient=document.getElementById("da-"+key);
      gradient.outerHTML='<radialGradient id="da-'+key+'" cx=".29" cy=".22" r=".91">'+
        stops.map((color,i)=>'<stop offset="'+[0,.21,.58,.88,1][i]+'" stop-color="'+color+'"/>').join("")+'</radialGradient>';
    }
  }
  function forgeWeapons(){
    const finishes={
      edge:["#53718c","#eefbff","#9ebfd6","#f9ffff","#577694","#213451"],
      iron:["#13223b","#738eae","#354861","#101b30","#465978"],
      copper:["#6c3023","#e5a369","#ffe3a7","#aa542e","#502125","#d88951"],
      hide:["#321725","#92412e","#c26943","#783021","#28141e"]
    };
    for(const [name,colors] of Object.entries(finishes)){
      const stops=colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join("");
      document.querySelector("#da-masters defs").insertAdjacentHTML("beforeend",
        '<linearGradient id="da-'+name+'" x2="1" y2="'+(name==="edge"?.6:0)+'">'+stops+'</linearGradient>');
    }
    const metal="url(#da-edge)",dark="url(#da-iron)",brass="url(#da-copper)";
    function handle(top,width){
      const straps=[];
      for(let y=top;y<91;y+=6){
        straps.push(group("translate(0 "+y+")",
          path("url(#da-hide)","M44 -2L56 2V9L44 5Z","#30131b",1)+
          line("#e7a071","M45 -1L52 1",.8)));
      }
      return group("translate("+(50-width*50)+" 0) scale("+width+" 1)",
        straps.join("")+path(brass,"M42 90H58V97L50 102L42 97Z","#391e21")+
        line("#ffdfad","M43 91H57")+path("#180e1bb0","M43 "+top+"h14v8l-14 -4Z"));
    }
    const collar=path(brass,"M41 39H59V49H41Z","#3c1c20")+line("#ffdda5","M42 40H58M42 45H58");
    art["Б:0"]=group("rotate(42 50 50)",
      path(brass,"M46 35H54V80H46Z")+handle(65,.79)+
      path("wine","M49 45Q28 35 15 63L27 57L29 68Q33 50 49 48Z","#541525")+
      line("#ff9572","M21 56Q29 43 42 45")+
      path(brass,"M50 -8L66 27L54 43H46L34 27Z","#401d1d",1.6)+
      path("#ffde9b","M50 -7L37 27L48 39L43 26Z")+
      path("#793528","M50 -6L62 27L51 36Z")+path("#ffefb9","M50 -7L51 36L47 26Z")+
      line("#ffe0a2","M61 21L64 27L56 36",1)+collar);
    art["d:1"]=group("rotate(39 50 50)",handle(59,1)+
      path(metal,"M50 -8Q72 19 59 60H41Q28 19 50 -8Z","#172337",1.6)+
      path(dark,"M50 -6Q65 19 54 56H50Z")+
      path("#ffffff","M49 -5Q33 18 42 48L41 23Z")+
      line("#d3f5ff","M50 2V52M54 31L59 25M54 35L57 31",.9)+
      path("#271526","M22 51Q50 67 78 51L72 65L50 71L28 65Z")+
      path(brass,"M21 47Q50 61 79 47L72 61L50 68L28 61Z","#512832")+
      path("#ffe1a6","M23 49L50 56L77 49L50 60Z")+
      group("translate(9 19) scale(.82)",gem));
    art["d:2"]=group("rotate(33 50 50)",handle(58,.84)+
      path(dark,"M45 40H55V68H45Z","#9fbad6")+
      path(metal,"M50 -7L61 18L54 13V39Q70 36 70 20L64 24L80 4L82 29L76 24Q74 44 55 52L54 59H46L45 52Q26 44 24 24L18 29L20 4L36 24L30 20Q30 36 46 39V13L39 18Z","#182642",1.5)+
      pair(path("#293f60","M20 6L33 21L27 17Q28 37 45 42L44 46Q25 37 25 18Z"))+
      path("#edfaff","M50 -6L42 15L49 10V40L51 39Z")+
      line("#ffcd85","M43 58H57M44 63H56",2)+group("translate(5 1) scale(.9)",gem));
    art["a:3"]=path("ember","M5 94Q3 55 44 35L33 54Q60 42 66 14L67 44L86 32Q80 75 33 83L45 71Z")+
      path("#ffdb65","M10 86L40 48L34 63L73 31Q63 64 22 83Z")+
      group("rotate(44 50 50)",path(brass,"M46 20H54V96H46Z")+handle(72,.7)+
        path(metal,"M50 -9L72 35L54 29L50 42L46 29L28 35Z","#ffe9ab",2)+
        path("#b63c1a","M50 -6L67 31L50 22Z")+path("#fff9d2","M50 -6V25L32 32Z")+
        collar+line("#ffeda2","M48 50V72",1.5));
    art["o:4"]=group("rotate(33 50 50)",handle(46,1.16)+
      path("#192133","M8 15L17 5H83L92 15V45L82 55H18L8 45Z","#0d1321",2)+
      path(metal,"M8 15L17 5H83L92 15V41L83 49H17L8 41Z")+
      path("#e2f5ff","M9 15L18 6H82L90 15Z")+
      path(dark,"M17 15H83V42H17Z")+path("#111a2a","M30 18H70V39H30Z")+
      pair(path(brass,"M18 5H28V49H18L15 42V15Z","#472424")+line("#fff1bc","M19 7V43",1.5)+
        oval("steel",23,27,2.6))+
      path("gold","M54 12L34 31H47L42 45L66 23H53Z","#ffe1a3",.8)+
      line("#fff","M32 8H57M62 11H70M9 18V32",1.2));
    // Shared leather grip, separate heads, guards and inlays.
    const turn=(angle,body)=>group("rotate("+angle+" 50 50)",body);
    const wood=path("url(#da-hide)","M45 22H55V93H45Z","#281825")+line("#ffcd92","M47 23V84");
    const socket=path(brass,"M42 33H58V44H42Z","#482336")+line("#fff1b5","M43 35H57M43 41H57");
    const guard=path(brass,"M23 54L44 58H56L77 54L73 65L50 70L27 65Z","#411f26",2)+
      line("#ffedb0","M26 56L49 62L74 56")+oval("night",50,63,8);
    function sword(color,shape,gem){
      return handle(63,.93)+path(color,shape,"#162035",2)+
        path("#12203980","M50 -3L60 21L55 58H50Z")+
        line("#fffbe4","M50 2V51M44 36L47 32M44 42L46 40",1.6)+guard+oval(gem,50,63,5);
    }
    const straight="M50 -5L63 16L59 60H41L37 16Z";
    const blade=sword(metal,straight,"wine");
    const spear=(tip,accent)=>turn(41,wood+handle(69,.73)+
      path(tip,"M50 -8L64 21L56 39H44L36 21Z","#1c1931",1.5)+
      path("#18234191","M50 -6L61 21L50 35Z")+line("#fff","M50 -4L39 21L44 29M50 3V35")+
      socket+path(accent,"M49 44Q28 34 17 54L27 51L26 61Q34 49 49 48Z","#281c34"));
    const arrow=(tip,feather)=>turn(43,
      path(brass,"M47 19H53V101H47Z")+line("#ffebbd","M48 28V95")+
      pair(path(feather,"M49 66L36 80V101L49 89Z","#2e2033")+line("#fff8cb","M38 84L48 74M38 91L48 81"))+
      path(tip,"M50 -7L70 30L50 24L30 30Z","#19162c",2)+path("#101c3988","M50 -6L67 27L50 22Z")+
      line("#fff","M50 -3L35 26M50 4V21")+line(brass,"M44 30H56M44 35H56",4));
    const striking=(head,angle=33)=>turn(angle,wood+handle(60,1)+head);
    const hammer=(face,mark)=>striking(path(face,"M13 10H84L92 19V36L84 44H13L6 37V17Z","#151b2c",2)+
      path(dark,"M15 17H81V37H15Z")+pair(path(brass,"M16 8H26V46H16Z")+line("#fff6d8","M18 10V43"))+
      line("#e9faff","M29 12H69M7 19V31")+path(mark,"M50 13L62 26L50 39L38 26Z","#fff4ce"));
    const heads={
      J:turn(42,sword(metal,"M62 -4Q21 19 39 59H60Q52 29 62 -4Z","gold")),
      ζ:turn(32,sword("ice","M50 -6L67 25L59 22L65 40L57 59H43L35 40L41 22L33 25Z","ice")),
      κ:turn(16,sword("wine",straight,"ember")),
      ν:turn(38,sword("ember",straight,"wine")),
      Y:pair(group("translate(6 4) scale(.88)",turn(42,blade))),
      Z:oval("night",46,49,37)+path("ice","M15 20L40 11L26 50L39 84Q11 72 15 20M74 20Q89 60 55 85L73 47L54 12Z")+turn(37,sword("iris",straight,"ice")),
      Q:arrow(metal,"wine"),δ:arrow(brass,"leaf"),η:arrow("gold","ice"),Д:arrow("leaf","steel"),
      L:spear(metal,"wine"),Ї:spear("gold","iris"),Н:spear("ice","night"),
      X:hammer(metal,"ice"),λ:hammer(dark,"ember"),γ:hammer(brass,"leaf"),
      M:striking(path(metal,"M30 13Q64 22 83 3Q99 24 88 55Q65 34 30 39Z","#122239",2)+
        path(dark,"M37 18Q62 25 79 14L81 44Q63 31 37 34Z")+line("#fff","M84 9Q94 23 87 46",2)+socket+oval(brass,51,26,7)),
      V:striking(group("translate(0 -19)",radial(8,path(metal,"M42 29L50 11L58 29Z","#1b2333"))+oval(dark,50,50,25)+oval(metal,50,50,21)+oval(brass,50,50,11))),
      I:striking(path("url(#da-hide)","M32 9L47 4L68 10L57 66H43Z","#251726",2)+line("#eda474","M39 13L45 51M56 18L53 39")+line(metal,"M34 18L65 23M39 40L60 44",7)),
      x:striking(path(metal,"M18 23Q69 -13 94 61Q67 27 21 41Z","#281833",2)+path(dark,"M20 25Q60 4 82 40Q57 24 20 35Z")+oval(brass,50,26,7))
    };
    for(const [key,body] of Object.entries(heads))art[key]=body;
    art["d:4"]=turn(19,sword("gold","M50 -7L69 20L60 59H40L31 20Z","wine"));
    art["d:3"]=turn(28,handle(57,.9)+path("wine","M43 62C96 48 91 2 19 5Q62 20 38 56Z","#351524",2)+
      line("#fff4d2","M24 6C87 6 95 41 51 58",3)+group("translate(0 20)",socket));
  }
  function relief(c,id){
    const raw=engravedIcon(c.t,c.r);
    let motif=raw.match(/<g class="rg-heart">([\s\S]*)<\/g>\s*<\/svg>/)?.[1] || raw.replace(/<\/?svg[^>]*>/g,"");
    motif=motif.replace(/<animate\w*\b[^>]*\/>/g,"")
      .replace(/<rect class="(?:mid-shine|hl-moon-glint|sp-mirror-glint)"[^>]*\/>/g,"")
      .replace(/ class="[^"]*"/g,"")
      .replace(/(id="|url\(#|href="#)([\w-]+)/g,"$1da-m"+id+"-$2")
      .replace(/fill="#([a-f\d]{6})"/gi,(attr,hex)=>{
        const [r,g,b]=hex.match(/../g).map(h=>parseInt(h,16));
        if(Math.max(r,g,b)<135 || Math.min(r,g,b)>207)return attr;
        const material=Math.max(r,g,b)-Math.min(r,g,b)<52?"edge":
          r>g&&r>b?g>b*1.4?(g>175?"gold":"copper"):"wine":
          g>b?"leaf":r>g?"iris":g>165?"ice":"steel";
        return 'fill="url(#da-'+material+')"';
      });
    const factor=({U:2.56,G:2.38,ξ:2.46,Ψ:2.55})[c.t] || (c.key==="h:4"?2.55:2.72);
    return group("translate(50 50) scale("+factor+") translate(-18 -18)",motif);
  }
  function install(){
    if(document.getElementById("da-masters"))return;
    const defs=Object.entries(materials).map(([name,colors])=>
      `<linearGradient id="da-${name}" x2=".84" y2="1">${colors.map((color,i)=>`<stop offset="${[0,.34,.78,1][i]}" stop-color="${color}"/>`).join("")}</linearGradient>`).join("");
    document.body.insertAdjacentHTML("afterbegin",`<svg id="da-masters" width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${defs}</defs></svg>`);
    paintedMasters();
    forgeWeapons();
  }
  const ids=new Map();
  function symbol(c){
    install();
    if(ids.has(c.key))return ids.get(c.key);
    const id=ids.size;
    const body=art[c.key] || art[c.t] || relief(c,id);
    document.querySelector("#da-masters defs").insertAdjacentHTML("beforeend",
      '<symbol id="da-art-'+id+'" viewBox="-10 -10 120 120" stroke-linejoin="round" stroke-linecap="round">'+body+'</symbol>');
    ids.set(c.key,id);
    return id;
  }
  window.DCARD_ARTIFACTS={symbol};
})();
