// node tests/match-sync.cjs — кілька незалежних клієнтів без доступу до живих кімнат.
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, "../js", file + ".js"), "utf8");
const [engine, fx, net] = ["engine", "fx", "net"].map(read);
function section(src, start, end) {
  const i = src.indexOf(start), j = src.indexOf(end, i + 1);
  assert(i >= 0 && j > i, start);
  return src.slice(i, j);
}
const code = new vm.Script([
  read("data"), read("match-sync"),
  section(net, "function getMatchAuthorityUid(", "function startHostHeartbeat("),
  section(net, "function publishMove(", "async function publishEmote("),
  "window.DCARD_NET = {publishMove, awaitMove, syncRngInt, syncRefillHand, isMatchAuthority};",
  section(engine, "let ECLIPSE_PHASE", "function updateReforgeUI("),
  section(engine, "function executeReforge(", "function setEclipsePhase("),
  section(engine, "function bot(p, seen)", "const LOGH"),
  section(engine, "function setEclipsePhase(", "function rr("),
  section(engine, "const DMG_CARDS_ALL", "const BUDGET_MIN"),
  section(engine, "const alive = ", "function resolveShieldMeta("),
  section(engine, "const isColosseumHex =", "\n}") + "\n}",
  section(engine, "function recordHeal(", "function cleanseOneDebuff("),
  section(engine, "async function pickLabyrinthCard(", "function isPlayerDefinitivelyEliminatedFromTour("),
  section(fx, "async function tickFx(", "async function twinBladeFx("),
  section(engine, "async function run(myGame,", "function endFx("),
  `CUR_ARENA = {...ARENAS.find(a => a.id === arena)};
   if (!CUR_ARENA.id) throw Error(arena);
   setEclipsePhase("day");
   const chooseBot = bot;
   bot = (p, seen) => {
     if (guest) throw Error("Бота має вести хост");
     return chooseBot(p, seen);
   };
   const realFight = fight;
   fight = async (a,d,pl) => {
     await realFight(a,d,pl);
     const order = DCARD_SYNC.seats(P);
     trace.push(JSON.stringify([turn, P[a].netSeat, P[d].netSeat, ECLIPSE_PHASE,
       ASTRAL_RARITY, dmgAmt(20), healAmt(20), DCARD_SYNC.snapshot(P, order, MATCH_ELIM_ORDER)]));
     if (turn === 2 && guest) P[0].hp -= 5;
   };`
].join("\n"));

function database() {
  const data = new Map(), listeners = new Map();
  return { data, listeners, ref(key) {
    if (!listeners.has(key)) listeners.set(key, new Set());
    const subs = listeners.get(key);
    const snapshot = () => ({ val: () => structuredClone(data.get(key) ?? null) });
    return {
      on(_, fn) { subs.add(fn); setImmediate(() => fn(snapshot())); },
      off(_, fn) { subs.delete(fn); },
      async transaction(update, _, local) {
        assert.equal(local, false);
        const next = update(snapshot().val());
        if (next !== undefined) {
          data.set(key, structuredClone(next));
          for (const cb of subs) setImmediate(() => cb(snapshot()));
        }
        return { snapshot: snapshot() };
      }
    };
  }};
}

