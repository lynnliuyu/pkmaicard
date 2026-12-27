import { CONFIG } from "../../config.js";
import { api } from "../../core/api.js";
import { sound } from "../../core/sound.js";
import { RANK_NAMES, SUIT_SYM } from "../paodekuai/rules.js";

const RED_SUITS = new Set(["H", "D"]);
const SEAT_LABELS = ["你", "下家 · 妙蛙草", "上家 · 妙蛙草"];

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtSigned(n) {
  const v = Number(n || 0);
  return v > 0 ? `+${v}` : String(v);
}

function renderMiniCards(concreteCards, fallbackRanks) {
  if (Array.isArray(concreteCards) && concreteCards.length > 0) {
    return concreteCards
      .map((c) => {
        const isRed = RED_SUITS.has(c.suit);
        const sym = SUIT_SYM[c.suit] || c.suit;
        const rk = c.rank_name || RANK_NAMES[c.rank] || "";
        return `<span class="pdk3p-mini-card${isRed ? " red" : ""}"><span>${esc(rk)}</span><span class="st">${sym}</span></span>`;
      })
      .join("");
  }
  if (Array.isArray(fallbackRanks) && fallbackRanks.length > 0) {
    return fallbackRanks
      .map((r) => `<span class="pdk3p-mini-card"><span>${esc(r)}</span></span>`)
      .join("");
  }
  return "";
}

function renderHandCardHtml(c, isSelected) {
  const isRed = RED_SUITS.has(c.suit);
  const sym = SUIT_SYM[c.suit] || c.suit;
  const rk = c.rank_name || RANK_NAMES[c.rank] || "";
  return `<div class="pcard hand-card${isRed ? " red" : ""}${isSelected ? " selected" : ""}" data-cid="${c.id}" role="button" tabindex="0" aria-pressed="${isSelected}" aria-label="${esc(rk + sym)}">
    <div class="corner"><span class="rk">${esc(rk)}</span><span class="st">${sym}</span></div>
    <div class="center-pip">${sym}</div>
  </div>`;
}

