/* ==========================================================================
   DCARD V88 — SERVER BROWSER, PERSISTENT LOBBY, REMATCH & MULTIPLAYER ENGINE
   Firebase RTDB · Host-Authoritative + Authority Failover + Persistent Groups
   ========================================================================== */
(function () {
  "use strict";

  const MODE_META = {
    2: { id: "duel",  label: "2 гравці", max: 2 },
    3: { id: "tri",   label: "3 гравці", max: 3 },
    4: { id: "quad",  label: "4 гравці", max: 4 },
    5: { id: "penta", label: "5 гравців", max: 5 },
    6: { id: "hexa",  label: "6 гравців", max: 6 }
  };

  const GAME_MODE_META = {
    duel:       { id: "duel",       label: "Швидка дуель", short: "Дуель",      minP: 2, desc: "Класичний бій" },
    tournament: { id: "tournament", label: "Турнір",       short: "Турнір",     minP: 3, desc: "До 2 перемог" },
    draft:      { id: "draft",      label: "Вибір Мойр",   short: "Вибір Мойр", minP: 2, desc: "Драфт 6+3+1 (10 карт)" }
  };

  const NET = {
    active: false,
    inLobby: false,
    inGroup: false,
    inPostMatch: false,
    isHost: false,
    roomId: null,
    mySeat: 0,
    myOrigSeat: 0,
    n: 2,
    roomData: null,
    _browserRef: null,
    _browserCb: null,
    _browserErrCb: null,
    _roomRef: null,
    _roomCb: null,
    _emoteRef: null,
    _emoteCb: null,
    _pingTimer: null,
    _startedMatchId: null,
    _startedDraftId: null,
    _rematchAutoKey: "",
    _tab: "browse",
    _createMode: 2,
    _createGameMode: "duel", // "duel" | "tournament" | "draft"
    _createArena: "random",
    _ownDecks: false,
    _turnSeconds: 25,
    _roomTitle: "",
    _createPrivate: false,
    _createRanked: false,
    _createDraft: false,
    _roomsCache: {},
    _roomsLoaded: false,
    _browserError: ""
  };

  window.NET = NET;

  let _serverTimeOffset = 0;
  let _offsetSubscribed = false;
  function ensureServerOffset() {
    if (_offsetSubscribed || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    _offsetSubscribed = true;
    try {
      DCARD_FB.db.ref(".info/serverTimeOffset").on("value", (snap) => {
        _serverTimeOffset = Number(snap.val()) || 0;
      });
    } catch (_) {}
  }

  function serverNow() {
    return Date.now() + _serverTimeOffset;
  }

  function serverTs() {
    return (typeof firebase !== "undefined" && firebase.database && firebase.database.ServerValue)
      ? firebase.database.ServerValue.TIMESTAMP
      : Date.now();
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function genRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  function getSeatsMap(rawSeats) {
    const map = {};
    if (!rawSeats) return map;
    if (Array.isArray(rawSeats)) {
      rawSeats.forEach((s, idx) => {
        if (s && typeof s === "object" && s.uid) map[idx] = Object.assign({ seat: idx }, s);
      });
    } else if (typeof rawSeats === "object") {
      Object.entries(rawSeats).forEach(([k, s]) => {
        const idx = Number(k);
        if (!Number.isNaN(idx) && s && typeof s === "object" && s.uid) {
          map[idx] = Object.assign({ seat: idx }, s);
        }
      });
    }
    return map;
  }

  function getSortedSeats(rawSeats, maxP = 6) {
    const map = getSeatsMap(rawSeats);
    const out = [];
    for (let i = 0; i < maxP; i++) {
      if (map[i]) out.push(map[i]);
    }
    return out;
  }

  const turnSeconds = (meta = NET.roomData?.meta) =>
    !meta?.ranked && [15, 25, 40].includes(meta?.turnSeconds) ? meta.turnSeconds : 25;

  const deckArena = a => a.id !== "mirror" && a.id !== "pantheon";

  // Тільки ключ і рідкість з каталогу. Бойові модифікатори клієнта не приймаємо.
  function roomDeck(cards) {
    if (!Array.isArray(cards) || cards.length !== 10 || !window.DCARD_RANKED) return null;
    const deck = [];
    for (const c of cards) {
      if (!c || !CODEX_ENTRIES.some(e => e.t === c.t && e.r === c.r)) return null;
      deck.push({ t: c.t, r: c.r });
    }
    return DCARD_RANKED.validateDeck(deck).valid ? deck : null;
  }

  function myPlayerPayload(seat, isHost, deck = null) {
    const nick = (typeof PROFILE !== "undefined" && PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim().slice(0, 14) : "Дуелянт";
    const crestIdx = typeof PROFILE !== "undefined" ? (Number(PROFILE.crest) || 0) : 0;
    const bannerIdx = typeof PROFILE !== "undefined" ? (Number(PROFILE.banner) || 0) : 0;
    const avObj = (typeof AVATARS !== "undefined" && AVATARS[crestIdx]) ? AVATARS[crestIdx] : null;
    const bnObj = (typeof PL_BANNERS !== "undefined" && PL_BANNERS[bannerIdx]) ? PL_BANNERS[bannerIdx] : null;
    const cbId = typeof window.getPlayerCardBackId === "function"
      ? window.getPlayerCardBackId()
      : ((typeof PROFILE !== "undefined" && PROFILE.cardBack) ? PROFILE.cardBack : "classic");
    return {
      uid: DCARD_FB.uid,
      ...(deck ? { deck } : {}),
      nick,
      crest: crestIdx,
      avatarId: (typeof PROFILE !== "undefined" && PROFILE.avatarId) || (avObj ? avObj.id : "crown"),
      banner: bannerIdx,
      bannerId: (typeof PROFILE !== "undefined" && PROFILE.bannerId) || (bnObj ? bnObj.id : "obsidian"),
      avatarFrame: (typeof PROFILE !== "undefined" && PROFILE.avatarFrame) ? PROFILE.avatarFrame : "none",
      cardBack: cbId,
      trophies: (typeof PROFILE !== "undefined" ? Number(PROFILE.trophies) || 0 : 0),
      seat,
      isHost: !!isHost,
      isBot: false,
      ready: !!isHost,
      inLobby: true,
      joinedAt: Date.now()
    };
  }

  function getMatchAuthorityUid(data = NET.roomData) {
    if (!data || !data.match || !Array.isArray(data.match.players)) {
      return (data && data.meta && data.meta.hostUid) || "";
    }
    const leftMap = (data.match.leftUids && typeof data.match.leftUids === "object") ? data.match.leftUids : {};
    const hostUid = data.meta ? data.meta.hostUid : "";
    const activeHumans = data.match.players.filter(p => p && !p.isBot && p.uid && !leftMap[p.uid]);
    if (!activeHumans.length) return hostUid;
    if (hostUid && activeHumans.some(p => p.uid === hostUid)) return hostUid;
    return activeHumans[0].uid;
  }

  function isMatchAuthority() {
    if (!window.DCARD_FB || !DCARD_FB.uid) return !!NET.isHost;
    const authUid = getMatchAuthorityUid(NET.roomData);
    return authUid ? (authUid === DCARD_FB.uid) : !!NET.isHost;
  }

  function startHostHeartbeat() {
    stopHostHeartbeat();
    if (!NET.roomId || !NET.isHost || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    const ping = () => {
      if (!NET.roomId || !NET.isHost || !NET.inGroup || !window.DCARD_FB || !DCARD_FB.ok) {
        stopHostHeartbeat();
        return;
      }
      DCARD_FB.db.ref(`rooms/${NET.roomId}/meta/lastPing`).set(serverTs()).catch(() => {});
    };
    ping();
    NET._pingTimer = setInterval(ping, 25000);
  }

  function stopHostHeartbeat() {
    if (NET._pingTimer) {
      clearInterval(NET._pingTimer);
      NET._pingTimer = null;
    }
  }

  function stopBrowserListener() {
    if (NET._browserRef && NET._browserCb) {
      try { NET._browserRef.off("value", NET._browserCb); } catch (_) {}
    }
    NET._browserRef = null;
    NET._browserCb = null;
    NET._browserErrCb = null;
  }

  function stopEmoteListener() {
    if (NET._emoteRef && NET._emoteCb) {
      if (window.MatchCleanup) MatchCleanup.untrackFirebase(NET._emoteRef, "child_added", NET._emoteCb);
      else try { NET._emoteRef.off("child_added", NET._emoteCb); } catch (_) {}
    }
    NET._emoteRef = null;
    NET._emoteCb = null;
  }

  function stopRoomListener() {
    stopHostHeartbeat();
    if (NET._roomRef && NET._roomCb) {
      if (window.MatchCleanup) MatchCleanup.untrackFirebase(NET._roomRef, "value", NET._roomCb);
      else try { NET._roomRef.off("value", NET._roomCb); } catch (_) {}
    }
    NET._roomRef = null;
    NET._roomCb = null;
  }

  async function syncMySeatMeta() {
    if (!NET.roomId || !NET.inGroup || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    const seatIdx = NET.myOrigSeat;
    if (typeof seatIdx !== "number" || seatIdx < 0) return;
    try {
      const p = myPlayerPayload(seatIdx, NET.isHost);
      await DCARD_FB.db.ref(`rooms/${NET.roomId}/seats/${seatIdx}`).update({
        nick: p.nick,
        crest: p.crest,
        avatarId: p.avatarId,
        banner: p.banner,
        bannerId: p.bannerId,
        avatarFrame: p.avatarFrame,
        cardBack: p.cardBack,
        trophies: p.trophies
      });
    } catch (_) {}
  }

  async function leaveRoom(silent = false) {
    const rId = NET.roomId;
    const wasHost = NET.isHost;
    const origSeat = NET.myOrigSeat;
    const wasPlaying = NET.active;
    const cachedData = NET.roomData;
    const myUid = window.DCARD_FB ? DCARD_FB.uid : "";

    stopRoomListener();
    stopEmoteListener();
    NET.active = false;
    NET.inLobby = false;
    NET.inGroup = false;
    NET.inPostMatch = false;
    NET.isHost = false;
    NET.roomId = null;
    NET.mySeat = 0;
    NET.myOrigSeat = 0;
    NET.roomData = null;
    NET._startedMatchId = null;
    NET._startedDraftId = null;
    NET._rematchAutoKey = "";
    if (window.DraftEngine) DraftEngine.cleanup(true);

    if (rId && window.DCARD_FB && DCARD_FB.ok && DCARD_FB.db) {
      try {
        const ref = DCARD_FB.db.ref(`rooms/${rId}`);
        ref.onDisconnect().cancel().catch(() => {});
        ref.child(`seats/${origSeat}`).onDisconnect().cancel().catch(() => {});

        const snap = await ref.once("value").catch(() => null);
        const cur = (snap && snap.val()) || cachedData;
        const maxP = Number(cur && cur.meta && cur.meta.maxPlayers) || 6;
        const seats = getSortedSeats(cur && cur.seats, maxP);
        const otherHumans = seats.filter(s => !s.isBot && s.uid !== myUid);

        if (myUid && cur && cur.rematch && cur.rematch.votes && cur.rematch.votes[myUid]) {
          await ref.child(`rematch/votes/${myUid}`).remove().catch(() => {});
        }
        if (wasPlaying && myUid) {
          await ref.child(`match/leftUids/${myUid}`).set(true).catch(() => {});
        }

        if (otherHumans.length === 0) {
          // Більше немає живих гравців у кімнаті — видаляємо кімнату, щоб не засмічувати список
          await ref.remove();
        } else {
          await ref.child(`seats/${origSeat}`).remove();
          if (wasHost) {
            const nextHost = otherHumans[0];
            await ref.child("meta").update({
              hostUid: nextHost.uid,
              hostName: nextHost.nick || "Дуелянт",
              hostCrest: Number(nextHost.crest) || 0,
              lastPing: serverTs()
            });
            await ref.child(`seats/${nextHost.seat}`).update({
              isHost: true,
              ready: true
            });
          }
        }
      } catch (err) {
        console.warn("[DCARD_NET] leaveRoom error:", err);
      }
    }

    if (!silent && $("net-ov") && $("net-ov").classList.contains("show")) {
      NET._tab = "browse";
      renderNetModal();
      startBrowserListener();
    }
    if (typeof renderBentoHub === "function" && $("ov") && $("ov").style.display !== "none" && !window.TOUR) {
      renderBentoHub("");
    }
  }

  function startBrowserListener() {
    stopBrowserListener();
    if (!window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) {
      NET._roomsLoaded = true;
      NET._browserError = "Немає з'єднання з сервером Firebase.";
      if (NET._tab === "browse" && !NET.inLobby) renderRoomsListOnly();
      return;
    }
    ensureServerOffset();
    NET._roomsLoaded = false;
    NET._browserError = "";
    const ref = DCARD_FB.db.ref("rooms");
    const cb = (snap) => {
      NET._roomsCache = snap.val() || {};
      NET._roomsLoaded = true;
      NET._browserError = "";
      pruneDeadRooms(NET._roomsCache);
      if (NET._tab === "browse" && !NET.inLobby) {
        renderRoomsListOnly();
      }
    };
    const errCb = (err) => {
      console.warn("[DCARD_NET] browser listener error:", err);
      NET._roomsLoaded = true;
      NET._browserError = "Не вдалося завантажити список кімнат.";
      if (NET._tab === "browse" && !NET.inLobby) {
        renderRoomsListOnly();
      }
    };
    NET._browserRef = ref;
    NET._browserCb = cb;
    NET._browserErrCb = errCb;
    ref.on("value", cb, errCb);
  }

  let _lastPruneAt = 0;
  function pruneDeadRooms(roomsObj) {
    if (!window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db || !roomsObj) return;
    const now = serverNow();
    if (now - _lastPruneAt < 15000) return;
    _lastPruneAt = now;
    let removed = 0;
    Object.entries(roomsObj).forEach(([key, r]) => {
      if (removed >= 8) return;
      if (key === NET.roomId) return;
      if (!r || !r.meta) {
        DCARD_FB.db.ref(`rooms/${key}`).remove().catch(() => {});
        removed++;
        return;
      }
      const maxP = Number(r.meta.maxPlayers) || 6;
      const seats = getSortedSeats(r.seats, maxP);
      const humans = seats.filter(s => !s.isBot);
      const lastAct = Number(r.meta.lastPing) || Number(r.meta.createdAt) || 0;
      const age = lastAct ? (now - lastAct) : Infinity;
      const isEmpty = humans.length === 0;
      const isStaleWaiting = r.meta.status === "waiting" && age > 1000 * 60 * 10;
      const isStaleOther = r.meta.status !== "waiting" && age > 1000 * 60 * 45;
      if (isEmpty || isStaleWaiting || isStaleOther) {
        DCARD_FB.db.ref(`rooms/${key}`).remove().catch(() => {});
        removed++;
      }
    });
  }

  async function createRoom(titleInput) {
    await DCARD_FB.whenReady();
    if (!DCARD_FB.ok || !DCARD_FB.uid) {
      showNetError("Немає підключення до сервера Firebase.");
      return;
    }
    ensureServerOffset();
    if (NET.inGroup && NET.roomId) {
      await leaveRoom(true);
    }

    const gModeKey = GAME_MODE_META[NET._createGameMode] ? NET._createGameMode : (NET._createDraft ? "draft" : "duel");
    const gMeta = GAME_MODE_META[gModeKey];
    const isDraft = gModeKey === "draft";
    const ranked = !!NET._createRanked;
    const ownDecks = !ranked && !isDraft && NET._ownDecks;
    const deck = ownDecks && roomDeck(window.DCARD_RANKED?.loadDeck());
    if (ownDecks && !deck) return showNetError("Спершу збережи колоду у вкладці «Колода».");

    const isPrivate = ranked ? false : !!NET._createPrivate;
    const rawMax = Math.max(2, Math.min(6, Number(NET._createMode) || 2));
    const maxP = Math.max(gMeta.minP, rawMax);
    const modeLabel = gMeta.short;
    const nick = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim().slice(0, 14) : "Дуелянт";
    const cleanTitle = (titleInput || "").trim().slice(0, 26) || `${gMeta.label} · ${nick}`;

    // Унікальний 4-значний код кімнати
    let roomId = genRoomCode();
    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        const existsSnap = await DCARD_FB.db.ref(`rooms/${roomId}/meta`).once("value");
        if (!existsSnap.val()) break;
        roomId = genRoomCode();
      }
    } catch (_) {}

    const roomRef = DCARD_FB.db.ref(`rooms/${roomId}`);
    const roomObj = {
      meta: {
        id: roomId,
        title: cleanTitle,
        hostUid: DCARD_FB.uid,
        hostName: nick,
        hostCrest: Number(PROFILE.crest) || 0,
        maxPlayers: maxP,
        gameMode: gModeKey,
        modeLabel,
        ownDecks,
        turnSeconds: ranked ? 25 : NET._turnSeconds,
        isDraft,
        ranked,
        arenaId: NET._createArena || "random",
        isPrivate,
        status: "waiting",
        createdAt: serverTs(),
        lastPing: serverTs()
      },
      seats: {
        0: myPlayerPayload(0, true, deck)
      }
    };

    try {
      await roomRef.set(roomObj);
      roomRef.child("seats/0").onDisconnect().remove();
      enterLobby(roomId, 0, true);
      if (typeof snd === "function") snd("swap");
    } catch (err) {
      console.warn("[DCARD_NET] createRoom error:", err);
      showNetError("Не вдалося створити кімнату: " + (err && err.message ? err.message : "перевір правила RTDB"));
    }
  }

  async function joinRoomByCode(rawCode) {
    await DCARD_FB.whenReady();
    if (!DCARD_FB.ok || !DCARD_FB.uid) {
      showNetError("Немає підключення до сервера Firebase.");
      return;
    }
    ensureServerOffset();
    const code = String(rawCode || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    if (code.length < 4) {
      showNetError("Введи 4-значний код кімнати.");
      return;
    }

    if (NET.inGroup && NET.roomId && NET.roomId !== code) {
      await leaveRoom(true);
    }

    const roomRef = DCARD_FB.db.ref(`rooms/${code}`);
    try {
      const snap = await roomRef.once("value");
      const data = snap.val();
      if (!data || !data.meta) {
        showNetError(`Кімнату «${code}» не знайдено або її вже закрито.`);
        return;
      }

      const maxP = Number(data.meta.maxPlayers) || 2;
      const seatsMap = getSeatsMap(data.seats);
      const humans = Object.values(seatsMap).filter(s => !s.isBot);

      // Якщо ми вже в цій кімнаті — просто повертаємося в лобі кімнати
      for (let i = 0; i < maxP; i++) {
        if (seatsMap[i] && seatsMap[i].uid === DCARD_FB.uid) {
          roomRef.child(`seats/${i}`).onDisconnect().remove();
          enterLobby(code, i, data.meta.hostUid === DCARD_FB.uid);
          return;
        }
      }

      if (humans.length === 0) {
        await roomRef.remove().catch(() => {});
        showNetError(`Кімнату «${code}» вже закрито.`);
        return;
      }
      if (data.meta.status !== "waiting" && data.meta.status !== "postmatch") {
        showNetError(`У кімнаті «${code}» бій уже триває.`);
        return;
      }

      let freeSeat = -1;
      for (let i = 0; i < maxP; i++) {
        if (!seatsMap[i]) { freeSeat = i; break; }
      }
      if (freeSeat < 0) {
        showNetError(`У кімнаті «${code}» немає вільних місць.`);
        return;
      }

      const seatRef = roomRef.child(`seats/${freeSeat}`);
      const deck = data.meta.ownDecks && roomDeck(window.DCARD_RANKED?.loadDeck());
      if (data.meta.ownDecks && !deck) return showNetError("Для цієї кімнати збережи колоду у вкладці «Колода».");
      await seatRef.set(myPlayerPayload(freeSeat, false, deck));
      seatRef.onDisconnect().remove();
      enterLobby(code, freeSeat, false);
      if (typeof snd === "function") snd("swap");
    } catch (err) {
      console.warn("[DCARD_NET] joinRoom error:", err);
      showNetError("Помилка входу в кімнату.");
    }
  }

  function getRematchState(data = NET.roomData) {
    if (!NET.inGroup || !NET.roomId || !data || !data.meta) {
      return {
        active: false,
        roomId: null,
        isHost: false,
        myVoted: false,
        readyCount: 0,
        totalHumans: 0,
        allReady: false,
        canHostStart: false,
        status: "none"
      };
    }
    const maxP = Number(data.meta.maxPlayers) || 2;
    const seats = getSortedSeats(data.seats, maxP);
    const humans = seats.filter(s => !s.isBot);
    const votes = (data.rematch && data.rematch.votes && typeof data.rematch.votes === "object")
      ? data.rematch.votes
      : {};
    const myUid = window.DCARD_FB ? DCARD_FB.uid : "";
    const readyHumans = humans.filter(s => !!votes[s.uid]);
    const myVoted = !!(myUid && votes[myUid]);
    const totalHumans = humans.length;
    const readyCount = readyHumans.length;
    const allReady = totalHumans > 0 && readyCount >= totalHumans;
    const minNeed = data.meta.gameMode === "tournament" ? 3 : 2;
    const otherHumansReady = humans.filter(s => s.uid !== myUid).every(s => !!votes[s.uid]);
    const canHostStart = NET.isHost && seats.length >= minNeed && otherHumansReady;

    return {
      active: data.meta.status === "postmatch" || data.meta.status === "waiting",
      roomId: NET.roomId,
      isHost: NET.isHost,
      myVoted,
      readyCount,
      totalHumans,
      filledSeats: seats.length,
      minNeed,
      allReady,
      canHostStart,
      status: data.meta.status
    };
  }

  function notifyRematchState(data = NET.roomData) {
    const st = getRematchState(data);
    try {
      window.dispatchEvent(new CustomEvent("dcard:rematch-state", { detail: st }));
    } catch (_) {}
    if (typeof window.onOnlineRematchState === "function") {
      try { window.onOnlineRematchState(st); } catch (_) {}
    }
  }

  function enterLobby(roomId, mySeat, isHost) {
    stopBrowserListener();
    stopRoomListener();
    ensureServerOffset();

    NET.roomId = roomId;
    NET.mySeat = mySeat;
    NET.myOrigSeat = mySeat;
    NET.isHost = isHost;
    NET.inLobby = true;
    NET.inGroup = true;
    NET.inPostMatch = false;
    NET.active = false;
    NET._tab = "lobby";
    NET._startedMatchId = null;
    NET._startedDraftId = null;
    NET._rematchAutoKey = "";

    const roomRef = DCARD_FB.db.ref(`rooms/${roomId}`);
    if (isHost) startHostHeartbeat();

    const cb = (snap) => {
      const data = snap.val();
      if (!data || !data.meta) {
        if (NET.inGroup) {
          stopRoomListener();
          stopEmoteListener();
          NET.inLobby = false;
          NET.inGroup = false;
          NET.inPostMatch = false;
          NET.active = false;
          NET.roomId = null;
          NET.roomData = null;
          NET._tab = "browse";
          if ($("net-ov") && $("net-ov").classList.contains("show")) {
            renderNetModal("Кімнату було закрито.");
            startBrowserListener();
          }
          notifyRematchState(null);
        }
        return;
      }
      NET.roomData = data;

      // Авто-міграція хоста, якщо попередній хост відключився або зник зі списку місць
      const maxP = Number(data.meta.maxPlayers) || 2;
      const seats = getSortedSeats(data.seats, maxP);
      const humans = seats.filter(s => !s.isBot);
      const myUid = window.DCARD_FB ? DCARD_FB.uid : "";
      const mySeatEntry = seats.find(s => s.uid === myUid);
      if (mySeatEntry) {
        NET.myOrigSeat = mySeatEntry.seat;
      }
      const hostPresent = humans.some(s => s.uid === data.meta.hostUid);
      if (!hostPresent && humans.length > 0 && humans[0].uid === myUid) {
        NET.isHost = true;
        startHostHeartbeat();
        roomRef.child("meta").update({
          hostUid: myUid,
          hostName: humans[0].nick || "Дуелянт",
          hostCrest: Number(humans[0].crest) || 0,
          lastPing: serverTs()
        }).catch(() => {});
        roomRef.child(`seats/${humans[0].seat}`).update({ isHost: true, ready: true }).catch(() => {});
      } else {
        const nowHost = data.meta.hostUid === myUid;
        if (nowHost !== NET.isHost) {
          NET.isHost = nowHost;
          if (nowHost) startHostHeartbeat();
          else stopHostHeartbeat();
        }
      }

      // 1. Перехід у Драфт (Вибір Мойр)
      if (data.meta.status === "draft" && data.draft && data.draft.draftId && NET._startedDraftId !== data.draft.draftId) {
        const myDIdx = (data.draft.players || []).findIndex(p => p.uid === myUid);
        if (myDIdx >= 0) {
          NET._startedDraftId = data.draft.draftId;
          NET.inLobby = false;
          NET.inPostMatch = false;
          NET.active = false;
          NET.n = (data.draft.players && data.draft.players.length) || 2;
          NET.mySeat = myDIdx;
          if (window.DCARD_MARKET && typeof window.DCARD_MARKET.closePostMatchModal === "function") {
            window.DCARD_MARKET.closePostMatchModal();
          }
          closeNetModal(true);
          if (window.DraftEngine) {
            DraftEngine.startOnline(NET.roomId, data);
          }
          return;
        }
      }

      // 2. Перехід у Матч
      if (data.meta.status === "playing" && data.match && data.match.matchId && NET._startedMatchId !== data.match.matchId) {
        const leftMap = (data.match.leftUids && typeof data.match.leftUids === "object") ? data.match.leftUids : {};
        // Якщо гравець сам вийшов із ЦЬОГО матчу в лобі після вибуття — не затягуємо його назад у той самий матч!
        if (!leftMap[myUid]) {
          NET._startedMatchId = data.match.matchId;
          NET._rematchAutoKey = "";
          NET.inLobby = false;
          NET.inPostMatch = false;
          NET.active = true;
          NET.n = data.match.players.length;
          const myMIdx = (data.match.players || []).findIndex(p => p.uid === myUid);
          NET.mySeat = myMIdx;
          if (window.DraftEngine) DraftEngine.cleanup(true);
          if (window.DCARD_MARKET && typeof window.DCARD_MARKET.closePostMatchModal === "function") {
            window.DCARD_MARKET.closePostMatchModal();
          }
          closeNetModal(true);
          if (typeof start === "function") {
            start(NET.n, {
              matchId: data.match.matchId,
              roomId: NET.roomId,
              mySeat: myMIdx >= 0 ? myMIdx : 0,
              isSpectator: myMIdx < 0,
              isHost: NET.isHost,
              isDraft: !!data.match.isDraft,
              ownDecks: !!data.match.ownDecks,
              ranked: !!data.match.ranked,
              gameMode: data.match.gameMode || (data.meta && data.meta.gameMode) || "duel",
              arenaId: data.match.arenaId,
              startPtr: data.match.startPtr,
              players: data.match.players,
              tournament: data.tournament || null
            });
          }
          return;
        }
      }

      // 3. Проміжний екран / завершення онлайн-турніру
      if ((data.meta.status === "tour_intermission" || data.meta.status === "tour_finished") && data.tournament) {
        if (typeof window.onOnlineTourSnapshot === "function") {
          window.onOnlineTourSnapshot(data.tournament);
        }
        if (NET.isHost && data.tournament.phase === "intermission") {
          const tPlayers = data.tournament.players || [];
          const picks = data.tournament.relicPicks || {};
          const fins = (Array.isArray(data.tournament.finalists) && data.tournament.finalists.length === 2)
            ? data.tournament.finalists
            : null;
          const activeHumans = tPlayers.filter((p, idx) => !p.isBot && (!fins || fins.includes(idx)));
          const allHumansPicked = activeHumans.length > 0 && activeHumans.every(p => !!picks[p.uid]);
          if (allHumansPicked) {
            setTimeout(() => hostStartNextTourRound(), 450);
          }
        }
        if (NET.inLobby && $("net-ov") && $("net-ov").classList.contains("show")) {
          renderLobbyBody();
        }
        return;
      }

      // 4. Режим післяматчевого голосування за наступну гру (Persistent Room)
      if (data.meta.status === "postmatch") {
        notifyRematchState(data);
        const rState = getRematchState(data);
        const rKey = (data.rematch && data.rematch.matchId) || (data.match && data.match.matchId) || "pm";
        if (NET.isHost && rState.allReady && rState.filledSeats >= rState.minNeed && NET._rematchAutoKey !== rKey) {
          NET._rematchAutoKey = rKey;
          setTimeout(() => {
            if (NET.isHost && NET.roomData && NET.roomData.meta && NET.roomData.meta.status === "postmatch") {
              hostStartMatch(true);
            }
          }, 480);
        }
      } else {
        notifyRematchState(data);
      }

      if (NET.inLobby && $("net-ov") && $("net-ov").classList.contains("show")) {
        renderLobbyBody();
      }
    };

    NET._roomRef = roomRef;
    NET._roomCb = cb;
    if (window.MatchCleanup) MatchCleanup.trackFirebase(roomRef, "value", cb, { isRoom: true });
    else roomRef.on("value", cb);
    renderNetModal();
  }

  async function toggleGuestReady() {
    if (!NET.roomId || !NET.roomData) return;
    const status = NET.roomData.meta ? NET.roomData.meta.status : "waiting";
    if (status === "postmatch") {
      return toggleRematchVote();
    }
    if (NET.isHost) return;
    const seatsMap = getSeatsMap(NET.roomData.seats);
    const cur = !!(seatsMap[NET.myOrigSeat] && seatsMap[NET.myOrigSeat].ready);
    await DCARD_FB.db.ref(`rooms/${NET.roomId}/seats/${NET.myOrigSeat}/ready`).set(!cur);
    if (typeof snd === "function") snd("throw");
  }

  async function toggleRematchVote() {
    if (!NET.roomId || !NET.inGroup || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    const myUid = DCARD_FB.uid;
    if (!myUid) return;
    const data = NET.roomData;
    const curVotes = (data && data.rematch && data.rematch.votes) ? data.rematch.votes : {};
    const nextVal = !curVotes[myUid];
    const roomRef = DCARD_FB.db.ref(`rooms/${NET.roomId}`);
    try {
      const mId = (data && data.rematch && data.rematch.matchId) || (data && data.match && data.match.matchId) || "pm";
      const updates = {};
      updates["rematch/matchId"] = mId;
      updates[`rematch/votes/${myUid}`] = nextVal ? true : null;
      if (typeof NET.myOrigSeat === "number" && NET.myOrigSeat >= 0) {
        updates[`seats/${NET.myOrigSeat}/ready`] = nextVal || NET.isHost;
      }
      await roomRef.update(updates);
      if (typeof snd === "function") snd("throw");
    } catch (err) {
      console.warn("[DCARD_NET] toggleRematchVote error:", err);
    }
  }

  async function enterOnlinePostMatch() {
    if (!NET.roomId || !NET.inGroup) return;
    NET.active = false;
    NET.inPostMatch = true;
    stopEmoteListener();
    if (window.DraftEngine) DraftEngine.cleanup(true);

    if (!window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    if (isMatchAuthority()) {
      const roomRef = DCARD_FB.db.ref(`rooms/${NET.roomId}`);
      try {
        const snap = await roomRef.once("value");
        const cur = snap.val();
        if (!cur || !cur.meta) return;
        const finishedMatchId = (cur.match && cur.match.matchId) || ("pm_" + Date.now());
        if (cur.meta.status === "postmatch" && cur.rematch && cur.rematch.matchId === finishedMatchId) {
          return;
        }
        const sameMatchRematch = !!(cur.rematch && cur.rematch.matchId === finishedMatchId);
        const existingVotes = (sameMatchRematch && cur.rematch && cur.rematch.votes) ? cur.rematch.votes : {};
        const updates = {};
        updates["meta/status"] = "postmatch";
        updates["meta/lastPing"] = serverTs();
        updates["rematch/matchId"] = finishedMatchId;
        updates["rematch/createdAt"] = serverTs();
        if (!sameMatchRematch) {
          updates["rematch/votes"] = null;
        }
        const maxP = Number(cur.meta.maxPlayers) || 6;
        const seatsMap = getSeatsMap(cur.seats);
        for (let i = 0; i < maxP; i++) {
          if (seatsMap[i] && !seatsMap[i].isBot) {
            updates[`seats/${i}/ready`] = !!existingVotes[seatsMap[i].uid];
            updates[`seats/${i}/disconnected`] = null;
          }
        }
        await roomRef.update(updates);
      } catch (err) {
        console.warn("[DCARD_NET] enterOnlinePostMatch error:", err);
      }
    }
    notifyRematchState();
  }

  async function returnToRoomLobby(duringMatch = false) {
    if (!NET.roomId || !NET.inGroup) return;
    NET.active = false;
    NET.inPostMatch = false;
    NET.inLobby = true;
    NET._tab = "lobby";
    stopEmoteListener();

    if (window.DCARD_FB && DCARD_FB.ok && DCARD_FB.db) {
      const roomRef = DCARD_FB.db.ref(`rooms/${NET.roomId}`);
      const myUid = DCARD_FB.uid;
      try {
        if (duringMatch && myUid) {
          await roomRef.child(`match/leftUids/${myUid}`).set(true);
        }
        if (typeof NET.myOrigSeat === "number" && NET.myOrigSeat >= 0) {
          await roomRef.child(`seats/${NET.myOrigSeat}/inLobby`).set(true);
        }
      } catch (_) {}
    }

    const ov = $("net-ov");
    if (ov) {
      ov.setAttribute("aria-hidden", "false");
      ov.classList.add("show");
      renderNetModal();
    }
  }

  async function toggleBotAtSeat(seatIdx) {
    if (!NET.roomId || !NET.isHost || !NET.roomData) return;
    const status = NET.roomData.meta ? NET.roomData.meta.status : "waiting";
    if (status === "playing" || status === "draft" || status === "tour_intermission") return;
    const seatsMap = getSeatsMap(NET.roomData.seats);
    const existing = seatsMap[seatIdx];
    const botNames = ["Тінь", "Кібер", "Лорд", "Вартовий", "Фантом", "Арес"];
    if (existing && existing.isBot) {
      await DCARD_FB.db.ref(`rooms/${NET.roomId}/seats/${seatIdx}`).remove();
    } else if (!existing) {
      await DCARD_FB.db.ref(`rooms/${NET.roomId}/seats/${seatIdx}`).set({
        uid: "bot_" + seatIdx,
        nick: botNames[seatIdx % botNames.length] + " (Бот)",
        crest: (seatIdx + 2) % AV_SVG.length,
        banner: seatIdx % PL_BANNERS.length,
        cardBack: "classic",
        trophies: 0,
        seat: seatIdx,
        isHost: false,
        isBot: true,
        ready: true,
        inLobby: true,
        joinedAt: Date.now()
      });
    }
    if (typeof snd === "function") snd("throw");
  }

  async function hostStartMatch(fromRematch = false) {
    if (!NET.roomId || !NET.isHost || !NET.roomData) return;
    const roomRef = DCARD_FB.db.ref(`rooms/${NET.roomId}`);
    // Оновлюємо власні дані хоста (актуальна сорочка карт, аватар, нік) перед стартом
    await syncMySeatMeta();
    const freshSnap = await roomRef.once("value").catch(() => null);
    const data = (freshSnap && freshSnap.val()) || NET.roomData;
    if (!data || !data.meta) return;

    const maxP = Number(data.meta.maxPlayers) || 2;
    const activeSeats = getSortedSeats(data.seats, maxP);
    const minNeed = (data.meta.gameMode === "tournament") ? 3 : 2;
    if (activeSeats.length < minNeed) {
      showNetError(`Потрібно щонайменше ${minNeed} гравці (або додай ботів).`);
      return;
    }

    const isPostMatch = data.meta.status === "postmatch";
    const votes = (data.rematch && data.rematch.votes) ? data.rematch.votes : {};
    const unready = activeSeats.find(s => {
      if (s.isBot || s.isHost) return false;
      return isPostMatch ? !votes[s.uid] : !s.ready;
    });
    if (unready && !fromRematch) {
      showNetError(`Очікуємо готовності гравця ${unready.nick}.`);
      return;
    }

    const ownDecks = !!data.meta.ownDecks && !data.meta.ranked && data.meta.gameMode !== "draft";
    const decks = new Map();
    if (ownDecks) {
      const used = new Set();
      for (const seat of activeSeats.filter(s => !s.isBot)) {
        const deck = roomDeck(seat.deck);
        if (!deck) return showNetError("Перевір колоду гравця " + seat.nick + " та попроси його увійти знову.");
        const spec = deck.find(c => isSp(c.t)).t;
        if (used.has(spec)) return showNetError("Спецкарта «" + NAMES[spec] + "» повторюється. Зміни колоду в лобі.");
        used.add(spec);
        decks.set(seat.uid, deck);
      }
      for (const bot of activeSeats.filter(s => s.isBot)) {
        const deck = DCARD_RANKED.generateBotDeck(1100).filter(c => !isSp(c.t));
        const spec = CODEX_ENTRIES.find(e => e.cat === "spec" && !used.has(e.t) &&
          DCARD_RANKED.validateDeck([...deck, {t:e.t,r:e.r}]).valid);
        if (!spec) return showNetError("Не вдалося підібрати колоду бота. Спробуй ще раз.");
        used.add(spec.t);
        decks.set(bot.uid, roomDeck([...deck, {t:spec.t,r:spec.r}]));
      }
    }

    // Очищаємо старі статуси попереднього матчу
    const seatResetUpdates = {
      "rematch": null,
      "meta/lastPing": serverTs()
    };
    activeSeats.forEach(s => {
      seatResetUpdates[`seats/${s.seat}/inLobby`] = false;
      seatResetUpdates[`seats/${s.seat}/disconnected`] = null;
    });
    await roomRef.update(seatResetUpdates).catch(() => {});

    if ((data.meta.isDraft || data.meta.gameMode === "draft") && window.DraftEngine) {
      const draftPool = (DraftEngine.DRAFT_ARENAS || ["classic"]);
      const chosenDraftArenaId = (data.meta.arenaId && data.meta.arenaId !== "random" && data.meta.arenaId !== "mirror" && data.meta.arenaId !== "pantheon")
        ? data.meta.arenaId
        : draftPool[Math.floor(Math.random() * draftPool.length)];
      const draftPayload = DraftEngine.buildInitialOnlineDraftPayload(activeSeats, chosenDraftArenaId, !!data.meta.ranked);
      const myDIdx = draftPayload.players.findIndex(p => p.uid === DCARD_FB.uid);
      if (myDIdx >= 0) NET.mySeat = myDIdx;
      await roomRef.child("draft").set(draftPayload);
      await roomRef.child("meta/status").set("draft");
      return;
    }

    const arenas = ownDecks ? ARENAS.filter(deckArena) : ARENAS;
    let chosenArena = (data.meta.arenaId && data.meta.arenaId !== "random")
      ? (arenas.find(a => a.id === data.meta.arenaId) || arenas[0])
      : arenas[Math.floor(Math.random() * arenas.length)];

    availableSpecs = [...SPEC_POOL].sort(() => Math.random() - 0.5);
    const mirrorMaster = chosenArena.id === "mirror" ? dealPool(0, chosenArena) : null;

    const isTournament = data.meta.gameMode === "tournament";
    const playersPayload = activeSeats.map((s, idx) => {
      const hand = ownDecks ? decks.get(s.uid) : mirrorMaster ? JSON.parse(JSON.stringify(mirrorMaster)) : dealPool(idx, chosenArena);
      return {
        netSeat: idx,
        globalTourIdx: idx,
        origSeat: s.seat,
        uid: s.uid,
        name: s.nick || `Гравець ${idx + 1}`,
        crestIdx: Number(s.crest) || 0,
        avatarId: s.avatarId || "",
        bannerIdx: Number(s.banner) || 0,
        bannerId: s.bannerId || "",
        avatarFrame: s.avatarFrame || "none",
        cardBack: s.cardBack || "classic",
        isBot: !!s.isBot,
        hand
      };
    });

    const myIdx = playersPayload.findIndex(p => p.uid === DCARD_FB.uid);
    if (myIdx >= 0) NET.mySeat = myIdx;

    const tourId = isTournament ? ("t_" + Date.now() + "_" + Math.floor(Math.random() * 9999)) : null;
    const matchPayload = {
      matchId: "m_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      ownDecks,
      arenaId: chosenArena.id,
      startPtr: Math.floor(Math.random() * playersPayload.length),
      gameMode: data.meta.gameMode || "duel",
      ranked: !!data.meta.ranked,
      tourId,
      tourRound: isTournament ? 1 : 0,
      players: playersPayload,
      moves: {},
      rng: {},
      refills: {},
      leftUids: {}
    };

    if (isTournament) {
      const tourPayload = {
        tourId,
        ownDecks,
        target: 2,
        round: 1,
        phase: "playing",
        n: activeSeats.length,
        ranked: !!data.meta.ranked,
        players: activeSeats.map((s, idx) => ({
          ...(ownDecks ? {deck: decks.get(s.uid)} : {}),
          tourIdx: idx,
          origSeat: s.seat,
          uid: s.uid,
          name: s.nick || `Гравець ${idx + 1}`,
          crestIdx: Number(s.crest) || 0,
          avatarId: s.avatarId || "",
          bannerIdx: Number(s.banner) || 0,
          bannerId: s.bannerId || "",
          avatarFrame: s.avatarFrame || "none",
          cardBack: s.cardBack || "classic",
          isBot: !!s.isBot
        })),
        wins: Array(activeSeats.length).fill(0),
        relics: Array.from({ length: activeSeats.length }, () => []),
        usedArenas: [chosenArena.id],
        finalists: null,
        champIdx: -1,
        relicOffers: {},
        relicPicks: {},
        intermissionEndsAt: 0
      };
      await roomRef.child("tournament").set(tourPayload);
    }
    await roomRef.child("match").set(matchPayload);
    await roomRef.child("meta/status").set("playing");
  }

  let _advancingTourKey = "";
  async function hostCompleteTourRound(roundNum, winnerGlobalIdx, localStat) {
    if (!isMatchAuthority() || !NET.roomId || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    const roomRef = DCARD_FB.db.ref(`rooms/${NET.roomId}`);
    try {
      const snap = await roomRef.child("tournament").once("value");
      const cur = snap.val();
      if (!cur || cur.phase !== "playing" || Number(cur.round) !== Number(roundNum)) return;

      const tPlayers = cur.players || [];
      const nTotal = tPlayers.length;
      const wins = Array.from({ length: nTotal }, (_, i) => Number((cur.wins && cur.wins[i]) || 0));
      if (winnerGlobalIdx >= 0 && winnerGlobalIdx < nTotal) {
        wins[winnerGlobalIdx] = (wins[winnerGlobalIdx] || 0) + 1;
      }
      const target = Number(cur.target) || 2;
      const champIdx = wins.findIndex(w => w >= target);
      const statArr = Array.isArray(localStat) && localStat.length === nTotal ? localStat : (cur.stat || Array.from({ length: nTotal }, () => ({ dmg: 0, big: 0, specs: 0 })));

      if (champIdx >= 0) {
        await roomRef.child("tournament").update({
          phase: "finished",
          wins,
          champIdx,
          stat: statArr
        });
        await roomRef.child("meta/status").set("tour_finished");
        return;
      }

      const oneWin = wins.map((w, idx) => w === 1 ? idx : -1).filter(idx => idx >= 0);
      const nextFinalists = (oneWin.length === 2) ? oneWin : (Array.isArray(cur.finalists) && cur.finalists.length === 2 ? cur.finalists : null);
      const relics = Array.from({ length: nTotal }, (_, i) => Array.isArray(cur.relics && cur.relics[i]) ? cur.relics[i].slice() : []);

      const relicOffers = {};
      const relicPicks = {};
      tPlayers.forEach((tp, idx) => {
        const owned = relics[idx] || [];
        if (tp.isBot) {
          const avail = (typeof ALTAR_RELICS !== "undefined" ? ALTAR_RELICS : []).filter(r => !owned.includes(r.id));
          if (avail.length) {
            relicPicks[tp.uid] = avail[Math.floor(Math.random() * avail.length)].id;
          }
        } else if (!nextFinalists || nextFinalists.includes(idx)) {
          const offered = (typeof rollThreeRelics === "function" ? rollThreeRelics(owned) : []).map(r => r.id);
          relicOffers[tp.uid] = offered;
        }
      });

      await roomRef.child("tournament").update({
        phase: "intermission",
        wins,
        finalists: nextFinalists,
        relicOffers,
        relicPicks,
        intermissionEndsAt: Date.now() + 22000,
        stat: statArr
      });
      await roomRef.child("meta/status").set("tour_intermission");
    } catch (err) {
      console.warn("[DCARD_NET] hostCompleteTourRound error:", err);
    }
  }

  async function submitTourRelicPick(relicId) {
    if (!NET.roomId || !relicId || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    try {
      await DCARD_FB.db.ref(`rooms/${NET.roomId}/tournament/relicPicks/${DCARD_FB.uid}`).set(relicId);
    } catch (err) {
      console.warn("[DCARD_NET] submitTourRelicPick error:", err);
    }
  }

  async function hostStartNextTourRound() {
    if (!NET.isHost || !NET.roomId || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    const roomRef = DCARD_FB.db.ref(`rooms/${NET.roomId}`);
    try {
      const snap = await roomRef.child("tournament").once("value");
      const cur = snap.val();
      if (!cur || cur.phase !== "intermission") return;
      const key = `${cur.tourId}_r${cur.round}`;
      if (_advancingTourKey === key) return;
      _advancingTourKey = key;

      const tPlayers = cur.players || [];
      const nTotal = tPlayers.length;
      const relics = Array.from({ length: nTotal }, (_, i) => Array.isArray(cur.relics && cur.relics[i]) ? cur.relics[i].slice() : []);
      const picks = cur.relicPicks || {};
      const offers = cur.relicOffers || {};

      tPlayers.forEach((tp, idx) => {
        let chosen = picks[tp.uid];
        if (!chosen && Array.isArray(offers[tp.uid]) && offers[tp.uid].length) {
          chosen = offers[tp.uid][0];
        }
        if (!chosen && typeof ALTAR_RELICS !== "undefined") {
          const avail = ALTAR_RELICS.filter(r => !relics[idx].includes(r.id));
          if (avail.length) chosen = avail[Math.floor(Math.random() * avail.length)].id;
        }
        if (chosen && !relics[idx].includes(chosen)) {
          relics[idx].push(chosen);
        }
      });

      const usedArenas = Array.isArray(cur.usedArenas) ? cur.usedArenas.slice() : [];
      const arenas = cur.ownDecks ? ARENAS.filter(deckArena) : ARENAS;
      let pool = arenas.filter(a => !usedArenas.includes(a.id));
      if (!pool.length) {
        const lastId = usedArenas[usedArenas.length - 1];
        usedArenas.length = 0;
        if (lastId) usedArenas.push(lastId);
        pool = arenas.filter(a => a.id !== lastId);
      }
      const chosenArena = pool[Math.floor(Math.random() * pool.length)] || ARENAS[0];
      usedArenas.push(chosenArena.id);

      const finalists = (Array.isArray(cur.finalists) && cur.finalists.length === 2) ? cur.finalists : null;
      const activeIndices = finalists ? finalists : tPlayers.map((_, idx) => idx);
      availableSpecs = [...SPEC_POOL].sort(() => Math.random() - 0.5);
      const mirrorMaster = chosenArena.id === "mirror" ? dealPool(0, chosenArena) : null;

      const playersPayload = activeIndices.map((gIdx, seatIdx) => {
        const tp = tPlayers[gIdx];
        const hand = cur.ownDecks ? roomDeck(tp.deck) : mirrorMaster ? JSON.parse(JSON.stringify(mirrorMaster)) : dealPool(seatIdx, chosenArena);
        if (Array.isArray(relics[gIdx]) && relics[gIdx].includes("alchemical_crucible")) {
          const greens = hand.filter(c => c.r === 0 && !isSp(c.t));
          greens.sort(() => Math.random() - 0.5).slice(0, 2).forEach(c => {
            const isHeal = HEAL_CARDS.includes(c.t);
            const cPool = CODEX_ENTRIES.filter(e => e.r === 2 && e.cat === (isHeal ? "heal" : "dmg"));
            if (cPool.length) { const up = cPool[Math.floor(Math.random() * cPool.length)]; c.t = up.t; c.r = 2; }
            else c.r = 2;
          });
        }
        return {
          netSeat: seatIdx,
          globalTourIdx: gIdx,
          origSeat: tp.origSeat ?? gIdx,
          uid: tp.uid,
          name: tp.name || `Гравець ${gIdx + 1}`,
          crestIdx: Number(tp.crestIdx) || 0,
          avatarId: tp.avatarId || "",
          bannerIdx: Number(tp.bannerIdx) || 0,
          bannerId: tp.bannerId || "",
          avatarFrame: tp.avatarFrame || "none",
          cardBack: tp.cardBack || "classic",
          isBot: !!tp.isBot,
          hand
        };
      });

      const nextRound = (Number(cur.round) || 1) + 1;
      const matchPayload = {
        matchId: "m_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
        ownDecks: !!cur.ownDecks,
        arenaId: chosenArena.id,
        startPtr: Math.floor(Math.random() * playersPayload.length),
        gameMode: "tournament",
        ranked: !!cur.ranked,
        tourId: cur.tourId,
        tourRound: nextRound,
        players: playersPayload,
        moves: {},
        rng: {},
        refills: {},
        leftUids: {}
      };

      await roomRef.child("tournament").update({
        round: nextRound,
        phase: "playing",
        relics,
        usedArenas,
        relicOffers: null,
        relicPicks: null,
        intermissionEndsAt: 0
      });
      await roomRef.child("match").set(matchPayload);
      await roomRef.child("meta/status").set("playing");
    } catch (err) {
      console.warn("[DCARD_NET] hostStartNextTourRound error:", err);
      _advancingTourKey = "";
    }
  }

  async function publishMove(turnKey, netSeat, cardIdx, cardObj) {
    if (!NET.active || !NET.roomId) return;
    const payloadCard = { t: cardObj.t, r: cardObj.r, b: cardObj.b || 0 };
    if (cardObj.twNerf && cardObj.twNerf !== 1) payloadCard.twNerf = cardObj.twNerf;
    if (cardObj.rarityScale && cardObj.rarityScale !== 1) payloadCard.rarityScale = cardObj.rarityScale;
    if (cardObj.heliosStacks) payloadCard.heliosStacks = cardObj.heliosStacks;
    if (cardObj.sisUp) payloadCard.sisUp = true;
    await DCARD_FB.db.ref(`rooms/${NET.roomId}/match/moves/${turnKey}_${netSeat}`).set({
      cardIdx,
      card: payloadCard,
      ts: Date.now()
    });
  }

  function awaitMove(turnKey, netSeat, myGame, fallbackFn) {
    return new Promise((resolve) => {
      if (!NET.active || !NET.roomId) return resolve(null);
      const ref = DCARD_FB.db.ref(`rooms/${NET.roomId}/match/moves/${turnKey}_${netSeat}`);
      let done = false;
      const finish = (val) => {
        if (done) return;
        done = true;
        if (window.MatchCleanup) MatchCleanup.clearTimeout(timer);
        else clearTimeout(timer);
        if (window.MatchCleanup) MatchCleanup.untrackFirebase(ref, "value", onVal);
        else ref.off("value", onVal);
        resolve(val);
      };
      const onVal = (snap) => {
        if (typeof gameId !== "undefined" && myGame !== gameId) return finish(null);
        const v = snap.val();
        if (v && typeof v.cardIdx === "number" && v.card) {
          finish(v);
        }
      };
      const timerFn = () => {
        if (done) return;
        if (isMatchAuthority() && typeof fallbackFn === "function") {
          const fb = fallbackFn();
          if (fb) {
            publishMove(turnKey, netSeat, fb.cardIdx, fb.card).catch(() => {});
            finish(fb);
            return;
          }
        }
        finish(null);
      };
      const timeoutMs = (turnSeconds() + 7) * 1000;
      const timer = window.MatchCleanup ? MatchCleanup.setTimeout(timerFn, timeoutMs) : setTimeout(timerFn, timeoutMs);
      if (window.MatchCleanup) MatchCleanup.trackFirebase(ref, "value", onVal);
      else ref.on("value", onVal);
    });
  }

  async function syncRngInt(rngKey, maxVal, myGame) {
    if (!NET.active || !NET.roomId) return Math.floor(Math.random() * maxVal);
    const ref = DCARD_FB.db.ref(`rooms/${NET.roomId}/match/rng/${rngKey}`);
    if (isMatchAuthority()) {
      const val = Math.floor(Math.random() * maxVal);
      await ref.set(val);
      return val;
    }
    return new Promise((resolve) => {
      let done = false;
      const finish = (v) => {
        if (done) return;
        done = true;
        if (window.MatchCleanup) MatchCleanup.clearTimeout(tm);
        else clearTimeout(tm);
        if (window.MatchCleanup) MatchCleanup.untrackFirebase(ref, "value", cb);
        else ref.off("value", cb);
        resolve(v);
      };
      const cb = (snap) => {
        if (typeof gameId !== "undefined" && myGame !== gameId) return finish(0);
        const v = snap.val();
        if (typeof v === "number") finish(v);
      };
      const tm = window.MatchCleanup ? MatchCleanup.setTimeout(() => finish(0), 12000) : setTimeout(() => finish(0), 12000);
      if (window.MatchCleanup) MatchCleanup.trackFirebase(ref, "value", cb);
      else ref.on("value", cb);
    });
  }

  async function syncRefillHand(refillKey, dealFn, myGame) {
    if (!NET.active || !NET.roomId) return dealFn();
    const ref = DCARD_FB.db.ref(`rooms/${NET.roomId}/match/refills/${refillKey}`);
    if (isMatchAuthority()) {
      const hand = dealFn();
      await ref.set(hand);
      return hand;
    }
    return new Promise((resolve) => {
      let done = false;
      const finish = (v) => {
        if (done) return;
        done = true;
        if (window.MatchCleanup) MatchCleanup.clearTimeout(tm);
        else clearTimeout(tm);
        if (window.MatchCleanup) MatchCleanup.untrackFirebase(ref, "value", cb);
        else ref.off("value", cb);
        resolve(v);
      };
      const cb = (snap) => {
        if (typeof gameId !== "undefined" && myGame !== gameId) return finish(dealFn());
        const v = snap.val();
        if (Array.isArray(v) && v.length) finish(v);
      };
      const tm = window.MatchCleanup ? MatchCleanup.setTimeout(() => finish(dealFn()), 12000) : setTimeout(() => finish(dealFn()), 12000);
      if (window.MatchCleanup) MatchCleanup.trackFirebase(ref, "value", cb);
      else ref.on("value", cb);
    });
  }

  async function publishEmote({ emoteId = "", phrase = "" } = {}) {
    if (!NET.active || !NET.roomId || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    try {
      await DCARD_FB.db.ref(`rooms/${NET.roomId}/match/emotes`).push({
        emoteId: String(emoteId || ""),
        phrase: String(phrase || ""),
        senderId: DCARD_FB.uid || "",
        senderSeat: Number(NET.mySeat) || 0,
        timestamp: Date.now()
      });
    } catch (err) {
      console.warn("[DCARD_NET] publishEmote error:", err);
    }
  }

  function subscribeEmotes(matchId, onEmote) {
    stopEmoteListener();
    if (!NET.active || !NET.roomId || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db || typeof onEmote !== "function") return;
    const ref = DCARD_FB.db.ref(`rooms/${NET.roomId}/match/emotes`);
    const startedAt = Date.now();
    const seenKeys = new Set();
    const cb = (snap) => {
      const key = snap.key;
      if (key && seenKeys.has(key)) return;
      if (key) seenKeys.add(key);
      const val = snap.val();
      if (!val) return;
      if (val.timestamp && val.timestamp < startedAt - 2500) return;
      onEmote(val, key);
    };
    NET._emoteRef = ref;
    NET._emoteCb = cb;
    if (window.MatchCleanup) MatchCleanup.trackFirebase(ref, "child_added", cb);
    else ref.on("child_added", cb);
  }

  // Зберігаємо сумісність із попереднім викликом: тепер делегує в enterOnlinePostMatch (не розформовує групу!)
  function finishOnlineMatch() {
    if (NET.inGroup && NET.roomId) {
      return enterOnlinePostMatch();
    }
    NET.active = false;
    stopEmoteListener();
  }

  function showNetError(msg) {
    const el = $("net-err-box");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    el.scrollIntoView({block:"nearest"});
    if (typeof snd === "function") snd("thud");
  }

  function openNetModal(prefillCode = "") {
    const ov = $("net-ov");
    if (!ov) return;
    if (typeof snd === "function") snd("throw");
    ov.setAttribute("aria-hidden", "false");
    ov.classList.add("show");

    if (NET.inGroup && NET.roomId && !prefillCode) {
      NET.inLobby = true;
      NET._tab = "lobby";
      renderNetModal();
      return;
    }

    NET._tab = "browse";
    NET._roomsLoaded = false;
    renderNetModal();
    DCARD_FB.whenReady().then(() => {
      startBrowserListener();
      if (prefillCode) {
        const inp = $("net-join-code");
        if (inp) inp.value = prefillCode;
        joinRoomByCode(prefillCode);
      }
    });
  }

  // Закриття модалки НЕ розформовує групу (покинути групу можна лише кнопкою «Покинути групу»)
  function closeNetModal(keepRoom = true) {
    const ov = $("net-ov");
    if (!ov) return;
    stopBrowserListener();
    if (keepRoom === "force_leave" && NET.inGroup) {
      leaveRoom(true);
    }
    ov.classList.remove("show");
    ov.setAttribute("aria-hidden", "true");
  }

  function renderRoomsListOnly() {
    const box = $("net-rooms-list");
    if (!box) return;

    if (!NET._roomsLoaded) {
      box.innerHTML = `<div class="lb-loading">${UI_IC.sparkle} Пошук відкритих серверів...</div>`;
      return;
    }
    if (NET._browserError) {
      box.innerHTML = `
        <div class="net-empty">
          ${UI_IC.globe}
          <b>${esc(NET._browserError)}</b>
          <span>Натисни «Оновити» або перевір інтернет-з'єднання.</span>
        </div>
      `;
      return;
    }

    const now = serverNow();
    const rooms = Object.values(NET._roomsCache || {}).filter((r) => {
      if (!r || !r.meta) return false;
      if (r.meta.status !== "waiting") return false;
      if (r.meta.isPrivate === true || r.meta.isPrivate === "true") return false;
      const maxP = Number(r.meta.maxPlayers) || 6;
      const seats = getSortedSeats(r.seats, maxP);
      const humans = seats.filter(s => !s.isBot);
      if (humans.length === 0) return false;
      const lastPing = Number(r.meta.lastPing) || 0;
      const createdAt = Number(r.meta.createdAt) || 0;
      if (lastPing > 0) {
        if (now - lastPing > 1000 * 180) return false; // 3 хв без пінгу хоста = мертва кімната
      } else if (createdAt > 0) {
        if (now - createdAt > 1000 * 60 * 30) return false;
      }
      return true;
    }).sort((a, b) => (Number(b.meta.createdAt) || 0) - (Number(a.meta.createdAt) || 0));

    if (!rooms.length) {
      box.innerHTML = `
        <div class="net-empty">
          ${UI_IC.globe}
          <b>Відкритих серверів зараз немає</b>
          <span>Створи власну кімнату або підключися до друга за 4-значним кодом.</span>
        </div>
      `;
      return;
    }

    box.innerHTML = rooms.map((r) => {
      const m = r.meta;
      const maxP = Number(m.maxPlayers) || 2;
      const seats = getSortedSeats(r.seats, maxP);
      const cnt = seats.length;
      const full = cnt >= maxP;
      const av = (typeof AV_SVG !== "undefined" && AV_SVG[m.hostCrest || 0]) ? AV_SVG[m.hostCrest || 0] : "";
      const arObj = m.arenaId && m.arenaId !== "random" ? ARENAS.find(a => a.id === m.arenaId) : null;
      const arLabel = arObj ? arObj.name : "Випадкова арена";
      return `
        <div class="net-room-card ${full ? "is-full" : ""}">
          <div class="nrc-av">${av}</div>
          <div class="nrc-info">
            <div class="nrc-top">
              <b>${esc(m.title)}</b>
              <span class="nrc-code">${esc(m.id)}</span>
              ${m.ranked ? `<span class="nrc-ranked" title="Рейтинговий матч на кубки">${UI_IC.trophy} Кубки</span>` : ""}
            </div>
            <div class="nrc-sub">
              <span>Хост: ${esc(m.hostName)}</span>
              <span>· <b>${esc(m.modeLabel || "Дуель")}</b></span>
              <span>· ${esc(arLabel)} · ${turnSeconds(m)} с${m.ownDecks ? " · Власні колоди" : ""}</span>
            </div>
          </div>
          <div class="nrc-right">
            <span class="nrc-cnt">${UI_IC.users} ${cnt}/${maxP}</span>
            <button type="button" class="net-join-btn" data-join-room="${esc(m.id)}" ${full ? "disabled" : ""}>
              ${full ? "Повна" : "Увійти"}
            </button>
          </div>
        </div>
      `;
    }).join("");

    box.querySelectorAll("[data-join-room]").forEach((btn) => {
      btn.onclick = () => joinRoomByCode(btn.getAttribute("data-join-room"));
    });
  }

  function editRoomDeck() {
    const room = NET.roomId;
    closeNetModal();
    DCARD_RANKED.openDeckBuilder({ onReturnToRoom: async () => {
      if (NET.active || NET.roomId !== room) return;
      const deck = roomDeck(DCARD_RANKED.loadDeck());
      let notice = "";
      if (room && deck && NET.roomData?.meta?.ownDecks) {
        try {
          await DCARD_FB.db.ref(`rooms/${room}/seats/${NET.myOrigSeat}`).update({deck, ready: !!NET.isHost});
        } catch (_) {
          notice = "Не вдалося оновити колоду в кімнаті. Перевір з’єднання.";
        }
      }
      if (NET.active || NET.roomId !== room) return;
      if (room) openNetModal();
      else {
        $("net-ov").classList.add("show");
        $("net-ov").setAttribute("aria-hidden", "false");
        NET._tab = "create";
        renderNetModal();
      }
      if (notice) showNetError(notice);
    }});
  }

  function renderLobbyBody() {
    const body = $("net-modal-body");
    if (!body || !NET.roomData || !NET.roomData.meta) return;
    const m = NET.roomData.meta;
    const maxP = Number(m.maxPlayers) || 2;
    const seatsMap = getSeatsMap(NET.roomData.seats);
    const arObj = m.arenaId && m.arenaId !== "random" ? ARENAS.find(a => a.id === m.arenaId) : null;
    const arLabel = arObj ? arObj.name : "Випадкова арена";
    const matchRunning = m.status === "playing" || m.status === "draft" || m.status === "tour_intermission";
    const isPostMatch = m.status === "postmatch";
    const votes = (NET.roomData.rematch && NET.roomData.rematch.votes) ? NET.roomData.rematch.votes : {};
    const leftUids = (NET.roomData.match && NET.roomData.match.leftUids) ? NET.roomData.match.leftUids : {};

    let filledCount = 0;
    let allReady = true;
    const seatCards = [];
    for (let i = 0; i < maxP; i++) {
      const s = seatsMap[i];
      if (s) {
        filledCount++;
        const isReadyNow = isPostMatch ? !!votes[s.uid] : !!s.ready;
        if (!s.isBot && !s.isHost && !isReadyNow) allReady = false;
        const av = (typeof AV_SVG !== "undefined" && AV_SVG[s.crest || 0]) ? AV_SVG[s.crest || 0] : "";
        const isMe = s.uid === DCARD_FB.uid;
        const inBattleNow = matchRunning && !s.inLobby && !leftUids[s.uid];

        let statusPillHtml = "";
        if (matchRunning) {
          statusPillHtml = inBattleNow
            ? `<span class="ls-pill battle">${UI_IC.swords} У бою</span>`
            : `<span class="ls-pill wait">В лобі</span>`;
        } else if (s.isHost) {
          statusPillHtml = isPostMatch && isReadyNow
            ? `<span class="ls-pill ready">${UI_IC.check} Хост · Готовий</span>`
            : `<span class="ls-pill host">Хост</span>`;
        } else if (s.isBot) {
          statusPillHtml = NET.isHost
            ? `<button type="button" class="ls-bot-rm" data-bot-seat="${i}">Прибрати</button>`
            : `<span class="ls-pill ready">Бот</span>`;
        } else {
          statusPillHtml = `<span class="ls-pill ${isReadyNow ? "ready" : "wait"}">${isReadyNow ? `${UI_IC.check} Готовий` : "Очікує"}</span>`;
        }

        seatCards.push(`
          <div class="lobby-seat filled ${isReadyNow && !matchRunning ? "is-ready" : ""} ${isMe ? "is-me" : ""}">
            <div class="ls-av">${av}</div>
            <div class="ls-meta">
              <b>${esc(s.nick)}${s.isHost ? ` <span class="ls-host">${UI_IC.crown}</span>` : ""}</b>
              <span>${s.isBot ? "ШІ-суперник" : `${s.trophies || 0} ${UI_IC.trophy}`}</span>
            </div>
            <div class="ls-status">${statusPillHtml}</div>
          </div>
        `);
      } else {
        seatCards.push(`
          <div class="lobby-seat empty">
            <div class="ls-empty-ico">${UI_IC.users}</div>
            <div class="ls-meta">
              <b>Вільне місце #${i + 1}</b>
              <span>Поділися кодом ${esc(m.id)} із другом</span>
            </div>
            ${(NET.isHost && !matchRunning) ? `<button type="button" class="ls-bot-add" data-bot-seat="${i}">+ Додати бота</button>` : ""}
          </div>
        `);
      }
    }

    const mySeatObj = seatsMap[NET.myOrigSeat];
    const mySpec = m.ownDecks && roomDeck(mySeatObj?.deck)?.find(c => isSp(c.t))?.t;
    const duplicate = mySpec && Object.values(seatsMap).some(s =>
      s.uid !== mySeatObj.uid && Array.isArray(s.deck) && s.deck.some(c => c?.t === mySpec));
    const amReady = isPostMatch
      ? !!(DCARD_FB.uid && votes[DCARD_FB.uid])
      : !!(mySeatObj && mySeatObj.ready);
    const minNeed = m.gameMode === "tournament" ? 3 : 2;
    const canStart = !matchRunning && NET.isHost && filledCount >= minNeed && allReady;
    const rState = getRematchState(NET.roomData);

    const statusBannerHtml = matchRunning
      ? `<div class="lobby-wait-banner">${UI_IC.hourglass} <b>Бій ще триває</b> — ти в групі, новий матч стане доступним одразу після завершення.</div>`
      : isPostMatch
        ? `<div class="lobby-wait-banner is-rematch">${UI_IC.swords} <b>Готовність до наступної гри:</b> ${rState.readyCount}/${rState.totalHumans}</div>`
        : "";

    body.innerHTML = `
      <div class="lobby-head-bar">
        <div class="lobby-code-box">
          <small>КОД КІМНАТИ</small>
          <div class="lobby-code-val">
            <b>${esc(m.id)}</b>
            <button type="button" class="lobby-copy-btn" id="btn-copy-code" title="Скопіювати код">${UI_IC.copy} Код</button>
            <button type="button" class="lobby-copy-btn" id="btn-copy-link" title="Скопіювати посилання-запрошення">${UI_IC.globe} Посилання</button>
          </div>
        </div>
        <div class="lobby-meta-tags">
          <span>${UI_IC.swords} ${esc(m.modeLabel || "Дуель")}</span>
          <span>${UI_IC.pillar} ${esc(arLabel)}</span>
          <span>${UI_IC.timer} ${turnSeconds(m)} с на хід</span>
          ${m.ownDecks ? "<span>Власні колоди</span>" : ""}
          ${m.ranked ? `<span class="lobby-ranked-tag">${UI_IC.trophy} На кубки</span>` : ""}
          <span>${m.isPrivate ? `${UI_IC.lock} Приватна` : `${UI_IC.globe} Відкрита`}</span>
        </div>
      </div>

      ${statusBannerHtml}
      ${m.ownDecks && !matchRunning ? `<div class="net-deck-summary">
        <span>${duplicate ? "Заміни повторну спецкарту" : "Твоя спецкарта"} · ${mySpec ? esc(NAMES[mySpec]) : "Колоду не обрано"}</span>
        <button class="lobby-copy-btn" id="net-edit-deck">Змінити колоду</button>
      </div>` : ""}
      <div class="net-err-box" id="net-err-box" style="display:none"></div>

      <div class="lobby-seats-grid">${seatCards.join("")}</div>

      <div class="lobby-footer">
        <button type="button" class="set-danger-btn" id="btn-lobby-leave">${UI_IC.exit} Покинути групу</button>
        ${matchRunning
          ? `<button type="button" class="showcase-cta-btn gold-cta lobby-start-btn" disabled>${UI_IC.hourglass} ОЧІКУВАННЯ ЗАВЕРШЕННЯ...</button>`
          : NET.isHost
            ? `<button type="button" class="showcase-cta-btn gold-cta lobby-start-btn" id="btn-lobby-start" ${canStart ? "" : "disabled"}>${UI_IC.swords} ПОЧАТИ БІЙ (${filledCount}/${maxP})</button>`
            : `<button type="button" class="showcase-cta-btn ${amReady ? "emerald-cta" : "ruby-cta"} lobby-start-btn" id="btn-lobby-ready">${amReady ? `${UI_IC.check} ГОТОВИЙ` : "ГОТОВИЙ"}</button>`
        }
      </div>
    `;

    if ($("net-edit-deck")) $("net-edit-deck").onclick = editRoomDeck;
    if ($("btn-copy-code")) {
      $("btn-copy-code").onclick = () => {
        navigator.clipboard?.writeText(m.id).catch(() => {});
        $("btn-copy-code").innerHTML = `${UI_IC.check} Скопійовано`;
        setTimeout(() => { if ($("btn-copy-code")) $("btn-copy-code").innerHTML = `${UI_IC.copy} Код`; }, 1500);
      };
    }
    if ($("btn-copy-link")) {
      $("btn-copy-link").onclick = () => {
        const url = `${location.origin}${location.pathname}?room=${m.id}`;
        navigator.clipboard?.writeText(url).catch(() => {});
        $("btn-copy-link").innerHTML = `${UI_IC.check} Скопійовано`;
        setTimeout(() => { if ($("btn-copy-link")) $("btn-copy-link").innerHTML = `${UI_IC.globe} Посилання`; }, 1500);
      };
    }
    if ($("btn-lobby-leave")) $("btn-lobby-leave").onclick = () => leaveRoom(false);
    if ($("btn-lobby-start")) $("btn-lobby-start").onclick = () => hostStartMatch(false);
    if ($("btn-lobby-ready")) $("btn-lobby-ready").onclick = () => toggleGuestReady();
    body.querySelectorAll("[data-bot-seat]").forEach((btn) => {
      btn.onclick = () => toggleBotAtSeat(parseInt(btn.getAttribute("data-bot-seat"), 10));
    });
  }

  function renderNetModal(notice = "") {
    const ov = $("net-ov");
    if (!ov) return;
    const isLobby = NET.inGroup && NET._tab === "lobby";
    const refreshSvg = `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5M20 4v4.5h-4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    ov.innerHTML = `
      <div class="set-modal net-modal">
        <div class="set-head">
          <div class="set-title-wrap">
            <span class="set-ico-box">${UI_IC.globe}</span>
            <div>
              <div class="set-title">${isLobby ? "ЛОБІ ГРУПИ" : "ОНЛАЙН-БОЇ"}</div>
              <div class="set-sub">${isLobby ? "Постійна кімната · група зберігається між матчами" : "Приєднайся за кодом або створи кімнату для друзів"}</div>
            </div>
          </div>
          <button type="button" class="set-close-x" id="net-close" title="Згорнути (Esc)">${UI_IC.close}</button>
        </div>

        ${!isLobby ? `
          <div class="net-tabs">
            <button type="button" class="net-tab ${NET._tab === "browse" ? "act" : ""}" data-ntab="browse">${UI_IC.globe} Знайти кімнату</button>
            <button type="button" class="net-tab ${NET._tab === "create" ? "act" : ""}" data-ntab="create">${UI_IC.swords} Створити кімнату</button>
          </div>
        ` : ""}

        <div class="set-body net-modal-body" id="net-modal-body"></div>
      </div>
    `;

    ov.onclick = (ev) => { if (ev.target === ov) closeNetModal(true); };
    if ($("net-close")) $("net-close").onclick = () => closeNetModal(true);

    ov.querySelectorAll("[data-ntab]").forEach((btn) => {
      btn.onclick = () => {
        NET._tab = btn.getAttribute("data-ntab");
        if (typeof snd === "function") snd("throw");
        renderNetModal();
        if (NET._tab === "browse") startBrowserListener();
      };
    });

    const body = $("net-modal-body");
    if (!body) return;

    if (isLobby) {
      renderLobbyBody();
      return;
    }

    if (NET._tab === "browse") {
      body.innerHTML = `
        <div class="net-code-join-bar">
          <input type="text" id="net-join-code" class="net-code-inp" maxlength="4" aria-label="Код кімнати" placeholder="Код кімнати" autocomplete="off">
          <button type="button" class="showcase-cta-btn gold-cta net-code-btn" id="btn-net-join-code">Увійти за кодом</button>
        </div>
        <div class="net-err-box" id="net-err-box" style="${notice ? "display:block" : "display:none"}">${esc(notice)}</div>
        <div class="net-rooms-head">
          <div class="set-sec-lbl">${UI_IC.users} АКТИВНІ КІМНАТИ</div>
          <button type="button" class="net-refresh-btn" id="btn-net-refresh" title="Оновити список серверів">${refreshSvg} Оновити</button>
        </div>
        <div class="net-rooms-list" id="net-rooms-list">
          <div class="lb-loading">${UI_IC.sparkle} Пошук відкритих серверів...</div>
        </div>
      `;
      const codeInp = $("net-join-code");
      if (codeInp) {
        codeInp.oninput = () => { codeInp.value = codeInp.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); };
        codeInp.onkeydown = (e) => { if (e.key === "Enter") joinRoomByCode(codeInp.value); };
      }
      if ($("btn-net-join-code")) {
        $("btn-net-join-code").onclick = () => joinRoomByCode(codeInp ? codeInp.value : "");
      }
      if ($("btn-net-refresh")) {
        $("btn-net-refresh").onclick = () => {
          if (typeof snd === "function") snd("throw");
          startBrowserListener();
        };
      }
      renderRoomsListOnly();
    } else {
      const own = NET._ownDecks && !NET._createRanked && NET._createGameMode !== "draft";
      const arenaPool = own ? ARENAS.filter(deckArena) : ARENAS;
      if (!arenaPool.some(a => a.id === NET._createArena)) NET._createArena = "random";
      const arenaOpts = `<option value="random">Випадкова арена</option>` +
        arenaPool.map(a => `<option value="${a.id}" ${NET._createArena === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("");
      const curGm = GAME_MODE_META[NET._createGameMode] ? NET._createGameMode : "duel";
      if (curGm === "tournament" && NET._createMode < 3) NET._createMode = 3;
      if (NET._createRanked) NET._createPrivate = false;
      const pCounts = [2, 3, 4, 5, 6];
      const ctaCls = curGm === "draft" ? "moirai-cta" : curGm === "tournament" ? "gold-cta" : "online-cta";
      body.innerHTML = `
        <div class="net-err-box" id="net-err-box" style="display:none"></div>
        <div class="set-section net-create-sec">
          <div class="set-sec-lbl">${UI_IC.swords} НАЛАШТУВАННЯ КІМНАТИ</div>
          <div class="net-form-field">
            <label>Режим гри</label>
            <div class="net-gmode-row">
              <button type="button" class="net-gmode-btn ${curGm === "duel" ? "act gm-duel" : ""}" data-gmode="duel">
                ${UI_IC.swords}<b>Швидка дуель</b><span>Класичний бій</span>
              </button>
              <button type="button" class="net-gmode-btn ${curGm === "tournament" ? "act gm-tour" : ""}" data-gmode="tournament">
                ${UI_IC.crown}<b>Турнір</b><span>До 2 перемог</span>
              </button>
              <button type="button" class="net-gmode-btn ${curGm === "draft" ? "act gm-draft" : ""}" data-gmode="draft">
                ${UI_IC.thread}<b>Вибір Мойр</b><span>Драфт 6+3+1</span>
              </button>
            </div>
          </div>

          <div class="net-form-field">
            <label>Кількість гравців (2–6)</label>
            <div class="net-mode-row net-pcount-5">
              ${pCounts.map(cnt => {
                const blocked = curGm === "tournament" && cnt < 3;
                const active = !blocked && NET._createMode === cnt;
                return `
                  <button type="button" class="net-mode-btn ${active ? "act" : ""} ${blocked ? "is-blocked" : ""}"
                          data-nmode="${cnt}" ${blocked ? "disabled" : ""}
                          title="${blocked ? "Для Турніру потрібно мінімум 3 гравці" : `${cnt} гравці`}">
                    <b>${cnt}</b><span>${blocked ? "мін. 3" : (cnt === 2 ? "1×1" : "гравці")}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>

          <div class="net-form-field">
            <label>Назва сервера</label>
            <input type="text" id="net-room-title" class="net-text-inp" value="${esc(NET._roomTitle)}" maxlength="26" placeholder="Наприклад: ${esc(GAME_MODE_META[curGm].label)} на Олімпі">
          </div>

          <div class="net-form-field">
            <label>Арена</label>
            <select id="net-arena-sel" class="net-select">${arenaOpts}</select>
          </div>

          <div class="net-form-field">
            <label for="net-turn">Час на хід</label>
            <select class="net-select" id="net-turn" ${NET._createRanked ? "disabled" : ""}>
              ${[15,25,40].map(n => `<option value="${n}" ${n === (NET._createRanked ? 25 : NET._turnSeconds) ? "selected" : ""}>${n} с</option>`).join("")}
            </select>
          </div>
          <div class="net-form-field net-deck-field">
            <label for="net-deck">Колоди гравців</label>
            <select class="net-select" id="net-deck" ${NET._createRanked || curGm === "draft" ? "disabled" : ""}>
              <option value="random">${curGm === "draft" ? "Вибір під час драфту" : "Випадкова роздача"}</option>
              <option value="saved" ${own ? "selected" : ""}>Власні колоди з майстерні</option>
            </select>
            ${own ? '<button class="lobby-copy-btn" id="net-edit-deck">Відкрити майстерню колоди</button>' : ""}
            <small>${own ? "Кожен грає збереженою колодою до 25 балів. Спецкарти мають бути різними. Дзеркало й Пантеон недоступні." : NET._createRanked ? "Для власних колод і зміни таймера вимкни гру на кубки." : curGm === "draft" ? "Кожен збирає руку перед боєм." : "Обери власні колоди, щоб зіграти картами з майстерні."}</small>
          </div>
          <div class="set-row net-ranked-row">
            <div class="set-row-info">
              <b>${UI_IC.trophy} Грати на кубки</b>
              <span>Переможець отримує кубки рейтингу, переможені втрачають</span>
            </div>
            <label class="set-switch"><input type="checkbox" id="net-ranked-chk" ${NET._createRanked ? "checked" : ""}><i></i></label>
          </div>

          <div class="set-row ${NET._createRanked ? "is-locked-row" : ""}">
            <div class="set-row-info">
              <b>Приватна кімната</b>
              <span>${NET._createRanked ? "Заблоковано: рейтингові кімнати завжди відкриті для всіх" : "Не показувати в загальному списку — вхід лише за кодом"}</span>
            </div>
            <label class="set-switch"><input type="checkbox" id="net-private-chk" ${NET._createPrivate && !NET._createRanked ? "checked" : ""} ${NET._createRanked ? "disabled" : ""}><i></i></label>
          </div>

          <button type="button" class="showcase-cta-btn ${ctaCls} net-create-submit" id="btn-net-create-go">
            ${UI_IC.crown} СТВОРИТИ ТА ВІДКРИТИ ЛОБІ
          </button>
        </div>
      `;
      if ($("net-edit-deck")) $("net-edit-deck").onclick = editRoomDeck;
      $("net-room-title").oninput = e => { NET._roomTitle = e.target.value; };
      $("net-turn").onchange = e => { NET._turnSeconds = Number(e.target.value); };
      $("net-deck").onchange = e => {
        NET._ownDecks = e.target.value === "saved";
        renderNetModal();
        $("net-deck")?.focus();
      };
      body.querySelectorAll("[data-gmode]").forEach((btn) => {
        btn.onclick = () => {
          const gm = btn.getAttribute("data-gmode") || "duel";
          NET._createGameMode = gm;
          NET._createDraft = (gm === "draft");
          if (gm === "tournament" && NET._createMode < 3) {
            NET._createMode = 3;
          }
          if (typeof snd === "function") snd("throw");
          renderNetModal();
        };
      });
      if ($("net-ranked-chk")) {
        $("net-ranked-chk").onchange = (e) => {
          NET._createRanked = !!e.target.checked;
          if (NET._createRanked) NET._createPrivate = false;
          if (typeof snd === "function") snd("throw");
          renderNetModal();
        };
      }
      body.querySelectorAll("[data-nmode]").forEach((btn) => {
        btn.onclick = () => {
          NET._createMode = parseInt(btn.getAttribute("data-nmode"), 10) || 2;
          body.querySelectorAll("[data-nmode]").forEach(b => b.classList.toggle("act", b === btn));
          if (typeof snd === "function") snd("throw");
        };
      });
      if ($("net-arena-sel")) {
        $("net-arena-sel").onchange = (e) => { NET._createArena = e.target.value; };
      }
      if ($("net-private-chk")) {
        $("net-private-chk").onchange = (e) => { NET._createPrivate = !!e.target.checked; };
      }
      if ($("btn-net-create-go")) {
        $("btn-net-create-go").onclick = () => {
          const ttl = $("net-room-title") ? $("net-room-title").value : "";
          createRoom(ttl);
        };
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    try {
      const params = new URLSearchParams(location.search);
      const roomCode = params.get("room");
      if (roomCode && roomCode.trim().length >= 4) {
        setTimeout(() => openNetModal(roomCode.trim().toUpperCase()), 600);
      }
    } catch (_) {}
  });

  function openDraftOnlineModal(playerCount = 2) {
    NET._createGameMode = "draft";
    NET._createDraft = true;
    NET._createMode = Math.max(2, Math.min(6, Number(playerCount) || 2));
    const ov = $("net-ov");
    if (!ov) return;
    if (typeof snd === "function") snd("throw");
    ov.setAttribute("aria-hidden", "false");
    ov.classList.add("show");
    if (!NET.inGroup) {
      NET._tab = "create";
      renderNetModal();
      DCARD_FB.whenReady().catch(() => {});
    } else {
      NET.inLobby = true;
      NET._tab = "lobby";
      renderNetModal();
    }
  }

  window.DCARD_NET = {
    turnSeconds,
    openNetModal,
    openDraftOnlineModal,
    closeNetModal,
    leaveRoom,
    publishMove,
    awaitMove,
    publishEmote,
    subscribeEmotes,
    syncRngInt,
    syncRefillHand,
    finishOnlineMatch,
    enterOnlinePostMatch,
    returnToRoomLobby,
    toggleRematchVote,
    getRematchState,
    hostStartMatch,
    isMatchAuthority,
    syncMySeatMeta,
    hostCompleteTourRound,
    submitTourRelicPick,
    hostStartNextTourRound
  };
})();