const noop = () => {};
const deck = () => ["d", "h", "d", "d"].map(t => ({t, r:0}));
function client(db, arena, n, origin, me, humans) {
  const players = Array.from({ length:n }, (_, seat) => ({uid:"u"+seat, isBot:seat >= humans}));
  const P = players.map((_, i) => {
    const seat = (i + me) % n;
    return { ...players[seat], netSeat:seat, globalTourIdx:seat, tourIdx:i, name:"P"+seat,
      alive:true, hp:800, maxHp:900, hand:deck(), labyrinth:seat === 1 ? 1 : 0,
      fx:[{t:"p", v:2, left:3}, {t:"sc", v:1, left:1, src:(i+1)%n}],
      delayedHeal:4, tempShield:0, relicShield:0, reforgeLeft:arena === "forge" ? 1 : 0 };
  });
  if (n >= 4) P.find(p => p.netSeat === origin).hp = 1;
  const cleanups = new Set();
  const ctx = vm.createContext({
    arena, P, n, guest:me !== 0, trace:[], rounds:[], cleanups,
    turn:1, gameId:1, res:null, isPaused:false, ptr:(origin-me+n)%n, CAMPAIGN:null, TOUR:null, RANKED_MODE:false,
    SESSION_PREV_DMG:[], MATCH_ELIM_ORDER:[], STAT:players.map(() => ({dmg:0, heal:0, big:0, specs:0})),
    NET:{active:true, roomId:"test", _startedMatchId:"m", roomData:{meta:{hostUid:"u0"},match:{matchId:"m",players}}},
    DCARD_FB:{db, uid:"u"+me}, turnSeconds:()=>25, serverTs:Date.now, serverNow:Date.now,
    MatchCleanup:{
      setTimeout, clearTimeout, onDestroy(fn){ cleanups.add(fn); return () => cleanups.delete(fn); },
      trackFirebase:(r,e,cb)=>r.on(e,cb), untrackFirebase:(r,e,cb)=>r.off(e,cb)
    },
    document:{body:{classList:{add:noop,remove:noop}}}, $:id=>["stage","arena-pill","hand"].includes(id) ? null :
      {querySelectorAll:()=>[],classList:{add:noop,remove:noop}},
    cxEscHtml:String, pop:noop, burst:noop, snd:noop, upd:noop, pushLog:noop, focus:noop, renderHand:noop,
    trackCardPlayed:noop, throwCard:noop, reveal:noop, updateReforgeUI:noop, hit:noop,
    DCARD_RITES:{cast:noop}, hasRelic:()=>false, checkTourPlayerEliminated:()=>false,
    PROFILE:{bestHit:1e5}, setRoundCounter:round=>ctx.rounds.push(round),
    pick:async()=>0, rnd:()=>0, startTurnTimer:noop, clearTurnTimer:noop,
    dealPool:()=>{ assert.equal(me,0); return deck(); },
    sl:async ms=>{
      if (ms === 450 && ctx.turn > n*6) ctx.gameId++;
      if (me && ms === 650) await new Promise(resolve=>setImmediate(resolve));
    }
  });
  ctx.document.getElementById = ctx.$;
  ctx.applyRelicHealBonus = (_, value) => value;
  ctx.DCARD_RITES.impact = noop;
  ctx.window = ctx;
  code.runInContext(ctx);
  return ctx;
}

async function delayedTurns() {
  const db = database();
  const host = client(db,"classic",2,0,0,2);
  const guest = client(db,"classic",2,0,1,2);
  const timers = new Map();
  let now = 100000;
  host.serverNow = guest.serverTs = () => now;
  host.MatchCleanup.setTimeout = (fn, ms) => {
    timers.set(fn, now + ms);
    return fn;
  };
  host.MatchCleanup.clearTimeout = fn => timers.delete(fn);
  const advance = ms => {
    now += ms;
    for (const [fn, deadline] of timers) {
      if (deadline > now) continue;
      timers.delete(fn);
      fn();
    }
  };
  const room = host.NET.roomData;
  room.seats = {0:{uid:"u0"}};
  room.match.turnStarts = {};
  for (const seconds of [15,25,40]) {
    host.turnSeconds = () => seconds;
    const key = "slow" + seconds;
    let auto = false;
    const waiting = host.awaitMove(key,1,1,() => {
      auto = true;
      return {cardIdx:0};
    });
    advance(12000);
    let select;
    const playing = guest.publishMove(key,1,() => new Promise(resolve => { select = resolve; }),1);
    await new Promise(resolve => setImmediate(resolve));
    const id = "m_" + key + "_1";
    room.match.turnStarts[id] = db.data.get("rooms/test/match/turnStarts/" + id);
    assert.equal(room.match.turnStarts[id],now);
    advance(seconds * 1000 - 1000);
    assert.equal(auto,false);
    select({cardIdx:1});
    assert.deepEqual(await waiting,await playing);
    assert.equal(timers.size,0);
  }
  let fallbacks = 0;
  const stalled = host.awaitMove("stalled",1,1,() => {
    fallbacks++;
    return {cardIdx:3};
  });
  advance(12000);
  room.match.turnStarts.m_stalled_1 = now;
  advance(35000);
  advance(11999);
  assert.equal(fallbacks,0);
  advance(1);
  assert.equal(fallbacks,1);
  assert.equal((await stalled).cardIdx,3);
  const offline = host.awaitMove("offline",1,1,()=>({cardIdx:2}));
  advance(47000);
  assert.equal((await offline).cardIdx,2);
  assert.equal(timers.size,0);
}