export function mount(container, { showToast } = {}) {
  let state = null;
  let selectedIds = new Set();
  let hintIdx = 0;
  let busy = false;
  let showCounter = true;
  let dragging = false;
  let dragMode = true;
  let dragSeen = new Set();
  let destroyed = false;

  const toast = (msg) => {
    if (typeof showToast === "function") showToast(msg);
  };

  container.innerHTML = `
    <section class="pdk3p-view" aria-label="3人跑得快在线对战台">
      <div class="pdk3p-table">
        <div class="pdk3p-head">
          <div class="pdk3p-head-left">
            <span class="status-dot online" id="p3ConnDot" aria-hidden="true"></span>
            <span class="pdk3p-brand-pill">#002 妙蛙草 · 3人 48 张零盲</span>
            <span class="pdk3p-round-pill" id="p3RoundChip">第 — / 18 局</span>
            <span class="pdk3p-scores-strip" id="p3ScoresStrip">你 <strong>0</strong> · 下家 <strong>0</strong> · 上家 <strong>0</strong></span>
          </div>
          <div class="pdk3p-head-right">
            <button class="tbtn" id="p3ToggleCounter" type="button" aria-pressed="true">记牌器</button>
            <button class="tbtn" id="p3NewMatch" type="button">新开一场</button>
          </div>
        </div>

        <div class="pdk3p-counter" id="p3Counter" aria-label="48张零盲剩余牌统计"></div>

        <div class="pdk3p-felt">
          <div class="pdk3p-wings">
            <!-- Left Wing: 上家 AI (seat 2) -->
            <div class="pdk3p-ai-seat" id="p3Seat2">
              <div class="pdk3p-seat-top">
                <div>
                  <div class="pdk3p-seat-name">上家 · 妙蛙草</div>
                  <div class="pdk3p-seat-sub" id="p3Seat2Sub">PDK3P-Zero v2</div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="pdk3p-baodan-tag hidden" id="p3Bao2">报单</span>
                  <span class="pdk3p-rem-badge" id="p3Cnt2">—</span>
                </div>
              </div>
              <div class="pdk3p-mini-lane" id="p3Lane2"><span class="pdk3p-pass-text">等待出牌</span></div>
            </div>

            <!-- Center Trick Area -->
            <div class="pdk3p-center">
              <div class="pdk3p-status-row">
                <span class="pdk3p-turn-pill" id="p3TurnPill">正在连接 3P 引擎…</span>
                <span class="pdk3p-bomb-pill hidden" id="p3BombPill"></span>
              </div>
              <div class="pdk3p-center-cards" id="p3CenterCards">
                <span class="pdk3p-pass-text">正在发牌（48 张无底牌）</span>
              </div>
              <div class="pdk3p-center-meta" id="p3CenterMeta">黑桃3先出 · 有牌必管 · 末炸记分</div>
            </div>

            <!-- Right Wing: 下家 AI (seat 1) -->
            <div class="pdk3p-ai-seat" id="p3Seat1">
              <div class="pdk3p-seat-top">
                <div>
                  <div class="pdk3p-seat-name">下家 · 妙蛙草</div>
                  <div class="pdk3p-seat-sub" id="p3Seat1Sub">PDK3P-Zero v2</div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="pdk3p-baodan-tag hidden" id="p3Bao1">报单</span>
                  <span class="pdk3p-rem-badge" id="p3Cnt1">—</span>
                </div>
              </div>
              <div class="pdk3p-mini-lane" id="p3Lane1"><span class="pdk3p-pass-text">等待出牌</span></div>
            </div>
          </div>

          <div class="pdk3p-feed" id="p3Feed" aria-label="近期出牌记录"></div>

          <!-- Bottom Player Zone (seat 0) -->
          <div class="pdk3p-player-zone">
            <div class="pdk3p-controls">
              <div class="pdk3p-player-meta">
                <span>你的手牌</span>
                <span class="pdk3p-rem-badge" id="p3Cnt0">—</span>
                <span class="pdk3p-baodan-tag hidden" id="p3Bao0">报单</span>
                <span id="p3SelHint" style="font-size:12px;color:rgba(230,245,238,0.72);font-weight:500;">点选或横划选牌</span>
              </div>
              <div class="pdk3p-actions">
                <button type="button" class="pdk3p-btn" id="p3HintBtn">提示</button>
                <button type="button" class="pdk3p-btn" id="p3ClearBtn">清空</button>
                <button type="button" class="pdk3p-btn warn" id="p3PassBtn">要不起</button>
                <button type="button" class="pdk3p-btn primary" id="p3PlayBtn">出牌</button>
              </div>
            </div>
            <div class="pdk3p-hand" id="p3Hand" aria-label="玩家手牌区"></div>
          </div>
        </div>
      </div>

      <!-- Round / Match Settlement Modal -->
      <div class="pdk3p-modal-backdrop hidden" id="p3Modal" role="dialog" aria-modal="true" aria-labelledby="p3ModalTitle">
        <div class="pdk3p-modal">
          <h2 id="p3ModalTitle">本局结算</h2>
          <p class="pdk3p-modal-sub" id="p3ModalSub"></p>
          <table class="pdk3p-score-table">
            <thead>
              <tr><th>座位</th><th>牌分</th><th>末炸分</th><th>本局净分</th><th>累计总分</th></tr>
            </thead>
            <tbody id="p3ModalRows"></tbody>
          </table>
          <div style="display:flex;gap:8px;">
            <button type="button" class="pdk3p-btn primary" style="flex:1;" id="p3NextRoundBtn">下一局</button>
            <button type="button" class="pdk3p-btn" style="flex:1;color:#164034;border-color:#c6d8d1;background:#fff;" id="p3ModalNewBtn">新开一场</button>
          </div>
          <div class="pdk3p-modal-cta">
            <a class="pdk3p-cta-link" href="#/download">下载 PKM-AI-PDK 桌面端</a>
            <a class="pdk3p-cta-link tg" href="${esc(CONFIG.telegramUrl)}" target="_blank" rel="noopener noreferrer">加入 TG ${esc(CONFIG.telegramHandle)} ↗</a>
          </div>
        </div>
      </div>
    </section>
  `;

  const el = (id) => container.querySelector(`#${id}`);

  function setBusy(v) {
    busy = v;
    renderControls();
  }

  function renderCounter() {
    const box = el("p3Counter");
    box.classList.toggle("hidden", !showCounter);
    if (!state) return;
    const unseen = state.unseen_counts || [];
    const cells = [];
    for (let r = 12; r >= 0; r--) {
      const cnt = Number(unseen[r] || 0);
      const cls = cnt === 0 ? " zero" : cnt >= 3 ? " hot" : "";
      cells.push(`<div class="ccell${cls}"><span class="cr">${esc(RANK_NAMES[r])}</span><span class="cc">${cnt}</span></div>`);
    }
    const oppTotal = (state.seat_sizes?.[1] || 0) + (state.seat_sizes?.[2] || 0);
    box.innerHTML = `<span class="counter-label">零盲余牌（两家共 ${oppTotal} 张）</span>${cells.join("")}`;
  }

  function renderControls() {
    const playBtn = el("p3PlayBtn");
    const passBtn = el("p3PassBtn");
    const hintBtn = el("p3HintBtn");
    const clearBtn = el("p3ClearBtn");
    const selHint = el("p3SelHint");

    if (!state || state.done) {
      playBtn.disabled = true;
      passBtn.disabled = true;
      hintBtn.disabled = true;
      clearBtn.disabled = true;
      selHint.textContent = state?.done ? "本局已结束" : "";
      return;
    }
    const myTurn = state.current_player === 0 && !busy;
    playBtn.disabled = !myTurn || selectedIds.size === 0;
    passBtn.disabled = !myTurn || !state.can_pass;
    hintBtn.disabled = !myTurn || !(state.legal_moves?.length > 0);
    clearBtn.disabled = !myTurn || selectedIds.size === 0;

    if (selectedIds.size > 0) {
      selHint.textContent = `已选 ${selectedIds.size} 张`;
    } else if (state.must_include_three) {
      selHint.textContent = "首局请包含黑桃 3";
    } else if (state.must_pass) {
      selHint.textContent = "当前无牌可管，请点「要不起」";
    } else {
      selHint.textContent = "点选或横划选牌";
    }
  }

  function renderSeatLane(seatIdx) {
    const laneEl = el(`p3Lane${seatIdx}`);
    const cntEl = el(`p3Cnt${seatIdx}`);
    const baoEl = el(`p3Bao${seatIdx}`);
    const boxEl = el(`p3Seat${seatIdx}`);
    const sz = state.seat_sizes?.[seatIdx] ?? 0;
    cntEl.textContent = `${sz} 张`;
    const isBao = Boolean(state.baodan?.[seatIdx]);
    baoEl.classList.toggle("hidden", !isBao);
    boxEl.classList.toggle("is-baodan", isBao);
    boxEl.classList.toggle("is-active", !state.done && state.current_player === seatIdx);

    const last = state.last_move_by_seat?.[seatIdx];
    if (!last) {
      laneEl.innerHTML = `<span class="pdk3p-pass-text">等待出牌</span>`;
    } else if (last.move_type === 0) {
      laneEl.innerHTML = `<span class="pdk3p-pass-text">要不起</span>`;
    } else {
      laneEl.innerHTML = renderMiniCards(last.concrete_cards, last.cards);
    }
  }

  function render() {
    if (!state) return;
    el("p3RoundChip").textContent = `第 ${state.round_num} / ${state.total_rounds} 局`;
    const ms = state.match_scores || [0, 0, 0];
    const scCls = (v) => (v > 0 ? "pos" : v < 0 ? "neg" : "");
    el("p3ScoresStrip").innerHTML = `你 <strong class="${scCls(ms[0])}">${fmtSigned(ms[0])}</strong> · 下家 <strong class="${scCls(ms[1])}">${fmtSigned(ms[1])}</strong> · 上家 <strong class="${scCls(ms[2])}">${fmtSigned(ms[2])}</strong>`;

    renderCounter();
    renderSeatLane(1);
    renderSeatLane(2);

    el("p3Cnt0").textContent = `${state.seat_sizes?.[0] ?? 0} 张`;
    el("p3Bao0").classList.toggle("hidden", !state.baodan?.[0]);

    const turnPill = el("p3TurnPill");
    if (state.done) {
      turnPill.className = "pdk3p-turn-pill";
      turnPill.textContent = `${SEAT_LABELS[state.winner] || "玩家"} 获胜！`;
    } else if (state.current_player === 0) {
      turnPill.className = "pdk3p-turn-pill your-turn";
      turnPill.textContent = state.must_pass ? "轮到你 · 无牌可管" : state.last_player === null || state.last_player === 0 ? "轮到你自由出牌" : "轮到你压牌";
    } else {
      turnPill.className = "pdk3p-turn-pill";
      turnPill.textContent = `${SEAT_LABELS[state.current_player]} 思考中…`;
    }

    const bombPill = el("p3BombPill");
    if (state.trick_bomb_player !== null && state.trick_bomb_player !== undefined) {
      bombPill.classList.remove("hidden");
      bombPill.textContent = `末炸归属：${SEAT_LABELS[state.trick_bomb_player]}`;
    } else {
      bombPill.classList.add("hidden");
    }

    const centerCards = el("p3CenterCards");
    const centerMeta = el("p3CenterMeta");
    if (state.last_move) {
      centerCards.innerHTML = renderMiniCards(state.last_move.concrete_cards, state.last_move.cards);
      centerMeta.textContent = `${SEAT_LABELS[state.last_move.player]} 打出 · ${state.last_move.label}`;
    } else {
      centerCards.innerHTML = `<span class="pdk3p-pass-text">桌面已清空，新一轮领出</span>`;
      centerMeta.textContent = state.must_include_three ? "首局黑桃 3 先手 · 必须包含黑桃 3" : "48 张零盲 · 有牌必管 · 报单必大";
    }

    // Recent play feed
    const feed = (state.history || []).slice(-6).reverse();
    el("p3Feed").innerHTML = feed
      .map((ev) => `<span class="pdk3p-feed-item">${esc(SEAT_LABELS[ev.player]?.split(" ")[0] || ev.player)}：${esc(ev.label)}</span>`)
      .join("");

    // Hand fan
    const validIds = new Set((state.hand_cards || []).map((c) => c.id));
    selectedIds = new Set([...selectedIds].filter((id) => validIds.has(id)));
    el("p3Hand").innerHTML = (state.hand_cards || [])
      .map((c) => renderHandCardHtml(c, selectedIds.has(c.id)))
      .join("");

    // Settlement modal
    const modal = el("p3Modal");
    if (state.done) {
      modal.classList.remove("hidden");
      const won = state.winner === 0;
      el("p3ModalTitle").textContent = state.match_done
        ? "18 局完赛总结算"
        : won
          ? "你赢下了本局！"
          : `${SEAT_LABELS[state.winner]} 获胜`;
      el("p3ModalSub").textContent = `第 ${state.round_num} / ${state.total_rounds} 局 · 三人严格零和（总和 0）`;
      el("p3ModalRows").innerHTML = [0, 1, 2]
        .map(
          (i) => `<tr>
            <td>${esc(SEAT_LABELS[i])}${state.winner === i ? " 🏆" : ""}</td>
            <td>${fmtSigned(state.card_scores?.[i] || 0)}</td>
            <td>${fmtSigned(state.bomb_scores?.[i] || 0)}</td>
            <td style="font-weight:800;color:${(state.round_scores?.[i] || 0) >= 0 ? "#0f7653" : "#b91c1c"};">${fmtSigned(state.round_scores?.[i] || 0)}</td>
            <td>${fmtSigned(state.match_scores?.[i] || 0)}</td>
          </tr>`
        )
        .join("");
      el("p3NextRoundBtn").style.display = state.match_done ? "none" : "";
    } else {
      modal.classList.add("hidden");
    }

    renderControls();
  }

  function applyState(next) {
    if (destroyed) return;
    state = next;
    hintIdx = 0;
    selectedIds.clear();
    el("p3ConnDot").className = "status-dot online";
    render();
    try {
      const evs = next.events || [];
      if (evs.some((e) => e.move_type === 8)) sound.bomb?.();
      else if (evs.some((e) => e.move_type > 0)) sound.play?.();
      else if (next.done) sound.win?.();
    } catch {
      /* ignore audio errors */
    }
  }

  async function startNew() {
    if (busy) return;
    setBusy(true);
    try {
      const data = await api.pdk3pNew();
      applyState(data);
    } catch (err) {
      el("p3ConnDot").className = "status-dot offline";
      toast(err?.message || "开局失败，请稍后重试");
    } finally {
      if (!destroyed) setBusy(false);
    }
  }

  async function playSelected(passTurn = false) {
    if (busy || !state || state.done) return;
    if (!passTurn && selectedIds.size === 0) return;
    setBusy(true);
    try {
      const data = await api.pdk3pPlay(state.session_id, passTurn ? [] : [...selectedIds], passTurn);
      applyState(data);
    } catch (err) {
      toast(err?.message || "出牌不合法");
    } finally {
      if (!destroyed) setBusy(false);
    }
  }

  async function goNextRound() {
    if (busy || !state || !state.done || state.match_done) return;
    setBusy(true);
    try {
      const data = await api.pdk3pNextRound(state.session_id);
      applyState(data);
    } catch (err) {
      toast(err?.message || "开启下一局失败");
    } finally {
      if (!destroyed) setBusy(false);
    }
  }

  function applyDragToggle(cardEl) {
    if (!cardEl) return;
    const cid = Number(cardEl.dataset.cid);
    if (!Number.isFinite(cid) || dragSeen.has(cid)) return;
    dragSeen.add(cid);
    if (dragMode) selectedIds.add(cid);
    else selectedIds.delete(cid);
    cardEl.classList.toggle("selected", selectedIds.has(cid));
    cardEl.setAttribute("aria-pressed", String(selectedIds.has(cid)));
    renderControls();
  }

  const handEl = el("p3Hand");
  const onPointerDown = (e) => {
    const cardEl = e.target.closest(".pcard.hand-card");
    if (!cardEl || !state || state.done || state.current_player !== 0 || busy) return;
    const cid = Number(cardEl.dataset.cid);
    dragging = true;
    dragSeen = new Set();
    dragMode = !selectedIds.has(cid);
    applyDragToggle(cardEl);
    handEl.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragging) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".pcard.hand-card");
    if (hit && handEl.contains(hit)) applyDragToggle(hit);
  };
  const onPointerUp = () => {
    dragging = false;
    dragSeen.clear();
  };

  handEl.addEventListener("pointerdown", onPointerDown);
  handEl.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  el("p3ToggleCounter").addEventListener("click", (e) => {
    showCounter = !showCounter;
    e.currentTarget.setAttribute("aria-pressed", String(showCounter));
    renderCounter();
  });
  el("p3NewMatch").addEventListener("click", startNew);
  el("p3ModalNewBtn").addEventListener("click", startNew);
  el("p3NextRoundBtn").addEventListener("click", goNextRound);
  el("p3ClearBtn").addEventListener("click", () => {
    selectedIds.clear();
    render();
  });
  el("p3HintBtn").addEventListener("click", () => {
    const moves = state?.legal_moves || [];
    if (!moves.length) {
      toast("当前无牌可管，请点「要不起」");
      return;
    }
    const mv = moves[hintIdx % moves.length];
    hintIdx += 1;
    selectedIds = new Set(mv.card_ids);
    render();
    toast(`提示：${mv.label}`);
  });
  el("p3PassBtn").addEventListener("click", () => playSelected(true));
  el("p3PlayBtn").addEventListener("click", () => playSelected(false));

  startNew();

  return () => {
    destroyed = true;
    handEl.removeEventListener("pointerdown", onPointerDown);
    handEl.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  };
}
