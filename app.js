(() => {
  const cfg = window.PKM_CONFIG || {};
  const API_BASE = (cfg.apiBaseUrl || "").replace(/\/+$/, "");

  const SUIT_SYM = { S: "♠", H: "♥", C: "♣", D: "♦" };
  const SUIT_ORDER = { S: 0, H: 1, C: 2, D: 3 };
  const RED_SUITS = new Set(["H", "D"]);
  const RANK_NAMES = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"];

  const $ = (id) => document.getElementById(id);

  let state = null;
  let selectedIds = new Set();
  let isBusy = false;
  let currentSelectionValid = false;
  let checkSeq = 0;
  let suggestIdx = 0;
  let showCounter = true;
  let overlayDismissed = false;
  let activeTab = "rounds";

  // Drag-to-select state
  let isDragging = false;
  let dragTargetSelect = true;
  let toastTimer = null;

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatSigned(n) {
    const num = Number(n || 0);
    return num > 0 ? `+${num}` : String(num);
  }

  function sortCards(cards) {
    return [...(cards || [])].sort((a, b) => {
      if (b.rank !== a.rank) return b.rank - a.rank;
      return (SUIT_ORDER[a.suit] ?? 9) - (SUIT_ORDER[b.suit] ?? 9);
    });
  }

  function showToast(msg, isError = false, ms = 2400) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.className = isError ? "toast error" : "toast";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), ms);
  }

  function createCardEl(card, variant = "hand-card") {
    const el = document.createElement("div");
    el.className = `pcard ${variant}${RED_SUITS.has(card.suit) ? " red" : ""}`;
    el.dataset.cardId = card.id;
    const sym = SUIT_SYM[card.suit] || card.suit;
    const rk = card.rank_name || RANK_NAMES[card.rank] || "";
    el.innerHTML =
      `<div class="corner"><span class="rk">${esc(rk)}</span><span class="st">${sym}</span></div>` +
      `<div class="center-pip">${sym}</div>`;
    return el;
  }

  async function apiJson(method, path, body) {
    if (!API_BASE) throw new Error("对局服务地址未配置");
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || `服务暂不可用（HTTP ${res.status}）`);
    }
    return data;
  }

  function setConnDot(status) {
    const dot = $("connDot");
    if (!dot) return;
    dot.className = `status-dot ${status}`;
  }

  function getSelectedPairs() {
    if (!state) return [];
    const pairs = [];
    for (const c of state.human_cards || []) {
      if (selectedIds.has(c.id)) pairs.push([c.rank, c.suit]);
    }
    return pairs;
  }

  function refreshSelectionClasses() {
    const row = $("humanHandRow");
    if (!row) return;
    row.querySelectorAll(".hand-card").forEach((el) => {
      el.classList.toggle("selected", selectedIds.has(el.dataset.cardId));
    });
  }

  function updateButtons(validOverride) {
    if (typeof validOverride === "boolean") currentSelectionValid = validOverride;
    const myTurn = Boolean(state && !state.done && state.current_player === 0);
    const hasSel = selectedIds.size > 0;
    const hasSuggestions = Boolean(state && state.legal_suggestions && state.legal_suggestions.length > 0);

    $("btnPlay").disabled = isBusy || !myTurn || !hasSel || !currentSelectionValid;
    $("btnPlay").textContent = isBusy ? "思考中…" : hasSel ? `出牌 (${selectedIds.size})` : "出牌";
    $("btnSuggest").disabled = isBusy || !myTurn || !hasSuggestions;
    $("btnClear").disabled = isBusy || !myTurn || !hasSel;
    $("btnPass").disabled = isBusy || !myTurn || !state.must_pass;
    $("btnPass").textContent = state?.must_pass ? "要不起" : "要不起";
  }

  async function updateValidator() {
    const bar = $("validatorBar");
    if (!state) {
      bar.className = "validator-pill";
      bar.textContent = "正在连接对手…";
      updateButtons(false);
      return;
    }
    if (state.done) {
      bar.className = "validator-pill";
      bar.textContent = "本局已结束，可进入下一局";
      updateButtons(false);
      return;
    }
    if (state.current_player !== 0) {
      bar.className = "validator-pill";
      bar.textContent = "Charizard 思考中…";
      updateButtons(false);
      return;
    }
    if (state.must_pass) {
      bar.className = "validator-pill invalid";
      bar.textContent = "当前无牌可管，请点击「要不起」";
      updateButtons(false);
      return;
    }

    const pairs = getSelectedPairs();
    if (pairs.length === 0) {
      bar.className = "validator-pill";
      bar.textContent = "点击或按住横划选牌";
      updateButtons(false);
      return;
    }

    const seq = ++checkSeq;
    try {
      const res = await apiJson("POST", `/public/match/${state.session_id}/check`, {
        cards: pairs,
        pass_turn: false,
      });
      if (seq !== checkSeq) return;
      if (res.valid) {
        bar.className = "validator-pill valid";
        bar.textContent = `可出：${res.label}`;
        updateButtons(true);
      } else {
        bar.className = "validator-pill invalid";
        bar.textContent = res.reason || "所选牌型不合法";
        updateButtons(false);
      }
    } catch {
      if (seq !== checkSeq) return;
      // Fallback: let submit validate server-side if check timed out
      bar.className = "validator-pill";
      bar.textContent = `已选 ${pairs.length} 张`;
      updateButtons(true);
    }
  }

  function renderTopStrip() {
    if (!state) return;
    $("roundChip").textContent = `第 ${state.round_num} / ${state.total_rounds} 局`;

    const dotsRoot = $("roundDots");
    const total = state.total_rounds || 18;
    const byRound = new Map();
    for (const r of state.round_results || []) {
      byRound.set(r.round, r);
    }
    let html = "";
    for (let i = 1; i <= total; i++) {
      const r = byRound.get(i);
      let cls = "rdot";
      if (r) cls += r.winner === 0 ? " win" : " lose";
      else if (i === state.round_num) cls += " current";
      html += `<span class="${cls}" title="第 ${i} 局"></span>`;
    }
    dotsRoot.innerHTML = html;
  }

  function renderCounter() {
    const strip = $("counterStrip");
    strip.classList.toggle("hidden", !showCounter);
    if (!showCounter || !state || !state.public_unseen_counts) return;
    const counts = state.public_unseen_counts;
    let html = `<span class="counter-label">未见牌</span>`;
    for (let r = 12; r >= 0; r--) {
      const c = counts[r];
      const cls = c === 0 ? "zero" : r >= 11 ? "hot" : "";
      html += `<div class="ccell ${cls}"><span class="cr">${RANK_NAMES[r]}</span><span class="cc">${c}</span></div>`;
    }
    strip.innerHTML = html;
  }

  function renderOpponent() {
    if (!state) return;
    const aiTurn = !state.done && state.current_player === 1;
    $("oppBadge").classList.toggle("active-turn", aiTurn);
    $("oppLeadTag").classList.toggle("hidden", state.first_player !== 1);
    $("oppCountPill").textContent = `剩余 ${state.ai_card_count} 张`;
    $("singletonAlert").classList.toggle("hidden", state.done || !state.opp_singleton_alert);

    const row = $("oppCardsRow");
    row.innerHTML = "";
    if (state.done && Array.isArray(state.ai_cards)) {
      if (state.ai_cards.length === 0) {
        row.innerHTML = `<span class="count-pill" style="color:var(--gold-hi);font-weight:700;">已出完手牌</span>`;
      } else {
        for (const c of sortCards(state.ai_cards)) {
          row.appendChild(createCardEl(c, "mini-card"));
        }
      }
    } else {
      const n = Math.min(Math.max(state.ai_card_count || 0, 0), 16);
      for (let i = 0; i < n; i++) {
        const back = document.createElement("div");
        back.className = "card-back";
        row.appendChild(back);
      }
    }
  }

  function renderCenter() {
    if (!state) return;
    const ts = $("turnStatus");
    if (state.done) {
      ts.textContent = state.winner === 0 ? "本局结束 · 我方胜" : "本局结束 · Charizard 胜";
      ts.className = "turn-pill";
    } else if (state.current_player === 0) {
      ts.textContent = state.last_move ? "轮到你压牌（有牌必管）" : "轮到你自由领出";
      ts.className = "turn-pill my-turn";
    } else {
      ts.textContent = "Charizard 思考中…";
      ts.className = "turn-pill";
    }

    const pb = $("pendingBombPill");
    if (!state.done && state.trick_bomb_player !== null && state.trick_bomb_player !== undefined) {
      const who = state.trick_bomb_player === 0 ? "我方" : "Charizard";
      pb.textContent = `💣 炸弹 +10 待结算（${who}）`;
      pb.classList.remove("hidden");
    } else {
      pb.classList.add("hidden");
    }

    const meta = $("trickMeta");
    const row = $("trickCardsRow");
    meta.innerHTML = "";
    row.innerHTML = "";

    const lm = state.last_move;
    if (!lm) {
      row.innerHTML = `<div class="trick-empty">${state.done ? "本局已结束" : "自由领出阶段"}</div>`;
    } else {
      const who = lm.player === 0 ? "我方出牌" : "Charizard 出牌";
      const mv = lm.move || {};
      const isBomb = mv.move_type === 8;
      const isTail = Boolean(mv.is_tail);

      meta.innerHTML =
        `<span class="tbadge">${who}</span>` +
        `<span class="tbadge${isBomb ? " bomb" : ""}">${isBomb ? `💣 ${esc(lm.label)} (+10)` : esc(lm.label)}</span>` +
        (isTail ? `<span class="tbadge tail">甩尾</span>` : "");

      for (const c of lm.concrete_cards || []) {
        row.appendChild(createCardEl(c, "table-card"));
      }
    }

    const pn = $("passNote");
    const lastH = state.history && state.history.length > 0 ? state.history[state.history.length - 1] : null;
    if (!state.done && lastH && lastH.move_type === 0) {
      const who = lastH.player === 0 ? "我方" : "Charizard";
      const bNote =
        lastH.bomb_settled_to !== null && lastH.bomb_settled_to !== undefined
          ? ` · 炸弹结算 ${lastH.bomb_settled_to === 0 ? "我方" : "Charizard"} +10`
          : "";
      pn.textContent = `${who} 要不起${bNote}`;
      pn.classList.remove("hidden");
    } else {
      pn.classList.add("hidden");
    }
  }

  function renderHumanHand() {
    if (!state) return;
    $("humanBadge").classList.toggle("active-turn", !state.done && state.current_player === 0);
    $("humanLeadTag").classList.toggle("hidden", state.first_player !== 0);
    $("humanCountPill").textContent = `${(state.human_cards || []).length} 张`;

    const validIds = new Set((state.human_cards || []).map((c) => c.id));
    for (const id of Array.from(selectedIds)) {
      if (!validIds.has(id)) selectedIds.delete(id);
    }

    const sorted = sortCards(state.human_cards || []);
    const n = sorted.length;
    // Dynamic overlap so cards breathe generously as hand shrinks
    const overlapPx = n >= 14 ? -24 : n >= 10 ? -18 : n >= 7 ? -12 : -6;
    const overlapSmPx = n >= 13 ? -26 : n >= 9 ? -20 : -12;

    const row = $("humanHandRow");
    row.style.setProperty("--hand-overlap", `${overlapPx}px`);
    row.style.setProperty("--hand-overlap-sm", `${overlapSmPx}px`);
    row.innerHTML = "";

    for (const card of sorted) {
      const el = createCardEl(card, "hand-card");
      if (selectedIds.has(card.id)) el.classList.add("selected");

      el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || isBusy || !state || state.done || state.current_player !== 0) return;
        e.preventDefault();
        isDragging = true;
        dragTargetSelect = !selectedIds.has(card.id);
        if (dragTargetSelect) selectedIds.add(card.id);
        else selectedIds.delete(card.id);
        refreshSelectionClasses();
        updateValidator();
      });

      el.addEventListener("pointerenter", () => {
        if (!isDragging || !state || state.done || state.current_player !== 0) return;
        if (dragTargetSelect) selectedIds.add(card.id);
        else selectedIds.delete(card.id);
        refreshSelectionClasses();
        updateValidator();
      });

      row.appendChild(el);
    }
  }

  function renderSidebar() {
    if (!state) return;
    const results = state.round_results || [];
    const cum = state.cumulative_scores || [0, 0];
    const bombs = state.bomb_scores || [0, 0];
    let wins = 0;
    let losses = 0;
    for (const r of results) {
      if (r.winner === 0) wins++;
      else losses++;
    }

    $("matchProgressText").textContent = `${results.length} / ${state.total_rounds} 局`;
    $("matchProgressBar").style.width = `${Math.round((results.length / (state.total_rounds || 18)) * 100)}%`;

    const meEl = $("scoreMe");
    const aiEl = $("scoreAi");
    meEl.textContent = formatSigned(cum[0]);
    aiEl.textContent = formatSigned(cum[1]);
    meEl.className = `duel-val ${cum[0] > 0 ? "score-pos" : cum[0] < 0 ? "score-neg" : ""}`;
    aiEl.className = `duel-val ${cum[1] > 0 ? "score-pos" : cum[1] < 0 ? "score-neg" : ""}`;

    $("wlSummary").textContent = `胜 ${wins} · 负 ${losses}`;
    $("bombSummary").textContent = `本局炸弹 ${formatSigned(bombs[0])}`;
    $("moveCountBadge").textContent = String((state.history || []).length);

    // 18-round list
    const rBody = $("panelRounds");
    if (results.length === 0) {
      rBody.innerHTML = `<div class="empty-note">每局结算后自动记录胜负、全关、保本与净分，完整呈现一整场走势。</div>`;
    } else {
      rBody.innerHTML = results
        .slice()
        .reverse()
        .map((r) => {
          const od = r.outcome_detail || {};
          const myScore = (r.final_scores || [0, 0])[0];
          const win = r.winner === 0;
          const tags = [`<span class="rtag ${win ? "win" : "lose"}">${win ? "胜" : "负"}</span>`];
          if (od.is_full_guan) tags.push(`<span class="rtag lose">全关</span>`);
          else if (od.is_reverse_guan) tags.push(`<span class="rtag lose">反关</span>`);
          else if (od.is_safe_one) tags.push(`<span class="rtag win">保本</span>`);
          if (od.bomb_scores && od.bomb_scores[0] !== 0) {
            tags.push(`<span class="rtag">炸弹 ${formatSigned(od.bomb_scores[0])}</span>`);
          }
          const scoreCls = myScore > 0 ? "score-pos" : myScore < 0 ? "score-neg" : "";
          return `
            <div class="rrow">
              <div class="rrow-left">
                <div class="rrow-title">
                  第 ${r.round} 局
                  <span class="rrow-first">${r.first_player === 0 ? "我先" : "AI先"}</span>
                </div>
                <div class="rrow-tags">${tags.join("")}</div>
              </div>
              <div class="rrow-score ${scoreCls}">${formatSigned(myScore)}</div>
            </div>
          `;
        })
        .join("");
    }

    // Current round move log (zero internal AI tags/ms)
    const mBody = $("panelMoves");
    const hist = state.history || [];
    if (hist.length === 0) {
      mBody.innerHTML = `<div class="empty-note">本局尚未出牌。</div>`;
    } else {
      mBody.innerHTML = hist
        .slice()
        .reverse()
        .map((h) => {
          const whoCls = h.player === 0 ? "human" : "ai";
          const who = h.player === 0 ? "我方" : "Charizard";
          const rem = (h.hand_sizes_after || [0, 0])[h.player];
          const bNote =
            h.bomb_settled_to !== null && h.bomb_settled_to !== undefined
              ? ` · 💣 ${h.bomb_settled_to === 0 ? "我方" : "Charizard"} +10`
              : "";
          return `
            <div class="mrow ${whoCls}">
              <div class="mrow-top">
                <span class="mrow-who">#${h.step + 1} ${who}</span>
                <span>余 ${rem} 张</span>
              </div>
              <div>${esc(h.label)}${bNote}</div>
            </div>
          `;
        })
        .join("");
    }
  }

  function renderSettlement() {
    const ov = $("roundOverlay");
    const reopen = $("btnReopenOverlay");
    if (!state || !state.done || !state.outcome_detail) {
      ov.classList.add("hidden");
      reopen.classList.add("hidden");
      return;
    }

    if (overlayDismissed) {
      ov.classList.add("hidden");
      reopen.classList.remove("hidden");
      return;
    }

    reopen.classList.add("hidden");
    ov.classList.remove("hidden");

    const od = state.outcome_detail;
    const isWin = state.winner === 0;
    const titleEl = $("roundEndTitle");
    if (state.match_finished) {
      const cumMe = (state.cumulative_scores || [0, 0])[0];
      titleEl.textContent = cumMe > 0 ? "整场 18 局胜利！" : cumMe < 0 ? "整场 18 局惜败" : "整场 18 局平局";
      titleEl.className = cumMe >= 0 ? "win" : "lose";
    } else {
      titleEl.textContent = isWin ? "本局胜利" : "本局惜败";
      titleEl.className = isWin ? "win" : "lose";
    }

    const tags = [];
    if (od.is_full_guan) tags.push(`<span class="otag red">${isWin ? "全关对手 ×2" : "被全关 ×2"}</span>`);
    else if (od.is_reverse_guan) tags.push(`<span class="otag red">${isWin ? "反关对手 ×2" : "被反关 ×2"}</span>`);
    else if (od.is_safe_one) tags.push(`<span class="otag win">剩 1 张保本</span>`);
    if (od.bomb_scores[0] !== 0) tags.push(`<span class="otag">💣 炸弹 ${formatSigned(od.bomb_scores[0])}</span>`);
    tags.push(`<span class="otag">共 ${od.total_steps} 手</span>`);
    $("roundEndTags").innerHTML = tags.join("");

    const cardMe = od.card_scores[0];
    const bombMe = od.bomb_scores[0];
    const netMe = od.final_scores[0];
    const cumMe = (state.cumulative_scores || [0, 0])[0];
    const clsOf = (v) => (v > 0 ? "score-pos" : v < 0 ? "score-neg" : "");

    $("roundEndScores").innerHTML = `
      <div class="sbox"><span class="lbl">基础牌分</span><span class="val ${clsOf(cardMe)}">${formatSigned(cardMe)}</span></div>
      <div class="sbox"><span class="lbl">炸弹分</span><span class="val ${clsOf(bombMe)}">${formatSigned(bombMe)}</span></div>
      <div class="sbox"><span class="lbl">本局净分</span><span class="val ${clsOf(netMe)}">${formatSigned(netMe)}</span></div>
      <div class="sbox"><span class="lbl">18 局累计</span><span class="val ${clsOf(cumMe)}">${formatSigned(cumMe)}</span></div>
    `;

    const aiRem = state.ai_cards || [];
    $("revealAiTitle").textContent = `Charizard 剩余手牌（${aiRem.length} 张）`;
    const aiRow = $("revealAiCards");
    aiRow.innerHTML = "";
    if (aiRem.length === 0) {
      aiRow.innerHTML = `<span class="count-pill">无剩余（先出完）</span>`;
    } else {
      for (const c of sortCards(aiRem)) aiRow.appendChild(createCardEl(c, "mini-card"));
    }

    const deadRow = $("revealDeadCards");
    deadRow.innerHTML = "";
    for (const c of sortCards(state.dead_pile || [])) {
      deadRow.appendChild(createCardEl(c, "mini-card"));
    }

    $("btnNextRound").textContent = state.match_finished
      ? "新开 18 局"
      : `下一局 (${state.round_num + 1}/${state.total_rounds})`;
  }

  function applyState(next) {
    state = next;
    selectedIds.clear();
    suggestIdx = 0;
    overlayDismissed = false;
    setConnDot("online");
    renderTopStrip();
    renderCounter();
    renderOpponent();
    renderCenter();
    renderHumanHand();
    renderSidebar();
    renderSettlement();
    updateValidator();
  }

  async function startNewMatch() {
    if (isBusy) return;
    isBusy = true;
    updateButtons(false);
    $("turnStatus").textContent = "正在洗牌开局…";
    try {
      const data = await apiJson("POST", "/public/match/new", {});
      applyState(data);
    } catch (err) {
      setConnDot("offline");
      $("turnStatus").textContent = "暂时无法连接对手";
      $("trickEmpty").textContent = "请点击右上角「新开一场」重试";
      showToast(err.message || "开局失败，请稍后重试", true);
    } finally {
      isBusy = false;
      updateButtons();
    }
  }

  async function submitMove(passTurn) {
    if (!state || isBusy || state.done || state.current_player !== 0) return;
    const pairs = passTurn ? [] : getSelectedPairs();
    if (!passTurn && pairs.length === 0) return;

    isBusy = true;
    updateButtons();
    try {
      const data = await apiJson("POST", `/public/match/${state.session_id}/play`, {
        cards: pairs,
        pass_turn: passTurn,
      });
      applyState(data);
    } catch (err) {
      showToast(err.message || "出牌失败，请检查牌型", true);
    } finally {
      isBusy = false;
      updateButtons();
    }
  }

  async function goNextRound() {
    if (!state || isBusy) return;
    if (state.match_finished) {
      await startNewMatch();
      return;
    }
    isBusy = true;
    updateButtons(false);
    try {
      const data = await apiJson("POST", `/public/match/${state.session_id}/next_round`, {});
      applyState(data);
    } catch (err) {
      showToast(err.message || "开启下一局失败", true);
    } finally {
      isBusy = false;
      updateButtons();
    }
  }

  function cycleSuggestion() {
    if (!state || state.done || state.current_player !== 0) return;
    const list = state.legal_suggestions || [];
    if (list.length === 0) {
      showToast("当前没有可压牌型");
      return;
    }
    const pick = list[suggestIdx % list.length];
    suggestIdx += 1;
    selectedIds = new Set(pick.card_ids);
    refreshSelectionClasses();
    updateValidator();
  }

  function switchTab(tab) {
    activeTab = tab;
    $("tabRounds").classList.toggle("active", tab === "rounds");
    $("tabMoves").classList.toggle("active", tab === "moves");
    $("tabRounds").setAttribute("aria-selected", String(tab === "rounds"));
    $("tabMoves").setAttribute("aria-selected", String(tab === "moves"));
    $("panelRounds").classList.toggle("hidden", tab !== "rounds");
    $("panelMoves").classList.toggle("hidden", tab !== "moves");
  }

  // Event bindings
  $("btnNewMatch").addEventListener("click", startNewMatch);
  $("btnRestartOverlay").addEventListener("click", startNewMatch);
  $("btnPlay").addEventListener("click", () => submitMove(false));
  $("btnPass").addEventListener("click", () => submitMove(true));
  $("btnSuggest").addEventListener("click", cycleSuggestion);
  $("btnClear").addEventListener("click", () => {
    selectedIds.clear();
    refreshSelectionClasses();
    updateValidator();
  });
  $("btnNextRound").addEventListener("click", goNextRound);
  $("btnDismissOverlay").addEventListener("click", () => {
    overlayDismissed = true;
    renderSettlement();
  });
  $("btnReopenOverlay").addEventListener("click", () => {
    overlayDismissed = false;
    renderSettlement();
  });
  $("btnToggleCounter").addEventListener("click", () => {
    showCounter = !showCounter;
    $("btnToggleCounter").setAttribute("aria-pressed", String(showCounter));
    renderCounter();
  });
  $("tabRounds").addEventListener("click", () => switchTab("rounds"));
  $("tabMoves").addEventListener("click", () => switchTab("moves"));

  // Double-click blank felt clears selection
  $("feltCanvas").addEventListener("dblclick", (e) => {
    if (e.target.closest(".hand-card, button, .settlement-card")) return;
    if (selectedIds.size > 0) {
      selectedIds.clear();
      refreshSelectionClasses();
      updateValidator();
    }
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (!state || isBusy) return;
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    if (state.done) {
      if (e.key === "Enter") {
        e.preventDefault();
        goNextRound();
      }
      return;
    }
    if (state.current_player !== 0) return;

    if (e.key === "Enter" || e.key === " ") {
      if (!$("btnPlay").disabled) {
        e.preventDefault();
        submitMove(false);
      } else if (!$("btnPass").disabled) {
        e.preventDefault();
        submitMove(true);
      }
    } else if (e.key === "Escape") {
      selectedIds.clear();
      refreshSelectionClasses();
      updateValidator();
    } else if (e.key === "h" || e.key === "H") {
      e.preventDefault();
      cycleSuggestion();
    } else if (e.key === "p" || e.key === "P") {
      if (!$("btnPass").disabled) {
        e.preventDefault();
        submitMove(true);
      }
    }
  });

  // Auto-start first match on load
  startNewMatch();
})();