async function testCardBalance() {
  const ctx = client(database(), "classic", 2, 0, 0, 2);
  ctx.NET.active = false;
  ctx.CU = {a:0,d:1,tar:false};
  ctx.burnHealCardFx = noop;
  ctx.triggerSnowShieldFx = noop;
  ctx.ultFx = noop;
  ctx.satFx = async (_, __, bite, drain) => { bite(); drain(); };
  ctx.perseusMirrorFx = async (_, __, reflect) => reflect();
  ctx.aegisCounterFx = async (_, __, ___, counter) => counter();
  ctx.sunFx = async (_, cleanse, heal) => { cleanse(); heal(); };
  ctx.reverseHealImpact = async (i, dmg) => { ctx.P[i].hp -= dmg; };
  ctx.addFx = vm.runInContext("(" + section(fx, "function addFx(", "function suitFx(") + ")", ctx);
  const play = async (attack, defense, state = {}) => {
    for (const p of ctx.P) Object.assign(p, {hp:70, maxHp:100, fx:[], revHeal:0, noHeal:0, tempShield:0, labyrinth:0});
    Object.assign(ctx.P[0], state);
    await ctx.fight(0,1,[attack,defense]);
  };
  const pass = {t:"_",r:0};
  for (let r=0; r<5; r++) {
    await play({t:"p",r},pass);
    assert.equal(ctx.P[1].fx[0].v * ctx.P[1].fx[0].left,[14,20,30,39,56][r]);
    await play({t:"g",r},pass);
    assert.equal(ctx.P[0].fx[0].v * ctx.P[0].fx[0].left,[12,18,27,36,56][r]);
  }
  await play({t:"g",r:0},pass,{revHeal:1});
  assert.equal(ctx.P[0].hp,58);
  assert.equal(ctx.P[0].fx.length,0);
  await play({t:"g",r:1},pass,{noHeal:1});
  assert.equal(ctx.P[0].fx.length,0);
  await play({t:"n",r:4},pass,{revHeal:1,noHeal:1});
  assert.equal(ctx.P[0].hp,100);
  assert.equal(ctx.P[0].revHeal + ctx.P[0].noHeal,0);
  await play({t:"v",r:4},{t:"m",r:2});
  assert.equal(ctx.P[0].hp,45);
  assert.equal(ctx.P[1].hp,70);
  await play({t:"v",r:4},pass);
  assert.equal(ctx.P[0].hp,95);
  assert.equal(ctx.P[1].hp,45);
  ctx.P[1].lastRoundAction = {kind:"dmg", val:40};
  await play({t:"Σ",r:3},{t:"m",r:2});
  assert.equal(ctx.P[0].hp,40);
  assert.equal(ctx.P[1].hp,70);
  await play({t:"v",r:4},pass,{revHeal:1});
  assert.equal(ctx.P[0].hp,45);
  assert.equal(ctx.P[1].hp,45);
  ctx.huskadFx = async (_, __, strike) => strike();
  await play({t:"u",r:4},pass,{maxHp:115});
  assert.equal(ctx.P[1].hp,25);
  ctx.heliosChariotFx = async (_, __, strike) => strike();
  await play({t:"G",r:3},pass);
  assert.equal(ctx.P[1].hp,44);
  assert.equal(ctx.P[1].fx[0].v * ctx.P[1].fx[0].left,18);
  await play({t:"G",r:3},{t:"m",r:2});
  assert.equal(ctx.P[1].fx.length,0);
}

