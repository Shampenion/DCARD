// Спільний порядок місць і підтверджені події одного матчу Firebase.
(function () {
  "use strict";

  const version = 3;
  function requireValid(condition) {
    if (!condition) throw new Error("Неузгоджені дані матчу");
  }

  // Для кожного учасника P[0] — власне місце. На сервері нумерація стала.
  function seats(players) {
    return players.map((_, i) => i).sort((a, b) =>
      (players[a].netSeat ?? a) - (players[b].netSeat ?? b));
  }

  function phase(round) {
    return Math.floor((round - 1) / 2) % 2 ? "night" : "day";
  }

  function event(group, key, myGame, produce, delay = 0, owner = false, remainingTime = null) {
    const match = NET._startedMatchId;
    const room = NET.roomId;
    const current = () => myGame === gameId && NET.active && NET.roomId === room &&
      match && NET._startedMatchId === match && NET.roomData?.match?.matchId === match;
    requireValid(current());
    const id = match + "_" + key;
    const cached = NET.roomData.match[group]?.[id];
    if (cached != null) return Promise.resolve(cached);
    const ref = DCARD_FB.db.ref("rooms/" + room + "/match/" + group + "/" + id);
    return new Promise((resolve, reject) => {
      let done = false, writing = false, timer, deadline;
      const release = MatchCleanup.onDestroy(() => finish(null, new Error("Матч завершено")));
      function finish(value, error) {
        if (done) return;
        done = true;
        release();
        MatchCleanup.clearTimeout(timer);
        MatchCleanup.clearTimeout(deadline);
        MatchCleanup.untrackFirebase(ref, "value", onValue);
        if (error) reject(error);
        else resolve(value);
      }
      function onValue(snapshot) {
        if (!current()) return finish(null, new Error("Матч змінено"));
        const value = snapshot.val();
        if (value != null) finish(value);
      }
      async function attempt() {
        if (done || writing) return;
        if (!current()) return finish(null, new Error("Матч змінено"));
        // Після виходу хоста його наступник продовжує очікувану подію.
        if (!owner && !DCARD_NET.isMatchAuthority()) {
          timer = MatchCleanup.setTimeout(attempt, 1000);
          return;
        }
        if (remainingTime) {
          const extra = remainingTime();
          remainingTime = null;
          if (extra > 0) {
            timer = MatchCleanup.setTimeout(attempt, extra);
            return;
          }
        }
        writing = true;
        try {
          const proposed = await produce();
          if (done) return;
          if (!current()) return finish(null, new Error("Матч змінено"));
          // Пізній хід і автоматичний вибір конкурують за один запис.
          // Не показуємо локальну пропозицію слухачам до підтвердження сервера.
          ref.transaction(old => old == null ? proposed : undefined, undefined, false)
            .then(result => onValue(result.snapshot), error => finish(null, error));
        } catch (error) {
          finish(null, error);
        }
      }
      deadline = MatchCleanup.setTimeout(() => finish(null, new Error("Час синхронізації вичерпано")), delay + (owner ? 100000 : 60000));
      MatchCleanup.trackFirebase(ref, "value", onValue, { onError: error => finish(null, error) });
      if (done) return;
      if (delay) timer = MatchCleanup.setTimeout(attempt, delay);
      else attempt();
    });
  }

  function validCard(c) {
    return c && typeof c.t === "string" && Object.prototype.hasOwnProperty.call(NAMES, c.t) &&
      Number.isInteger(c.r) && c.r >= 0 && c.r < 5 &&
      ["b", "twNerf", "rarityScale", "heliosStacks", "twLock", "pz", "rolled", "_reconBy", "_reconTTL"]
        .every(key => c[key] == null || Number.isFinite(c[key]));
  }

  // Зберігаємо лише стан бою. Ідентифікатори DOM і прапорці анімацій локальні.
  function cardData(card) {
    const { _uid, _heliosFlash, ...data } = card;
    return data;
  }

  function move(player, index) {
    const card = player.hand[index];
    requireValid(Number.isInteger(index) && validCard(card));
    const data = { cardIdx: index, card: cardData(card) };
    if (player.pendingReforge) {
      const slot = player.pendingReforge.index;
      data.reforge = { index: slot, card: cardData(player.hand[slot]) };
    }
    return data;
  }

  function consumeMove(player, data, arenaId) {
    const index = data.cardIdx;
    requireValid(Number.isInteger(index) && player.hand[index] && validCard(data.card));
    // Автохід міг виграти транзакцію до надходження локальної перековки.
    if (player.pendingReforge) {
      const { index: slot, original } = player.pendingReforge;
      player.hand[slot] = original;
      player.reforgeLeft++;
      delete player.pendingReforge;
    }
    if (data.reforge) {
      const slot = data.reforge.index;
      requireValid(arenaId === "forge" && player.reforgeLeft > 0 && Number.isInteger(slot) &&
        player.hand[slot] && validCard(data.reforge.card));
      const before = player.hand[slot], after = data.reforge.card;
      requireValid(!isSp(before.t) && !isSp(after.t) && !before.pz &&
        after.r === Math.min(4, before.r + 1) && HEAL_CARDS.includes(before.t) === HEAL_CARDS.includes(after.t));
      // Передаємо тільки результат вибору. Модифікатори визначаються правилами кузні.
      if (before.r === 4) requireValid(before.t === after.t);
      player.hand[slot] = before.r === 4 ? { ...before, b: (before.b || 0) + 8 } : { t: after.t, r: after.r };
      player.reforgeLeft--;
    }
    const chosen = player.hand[index];
    requireValid(chosen.t === data.card.t && chosen.r === data.card.r);
    player.labyrinth = 0;
    player.hand.splice(index, 1);
    return chosen;
  }

  const fields = ("hp maxHp alive relicShield tempShield delayedHeal healsPlayedCount forestMossPending " +
    "valkyrieBuff stoneSkinRounds dragonBloodActive eternalYouthBonus echoUsed frost reforgeLeft tookPrevDmg " +
    "tookNextDmg disorient dsAge boreasCut sisReturned healedInMatch lastHeal attackedThisRound burnImmune " +
    "lifeRoot lifeRootUsed timeWarp forgeBuff iceArmor specFreeze hermesShadow fortuneBonus roundHealAmt " +
    "healedCardThisRound curRoundDmgTaken lastRoundDmgTaken cardsPlayedCount labyrinth atkDebuff nhAge " +
    "noHeal revHeal shellDef slow thorn weak refillCount").split(" ");

  function snapshot(players, order, eliminated) {
    return JSON.stringify({
      rows: order.map(i => {
        const p = players[i];
        return {
          values: fields.map(key => p[key]),
          action: p.lastRoundAction || null,
          hand: p.hand.map(cardData),
          fx: p.fx.map(f => f.src == null ? f : { ...f, src: players[f.src].netSeat })
        };
      }),
      out: eliminated.map(id => players.find(p => p.tourIdx === id).netSeat)
    });
  }

  function reconcile(players, order, eliminated, encoded) {
    const { rows, out } = JSON.parse(encoded);
    requireValid(Array.isArray(rows) && rows.length === players.length && Array.isArray(out) &&
      out.every(seat => Number.isInteger(seat) && order[seat] != null));
    rows.forEach((row, seat) => {
      const p = players[order[seat]];
      requireValid(Array.isArray(row.values) && row.values.length === fields.length &&
        Number.isFinite(row.values[0]) && Number.isFinite(row.values[1]) && typeof row.values[2] === "boolean" &&
        Array.isArray(row.hand) && row.hand.every(validCard) && Array.isArray(row.fx) &&
        row.fx.every(f => ["p", "b", "bld", "g", "sc"].includes(f.t) && Number.isFinite(f.v) &&
          Number.isFinite(f.left) && (f.src == null || (Number.isInteger(f.src) && order[f.src] != null))) &&
        (!row.action || (["other", "heal", "dmg"].includes(row.action.kind) && Number.isFinite(row.action.val))));
      fields.forEach((key, i) => {
        const value = row.values[i];
        requireValid(value === null || Number.isFinite(value) || typeof value === "boolean");
        if (value === null) delete p[key];
        else p[key] = value;
      });
      p.lastRoundAction = row.action || null;
      p.fx = row.fx.map(f => f.src == null ? f : { ...f, src: order[f.src] });
      p.hand = row.hand.map((card, i) => {
        const existing = p.hand[i];
        return existing && JSON.stringify(cardData(existing)) === JSON.stringify(card) ? existing : card;
      });
      if (p.alive) p.sliced = false;
    });
    eliminated.splice(0, eliminated.length, ...out.map(seat => players[order[seat]].tourIdx));
  }

  window.DCARD_SYNC = { version, seats, phase, event, requireValid, validCard, move, consumeMove, snapshot, reconcile };
})();
