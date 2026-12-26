// The paving and the interactive route share a single street plan.
(function(){
  "use strict";
  const names=["Рельєф","Сутінки","Пергамент"];
  let style=0;
  // Bend points indexed by destination. Coordinates are in campaign world units.
  const turns=[null,{
    2:[[419,947]],11:[[405,775]],3:[[689,968]],4:[[792,695]],5:[[1082,763]],
    12:[[1043,926]],6:[[1283,649]],7:[[1578,746]],8:[[1768,502]],9:[[1485,447]],10:[[1508,197]]
  },{
    2:[[430,392],[391,443]],11:[[382,662],[475,766]],3:[[594,643]],4:[[748,809]],
    5:[[1025,886]],6:[[1244,913]],7:[[1510,804],[1493,741]],12:[[1684,618]],
    8:[[1450,635],[1443,558]],9:[[1398,382]],10:[[1376,257]]
  },{
    2:[[416,650],[372,492],[404,358]],11:[[249,322],[190,449]],3:[[549,348]],4:[[624,601]],
    5:[[931,747]],6:[[1188,908]],7:[[1478,898]],8:[[1505,646]],12:[[1113,502],[1048,394]],
    9:[[1420,471]],10:[[1600,303]]
  }];
  function streets(ch,nodes){
    return nodes.flatMap(a=>(a.next||[]).map(id=>{
      const b=nodes.find(n=>n.id===id);
      return {a,b,points:[[a.x,a.y],...(turns[ch][id]||[]),[b.x,b.y]]};
    }));
  }
  function route(nodes,done,dims,ch){
    const paths=streets(ch,nodes).map(({a,b,points})=>{
      const open=done.includes(a.lvl);
      const d=streetPath(points,ch);
      return `<g class="${open?"at-travelled":"at-pending"}">
        <path d="${d}" stroke="#fff4d3" opacity=".48" stroke-width="12"/>
        <path d="${d}" stroke="#181828" stroke-width="9"/>
        <path d="${d}" stroke="${open?"#ffbd47":b.isSide?"#ac558f":"#394459"}" stroke-width="5"/>
        </g>`;
    }).join("");
    return `<svg class="cf-routes-svg" aria-hidden="true" viewBox="0 0 ${dims.w} ${dims.h}" fill="none" stroke-linejoin="round" stroke-linecap="round">${paths}</svg>`;
  }

  function streetPath(points,ch) {
    if(ch!==1) return "M"+points.map(p=>p.join(" ")).join("L");
    const [start,turn,end]=points;
    return "M"+start.join(" ")+" Q"+turn.join(" ")+" "+end.join(" ");
  }

  function paint(canvas,sky,ch,nodes,{w,h}){
    let c=sky.getContext("2d");
    const ice=ch===2, bog=ch===3;
    let seed=ch*427;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const pick=list=>list[Math.floor(rand()*list.length)];
    const [deep,water,light,rock,wall,tile,road,trim,roof,accent]=[
      ["#143048","#298588","#80d3bb","#433a48","#867568","#b6a68b","#ded1b6","#fff1c9","#bd5034","#f19047"],
      ["#122344","#26618b","#78dcef","#343750","#637998","#99b9ce","#d7e8ee","#f4fcff","#425390","#75b9db"],
      ["#102732","#226259","#6cb693","#2e3242","#656357","#91936c","#c3bb90","#ece1b4","#694067","#c77791"]
    ][ch-1];
    const shadow="#15152950";
    function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function shape(color,...p){
      c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.closePath();c.fillStyle=color;c.fill();
    }
    function oval(x,y,a,b,color){
      c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill();
    }
    function at(x,y,s,draw,angle=0){
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(angle);draw();c.restore();
    }
    function stroke(path,color,width){c.lineWidth=width;c.strokeStyle=color;c.stroke(path)}
    const gradient=c.createRadialGradient(1000,630,190,1000,630,1060);
    gradient.addColorStop(0,water);gradient.addColorStop(1,deep);
    rect(0,0,w,h,gradient);
    for(let i=0;i<2100;i++){
      const x=rand()*w,y=rand()*h,r=rand()*40+4;
      if(ice){
        if(i%13===0)oval(x,y,rand()*145+40,rand()*21+6,"#9abbec13");
        oval(x,y,1.6,1.6,"#dceaff77");
        continue;
      }
      shape(light+"32",x,y,x+r,y-3,x+r*1.6,y,x+r*.4,y+2);
      if(bog&&i%6===0){
        oval(x,y,11,7,"#162a32");oval(x,y-2,11,7,pick(["#698449","#457352","#81a258"]));
        shape(water,x,y-2,x+9,y-6,x+7,y-9);
        if(i%24===0)oval(x-4,y-6,5,4,"#efa2bd");
      }
    }
    c=canvas.getContext("2d");
    function peak(){
      shape("#253956",-130,0,-71,-78,-25,-114,0,-181,40,-125,57,-83,128,4,53,24,-48,22);
      shape("#48628b",-130,0,-71,-78,-25,-114,0,-181,-15,-52,-55,9);
      shape("#7197b4",-130,0,-71,-78,-25,-114,-65,-21);
      shape("#192e50",0,-181,40,-125,57,-83,128,4,58,-29,40,-64,33,-39);
      shape("#7798bb",0,-181,14,-70,41,9,-15,-52);
      shape("#aed7ed",-82,-64,-25,-114,0,-181,40,-125,57,-83,82,-54,35,-84,27,-72,2,-113,-19,-64,-24,-92,-58,-60,-48,-82);
      shape("#f1fcff",-82,-64,-25,-114,0,-181,1,-114,-19,-64,-24,-92,-58,-60,-48,-82);
      shape("#b2dbed",-130,0,-51,-20,-60,-9,2,-25,51,0,128,4,53,24,-48,22);
      shape("#f1fcff",-99,0,-60,-9,2,-25,-30,-3,38,4,-43,12);
    }
    function willow(){
      oval(4,4,67,18,"#13232888");
      shape("#392a38",-68,13,-24,-14,-10,-57,-30,-101,1,-75,44,-118,17,-55,32,-13,67,10,21,2,8,26,-8,-6);
      shape("#95634c",-68,13,-24,-14,-10,-57,-30,-101,3,-59,-14,-8);
      shape("#684239",8,26,-8,-6,8,-59,44,-118,15,-49);
      for(const [x,y] of [[-47,-84],[45,-93],[2,-122]]){
        for(let j=-34;j<39;j+=11){
          const end=y+rand()*57+20;
          shape(pick(["#305145","#629348","#94ae47"]),x+j,y,x+j+9,y,x+j+4,end);
        }
        shape("#193e40",x-46,y,x-29,y-36,x+10,y-45,x+39,y-25,x+51,y+6,x+10,y+23,x-22,y+16);
        shape("#397257",x-46,y,x-29,y-36,x+10,y-45,x+39,y-25,x+7,y+7);
        shape("#90ae42",x-46,y,x-29,y-36,x+10,y-45,x+22,y-32,x-14,y-21);
      }
    }
    function hydra(){
      oval(0,0,142,38,"#113438");oval(0,1,114,26,"#5eb78a");
      for(const [x,y,flip] of [[-69,7,-1],[60,7,1],[-4,-38,1]]){
        at(x,y,1,()=>{
          c.scale(flip,1);
          shape("#182c36",-47,10,-54,-45,-30,-106,-51,-142,-12,-131,-2,-172,17,-122,44,-106,52,-86,6,-87,-10,-43,16,7);
          shape("#508355",-45,-9,-44,-49,-19,-110,-34,-129,0,-113,19,-108,-11,-83,-26,-40,-10,-3);
          shape("#b6d763",16,7,-10,-43,6,-87,-7,-79,-21,-39,-2,6);
          shape("#378269",-13,-121,19,-115,46,-95,10,-99);
          shape("#f9dc56",1,-110,19,-104,9,-101);
          shape("#f3e6ae",33,-88,41,-88,34,-76);
        });
      }
      oval(0,10,121,9,"#2c6959");
    }

    function wilderness(){
      const routes=streets(ch,nodes);
      // Each shelf has an uneven edge and a faceted cliff face.
      function island(x,y,rx,ry){
        const rim=Array.from({length:18},(_,i)=>{
          const t=i*Math.PI/9,r=.78+rand()*.29;
          return [x+Math.cos(t)*rx*r,y+Math.sin(t)*ry*r];
        });
        const depth=ice?78:24;
        oval(x,y+depth,rx,ry*.9,ice?"#0e1e394d":"#76bc814d");
        shape(ice?"#233459":"#342839",...rim.flatMap(([u,v])=>[u,v+depth]));
        for(let i=0;i<9;i++){
          const [a,b]=rim[i],[u,v]=rim[i+1];
          shape(pick(ice?["#476491","#32476e","#243759"]:["#523737","#714434","#383039"]),
            a,b,u,v,u,v+depth,a,b+depth);
          if(ice)shape("#7bcce0",a,b,u,v,u+6,v+15,a-4,b+rand()*60);
        }
        shape(ice?"#99c4e2":"#556333",...rim.flat());
        for(let i=0;i<18;i++){
          const [a,b]=rim[i],[u,v]=rim[(i+1)%18];
          shape(pick(ice?["#d9eff9","#cfe8f5","#e1f4f9"]:["#728746","#657a40","#677b44"]),x,y,a,b,u,v);
          shape(ice?"#f5fdff":"#99ae53",a,b,u,v,a+(x-a)*.17,b+(y-b)*.17);
          if(!ice){
            const d=rand()*22+9;
            shape("#364c36",a-12,b,a-15,b-d,a,b-6,a+5,b-d-11,a+7,b-5,a+16,b-d,a+12,b);
          }
        }
      }
      if(ice){
        for(const [x,y,s] of [[720,323,1.3],[952,414,1.8],[1110,467,1.16],[816,504,1.67],[1000,598,1.15],[1774,280,1.15],[180,610,1.02]]){
          at(x,y,s,peak);
        }
        for(const {points} of routes){
          for(let i=1;i<points.length;i++){
            const [x,y]=points[i-1],[u,v]=points[i];
            island((x+u)/2,(y+v)/2,135,104);
          }
        }
      }else{
        for(const [x,y,s] of [[288,525,.83],[817,369,1.14],[552,881,.94],[1761,590,1.2],[1188,455,.62],[190,802,.74],[956,190,.74]]){
          island(x,y,108*s,64*s);at(x,y,s,willow);
        }
      }
      for(const n of nodes)island(n.x,n.y,ice?186:154,ice?144:110);
      for(const {points} of routes){
        const path=new Path2D();path.moveTo(...points[0]);
        for(const p of points.slice(1))path.lineTo(...p);
        c.lineJoin="round";
        if(ice){
          stroke(path,"#7795bd",55);stroke(path,"#f7ffff",47);stroke(path,"#afd7e5",35);
        }else{
          stroke(path,"#241e2b",45);
          for(let i=1;i<points.length;i++){
            const [x,y]=points[i-1],[u,v]=points[i];
            const count=Math.ceil(Math.hypot(u-x,v-y)/16);
            at(x,y,1,()=>{
              const step=Math.hypot(u-x,v-y)/count;
              for(let j=0;j<count;j++){
                const z=j*step;
                rect(z,-23-rand()*4,step-2,49+rand()*4,pick(["#b68151","#996345","#d19a60"]));
                rect(z,-21,2,43,"#f0c284");
                if(j%5===0)for(const side of [-24,24]){
                  rect(z-3,side-11,11,18,"#463038");oval(z+2,side-11,6,5,"#e7b578");
                }
              }
            },Math.atan2(v-y,u-x));
          }
        }
      }
      for(const n of nodes){
        const base=ice?"#5979a3":"#5b3b38";
        oval(n.x,n.y+6,51,49,base);oval(n.x,n.y,51,49,ice?"#f3ffff":"#d39b58");
        oval(n.x,n.y,44,42,base);
      }
      if(ice){
        for(const [x,y,s] of [[505,278,.96],[282,501,.79],[596,566,.74],[294,851,.84],[868,743,1.12],[1101,837,.76],[1460,187,.91],[1665,464,1.18],[1579,887,.85]]){
          at(x,y,s,peak);
          for(let j=0;j<5;j++)at(x+(j-2)*34*s,y+(rand()*16-5)*s,s*(.38+rand()*.42),tree);
        }
        for(const [x,y,s] of [[1185,175,1.35],[1108,200,.9],[1254,171,.77],[1823,492,1],[1290,774,.72],[477,819,.7],[1240,556,.66]])at(x,y,s,spire);
        at(263,263,.81,ship,-.24);
      }else{
        at(1104,724,.95,hydra);
        for(const [x,y,s] of [[536,229,.73],[103,475,.76],[714,387,.77],[782,730,.55],[1100,853,.54],[1158,267,.78],[1291,537,.65],[1645,825,.91],[1434,346,.81],[1754,237,.77]])at(x,y,s,willow);
        at(1655,138,.7,temple);
        at(238,875,.63,ship,.18);
      }
    }

    if(ice||bog){wilderness();return}
    // Successive terraces overlap the harbour. All contours are baked once per map.
    c.lineJoin="round";
    c.lineCap="round";
    const coast = new Path2D("M100 938 Q105 869 210 825 L196 746 Q102 575 272 438 L584 382 Q756 230 1050 271 L1220 135 Q1455 71 1610 82 L1844 52 Q1990 194 1880 373 L1843 640 Q1770 850 1554 817 L1390 865 Q1358 1165 1140 1132 L980 1044 Q895 986 866 874 L757 970 Q640 1125 407 1078 L196 1091Z");
    function terrace(outline,depth,base,highlight){
      for(const [dy,color,width] of [[depth+6,"#25243d99",10],[depth,"#503a37",6],[depth-5,"#996446",6],[9,"#c89460",8],[2,"#764f3e",6],[0,highlight,6]]){
        at(0,dy,1,()=>{
          stroke(outline,color,width);
          c.fillStyle=dy ? color : base;
          c.fill(outline);
        });
      }
    }
    for(const [width,color] of [[128,"#3ee8cd22"],[82,"#5fddc653"],[60,"#baffda88"],[46,"#f5f4be"]])stroke(coast,color,width);
    terrace(coast,18,"#919d59","#dac084");
    const plateau=new Path2D("M212 699L259 493L575 385L844 325L1201 246L1550 122L1825 125L1840 510Q1790 713 1580 767L1337 812L1278 1048Q1183 1131 1045 967L981 835L772 843L649 748L454 794Z");
    terrace(plateau,34,"#b0af69","#f1ce88");
    const heights=new Path2D("M605 520L792 330L1218 186L1495 105L1800 83L1805 419L1631 545L1444 535L1306 609L1147 565L943 631L782 583Z");
    terrace(heights,49,"#8b9b59","#f3d8a3");
    const acropolis=new Path2D("M1229 325L1312 182L1445 130L1590 70L1796 81L1810 219L1560 302L1446 388L1310 393Z");
    terrace(acropolis,34,"#e7c991","#fff1bc");
    c.save();
    c.clip(coast);
    for(let i=0;i<4200;i++){
      const x=rand()*w,y=rand()*h;
      oval(x,y,rand()*21+3,rand()*9+1,pick(["#fff2ae32","#364d3026","#97623723"]));
    }
    c.restore();

    for(const x of [195,380,512]){
      at(x,1062,1,()=>{
        rect(-24,0,48,125,"#573931");
        for(let y=0;y<125;y+=10){
          rect(-26,y,52,8,"#c28f57");
          if(y%40===0)for(const dx of [-22,22])oval(dx,y,5,5,"#503730");
        }
      },.12);
    }
    for(const node of nodes){
      oval(node.x,node.y,77,59,"#826849");
      oval(node.x,node.y-5,75,57,"#e0c28d");
    }
    const streetsPlan = streets(ch,nodes);
    for(const [width,color] of [[69,"#46303688"],[62,"#e5c08b"],[51,"#ae855d"],[47,"#f7dba4"]]){
      for(const {points} of streetsPlan) stroke(new Path2D(streetPath(points,ch)),color,width);
    }
    // Treads follow the tangent of the same quadratic used for the route.
    for(const {points:[a,b,d],b:dest} of streetsPlan){
      if([2,5,6,9].includes(dest.id))continue;
      for(let i=-4;i<=4;i++){
        const t=.5+i*.022,u=1-t;
        const pos=k=>u*u*a[k]+2*u*t*b[k]+t*t*d[k];
        const slope=k=>u*(b[k]-a[k])+t*(d[k]-b[k]);
        at(pos(0),pos(1),1,()=>{
          rect(-3,-30,7,60,"#8f7259");rect(-3,-30,4,60,trim);
        },Math.atan2(slope(1),slope(0)));
      }
    }
    function crag(){
      const face=ice?"#516a91":bog?"#485850":"#746068";
      oval(4,2,39,18,shadow);
      shape(rock,-35,-8,-27,-40,3,-56,29,-38,36,-4,10,12,-24,7);
      shape(face,-35,-8,-27,-40,-7,-22,-14,5,-24,7);
      shape(wall,-7,-22,20,-26,10,12,-14,5);
      shape(ice?"#b6dcee":bog?"#7b9357":"#ab9081",-27,-40,3,-56,29,-38,20,-26,-7,-22);
      shape(ice?trim:tile,-27,-40,3,-56,12,-47,-7,-36);
    }
    function column(){
      oval(6,4,16,9,shadow);rect(-12,-8,24,12,wall);rect(-12,-10,24,6,trim);
      rect(-8,-55,16,46,wall);rect(-8,-55,10,46,road);rect(-6,-55,4,46,trim);
      rect(-12,-59,24,8,wall);rect(-13,-62,26,7,trim);rect(-9,-60,18,3,tile);
    }
    function house(){
      const color=pick([roof,roof,accent,ice?"#42678e":bog?"#365d56":"#a63d39"]);
      shape(shadow,-40,21,39,21,68,46,-13,46);
      rect(-37,-16,74,45,rock);rect(-35,-10,70,34,wall);rect(-35,1,63,20,tile);
      for(const x of [-25,-3,18]){
        rect(x,5,11,17,rock);rect(x+2,6,6,7,"#ffbf60");
      }
      rect(-43,-43,86,49,rock);rect(-43,-46,86,47,color);
      shape("#fcdd9677",-43,-46,43,-46,22,-25,-24,-25);
      shape(shadow,43,-46,43,2,22,-25);
      shape("#fff3c53d",-43,-46,-24,-25,-43,2);
      for(let x=-38;x<42;x+=8)rect(x,-21,2,22,shadow);
      rect(-26,-26,52,6,rock);rect(-26,-28,52,5,ice?trim:"#fdb268");
      rect(-43,0,86,3,ice?trim:accent);
      if(rand()<.45){rect(22,-48,12,18,wall);rect(20,-50,16,7,trim);rect(24,-49,8,4,rock)}
    }
    function temple(){
      for(let i=0;i<6;i++){
        rect(-105+i*4,16-i*8,210-i*8,9,wall);rect(-105+i*4,14-i*8,210-i*8,6,road);
      }
      rect(-79,-95,158,74,rock);rect(-19,-64,38,40,roof);
      for(let i=-2.5;i<=2.5;i++)at(i*28,-18,1,column);
      rect(-93,-87,186,13,wall);rect(-94,-89,188,8,trim);
      shape(roof,-93,-87,-82,-126,0,-153,82,-126,93,-87);
      shape(accent,-93,-87,-82,-126,0,-153,0,-119);
      shape(trim,-98,-86,0,-127,98,-86);
      shape(rock,-73,-91,0,-119,73,-91);
      shape("#ffc069",0,-115,12,-104,0,-93,-12,-104);
      for(let x=-75;x<80;x+=13)rect(x,-86,8,4,"#a5724a");
      for(const x of [-89,89])at(x,11,.66,column);
    }
    function guardian(){
      oval(9,5,54,17,shadow);
      for(let j=0;j<3;j++){
        rect(-35+j*4,-j*9,70-j*8,10,"#826344");rect(-35+j*4,-4-j*9,70-j*8,6,"#ffde9f");
      }
      const patina="#285153",bronze="#519080",shine="#a3c590";
      shape(patina,-23,-22,-13,-68,-20,-94,0,-100,15,-87,11,-66,24,-22);
      shape(bronze,-20,-26,-10,-70,-16,-86,10,-94,7,-61,16,-26);
      shape(shine,-18,-27,-11,-67,-4,-78,-9,-30);
      shape(patina,1,-62,11,-26,-3,-26);
      oval(0,-105,13,17,patina);oval(-3,-108,10,11,bronze);
      shape("#edb459",-14,-106,-12,-120,4,-126,18,-112,-8,-113,-7,-99);
      rect(-36,-116,4,94,"#594031");shape("#ffe1a2",-41,-113,-34,-136,-27,-113);
      shape(bronze,-34,-79,-17,-95,-11,-82,-35,-72);
      for(const [r,color] of [[26,patina],[23,"#f0bd6e"],[19,"#875940"],[8,"#f7cb6c"]])oval(22,-64,r,r*1.17,color);
    }

    function tree(){
      oval(11,3,31,15,shadow);rect(-6,-39,12,41,"#493337");
      if(ice){
        for(let j=0;j<3;j++){
          const r=31-5*j,y=-14-21*j;
          shape("#22415c",-r,y,0,y-55,r,y,0,y+10);
          shape("#9fd0e0",-r,y-6,0,y-55,r,y-6,0,y+2);
          shape("#e2ffff",-r,y-6,0,y-55,0,y+2);
        }
      }else{
        const leaves=bog?["#234448","#477056","#97a755"]:["#245451","#568156","#a6b94d"];
        for(let j=0;j<3;j++){
          const x=[-13,15,0][j],y=j===2?-60:-40;
          oval(x+3,y+6,23,22,leaves[0]);
          oval(x-3,y-2,22,21,leaves[1]);
          for(let k=0;k<5;k++){
            const a=k*1.27;
            oval(x-5+Math.cos(a)*13,y-7+Math.sin(a)*12,10,9,k>2?leaves[2]:leaves[1]);
          }
          oval(x-11,y-17,7,4,"#dae280");
        }
      }
    }
    function spire(){
      oval(7,2,32,12,shadow);
      const gleam=ice?"#c2fcff":bog?"#beeb71":"#e2bb88";
      for(const [x,y] of [[0,-102],[-22,-43],[23,-59]]){
        shape(rock,x-15,-6,x,y,x+16,-10,x,3);
        shape(ice?"#4f9bc8":wall,x-15,-6,x,y,x+5,-13,x,3);
        shape(gleam,x-15,-6,x,y,x-6,-32);
      }
    }
    function tent(){
      oval(6,6,37,16,shadow);rect(-27,-29,54,35,rock);
      const color=pick([roof,water,accent,"#834664"]);
      for(let i=0;i<6;i++){
        const x=i*11-33,ink=i%2?color:trim;
        shape(ink,x,-42,x+11,-42,x+11,-11,x,-11);oval(x+5,-11,6,5,ink);
      }
      rect(-28,-3,56,9,"#885138");
      for(let i=0;i<6;i++)oval(i*9-22,-3,4,4,pick(["#fbb640","#ca5433","#aebc4a"]));
    }
    function ship(){
      shape(rock,-94,-12,-43,-35,56,-35,96,-8,46,25,-48,25);
      shape("#a56245",-94,-18,-43,-40,56,-40,96,-14,46,15,-48,15);
      for(let i=-42;i<=43;i+=14)rect(i,-35,5,61,"#e8b673");
      rect(-4,-92,8,96,rock);
      for(let i=0;i<7;i++){
        const x=i*13-45;
        shape(i%2?roof:trim,x,-78,x+13,-78,x+25,-49,x+14,-20,x+1,-20,x+11,-49);
      }
      rect(-49,-81,99,5,"#bb8557");
    }
    function pit(){
      for(const [r,color] of [[98,rock],[93,wall],[85,trim],[75,wall],[62,rock],[50,deep]])oval(0,0,r,r*.75,color);
      for(let i=0;i<12;i++)at(0,0,1,()=>rect(-3,-69,6,17,rock),i*Math.PI/6);
      for(const x of [-36,0,33])at(x,10,x===0?1.26:.74,spire);
    }
    function cypress(){
      oval(12,2,23,7,shadow);
      rect(-3,-29,6,31,"#533b2b");
      shape("#183d35",-15,-23,-11,-62,0,-105,13,-54,15,-22,0,-9);
      shape("#497443",-15,-23,-11,-62,0,-105,-3,-34,4,-18);
    }
    const props=[];
    function row(draw,scale,positions){
      for(const [x,y] of positions)props.push({draw,scale,x,y});
    }
    row(ship,.78,[[278,1183],[627,1145],[104,886],[936,1135]]);
    row(tent,.86,[[238,875],[315,855],[394,851],[594,864]]);
    row(house,.9,[[240,793],[314,777],[566,794],[646,787],[792,914],[861,847],[951,899],[1362,842],[1437,813],[1569,809]]);
    row(house,.76,[[303,665],[367,667],[555,663],[624,657],[693,639],[756,618],[950,570],[1017,567],[1084,564],[1150,552],[1311,566],[1390,582],[1464,572],[1531,570],[1585,532],[1774,625]]);
    row(house,.65,[[488,475],[546,478],[608,469],[664,459],[927,456],[980,449],[1061,401],[1119,389],[1178,378],[1244,355],[1386,498],[1447,490],[1520,491]]);
    row(temple,.74,[[333,476],[1188,935],[1481,622]]);
    row(temple,1.14,[[843,526]]);
    row(temple,1.16,[[1688,190]]);
    row(pit,.95,[[1110,478]]);
    row(guardian,.88,[[168,988],[1020,658],[1557,211],[1820,244]]);
    row(column,.94,[[254,945],[424,917],[617,912],[884,659],[1225,651],[1583,627],[1340,261],[1421,231]]);
    for(const [x,y] of [[223,622],[500,574],[620,554],[692,415],[862,373],[1039,304],[1213,292],[1288,449],[1576,339],[1794,334],[1776,520],[1322,956],[1016,1000],[731,1002],[168,804],[1480,849]]){
      for(let i=0;i<5;i++)props.push({x:x+rand()*94-47,y:y+rand()*42-21,scale:.54+rand()*.64,draw:crag});
      row(tree,.82,[[x-30,y-14],[x+23,y-12]]);
    }
    for(const [x,y] of [[208,938],[459,883],[559,919],[366,732],[625,720],[730,547],[942,504],[1032,612],[1209,523],[1364,641],[1532,655],[1613,479],[1766,398],[1260,873],[1067,842],[1596,247],[1812,183]]){
      row(cypress,.74,[[x-17,y+7],[x+17,y-4]]);
      row(cypress,1,[[x,y]]);
    }
    for(const {x,y,draw,scale} of props.sort((a,b)=>a.y-b.y))at(x,y,scale,draw);
  }

  function mount(root,ch,nodes,dims){
    const control=root.querySelector("#at-style");
    const canvas=document.createElement("canvas");
    canvas.className="at-paint";canvas.width=dims.w;canvas.height=dims.h;
    canvas.setAttribute("aria-hidden","true");
    const sky=canvas.cloneNode();
    sky.className="at-sky";
    root.querySelector(".cf-viewport").prepend(sky);
    paint(canvas,sky,ch,nodes,dims);
    const layer=root.querySelector(".at-land");
    layer.replaceChildren(canvas);
    const overview=document.createElement("details");
    overview.className="at-overview";
    overview.innerHTML='<summary>Огляд глави</summary><canvas width="320" height="200" aria-hidden="true"></canvas><button type="button">До поточного вузла</button>';
    root.append(overview);
    const mini=overview.querySelector("canvas").getContext("2d");
    mini.scale(320/dims.w,200/dims.h);
    mini.drawImage(sky,0,0);
    mini.drawImage(canvas,0,0);
    mini.fillStyle="#07132377";
    mini.fillRect(0,0,dims.w,dims.h);
    mini.lineWidth=19;
    mini.strokeStyle="#fff0ba";
    for(const {points} of streets(ch,nodes))mini.stroke(new Path2D(streetPath(points,ch)));
    const hero=getHeroHomeNode(ch);
    for(const n of nodes){
      mini.beginPath();
      mini.arc(n.x,n.y,n===hero?53:28,0,Math.PI*2);
      mini.fillStyle=n===hero?"#ffba45":"#f6e9c6";
      mini.fill();
      mini.strokeStyle="#171329";
      mini.lineWidth=12;
      mini.stroke();
    }
    overview.querySelector("button").onclick=()=>{
      overview.open=false;
      root.querySelector("#btn-cam-reset").click();
    };
    function update(){
      root.dataset.atlas=String(style);
      control.textContent=names[style];
      control.setAttribute("aria-label","Оформлення карти — "+names[style]+". Змінити на "+names[(style+1)%names.length]);
    }
    control.onclick=()=>{style=(style+1)%names.length;update();snd("swap")};
    update();
  }
  window.DCARD_ATLAS={mount,route};
})();