async function test() {
  await testCardBalance();
  await delayedTurns();
  let duels = 0;
  for (const arena of ["eclipse","classic","permafrost","forest","swamp","colosseum","mirror","forge","pantheon","astral"]) {
    for (const [n,origin,humans] of [[2,0,2],[2,1,2],[3,2,2],[4,1,3],[6,4,4]]) {
      const db = database();
      const clients = Array.from({length:humans}, (_, i)=>client(db,arena,n,origin,i,humans));
      await Promise.all(clients.map(c=>c.run(1, {matchId:"m",startPtr:origin})));
      const [host,...others] = clients;
      for (const c of others) {
        assert.deepEqual(c.rounds,host.rounds);
        c.trace.forEach((row,i)=>{
          const j = [...row].findIndex((ch,k)=>host.trace[i][k] !== ch);
          if (row !== host.trace[i]) throw Error([arena,n,c.DCARD_FB.uid,i,j,row.slice(j-36,j+60),host.trace[i].slice(j-36,j+60)].join(" / "));
        });
        assert.equal(c.trace.length,host.trace.length);
      }
      assert.equal(host.trace.length, n*6);
      duels += host.trace.length;
      if (n < 4) host.trace.forEach((raw,i)=>{
        const [,seat,,phase,rarity,dmg,heal] = JSON.parse(raw);
        assert.equal(seat,(i+origin)%n);
        if (arena === "eclipse") {
          const night = Math.floor(i/(2*n))%2 === 1;
          assert.deepEqual([phase,dmg,heal],night ? ["night",25,15] : ["day",15,25]);
        }
        if (arena === "astral") assert.equal(rarity,Math.floor(i/n)%5);
      });
      if (n >= 4) assert(host.MATCH_ELIM_ORDER.length > 0);
      assert(clients.every(c=>!c.cleanups.size));
      assert([...db.listeners.values()].every(s=>!s.size));
    }
  }
  const db = database(), a = client(db,"forge",2,0,0,2), b = client(db,"forge",2,0,1,2);
  const sync = a.DCARD_SYNC, p = a.P[0];
  p.pendingReforge = {index:1,original:p.hand[1]};
  p.hand[1] = {t:"h", r:1};
  p.reforgeLeft = 0;
  const move = sync.move(p,0);
  sync.consumeMove(p,move,"forge");
  sync.consumeMove(b.P[1],move,"forge");
  assert.equal(b.P[1].hand[0].r,1);
  assert.equal(p.reforgeLeft,0);
  const [auto,late] = await Promise.all([
    a.awaitMove("race",1,1,()=>({cardIdx:0}),true), b.publishMove("race",1,()=>({cardIdx:1}),1)
  ]);
  assert.deepEqual(auto,late);
  const missed = b.publishMove("race",1,()=>new Promise(()=>{}),1);
  assert.deepEqual(await missed,auto);
  const failover = b.syncRngInt("newHost",10,1);
  b.NET.roomData.match.leftUids = {u0:true};
  assert.equal(b.isMatchAuthority(),true);
  const roll = await failover;
  assert.equal(await a.syncRngInt("newHost",10,1),roll);
  delete b.NET.roomData.match.leftUids;
  b.NET.roomData.seats = {1:{uid:"u1"}};
  assert(b.isMatchAuthority());
  const waiting = b.awaitMove("reconnecting",0,1,()=>({cardIdx:2}));
  await new Promise(resolve => setImmediate(resolve));
  await a.publishMove("reconnecting",0,()=>({cardIdx:1}),1);
  assert.equal((await waiting).cardIdx,1);
  b.NET.roomData.match.leftUids = {u0:true};
  assert.equal((await b.awaitMove("departed",0,1,()=>({cardIdx:2}))).cardIdx,2);
  delete b.NET.roomData.match.leftUids;
  delete b.NET.roomData.seats;
  const first = await a.syncRefillHand("mirror",deck,1);
  first[0].r = 3;
  const second = await b.syncRefillHand("mirror",()=>assert.fail("Повторна роздача"),1);
  assert.equal(second[0].r,0);
  assert.throws(()=>sync.consumeMove(p,{cardIdx:0,card:{t:"h",r:4}},"forge"));
  assert(!sync.validCard({t:"d",r:0,b:"invalid"}));
  assert(vm.runInContext("CODEX_ENTRIES.every(c => Object.hasOwn(NAMES,c.t))",a));
  const pending = b.syncRngInt("aborted",10,1);
  b.cleanups.forEach(fn=>fn());
  await assert.rejects(pending);
  assert(!b.cleanups.size);
  console.log("OK: 10 arenas, 50 matches,",duels,"duels, reforge, late move, failover, mirror and cleanup");
}
test().catch(e=>{console.error(e.stack);process.exit(1);});
