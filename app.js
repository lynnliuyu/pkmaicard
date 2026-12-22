(() => {
  const cfg = window.PKM_CONFIG || {};
  const apiBase = (cfg.apiBaseUrl || "").replace(/\/+$/, "");

  const BENCH_DATA = [
    { label: "启发式专家（基线）", value: 0.0, muted: true },
    { label: "v1 初代自博弈模型", value: 0.743, muted: true },
    { label: "v2 历史 GRU 模型", value: 1.199, muted: true },
    { label: "v2b 反过拟合迭代", value: 2.458, muted: true },
    { label: "v2c 千万局联赛延续", value: 2.519, muted: true },
    { label: "Charizard-XL · 纯神经零搜索", value: 2.531, muted: false },
    { label: "Charizard-XL · 神经信念搜索", value: 2.76, muted: false },
  ];

  const MAX_BAR = 3.0;
  const barRoot = document.getElementById("bench-bars");
  if (barRoot) {
    barRoot.innerHTML = BENCH_DATA.map((item) => {
      const pct = Math.max(4, Math.round((item.value / MAX_BAR) * 100));
      const fillClass = item.muted ? "bar-fill bar-fill-muted" : "bar-fill";
      const valText = item.value === 0 ? "0.000" : `+${item.value.toFixed(3)}`;
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${item.label}</span>
            <strong class="num">${valText}</strong>
          </div>
          <div class="bar-track">
            <div class="${fillClass}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join("");
  }

  const SUIT_SYM = { S: "♠", H: "♥", C: "♣", D: "♦" };
  const RED_SUITS = new Set(["H", "D"]);

  const state = {
    sessionId: null,
    match: null,
    selected: new Set(),
    busy: false,
  };

  const el = (id) => document.getElementById(id);

  function setFeedback(msg, isOk = false) {
    const node = el("arena-feedback");
    if (!node) return;
    if (!msg) {
      node.className = "arena-feedback hidden";
      node.textContent = "";
      return;
    }
    node.className = isOk ? "arena-feedback ok" : "arena-feedback";
    node.textContent = msg;
  }

  function renderCardHtml(card, opts = {}) {
    const sym = SUIT_SYM[card.suit] || card.suit;
    const isRed = RED_SUITS.has(card.suit);
    const cls = ["playing-card"];
    if (isRed) cls.push("red");
    if (opts.selected) cls.push("selected");
    if (opts.static) cls.push("static-card");
    const rankName = card.rank_name || card.rank;
    const dataAttr = opts.static ? "" : ` data-card-id="${card.id}" type="button"`;
    const tag = opts.static ? "div" : "button";
    return `<${tag} class="${cls.join(" ")}"${dataAttr} title="${sym}${rankName}">${rankName}<span>${sym}</span></${tag}>`;
  }

  function renderInitialPreviewHand() {
    const demo = [
      { id: "3S", rank_name: "3", suit: "S" },
      { id: "5H", rank_name: "5", suit: "H" },
      { id: "6C", rank_name: "6", suit: "C" },
      { id: "7D", rank_name: "7", suit: "D" },
      { id: "8S", rank_name: "8", suit: "S" },
      { id: "9H", rank_name: "9", suit: "H" },
      { id: "10C", rank_name: "10", suit: "C" },
      { id: "JD", rank_name: "J", suit: "D" },
      { id: "QH", rank_name: "Q", suit: "H" },
      { id: "KS", rank_name: "K", suit: "S" },
      { id: "AC", rank_name: "A", suit: "C" },
      { id: "2S", rank_name: "2", suit: "S" },
    ];
    const handRoot = el("hand-preview");
    if (handRoot) {
      handRoot.innerHTML = demo.map((c) => renderCardHtml(c, { static: true })).join("");
    }
  }

  function updateButtons() {
    const m = state.match;
    const playBtn = el("btn-play-cards");
    const passBtn = el("btn-pass-turn");
    const clearBtn = el("btn-clear-sel");
    const nextBtn = el("btn-next-round");
    const controls = el("play-controls");

    if (!m) {
      controls?.classList.add("hidden");
      return;
    }
    controls?.classList.remove("hidden");

    const myTurn = !m.done && m.current_player === 0;
    const selCount = state.selected.size;
    if (playBtn) {
      playBtn.classList.toggle("hidden", !!m.done);
      playBtn.disabled = state.busy || !myTurn || selCount === 0;
      playBtn.textContent = state.busy ? "AI 思考中…" : `出牌（已选 ${selCount} 张）`;
    }
    if (clearBtn) {
      clearBtn.classList.toggle("hidden", !!m.done);
      clearBtn.disabled = state.busy || selCount === 0;
    }
    if (passBtn) {
      passBtn.classList.toggle("hidden", !!m.done);
      passBtn.disabled = state.busy || !myTurn || !m.must_pass;
      passBtn.textContent = m.must_pass ? "要不起（必过）" : "要不起";
    }
    if (nextBtn) {
      nextBtn.classList.toggle("hidden", !m.done || !!m.match_finished);
      nextBtn.disabled = state.busy;
    }
  }

  function renderMatch() {
    const m = state.match;
    if (!m) return;

    const scores = m.cumulative_scores || [0, 0];
    const bombs = m.bomb_scores || [0, 0];
    if (el("arena-scoreboard")) {
      el("arena-scoreboard").textContent = `第 ${m.round_num}/${m.total_rounds} 局 · 我 ${scores[0]} : ${scores[1]} AI`;
    }
    if (el("btn-new-match")) {
      el("btn-new-match").textContent = m.match_finished ? "重新挑战" : "重开一局";
    }
    if (el("ai-count-pill")) {
      el("ai-count-pill").textContent = `AI 剩余：${m.ai_card_count} 张`;
    }
    if (el("bomb-score-pill")) {
      el("bomb-score-pill").textContent = `炸弹分：我 ${bombs[0]} / AI ${bombs[1]}`;
    }
    if (el("opp-single-pill")) {
      el("opp-single-pill").classList.toggle("hidden", !m.opp_singleton_alert || m.done);
    }

    const backsRoot = el("ai-card-backs");
    if (backsRoot) {
      if (m.done && Array.isArray(m.ai_cards) && m.ai_cards.length > 0) {
        backsRoot.innerHTML = m.ai_cards.map((c) => renderCardHtml(c, { static: true })).join("");
      } else {
        const show = Math.min(Math.max(m.ai_card_count || 0, 0), 16);
        backsRoot.innerHTML = "<span></span>".repeat(show);
      }
    }

    const trickRoot = el("trick-cards");
    const title = el("arena-title");
    const desc = el("arena-desc");
    const centerActions = el("arena-center-actions");
    centerActions?.classList.add("hidden");

    if (m.done) {
      const winnerLabel = m.winner === 0 ? "你赢了本局！" : "Charizard-XL 赢得本局";
      const fs = m.final_scores || [0, 0];
      if (title) title.textContent = winnerLabel;
      if (desc) {
        const detail = typeof m.outcome_detail === "string" ? m.outcome_detail : (m.outcome_detail?.label || "");
        desc.textContent = `本局得分：我 ${fs[0] >= 0 ? "+" : ""}${fs[0]} / AI ${fs[1] >= 0 ? "+" : ""}${fs[1]}${detail ? ` · ${detail}` : ""}`;
      }
      if (trickRoot) {
        trickRoot.innerHTML = m.last_move?.concrete_cards?.length
          ? m.last_move.concrete_cards.map((c) => renderCardHtml(c, { static: true })).join("")
          : "";
      }
    } else if (m.last_move) {
      const who = m.last_move.player === 1 ? "Charizard-XL 出牌" : "你出牌";
      if (title) title.textContent = `${who}：${m.last_move.label || ""}`;
      if (desc) {
        desc.textContent = m.must_pass
          ? "当前手牌管不上，请点「要不起」进入下一轮。"
          : m.current_player === 0
            ? "轮到你出牌：必须管，选择更大的同牌型或炸弹。"
            : "等待 AI 出牌…";
      }
      if (trickRoot) {
        trickRoot.innerHTML = (m.last_move.concrete_cards || [])
          .map((c) => renderCardHtml(c, { static: true }))
          .join("");
      }
    } else {
      if (title) title.textContent = "轮到你先手领出！";
      if (desc) desc.textContent = "点击下方手牌选中后点「出牌」，支持单张/对子/顺子/连对/三带二/飞机/炸弹。";
      if (trickRoot) trickRoot.innerHTML = "";
    }

    const handRoot = el("hand-preview");
    if (handRoot) {
      handRoot.innerHTML = (m.human_cards || [])
        .map((c) => renderCardHtml(c, { selected: state.selected.has(c.id) }))
        .join("");
      handRoot.querySelectorAll("button[data-card-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (state.busy || m.done) return;
          const id = btn.getAttribute("data-card-id");
          if (state.selected.has(id)) {
            state.selected.delete(id);
          } else {
            state.selected.add(id);
          }
          setFeedback("");
          btn.classList.toggle("selected", state.selected.has(id));
          updateButtons();
        });
      });
    }

    const logRoot = el("arena-history");
    if (logRoot) {
      const items = (m.history || []).slice(-6);
      if (items.length === 0) {
        logRoot.classList.add("hidden");
        logRoot.innerHTML = "";
      } else {
        logRoot.classList.remove("hidden");
        logRoot.innerHTML = items
          .map((h) => {
            const who = h.player === 0 ? "我" : "AI";
            const label = h.label || (h.pass ? "要不起" : "出牌");
            return `<span>${who}：${label}</span>`;
          })
          .join("");
      }
    }

    updateButtons();
  }

  async function apiJson(method, path, body) {
    if (!apiBase) throw new Error("公开 API 地址尚未配置");
    const res = await fetch(`${apiBase}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || `请求失败（HTTP ${res.status}）`);
    }
    return data;
  }

  async function probeApi() {
    const dot = el("api-status-dot");
    const statusText = el("api-status-text");
    if (!apiBase) {
      if (dot) dot.className = "dot dot-pending";
      if (statusText) {
        statusText.textContent = `云端对局 API 接入准备中 · 可联系 TG ${cfg.telegramHandle || "@pkmaicard"}`;
      }
      return;
    }
    try {
      const data = await apiJson("GET", "/health");
      if (dot) dot.className = "dot dot-online";
      if (statusText) {
        statusText.textContent = `在线对局 API 已连通 · 现役模型 ${data.model_version || "Charizard-XL"}`;
      }
      setFeedback("API 连通正常，点击「开始挑战」即可开打！", true);
    } catch {
      if (dot) dot.className = "dot dot-pending";
      if (statusText) {
        statusText.textContent = "域名正在同步或 API 暂不可用，请稍后刷新重试";
      }
      setFeedback("暂未连上公开对局 API（若刚改完 DNS，请稍等几分钟生效）。");
    }
  }

  async function startNewMatch() {
    if (state.busy) return;
    state.busy = true;
    state.selected.clear();
    setFeedback("");
    updateButtons();
    try {
      const data = await apiJson("POST", "/public/match/new", {});
      state.sessionId = data.session_id;
      state.match = data;
      renderMatch();
    } catch (err) {
      setFeedback(err.message || "开局失败，请稍后重试");
    } finally {
      state.busy = false;
      updateButtons();
    }
  }

  async function submitPlay(passTurn) {
    if (!state.sessionId || !state.match || state.busy) return;
    const chosen = passTurn
      ? []
      : (state.match.human_cards || [])
          .filter((c) => state.selected.has(c.id))
          .map((c) => [c.rank, c.suit]);
    if (!passTurn && chosen.length === 0) return;

    state.busy = true;
    setFeedback("");
    updateButtons();
    try {
      const data = await apiJson("POST", `/public/match/${state.sessionId}/play`, {
        cards: chosen,
        pass_turn: passTurn,
      });
      state.match = data;
      state.selected.clear();
      renderMatch();
    } catch (err) {
      setFeedback(err.message || "出牌失败，请检查牌型");
    } finally {
      state.busy = false;
      updateButtons();
    }
  }

  async function startNextRound() {
    if (!state.sessionId || state.busy) return;
    state.busy = true;
    state.selected.clear();
    setFeedback("");
    updateButtons();
    try {
      const data = await apiJson("POST", `/public/match/${state.sessionId}/next_round`, {});
      state.match = data;
      renderMatch();
    } catch (err) {
      setFeedback(err.message || "开启下一局失败，请重试");
    } finally {
      state.busy = false;
      updateButtons();
    }
  }

  el("btn-new-match")?.addEventListener("click", startNewMatch);
  el("btn-start-inline")?.addEventListener("click", startNewMatch);
  el("btn-check-api")?.addEventListener("click", probeApi);
  el("btn-play-cards")?.addEventListener("click", () => submitPlay(false));
  el("btn-pass-turn")?.addEventListener("click", () => submitPlay(true));
  el("btn-clear-sel")?.addEventListener("click", () => {
    state.selected.clear();
    setFeedback("");
    renderMatch();
  });
  el("btn-next-round")?.addEventListener("click", startNextRound);

  renderInitialPreviewHand();
  if (apiBase) {
    probeApi();
  }
})();
