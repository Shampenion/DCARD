/* ==========================================================================
   DCARD V75 — SERVER BROWSER, WAITING LOBBY & MULTIPLAYER ENGINE (Firebase RTDB)
   Host-Authoritative синхронізація бою з обмеженням вибірки серверів.
   ========================================================================== */
(function () {
  "use strict";

  const MODE_META = {
    2: { id: "duel", label: "2 гравці", max: 2 },
    3: { id: "tri", label: "3 гравці", max: 3 },
    4: { id: "quad", label: "4 гравці", max: 4 },
    5: { id: "penta", label: "5 гравців", max: 5 },
    6: { id: "hexa", label: "6 гравців", max: 6 }
  };

  const GAME_MODE_META = {
    duel:       { id: "duel",       label: "Швидка дуель", short: "Дуель",      minP: 2, desc: "Класичний бій" },
    tournament: { id: "tournament", label: "Турнір",       short: "Турнір",     minP: 3, desc: "До 2 перемог" },
    draft:      { id: "draft",      label: "Вибір Мойр",   short: "Вибір Мойр", minP: 2, desc: "Драфт 6+3+1 (10 карт)" }
  };

  const NET = {
    active: false,
    inLobby: false,
    isHost: false,
    roomId: null,
    mySeat: 0,
    n: 2,
    roomData: null,
    _browserRef: null,
    _browserCb: null,
    _roomRef: null,
    _roomCb: null,
    _matchRef: null,
    _matchCb: null,
    _startedMatchId: null,
    _startedDraftId: null,
    _tab: "browse",
    _createMode: 2,
    _createGameMode: "duel", // "duel" | "tournament" | "draft"
    _createArena: "random",
    _createPrivate: false,
    _createRanked: false,
    _createDraft: false,
    _roomsCache: {}
  };

  window.NET = NET;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function genRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  function myPlayerPayload(seat, isHost) {
    const nick = (typeof PROFILE !== "undefined" && PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim().slice(0, 14) : "Дуелянт";
    const crestIdx = typeof PROFILE !== "undefined" ? (Number(PROFILE.crest) || 0) : 0;
    const bannerIdx = typeof PROFILE !== "undefined" ? (Number(PROFILE.banner) || 0) : 0;
    const avObj = (typeof AVATARS !== "undefined" && AVATARS[crestIdx]) ? AVATARS[crestIdx] : null;
    const bnObj = (typeof PL_BANNERS !== "undefined" && PL_BANNERS[bannerIdx]) ? PL_BANNERS[bannerIdx] : null;
    return {
      uid: DCARD_FB.uid,
      nick,
      crest: crestIdx,
      avatarId: (typeof PROFILE !== "undefined" && PROFILE.avatarId) || (avObj ? avObj.id : "crown"),
      banner: bannerIdx,
      bannerId: (typeof PROFILE !== "undefined" && PROFILE.bannerId) || (bnObj ? bnObj.id : "obsidian"),
      avatarFrame: (typeof PROFILE !== "undefined" && PROFILE.avatarFrame) ? PROFILE.avatarFrame : "none",
      cardBack: (typeof PROFILE !== "undefined" && PROFILE.cardBack) ? PROFILE.cardBack : "classic",
      trophies: (typeof PROFILE !== "undefined" ? Number(PROFILE.trophies) || 0 : 0),
      seat,
      isHost: !!isHost,
      isBot: false,
      ready: !!isHost,
      joinedAt: Date.now()
    };
  }

  function stopBrowserListener() {
    if (NET._browserRef && NET._browserCb) {
      NET._browserRef.off("value", NET._browserCb);
    }
    NET._browserRef = null;
    NET._browserCb = null;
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
    if (NET._roomRef && NET._roomCb) {
      if (window.MatchCleanup) MatchCleanup.untrackFirebase(NET._roomRef, "value", NET._roomCb);
      else try { NET._roomRef.off("value", NET._roomCb); } catch (_) {}
    }
    NET._roomRef = null;
    NET._roomCb = null;
  }

  async function leaveRoom(silent = false) {
    const rId = NET.roomId;
    const wasHost = NET.isHost;
    const seat = NET.mySeat;
    const wasPlaying = NET.active;

    stopRoomListener();
    stopEmoteListener();
    NET.active = false;
    NET.inLobby = false;
    NET.isHost = false;
    NET.roomId = null;
    NET.mySeat = 0;
    NET.roomData = null;
    NET._startedMatchId = null;
    NET._startedDraftId = null;
    if (window.DraftEngine) DraftEngine.cleanup(true);

    if (rId && window.DCARD_FB && DCARD_FB.ok && DCARD_FB.db) {
      try {
        const ref = DCARD_FB.db.ref(`rooms/${rId}`);
        ref.onDisconnect().cancel();
        if (wasHost && !wasPlaying) {
          await ref.remove();
        } else {
          await ref.child(`seats/${seat}`).onDisconnect().cancel();
          if (!wasPlaying) {
            await ref.child(`seats/${seat}`).remove();
          } else {
            await ref.child(`seats/${seat}/disconnected`).set(true);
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
  }

  function startBrowserListener() {
    stopBrowserListener();
    if (!window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
    const ref = DCARD_FB.db.ref("rooms").limitToLast(25);
    const cb = (snap) => {
      NET._roomsCache = snap.val() || {};
      if (NET._tab === "browse" && !NET.inLobby) {
        renderRoomsListOnly();
      }
    };
    NET._browserRef = ref;
    NET._browserCb = cb;
    ref.on("value", cb);
  }

  async function createRoom(titleInput) {
    await DCARD_FB.whenReady();
    if (!DCARD_FB.ok || !DCARD_FB.uid) {
      showNetError("Немає підключення до сервера Firebase.");
      return;
    }

    const gModeKey = GAME_MODE_META[NET._createGameMode] ? NET._createGameMode : (NET._createDraft ? "draft" : "duel");
    const gMeta = GAME_MODE_META[gModeKey];
    const isDraft = gModeKey === "draft";
    const ranked = !!NET._createRanked;
    const isPrivate = ranked ? false : !!NET._createPrivate;
    const rawMax = Math.max(2, Math.min(6, Number(NET._createMode) || 2));
    const maxP = Math.max(gMeta.minP, rawMax);
    const modeLabel = gMeta.short;
    const nick = (PROFILE.name && PROFILE.name.trim()) ? PROFILE.name.trim().slice(0, 14) : "Дуелянт";
    const cleanTitle = (titleInput || "").trim().slice(0, 26) || `${gMeta.label} · ${nick}`;
    const roomId = genRoomCode();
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
        isDraft,
        ranked,
        arenaId: NET._createArena || "random",
        isPrivate,
        status: "waiting",
        createdAt: Date.now()
      },
      seats: {
        0: myPlayerPayload(0, true)
      }
    };

    try {
      await roomRef.set(roomObj);
      roomRef.onDisconnect().remove();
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
    const code = String(rawCode || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    if (code.length < 4) {
      showNetError("Введи 4-значний код кімнати.");
      return;
    }

    const roomRef = DCARD_FB.db.ref(`rooms/${code}`);
    try {
      const snap = await roomRef.once("value");
      const data = snap.val();
      if (!data || !data.meta) {
        showNetError(`Кімнату «${code}» не знайдено або її вже закрито.`);
        return;
      }
      if (data.meta.status !== "waiting") {
        showNetError(`У кімнаті «${code}» бій уже триває.`);
        return;
      }

      const maxP = Number(data.meta.maxPlayers) || 2;
      const seats = data.seats || {};

      for (let i = 0; i < maxP; i++) {
        if (seats[i] && seats[i].uid === DCARD_FB.uid) {
          enterLobby(code, i, i === 0);
          return;
        }
      }

      let freeSeat = -1;
      for (let i = 0; i < maxP; i++) {
        if (!seats[i]) { freeSeat = i; break; }
      }
      if (freeSeat < 0) {
        showNetError(`У кімнаті «${code}» немає вільних місць.`);
        return;
      }

      const seatRef = roomRef.child(`seats/${freeSeat}`);
      await seatRef.set(myPlayerPayload(freeSeat, false));
      seatRef.onDisconnect().remove();
      enterLobby(code, freeSeat, false);
      if (typeof snd === "function") snd("swap");
    } catch (err) {
      console.warn("[DCARD_NET] joinRoom error:", err);
      showNetError("Помилка входу в кімнату.");
    }
  }

  function enterLobby(roomId, mySeat, isHost) {
    stopBrowserListener();
    stopRoomListener();
    NET.roomId = roomId;
    NET.mySeat = mySeat;
    NET.isHost = isHost;
    NET.inLobby = true;
    NET.active = false;
    NET._tab = "lobby";
    NET._startedMatchId = null;

    const roomRef = DCARD_FB.db.ref(`rooms/${roomId}`);
    const cb = (snap) => {
      const data = snap.val();
      if (!data || !data.meta) {
        if (NET.inLobby) {
          NET.inLobby = false;
          NET.roomId = null;
          NET._tab = "browse";
          renderNetModal("Хост закрив кімнату.");
          startBrowserListener();
        }
        return;
      }
      NET.roomData = data;

      if (data.meta.status === "draft" && data.draft && data.draft.draftId && NET._startedDraftId !== data.draft.draftId) {
        NET._startedDraftId = data.draft.draftId;
        NET.inLobby = false;
        NET.n = (data.draft.players && data.draft.players.length) || 2;
        const myDIdx = (data.draft.players || []).findIndex(p => p.uid === DCARD_FB.uid);
        if (myDIdx >= 0) NET.mySeat = myDIdx;
        closeNetModal(true);
        if (window.DraftEngine) {
          DraftEngine.startOnline(NET.roomId, data);
        }
        return;
      }

      if (data.meta.status === "playing" && data.match && data.match.matchId && NET._startedMatchId !== data.match.matchId) {
        NET._startedMatchId = data.match.matchId;
        NET.inLobby = false;
        NET.active = true;
        NET.n = data.match.players.length;
        const myMIdx = (data.match.players || []).findIndex(p => p.uid === DCARD_FB.uid);
        NET.mySeat = myMIdx;
        if (window.DraftEngine) DraftEngine.cleanup(true);
        closeNetModal(true);
        if (typeof start === "function") {
          start(NET.n, {
            matchId: data.match.matchId,
            roomId: NET.roomId,
            mySeat: myMIdx >= 0 ? myMIdx : 0,
            isSpectator: myMIdx < 0,
            isHost: NET.isHost,
            isDraft: !!data.match.isDraft,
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

      if ((data.meta.status === "tour_intermission" || data.meta.status === "tour_finished") && data.tournament) {
        if (typeof window.onOnlineTourSnapshot === "function") {
          window.onOnlineTourSnapshot(data.tournament);
        }
        if (NET.isHost && data.tournament.phase === "intermission") {
          const tPlayers = data.tournament.players || [];
          const picks = data.tournament.relicPicks || {};
          const humans = tPlayers.filter(p => !p.isBot);
          const allHumansPicked = humans.length > 0 && humans.every(p => !!picks[p.uid]);
          if (allHumansPicked) {
            setTimeout(() => hostStartNextTourRound(), 450);
          }
        }
        return;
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
    if (!NET.roomId || !NET.roomData || NET.isHost) return;
    const cur = !!(NET.roomData.seats && NET.roomData.seats[NET.mySeat] && NET.roomData.seats[NET.mySeat].ready);
    await DCARD_FB.db.ref(`rooms/${NET.roomId}/seats/${NET.mySeat}/ready`).set(!cur);
    if (typeof snd === "function") snd("throw");
  }

  async function toggleBotAtSeat(seatIdx) {
    if (!NET.roomId || !NET.isHost || !NET.roomData) return;
    const seats = NET.roomData.seats || {};
    const existing = seats[seatIdx];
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
        joinedAt: Date.now()
      });
    }
    if (typeof snd === "function") snd("throw");
  }

  async function hostStartMatch() {
    if (!NET.roomId || !NET.isHost || !NET.roomData) return;
    const data = NET.roomData;
    const maxP = Number(data.meta.maxPlayers) || 2;
    const seatsObj = data.seats || {};
    const activeSeats = [];
    for (let i = 0; i < maxP; i++) {
      if (seatsObj[i]) activeSeats.push(Object.assign({ seat: i }, seatsObj[i]));
    }
    const minNeed = (data.meta.gameMode === "tournament") ? 3 : 2;
    if (activeSeats.length < minNeed) {
      showNetError(`Потрібно щонайменше ${minNeed} гравці (або додай ботів).`);
      return;
    }
    const unready = activeSeats.find(s => !s.isBot && !s.isHost && !s.ready);
    if (unready) {
      showNetError(`Очікуємо готовності гравця ${unready.nick}.`);
      return;
    }

    if ((data.meta.isDraft || data.meta.gameMode === "draft") && window.DraftEngine) {
      const draftPool = (DraftEngine.DRAFT_ARENAS || ["classic"]);
      const chosenDraftArenaId = (data.meta.arenaId && data.meta.arenaId !== "random" && data.meta.arenaId !== "mirror" && data.meta.arenaId !== "pantheon")
        ? data.meta.arenaId
        : draftPool[Math.floor(Math.random() * draftPool.length)];
      const draftPayload = DraftEngine.buildInitialOnlineDraftPayload(activeSeats, chosenDraftArenaId, !!data.meta.ranked);
      const myDIdx = draftPayload.players.findIndex(p => p.uid === DCARD_FB.uid);
      if (myDIdx >= 0) NET.mySeat = myDIdx;
      const roomRef = DCARD_FB.db.ref(`rooms/${NET.roomId}`);
      await roomRef.child("draft").set(draftPayload);
      await roomRef.child("meta/status").set("draft");
      return;
    }

    let chosenArena = (data.meta.arenaId && data.meta.arenaId !== "random")
      ? (ARENAS.find(a => a.id === data.meta.arenaId) || ARENAS[0])
      : ARENAS[Math.floor(Math.random() * ARENAS.length)];

    availableSpecs = [...SPEC_POOL].sort(() => Math.random() - 0.5);
    const mirrorMaster = chosenArena.id === "mirror" ? dealPool(0, chosenArena) : null;

    const isTournament = data.meta.gameMode === "tournament";
    const playersPayload = activeSeats.map((s, idx) => {
      const hand = mirrorMaster ? JSON.parse(JSON.stringify(mirrorMaster)) : dealPool(idx, chosenArena);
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
      arenaId: chosenArena.id,
      startPtr: Math.floor(Math.random() * playersPayload.length),
      gameMode: data.meta.gameMode || "duel",
      ranked: !!data.meta.ranked,
      tourId,
      tourRound: isTournament ? 1 : 0,
      players: playersPayload,
      moves: {},
      rng: {},
      refills: {}
    };

    const roomRef = DCARD_FB.db.ref(`rooms/${NET.roomId}`);
    if (isTournament) {
      const tourPayload = {
        tourId,
        target: 2,
        round: 1,
        phase: "playing",
        n: activeSeats.length,
        ranked: !!data.meta.ranked,
        players: activeSeats.map((s, idx) => ({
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
    if (!NET.isHost || !NET.roomId || !window.DCARD_FB || !DCARD_FB.ok || !DCARD_FB.db) return;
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
        } else {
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
      let pool = ARENAS.filter(a => !usedArenas.includes(a.id));
      if (!pool.length) {
        const lastId = usedArenas[usedArenas.length - 1];
        usedArenas.length = 0;
        if (lastId) usedArenas.push(lastId);
        pool = ARENAS.filter(a => a.id !== lastId);
      }
      const chosenArena = pool[Math.floor(Math.random() * pool.length)] || ARENAS[0];
      usedArenas.push(chosenArena.id);

      const finalists = (Array.isArray(cur.finalists) && cur.finalists.length === 2) ? cur.finalists : null;
      const activeIndices = finalists ? finalists : tPlayers.map((_, idx) => idx);
      availableSpecs = [...SPEC_POOL].sort(() => Math.random() - 0.5);
      const mirrorMaster = chosenArena.id === "mirror" ? dealPool(0, chosenArena) : null;

      const playersPayload = activeIndices.map((gIdx, seatIdx) => {
        const tp = tPlayers[gIdx];
        const hand = mirrorMaster ? JSON.parse(JSON.stringify(mirrorMaster)) : dealPool(seatIdx, chosenArena);
        // Алхімічний Тигель на стороні хоста, щоб усі клієнти отримали однакову руку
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
        arenaId: chosenArena.id,
        startPtr: Math.floor(Math.random() * playersPayload.length),
        gameMode: "tournament",
        ranked: !!cur.ranked,
        tourId: cur.tourId,
        tourRound: nextRound,
        players: playersPayload,
        moves: {},
        rng: {},
        refills: {}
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
        if (NET.isHost && typeof fallbackFn === "function") {
          const fb = fallbackFn();
          if (fb) {
            publishMove(turnKey, netSeat, fb.cardIdx, fb.card).catch(() => {});
            finish(fb);
            return;
          }
        }
        finish(null);
      };
      const timer = window.MatchCleanup ? MatchCleanup.setTimeout(timerFn, 32000) : setTimeout(timerFn, 32000);
      if (window.MatchCleanup) MatchCleanup.trackFirebase(ref, "value", onVal);
      else ref.on("value", onVal);
    });
  }

  async function syncRngInt(rngKey, maxVal, myGame) {
    if (!NET.active || !NET.roomId) return Math.floor(Math.random() * maxVal);
    const ref = DCARD_FB.db.ref(`rooms/${NET.roomId}/match/rng/${rngKey}`);
    if (NET.isHost) {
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
    if (NET.isHost) {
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

  function finishOnlineMatch() {
    if (!NET.active) return;
    const rId = NET.roomId;
    const isH = NET.isHost;
    NET.active = false;
    NET.inLobby = false;
    stopRoomListener();
    stopEmoteListener();
    stopBrowserListener();
    if (rId && isH && window.DCARD_FB && DCARD_FB.ok && DCARD_FB.db) {
      setTimeout(() => {
        DCARD_FB.db.ref(`rooms/${rId}`).remove().catch(() => {});
      }, 4000);
    }
    NET.roomId = null;
    NET.isHost = false;
    NET.roomData = null;
    NET._startedMatchId = null;
    NET._startedDraftId = null;
    if (window.DraftEngine) DraftEngine.cleanup(true);
  }

  function showNetError(msg) {
    const el = $("net-err-box");
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
    if (typeof snd === "function") snd("thud");
  }

  function openNetModal(prefillCode = "") {
    const ov = $("net-ov");
    if (!ov) return;
    if (typeof snd === "function") snd("throw");
    ov.setAttribute("aria-hidden", "false");
    ov.classList.add("show");

    if (!NET.inLobby) {
      NET._tab = "browse";
      renderNetModal();
      DCARD_FB.whenReady().then(() => {
        startBrowserListener();
        if (prefillCode) {
          const inp = $("net-join-code");
          if (inp) inp.value = prefillCode;
          joinRoomByCode(prefillCode);
        }
      });
    } else {
      renderNetModal();
    }
  }

  function closeNetModal(keepRoom = false) {
    const ov = $("net-ov");
    if (!ov) return;
    stopBrowserListener();
    if (!keepRoom && NET.inLobby) {
      leaveRoom(true);
    }
    ov.classList.remove("show");
    ov.setAttribute("aria-hidden", "true");
  }

  function renderRoomsListOnly() {
    const box = $("net-rooms-list");
    if (!box) return;
    const now = Date.now();
    const rooms = Object.values(NET._roomsCache || {}).filter((r) => {
      if (!r || !r.meta) return false;
      if (r.meta.status !== "waiting") return false;
      if (r.meta.isPrivate) return false;
      if (now - (r.meta.createdAt || 0) > 1000 * 60 * 60 * 3) return false;
      return true;
    }).sort((a, b) => (b.meta.createdAt || 0) - (a.meta.createdAt || 0));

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
      const seats = r.seats || {};
      const cnt = Object.keys(seats).length;
      const maxP = Number(m.maxPlayers) || 2;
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
              <span>· ${esc(arLabel)}</span>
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

  function renderLobbyBody() {
    const body = $("net-modal-body");
    if (!body || !NET.roomData || !NET.roomData.meta) return;
    const m = NET.roomData.meta;
    const maxP = Number(m.maxPlayers) || 2;
    const seats = NET.roomData.seats || {};
    const arObj = m.arenaId && m.arenaId !== "random" ? ARENAS.find(a => a.id === m.arenaId) : null;
    const arLabel = arObj ? arObj.name : "Випадкова арена";

    let filledCount = 0;
    let allReady = true;
    const seatCards = [];
    for (let i = 0; i < maxP; i++) {
      const s = seats[i];
      if (s) {
        filledCount++;
        if (!s.isBot && !s.isHost && !s.ready) allReady = false;
        const av = (typeof AV_SVG !== "undefined" && AV_SVG[s.crest || 0]) ? AV_SVG[s.crest || 0] : "";
        const isMe = s.uid === DCARD_FB.uid;
        seatCards.push(`
          <div class="lobby-seat filled ${s.ready ? "is-ready" : ""} ${isMe ? "is-me" : ""}">
            <div class="ls-av">${av}</div>
            <div class="ls-meta">
              <b>${esc(s.nick)}${s.isHost ? ` <span class="ls-host">${UI_IC.crown}</span>` : ""}</b>
              <span>${s.isBot ? "ШІ-суперник" : `${s.trophies || 0} ${UI_IC.trophy}`}</span>
            </div>
            <div class="ls-status">
              ${s.isHost
                ? `<span class="ls-pill host">Хост</span>`
                : s.isBot
                  ? (NET.isHost ? `<button type="button" class="ls-bot-rm" data-bot-seat="${i}">Прибрати</button>` : `<span class="ls-pill ready">Бот</span>`)
                  : `<span class="ls-pill ${s.ready ? "ready" : "wait"}">${s.ready ? `${UI_IC.check} Готовий` : "Очікує"}</span>`
              }
            </div>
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
            ${NET.isHost ? `<button type="button" class="ls-bot-add" data-bot-seat="${i}">+ Додати бота</button>` : ""}
          </div>
        `);
      }
    }

    const mySeatObj = seats[NET.mySeat];
    const amReady = !!(mySeatObj && mySeatObj.ready);
    const minNeed = m.gameMode === "tournament" ? 3 : 2;
    const canStart = NET.isHost && filledCount >= minNeed && allReady;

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
          ${m.ranked ? `<span class="lobby-ranked-tag">${UI_IC.trophy} На кубки</span>` : ""}
          <span>${m.isPrivate ? `${UI_IC.lock} Приватна` : `${UI_IC.globe} Відкрита`}</span>
        </div>
      </div>

      <div class="net-err-box" id="net-err-box" style="display:none"></div>

      <div class="lobby-seats-grid">${seatCards.join("")}</div>

      <div class="lobby-footer">
        <button type="button" class="set-danger-btn" id="btn-lobby-leave">${UI_IC.exit} Покинути кімнату</button>
        ${NET.isHost
          ? `<button type="button" class="showcase-cta-btn gold-cta lobby-start-btn" id="btn-lobby-start" ${canStart ? "" : "disabled"}>${UI_IC.swords} ПОЧАТИ БІЙ (${filledCount}/${maxP})</button>`
          : `<button type="button" class="showcase-cta-btn ${amReady ? "emerald-cta" : "ruby-cta"} lobby-start-btn" id="btn-lobby-ready">${amReady ? `${UI_IC.check} ГОТОВИЙ` : "ПІДТВЕРДИТИ ГОТОВНІСТЬ"}</button>`
        }
      </div>
    `;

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
    if ($("btn-lobby-start")) $("btn-lobby-start").onclick = () => hostStartMatch();
    if ($("btn-lobby-ready")) $("btn-lobby-ready").onclick = () => toggleGuestReady();
    body.querySelectorAll("[data-bot-seat]").forEach((btn) => {
      btn.onclick = () => toggleBotAtSeat(parseInt(btn.getAttribute("data-bot-seat"), 10));
    });
  }

  function renderNetModal(notice = "") {
    const ov = $("net-ov");
    if (!ov) return;
    const isLobby = NET.inLobby && NET._tab === "lobby";

    ov.innerHTML = `
      <div class="set-modal net-modal">
        <div class="set-head">
          <div class="set-title-wrap">
            <span class="set-ico-box">${UI_IC.globe}</span>
            <div>
              <div class="set-title">${isLobby ? "ЛОБІ МАТЧУ" : "БРАУЗЕР СЕРВЕРІВ"}</div>
              <div class="set-sub">${isLobby ? "Підготовка дуелянтів перед виходом на арену" : "Онлайн-дуелі з друзями в реальному часі"}</div>
            </div>
          </div>
          <button type="button" class="set-close-x" id="net-close" title="Закрити (Esc)">${UI_IC.close}</button>
        </div>

        ${!isLobby ? `
          <div class="net-tabs">
            <button type="button" class="net-tab ${NET._tab === "browse" ? "act" : ""}" data-ntab="browse">${UI_IC.globe} Відкриті сервери</button>
            <button type="button" class="net-tab ${NET._tab === "create" ? "act" : ""}" data-ntab="create">${UI_IC.swords} Створити кімнату</button>
          </div>
        ` : ""}

        <div class="set-body net-modal-body" id="net-modal-body"></div>
      </div>
    `;

    ov.onclick = (ev) => { if (ev.target === ov) closeNetModal(false); };
    if ($("net-close")) $("net-close").onclick = () => closeNetModal(false);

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
          <input type="text" id="net-join-code" class="net-code-inp" maxlength="4" placeholder="КОД (напр. A7K2)" autocomplete="off">
          <button type="button" class="showcase-cta-btn gold-cta net-code-btn" id="btn-net-join-code">Увійти за кодом</button>
        </div>
        <div class="net-err-box" id="net-err-box" style="${notice ? "display:block" : "display:none"}">${esc(notice)}</div>
        <div class="set-sec-lbl">${UI_IC.users} АКТИВНІ КІМНАТИ</div>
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
      renderRoomsListOnly();
    } else {
      const arenaOpts = `<option value="random">Випадкова арена</option>` +
        ARENAS.map(a => `<option value="${a.id}" ${NET._createArena === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("");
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
            <input type="text" id="net-room-title" class="net-text-inp" maxlength="26" placeholder="Наприклад: ${esc(GAME_MODE_META[curGm].label)} на Олімпі">
          </div>

          <div class="net-form-field">
            <label>Арена</label>
            <select id="net-arena-sel" class="net-select">${arenaOpts}</select>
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
    if (!NET.inLobby) {
      NET._tab = "create";
      renderNetModal();
      DCARD_FB.whenReady().catch(() => {});
    } else {
      renderNetModal();
    }
  }

  window.DCARD_NET = {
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
    hostCompleteTourRound,
    submitTourRelicPick,
    hostStartNextTourRound
  };
})();