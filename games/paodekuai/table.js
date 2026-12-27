import { CONFIG } from "../../config.js";
import { api } from "../../core/api.js";
import { getGameBySlug, getGameModels, getModelByTier } from "../../core/registry.js";
import { sound } from "../../core/sound.js";
import {
  DECK_COUNTS,
  MoveType,
  RANK_NAMES,
  SUIT_SYM,
  cardsToCounts,
  checkMustPass,
  formatMove,
  generateSuggestions,
  sortCardsDesc,
  validateLocalSelection,
} from "./rules.js";

const RED_SUITS = new Set(["H", "D"]);

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatSigned(n) {
  const v = Number(n || 0);
  return v > 0 ? `+${v}` : String(v);
}

function normalizeCard(c, fallbackIdx = 0) {
  if (!c) return null;
  if (typeof c === "object" && !Array.isArray(c)) {
    const rank = Number(c.rank);
    const suit = String(c.suit || "S");
    const rankName = c.rank_name || RANK_NAMES[rank] || "";
    const id = c.id || `${rank}-${suit}-${fallbackIdx}`;
    return { id, rank, suit, rank_name: rankName };
  }
  if (Array.isArray(c) && c.length >= 2) {
    const rank = Number(c[0]);
    const suit = String(c[1]);
    return {
      id: `${rank}-${suit}-${fallbackIdx}`,
      rank,
      suit,
      rank_name: RANK_NAMES[rank] || "",
    };
  }
  return null;
}

function countsToCards(counts, prefix = "c") {
  const suits = ["S", "H", "C", "D"];
  const out = [];
  for (let r = 12; r >= 0; r--) {
    const cnt = Number(counts?.[r] || 0);
    const avail = r === 11 ? ["H", "C", "D"] : r === 12 ? ["S"] : suits;
    for (let i = 0; i < cnt; i++) {
      const suit = avail[i % avail.length];
      out.push({ id: `${prefix}-${r}-${i}`, rank: r, suit, rank_name: RANK_NAMES[r] });
    }
  }
  return out;
}

function createCardEl(card, variant = "hand-card") {
  const el = document.createElement("div");
  const isRed = RED_SUITS.has(card.suit);
  el.className = `pcard ${variant}${isRed ? " red" : ""}`;
  el.dataset.cardId = card.id;
  const sym = SUIT_SYM[card.suit] || card.suit;
  const rk = card.rank_name || RANK_NAMES[card.rank] || "";
  el.innerHTML =
    `<div class="corner"><span class="rk">${esc(rk)}</span><span class="st">${sym}</span></div>` +
    `<div class="center-pip">${sym}</div>`;
  return el;
}

function subtractCardsList(handList, playedCards) {
  const rem = handList.slice();
  for (const p of playedCards || []) {
    let idx = rem.findIndex((c) => c.id === p.id);
    if (idx === -1) {
      idx = rem.findIndex((c) => c.rank === p.rank && c.suit === p.suit);
    }
    if (idx === -1) {
      idx = rem.findIndex((c) => c.rank === p.rank);
    }
    if (idx !== -1) rem.splice(idx, 1);
  }
  return rem;
}

function buildSparklineSvg(roundResults, totalRounds = 18) {
  if (!roundResults || roundResults.length === 0) {
    return `<div class="sparkline-empty">完成第 1 局后自动绘制走势曲线</div>`;
  }

  const ordered = [...roundResults].sort((a, b) => a.round - b.round);
  const points = [{ round: 0, cum: 0, win: null }];
  let acc = 0;
  for (const r of ordered) {
    const net = Number((r.final_scores || [0, 0])[0] || 0);
    acc += net;
    points.push({ round: r.round, cum: acc, win: r.winner === 0 });
  }

  const W = 256;
  const H = 68;
  const padX = 8;
  const padY = 10;
  const maxRound = Math.max(totalRounds, ordered[ordered.length - 1].round, 6);

  let minV = 0;
  let maxV = 0;
  for (const p of points) {
    if (p.cum < minV) minV = p.cum;
    if (p.cum > maxV) maxV = p.cum;
  }
  const span = Math.max(maxV - minV, 16);
  const yMin = minV - span * 0.14;
  const yMax = maxV + span * 0.14;

  const xOf = (round) => padX + (round / maxRound) * (W - padX * 2);
  const yOf = (val) => H - padY - ((val - yMin) / (yMax - yMin)) * (H - padY * 2);
  const zeroY = yOf(0);

  const lineCoords = points.map((p) => `${xOf(p.round).toFixed(1)},${yOf(p.cum).toFixed(1)}`);
  const polyPoints = lineCoords.join(" ");
  const lastPt = points[points.length - 1];
  const areaPoints = `${xOf(0).toFixed(1)},${zeroY.toFixed(1)} ${polyPoints} ${xOf(lastPt.round).toFixed(1)},${zeroY.toFixed(1)}`;
  const strokeColor = lastPt.cum >= 0 ? "#12805c" : "#b42d26";
  const fillColor = lastPt.cum >= 0 ? "rgba(40,180,130,0.16)" : "rgba(214,73,66,0.14)";

  const dots = points
    .slice(1)
    .map((p) => {
      const fill = p.win ? "#28b482" : "#d64942";
      return `<circle cx="${xOf(p.round).toFixed(1)}" cy="${yOf(p.cum).toFixed(1)}" r="3.2" fill="${fill}" stroke="#ffffff" stroke-width="1.2" data-replay-round="${p.round}" style="cursor:pointer;"><title>第 ${p.round} 局 · 累计 ${formatSigned(p.cum)}</title></circle>`;
    })
    .join("");

  return `
    <svg class="sparkline-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="18 局累计净分曲线">
      <line x1="${padX}" y1="${zeroY.toFixed(1)}" x2="${W - padX}" y2="${zeroY.toFixed(1)}" stroke="rgba(20,30,27,0.16)" stroke-dasharray="3 3" stroke-width="1" />
      <polygon points="${areaPoints}" fill="${fillColor}" />
      <polyline points="${polyPoints}" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      ${dots}
    </svg>
  `;
}

export function mountPaodekuai(container, { showToast, initialTier = null, onModelChange = null } = {}) {
  const gameMeta = getGameBySlug("paodekuai");
  const models = getGameModels(gameMeta);
  let activeModel = getModelByTier(gameMeta, initialTier);
  let matchReqSeq = 0;

  const getOppName = () => activeModel?.zhName || "妙蛙花";
  const getOppCodename = () => activeModel?.codename || "Venusaur";
  const getOppEdition = () => activeModel?.edition || activeModel?.tierLabel || "旗舰版";
  const getOppDisplayName = () =>
    activeModel?.displayName || `${getOppName()}（${getOppCodename()} · ${getOppEdition()}）`;
  const getOppCompactLabel = () => `${getOppName()} · ${getOppCodename()}`;
  const getOppShortTier = () => getOppEdition();

  container.innerHTML = `
    <section class="arena-view" aria-label="跑得快在线对战台">
      <div class="arena-layout">
        <!-- Main Commanding Deep-Emerald Tabletop -->
        <div class="tabletop">
          <div class="table-head">
            <div class="table-head-left">
              <span class="status-dot" id="pdkConnDot" aria-hidden="true"></span>
              <div class="tier-switcher" id="pdkTierSwitcher" role="tablist" aria-label="选择对手模型档位">
                ${models
                  .map((m) => {
                    const isActive = m.id === activeModel?.id;
                    const fullLbl = m.shortLabel || `${m.zhName} · ${m.tierLabel}`;
                    return `<button
                      type="button"
                      class="tier-btn${isActive ? " active" : ""}"
                      data-tier="${esc(m.id)}"
                      role="tab"
                      aria-selected="${isActive}"
                      title="${esc(`${m.dex} ${m.displayName || fullLbl}`)}"
                    ><span class="tier-label-full">${esc(fullLbl)}</span><span class="tier-label-short">${esc(m.zhName)}</span></button>`;
                  })
                  .join("")}
              </div>
              <div class="round-chip tabular" id="pdkRoundChip">第 — / 18 局</div>
              <div class="round-dots" id="pdkRoundDots" aria-label="18 局进度"></div>
            </div>
            <div class="table-head-right">
              <button class="tbtn" id="pdkToggleCounter" type="button" aria-pressed="true"><span class="tbtn-full">记牌器</span><span class="tbtn-short">记牌</span></button>
              <button class="tbtn" id="pdkNewMatch" type="button"><span class="tbtn-full">新开一场</span><span class="tbtn-short">新开</span></button>
            </div>
          </div>

          <div class="counter-strip" id="pdkCounterStrip" aria-label="公开未见牌统计"></div>

          <div class="felt" id="pdkFelt">
            <!-- Opponent Seat -->
            <div class="seat-opp">
              <div class="seat-meta">
                <span class="seat-pill" id="pdkOppBadge"><span class="opp-name-full">${esc(getOppDisplayName())}</span><span class="opp-name-short">${esc(getOppCompactLabel())}</span></span>
                <span class="lead-pill hidden" id="pdkOppLead">先手</span>
                <span class="count-pill" id="pdkOppCount">剩余 — 张</span>
                <span class="alert-pill hidden" id="pdkSingletonAlert">报单 · 必出最大单</span>
              </div>
              <div class="opp-cards" id="pdkOppCards" aria-label="对手手牌"></div>
            </div>

            <!-- Dual-Lane Play Stage -->
            <div class="dual-stage">
              <div class="stage-banner">
                <div class="turn-pill" id="pdkTurnStatus">正在发牌，连接对手…</div>
                <div class="bomb-pending hidden" id="pdkBombPending"></div>
              </div>

              <div class="play-lane" id="pdkAiLane">
                <div class="lane-side">
                  <div class="lane-name" id="pdkAiLaneName"><span class="ldot"></span>${esc(getOppName())} 出牌</div>
                  <div class="lane-badge-wrap" id="pdkAiLaneBadges"></div>
                </div>
                <div class="lane-content" id="pdkAiLaneContent">
                  <span class="lane-placeholder">等待发牌</span>
                </div>
              </div>

              <div class="play-lane" id="pdkHumanLane">
                <div class="lane-side">
                  <div class="lane-name"><span class="ldot"></span>我方出牌</div>
                  <div class="lane-badge-wrap" id="pdkHumanLaneBadges"></div>
                </div>
                <div class="lane-content" id="pdkHumanLaneContent">
                  <span class="lane-placeholder">等待发牌</span>
                </div>
              </div>
            </div>

            <!-- Human Seat -->
            <div class="seat-human">
              <div class="validator-row">
                <div class="human-meta">
                  <span class="seat-pill" id="pdkHumanBadge">我方</span>
                  <span class="lead-pill hidden" id="pdkHumanLead">先手</span>
                  <span class="count-pill" id="pdkHumanCount">— 张</span>
                </div>
                <div class="validator-pill" id="pdkValidator">点击/横划选牌 · 双击快出 · 右键清空</div>
              </div>

              <div class="hand-tray" id="pdkHandRow" aria-label="我的手牌"></div>

              <div class="action-bar">
                <button class="abtn abtn-primary" id="pdkBtnPlay" type="button" disabled>出牌</button>
                <button class="abtn abtn-soft" id="pdkBtnSuggest" type="button" disabled>提示 (H)</button>
                <button class="abtn abtn-soft" id="pdkBtnClear" type="button" disabled>重选</button>
                <button class="abtn abtn-pass" id="pdkBtnPass" type="button" disabled>要不起</button>
              </div>
            </div>

            <!-- Round / Match Settlement Overlay -->
            <div class="settlement hidden" id="pdkSettlement" role="dialog" aria-modal="false">
              <div class="settlement-card">
                <div class="settlement-head">
                  <div>
                    <h2 id="pdkSettleTitle">本局结束</h2>
                    <div class="settlement-tags" id="pdkSettleTags"></div>
                  </div>
                  <button class="icon-close" id="pdkBtnDismissSettle" type="button" title="收起查看牌面">×</button>
                </div>

                <div class="settlement-scores" id="pdkSettleScores"></div>

                <div class="reveal-block">
                  <div class="reveal-label" id="pdkRevealAiLabel">${esc(getOppName())} 剩余手牌</div>
                  <div class="reveal-cards" id="pdkRevealAiCards"></div>
                </div>

                <div class="reveal-block">
                  <div class="reveal-label">本局底牌（16 张）</div>
                  <div class="reveal-cards" id="pdkRevealDeadCards"></div>
                </div>

                <div class="settlement-actions">
                  <button class="abtn abtn-soft" id="pdkBtnReplayRound" type="button">本局复盘</button>
                  <button class="abtn abtn-soft" id="pdkBtnRestartSettle" type="button">新开一场</button>
                  <button class="abtn abtn-primary" id="pdkBtnNextRound" type="button">下一局</button>
                </div>

                <div class="settlement-promo">
                  <span>想体验更完整的桌面实时分析与 3人/长沙麻将内测？</span>
                  <div class="settlement-promo-links">
                    <a href="#/download">下载客户端</a>
                    <span aria-hidden="true">·</span>
                    <a href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">加入 TG ${CONFIG.telegramHandle} ↗</a>
                  </div>
                </div>
              </div>
            </div>

            <button class="reopen-pill hidden" id="pdkBtnReopenSettle" type="button">
              查看本局结算 / 下一局
            </button>
          </div>
        </div>

        <!-- Right Whole-Match Overview Sidebar -->
        <aside class="sidebar" aria-label="整场 18 局战况">
          <div class="score-summary">
            <div class="summary-top">
              <span class="summary-title">整场战况</span>
              <span class="summary-progress tabular" id="pdkMatchProgress">0 / 18 局</span>
            </div>

            <div class="score-duel">
              <div class="duel-side">
                <span class="duel-label">我方</span>
                <strong class="duel-val" id="pdkScoreMe">0</strong>
              </div>
              <div class="duel-vs">VS</div>
              <div class="duel-side">
                <span class="duel-label" id="pdkDuelAiLabel">${esc(getOppCompactLabel())}<span class="duel-tier">${esc(getOppShortTier())}</span></span>
                <strong class="duel-val" id="pdkScoreAi">0</strong>
              </div>
            </div>

            <div class="summary-meta tabular">
              <span id="pdkWLSummary">胜 0 · 负 0</span>
              <span id="pdkBombSummary">炸弹 0</span>
            </div>

            <div class="sparkline-box">
              <div class="sparkline-head">
                <span>18 局累计净分走势</span>
                <span class="tabular" id="pdkCurveEnd">0</span>
              </div>
              <div id="pdkSparklineWrap"></div>
            </div>
          </div>

          <div class="side-tabs" role="tablist">
            <button class="side-tab active" id="pdkTabRounds" type="button" role="tab" aria-selected="true">
              18 局战绩
            </button>
            <button class="side-tab" id="pdkTabMoves" type="button" role="tab" aria-selected="false">
              本局出牌 <span class="tab-badge" id="pdkMoveBadge">0</span>
            </button>
          </div>

          <div class="side-body" id="pdkPanelRounds">
            <div class="empty-note">每局结算后自动记录胜负、全关、保本与净分，点击任一局可逐步复盘。</div>
          </div>

          <div class="side-body hidden" id="pdkPanelMoves">
            <div class="empty-note">本局尚未出牌。</div>
          </div>

          <div class="side-foot">
            <div class="shortcuts">Enter 出牌 · H 提示 · P 要不起 · Esc / 右键清空</div>
            <div class="side-promo">
              <span>桌面端 · 3人/麻将：</span>
              <a href="#/download">下载客户端</a>
              <span aria-hidden="true">·</span>
              <a href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">TG ${CONFIG.telegramHandle} ↗</a>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <!-- Post-Round Step-by-Step Replay Modal -->
    <div class="replay-backdrop hidden" id="pdkReplayBackdrop" role="dialog" aria-modal="true" aria-label="单局复盘">
      <div class="replay-modal">
        <div class="replay-head">
          <div>
            <h2 id="pdkReplayTitle">第 — 局复盘</h2>
            <div class="replay-meta-tags" id="pdkReplayTags"></div>
          </div>
          <button class="icon-close" id="pdkReplayClose" type="button" title="关闭复盘 (Esc)">×</button>
        </div>

        <div class="replay-stage">
          <div class="replay-hand-row">
            <div class="replay-hand-label">
              <span id="pdkReplayAiLabel">${esc(getOppName())} 手牌</span>
              <span class="tabular" id="pdkReplayAiCount">— 张</span>
            </div>
            <div class="replay-cards" id="pdkReplayAiHand"></div>
          </div>

          <div class="replay-center">
            <div class="replay-step-caption" id="pdkReplayCaption">开局</div>
            <div class="lane-cards" id="pdkReplayPlayedCards"></div>
          </div>

          <div class="replay-hand-row">
            <div class="replay-hand-label">
              <span>我方手牌</span>
              <span class="tabular" id="pdkReplayHumanCount">— 张</span>
            </div>
            <div class="replay-cards" id="pdkReplayHumanHand"></div>
          </div>

          <div class="replay-hand-row" id="pdkReplayDeadBlock">
            <div class="replay-hand-label">
              <span>本局底牌（16 张）</span>
            </div>
            <div class="replay-cards" id="pdkReplayDeadHand"></div>
          </div>
        </div>

        <div class="replay-controls">
          <input class="replay-scrubber" id="pdkReplaySlider" type="range" min="0" max="0" value="0" />
          <div class="replay-btn-row">
            <div class="replay-btns">
              <button class="rctrl" id="pdkReplayFirst" type="button">⏮ 开局</button>
              <button class="rctrl" id="pdkReplayPrev" type="button">◀ 上一步</button>
              <button class="rctrl primary" id="pdkReplayAuto" type="button">▶ 自动播放</button>
              <button class="rctrl" id="pdkReplayNext" type="button">下一步 ▶</button>
              <button class="rctrl" id="pdkReplayLast" type="button">⏭ 终局</button>
            </div>
            <span class="replay-step-counter tabular" id="pdkReplayCounter">0 / 0</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector(`#${id}`);

  let destroyed = false;
  let state = null;
  let selectedIds = new Set();
  let isBusy = false;
  let currentSelection = { valid: false, label: "", reason: "点击/横划选牌", move: null };
  let suggestionsCacheKey = "";
  let cachedSuggestions = [];
  let suggestIdx = 0;
  let showCounter = true;
  let overlayDismissed = false;
  let activeTab = "rounds";

  // Dual-lane live display state
  let laneState = { ai: null, human: null };
  let localRoundSteps = new Map(); // roundNum -> Map<step, concrete_cards>
  let roundSnapshots = new Map(); // roundNum -> replay snapshot fallback from real session data

  // Drag & quick-play state
  let isDragging = false;
  let dragTargetSelect = true;
  let lastTapCardId = null;
  let lastTapTs = 0;

  // Replay modal state
  let replayOpen = false;
  let replayData = null;
  let replayStepIdx = 0;
  let replayTimer = null;

  function onGlobalPointerUp() {
    isDragging = false;
  }
  window.addEventListener("pointerup", onGlobalPointerUp);

  function syncOpponentLabels() {
    const opp = getOppName();
    const oppTier = getOppShortTier();
    const badge = $("pdkOppBadge");
    if (badge) {
      badge.innerHTML = `<span class="opp-name-full">${esc(getOppDisplayName())}</span><span class="opp-name-short">${esc(getOppCompactLabel())}</span>`;
    }
    const laneName = $("pdkAiLaneName");
    if (laneName) laneName.innerHTML = `<span class="ldot"></span>${esc(opp)} 出牌`;
    const duelLabel = $("pdkDuelAiLabel");
    if (duelLabel) duelLabel.innerHTML = `${esc(getOppCompactLabel())}<span class="duel-tier">${esc(oppTier)}</span>`;
    const revealLabel = $("pdkRevealAiLabel");
    if (revealLabel) {
      const remLen = Array.isArray(state?.ai_cards) ? state.ai_cards.length : null;
      revealLabel.textContent =
        remLen !== null ? `${opp} 剩余手牌（${remLen} 张）` : `${opp} 剩余手牌`;
    }
    const replayLabel = $("pdkReplayAiLabel");
    if (replayLabel) replayLabel.textContent = `${opp} 手牌`;

    container.querySelectorAll("#pdkTierSwitcher [data-tier]").forEach((btn) => {
      const isActive = btn.dataset.tier === activeModel?.id;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
  }

  function setConnDot(status) {
    const dot = $("pdkConnDot");
    if (dot) dot.className = `status-dot ${status}`;
  }

  function getSelectedCards() {
    if (!state) return [];
    const list = [];
    for (const c of state.human_cards || []) {
      if (selectedIds.has(c.id)) list.push(c);
    }
    return list;
  }

  function getLocalMustPass() {
    if (!state || state.done || state.current_player !== 0) return false;
    if (typeof state.must_pass === "boolean") {
      // Cross-check locally only if server didn't specify
      return state.must_pass;
    }
    const lastMoveObj = state.last_move?.move || null;
    return checkMustPass(state.human_cards || [], lastMoveObj, state.ai_card_count || 0);
  }

  function getLocalSuggestions() {
    if (!state || state.done || state.current_player !== 0) return [];
    const lm = state.last_move?.move;
    const key = [
      state.session_id,
      state.round_num,
      (state.history || []).length,
      (state.human_cards || []).map((c) => c.id).join(","),
      lm ? `${lm.move_type}:${lm.main_rank}:${lm.length}` : "lead",
      state.ai_card_count,
    ].join("|");
    if (key === suggestionsCacheKey) return cachedSuggestions;

    // 0 ms pure-rule local suggestion generator (no network!)
    const generated = generateSuggestions(
      state.human_cards || [],
      lm || null,
      state.ai_card_count || 0,
      24
    );
    cachedSuggestions = generated;
    suggestionsCacheKey = key;
    return generated;
  }

  function refreshSelectionClasses() {
    const row = $("pdkHandRow");
    if (!row) return;
    row.querySelectorAll(".hand-card").forEach((el) => {
      el.classList.toggle("selected", selectedIds.has(el.dataset.cardId));
    });
  }

  function updateButtons() {
    const myTurn = Boolean(state && !state.done && state.current_player === 0);
    const mustPass = getLocalMustPass();
    const hasSel = selectedIds.size > 0;
    const hasSugs = myTurn && !mustPass && getLocalSuggestions().length > 0;

    const btnPlay = $("pdkBtnPlay");
    btnPlay.disabled = isBusy || !myTurn || !hasSel || !currentSelection.valid;
    btnPlay.textContent = isBusy
      ? "等待回应…"
      : hasSel
        ? `出牌 (${selectedIds.size})`
        : "出牌";
    $("pdkBtnSuggest").disabled = isBusy || !myTurn || mustPass || !hasSugs;
    $("pdkBtnClear").disabled = isBusy || !myTurn || !hasSel;
    $("pdkBtnPass").disabled = isBusy || !myTurn || !mustPass;
  }

  /**
   * 0 ms pure-JS local move validation — ZERO network calls on click/drag!
   */
  function updateValidatorLocal() {
    const bar = $("pdkValidator");
    if (!state) {
      bar.className = "validator-pill";
      bar.textContent = "正在连接对手…";
      currentSelection = { valid: false, label: "", reason: "", move: null };
      updateButtons();
      return;
    }
    if (state.done) {
      bar.className = "validator-pill";
      bar.textContent = "本局已结束，可查看复盘或进入下一局";
      currentSelection = { valid: false, label: "", reason: "", move: null };
      updateButtons();
      return;
    }
    if (isBusy) {
      bar.className = "validator-pill";
      bar.textContent = `${getOppName()} 思考中…`;
      currentSelection = { valid: false, label: "", reason: "", move: null };
      updateButtons();
      return;
    }
    if (state.current_player !== 0) {
      bar.className = "validator-pill";
      bar.textContent = `${getOppName()} 思考中…`;
      currentSelection = { valid: false, label: "", reason: "", move: null };
      updateButtons();
      return;
    }
    if (getLocalMustPass()) {
      bar.className = "validator-pill invalid";
      bar.textContent = "当前无牌可管，请点击「要不起」";
      currentSelection = { valid: false, label: "", reason: "无牌可管", move: null };
      updateButtons();
      return;
    }

    const sel = getSelectedCards();
    if (sel.length === 0) {
      bar.className = "validator-pill";
      bar.textContent = "点击/横划选牌 · 双击快出 · 右键清空";
      currentSelection = { valid: false, label: "", reason: "", move: null };
      updateButtons();
      return;
    }

    const lm = state.last_move?.move || null;
    const res = validateLocalSelection(sel, state.human_cards || [], lm, state.ai_card_count || 0);
    currentSelection = res;

    if (res.valid) {
      bar.className = "validator-pill valid";
      bar.textContent = `✓ 可出：${res.label}`;
    } else {
      bar.className = "validator-pill invalid";
      bar.textContent = res.reason || "所选牌型不合法";
    }
    updateButtons();
  }

  function renderTopStrip() {
    if (!state) return;
    const total = state.total_rounds || 18;
    $("pdkRoundChip").textContent = `第 ${state.round_num} / ${total} 局`;

    const byRound = new Map();
    for (const r of state.round_results || []) byRound.set(r.round, r);

    const dots = [];
    for (let i = 1; i <= total; i++) {
      const r = byRound.get(i);
      if (r) {
        const cls = r.winner === 0 ? "win" : "lose";
        dots.push(
          `<button type="button" class="rdot ${cls}" data-replay-round="${i}" title="第 ${i} 局 · 点击复盘"></button>`
        );
      } else if (i === state.round_num) {
        dots.push(`<span class="rdot current" title="当前第 ${i} 局"></span>`);
      } else {
        dots.push(`<span class="rdot" title="第 ${i} 局"></span>`);
      }
    }
    const root = $("pdkRoundDots");
    root.innerHTML = dots.join("");
    root.querySelectorAll("[data-replay-round]").forEach((btn) => {
      btn.addEventListener("click", () => openReplay(Number(btn.dataset.replayRound)));
    });
  }

  function renderCounter() {
    const strip = $("pdkCounterStrip");
    strip.classList.toggle("hidden", !showCounter);
    if (!showCounter || !state) return;

    let counts = state.public_unseen_counts;
    if (!counts) {
      // Fallback: compute unseen locally from full deck minus human hand
      counts = DECK_COUNTS.slice();
      for (const c of state.human_cards || []) counts[c.rank] = Math.max(0, counts[c.rank] - 1);
    }

    let html = `<span class="counter-label">未见牌</span>`;
    for (let r = 12; r >= 0; r--) {
      const c = Number(counts[r] || 0);
      const cls = c === 0 ? "zero" : r >= 11 ? "hot" : "";
      html += `<div class="ccell ${cls}"><span class="cr">${RANK_NAMES[r]}</span><span class="cc">${c}</span></div>`;
    }
    strip.innerHTML = html;
  }

  function renderOpponent() {
    if (!state) return;
    const aiTurn = !state.done && (state.current_player === 1 || isBusy);
    $("pdkOppBadge").classList.toggle("active-turn", aiTurn);
    $("pdkOppLead").classList.toggle("hidden", state.first_player !== 1);
    $("pdkOppCount").textContent = `剩余 ${state.ai_card_count} 张`;
    $("pdkSingletonAlert").classList.toggle(
      "hidden",
      state.done || !(state.opp_singleton_alert || state.ai_card_count === 1)
    );

    const row = $("pdkOppCards");
    row.innerHTML = "";
    if (state.done && Array.isArray(state.ai_cards)) {
      if (state.ai_cards.length === 0) {
        row.innerHTML = `<span class="count-pill" style="color:var(--gold-hi);font-weight:700;">已出完手牌</span>`;
      } else {
        for (const c of sortCardsDesc(state.ai_cards.map((x, i) => normalizeCard(x, i)))) {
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

  function renderSingleLane(laneEl, badgesEl, contentEl, entry, isLastLead, animClass, emptyText) {
    laneEl.classList.toggle("is-last-lead", Boolean(isLastLead));
    laneEl.classList.toggle("is-thinking", Boolean(entry?.thinking));
    badgesEl.innerHTML = "";
    contentEl.innerHTML = "";

    if (!entry) {
      contentEl.innerHTML = `<span class="lane-placeholder">${esc(emptyText)}</span>`;
      return;
    }

    if (entry.thinking) {
      contentEl.innerHTML = `
        <div class="thinking-pill">
          <span>${esc(getOppName())} 思考中</span>
          <span class="tdots" aria-hidden="true"><i></i><i></i><i></i></span>
        </div>
      `;
      return;
    }

    if (entry.isPass) {
      badgesEl.innerHTML = `<span class="tbadge pass">要不起</span>`;
      const settleText =
        entry.bombSettledTo !== null && entry.bombSettledTo !== undefined
          ? `要不起 · 💣 ${entry.bombSettledTo === 0 ? "我方" : getOppName()} +10`
          : "要不起";
      contentEl.innerHTML = `<div class="lane-pass-stamp${entry.bombSettledTo !== null && entry.bombSettledTo !== undefined ? " bomb-settle" : ""}">${esc(settleText)}</div>`;
      return;
    }

    const isBomb = entry.moveType === MoveType.BOMB;
    badgesEl.innerHTML =
      `<span class="tbadge${isBomb ? " bomb" : ""}">${isBomb ? `💣 ${esc(entry.label)} (+10)` : esc(entry.label)}</span>` +
      (entry.isTail ? `<span class="tbadge tail">甩尾</span>` : "");

    const wrap = document.createElement("div");
    wrap.className = `lane-cards${entry.animate ? ` ${animClass}` : ""}`;
    for (const c of sortCardsDesc(entry.cards || [])) {
      wrap.appendChild(createCardEl(c, "table-card"));
    }
    contentEl.appendChild(wrap);
  }

  function renderDualStage() {
    if (!state) return;
    const ts = $("pdkTurnStatus");
    if (state.done) {
      ts.textContent = state.winner === 0 ? "本局结束 · 我方获胜" : `本局结束 · ${getOppName()} 获胜`;
      ts.className = "turn-pill";
    } else if (isBusy || state.current_player !== 0) {
      ts.textContent = `${getOppName()} 思考中…`;
      ts.className = "turn-pill";
    } else if (state.last_move) {
      ts.textContent = "轮到你压牌（有牌必管）";
      ts.className = "turn-pill my-turn";
    } else {
      ts.textContent = "轮到你自由领出";
      ts.className = "turn-pill my-turn";
    }

    const bp = $("pdkBombPending");
    if (!state.done && state.trick_bomb_player !== null && state.trick_bomb_player !== undefined) {
      const who = state.trick_bomb_player === 0 ? "我方" : getOppName();
      bp.textContent = `💣 炸弹 +10 待结算（${who}）`;
      bp.classList.remove("hidden");
    } else {
      bp.classList.add("hidden");
    }

    const leadPlayer = state.last_move ? state.last_move.player : null;
    const emptyAi = state.done ? "本局已结束" : state.current_player === 1 ? "等待出牌" : "暂未出牌";
    const emptyMe = state.done ? "本局已结束" : state.last_move ? "请选择压牌" : "自由领出";

    renderSingleLane(
      $("pdkAiLane"),
      $("pdkAiLaneBadges"),
      $("pdkAiLaneContent"),
      laneState.ai,
      leadPlayer === 1 && !state.done,
      "anim-ai",
      emptyAi
    );
    renderSingleLane(
      $("pdkHumanLane"),
      $("pdkHumanLaneBadges"),
      $("pdkHumanLaneContent"),
      laneState.human,
      leadPlayer === 0 && !state.done && !isBusy,
      "anim-human",
      emptyMe
    );

    // Clear one-shot animation flag after rendering
    if (laneState.ai) laneState.ai.animate = false;
    if (laneState.human) laneState.human.animate = false;
  }

  function computeHandOverlap(count) {
    const isNarrow = window.innerWidth <= 720;
    if (isNarrow) {
      if (count >= 16) return -31;
      if (count >= 14) return -30;
      if (count >= 11) return -25;
      if (count >= 8) return -18;
      return -10;
    }
    return count >= 15 ? -26 : count >= 12 ? -22 : count >= 9 ? -16 : count >= 6 ? -10 : -4;
  }

  function renderHumanHand() {
    if (!state) return;
    $("pdkHumanBadge").classList.toggle("active-turn", !state.done && state.current_player === 0 && !isBusy);
    $("pdkHumanLead").classList.toggle("hidden", state.first_player !== 0);
    const cards = sortCardsDesc((state.human_cards || []).map((c, i) => normalizeCard(c, i)));
    $("pdkHumanCount").textContent = `${cards.length} 张`;

    const validIds = new Set(cards.map((c) => c.id));
    for (const id of Array.from(selectedIds)) {
      if (!validIds.has(id)) selectedIds.delete(id);
    }

    const row = $("pdkHandRow");
    const ov = computeHandOverlap(cards.length);
    row.style.setProperty("--hand-overlap", `${ov}px`);
    row.style.setProperty("--hand-overlap-sm", `${ov}px`);
    row.innerHTML = "";

    for (const card of cards) {
      const el = createCardEl(card, "hand-card");
      if (selectedIds.has(card.id)) el.classList.add("selected");

      el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || isBusy || !state || state.done || state.current_player !== 0) return;
        e.preventDefault();
        sound.unlock();
        isDragging = true;
        const now = performance.now();
        const isDoubleTap = lastTapCardId === card.id && now - lastTapTs < 340;
        lastTapCardId = card.id;
        lastTapTs = now;

        // Double-click quick play for legal single (or legal pair if already matching same rank!)
        if (isDoubleTap && !getLocalMustPass()) {
          isDragging = false;
          const lm = state.last_move?.move || null;
          // Try pair first if player had two same-rank cards selected or lastMove is pair
          const sameRank = cards.filter((c) => c.rank === card.rank);
          let quickSel = [card];
          if (lm?.move_type === MoveType.PAIR && sameRank.length >= 2) {
            quickSel = sameRank.slice(0, 2);
          } else {
            const pairTry = sameRank.length >= 2 ? sameRank.slice(0, 2) : null;
            const singleCheck = validateLocalSelection([card], cards, lm, state.ai_card_count || 0);
            if (!singleCheck.valid && pairTry) {
              const pairCheck = validateLocalSelection(pairTry, cards, lm, state.ai_card_count || 0);
              if (pairCheck.valid) quickSel = pairTry;
            }
          }
          const check = validateLocalSelection(quickSel, cards, lm, state.ai_card_count || 0);
          if (check.valid) {
            selectedIds = new Set(quickSel.map((c) => c.id));
            refreshSelectionClasses();
            updateValidatorLocal();
            submitMove(false);
            return;
          }
        }

        dragTargetSelect = !selectedIds.has(card.id);
        if (dragTargetSelect) selectedIds.add(card.id);
        else selectedIds.delete(card.id);
        sound.click();
        refreshSelectionClasses();
        updateValidatorLocal();
      });

      el.addEventListener("pointerenter", () => {
        if (!isDragging || isBusy || !state || state.done || state.current_player !== 0) return;
        const already = selectedIds.has(card.id);
        if (dragTargetSelect !== already) {
          if (dragTargetSelect) selectedIds.add(card.id);
          else selectedIds.delete(card.id);
          sound.click();
          refreshSelectionClasses();
          updateValidatorLocal();
        }
      });

      row.appendChild(el);
    }
  }

  function renderSidebar() {
    if (!state) return;
    const results = state.round_results || [];
    const cum = state.cumulative_scores || [0, 0];
    const bombs = state.bomb_scores || [0, 0];
    const total = state.total_rounds || 18;
    let wins = 0;
    let losses = 0;
    for (const r of results) {
      if (r.winner === 0) wins++;
      else losses++;
    }

    $("pdkMatchProgress").textContent = `${results.length} / ${total} 局`;
    const meEl = $("pdkScoreMe");
    const aiEl = $("pdkScoreAi");
    meEl.textContent = formatSigned(cum[0]);
    aiEl.textContent = formatSigned(cum[1]);
    meEl.className = `duel-val ${cum[0] > 0 ? "score-pos" : cum[0] < 0 ? "score-neg" : ""}`;
    aiEl.className = `duel-val ${cum[1] > 0 ? "score-pos" : cum[1] < 0 ? "score-neg" : ""}`;

    $("pdkWLSummary").textContent = `胜 ${wins} · 负 ${losses}`;
    $("pdkBombSummary").textContent = `本局炸弹 ${formatSigned(bombs[0])}`;
    $("pdkCurveEnd").textContent = formatSigned(cum[0]);
    $("pdkCurveEnd").className = `tabular ${cum[0] > 0 ? "score-pos" : cum[0] < 0 ? "score-neg" : ""}`;

    const sparkWrap = $("pdkSparklineWrap");
    sparkWrap.innerHTML = buildSparklineSvg(results, total);
    sparkWrap.querySelectorAll("[data-replay-round]").forEach((dot) => {
      dot.addEventListener("click", () => openReplay(Number(dot.getAttribute("data-replay-round"))));
    });

    $("pdkMoveBadge").textContent = String((state.history || []).length);

    // 18-round clickable ledger
    const rPanel = $("pdkPanelRounds");
    if (results.length === 0) {
      rPanel.innerHTML = `<div class="empty-note">每局结算后自动记录胜负、全关、保本与净分，点击任一局可逐步复盘。</div>`;
    } else {
      rPanel.innerHTML = results
        .slice()
        .reverse()
        .map((r) => {
          const od = r.outcome_detail || {};
          const myScore = Number((r.final_scores || [0, 0])[0] || 0);
          const win = r.winner === 0;
          const tags = [`<span class="rtag ${win ? "win" : "lose"}">${win ? "胜" : "负"}</span>`];
          if (od.is_full_guan) tags.push(`<span class="rtag lose">全关</span>`);
          else if (od.is_reverse_guan) tags.push(`<span class="rtag lose">反关</span>`);
          else if (od.is_safe_one) tags.push(`<span class="rtag win">保本</span>`);
          if (od.bomb_scores && od.bomb_scores[0] !== 0) {
            tags.push(`<span class="rtag">炸 ${formatSigned(od.bomb_scores[0])}</span>`);
          }
          const scoreCls = myScore > 0 ? "score-pos" : myScore < 0 ? "score-neg" : "";
          return `
            <button type="button" class="rrow" data-replay-round="${r.round}">
              <div class="rrow-left">
                <div class="rrow-title">
                  第 ${r.round} 局
                  <span class="rrow-first">${r.first_player === 0 ? "我先" : `${esc(getOppName())}先`}</span>
                </div>
                <div class="rrow-tags">${tags.join("")}</div>
              </div>
              <div class="rrow-right">
                <span class="rrow-score ${scoreCls}">${formatSigned(myScore)}</span>
                <span class="rrow-replay">复盘 ›</span>
              </div>
            </button>
          `;
        })
        .join("");

      rPanel.querySelectorAll("[data-replay-round]").forEach((row) => {
        row.addEventListener("click", () => openReplay(Number(row.dataset.replayRound)));
      });
    }

    // Current round move log (strictly clean — zero internal metrics/tags)
    const mPanel = $("pdkPanelMoves");
    const hist = state.history || [];
    if (hist.length === 0) {
      mPanel.innerHTML = `<div class="empty-note">本局尚未出牌。</div>`;
    } else {
      mPanel.innerHTML = hist
        .slice()
        .reverse()
        .map((h) => {
          const whoCls = h.player === 0 ? "human" : "ai";
          const who = h.player === 0 ? "我方" : getOppName();
          const rem = (h.hand_sizes_after || [0, 0])[h.player];
          const bNote =
            h.bomb_settled_to !== null && h.bomb_settled_to !== undefined
              ? ` · 💣 ${h.bomb_settled_to === 0 ? "我方" : getOppName()} +10`
              : "";
          return `
            <div class="mrow ${whoCls}">
              <div class="mrow-top">
                <span class="mrow-who">#${(h.step ?? 0) + 1} ${esc(who)}</span>
                <span class="tabular">余 ${rem} 张</span>
              </div>
              <div>${esc(h.label)}${esc(bNote)}</div>
            </div>
          `;
        })
        .join("");
    }
  }

  function renderSettlement() {
    const ov = $("pdkSettlement");
    const reopen = $("pdkBtnReopenSettle");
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
    const titleEl = $("pdkSettleTitle");
    if (state.match_finished) {
      const cumMe = (state.cumulative_scores || [0, 0])[0];
      titleEl.textContent =
        cumMe > 0 ? "整场 18 局胜利！" : cumMe < 0 ? "整场 18 局惜败" : "整场 18 局平局";
      titleEl.className = cumMe >= 0 ? "win" : "lose";
    } else {
      titleEl.textContent = isWin ? "本局胜利" : "本局惜败";
      titleEl.className = isWin ? "win" : "lose";
    }

    const tags = [];
    if (od.is_full_guan) tags.push(`<span class="otag red">${isWin ? "全关对手 ×2" : "被全关 ×2"}</span>`);
    else if (od.is_reverse_guan) tags.push(`<span class="otag red">${isWin ? "反关对手 ×2" : "被反关 ×2"}</span>`);
    else if (od.is_safe_one) tags.push(`<span class="otag win">剩 1 张保本</span>`);
    if (od.bomb_scores && od.bomb_scores[0] !== 0) {
      tags.push(`<span class="otag">💣 炸弹 ${formatSigned(od.bomb_scores[0])}</span>`);
    }
    tags.push(`<span class="otag">共 ${od.total_steps} 手</span>`);
    $("pdkSettleTags").innerHTML = tags.join("");

    const clsOf = (v) => (v > 0 ? "score-pos" : v < 0 ? "score-neg" : "");
    const cardMe = (od.card_scores || [0, 0])[0];
    const bombMe = (od.bomb_scores || [0, 0])[0];
    const netMe = (od.final_scores || [0, 0])[0];
    const cumMe = (state.cumulative_scores || [0, 0])[0];

    $("pdkSettleScores").innerHTML = `
      <div class="sbox"><span class="lbl">基础牌分</span><span class="val ${clsOf(cardMe)}">${formatSigned(cardMe)}</span></div>
      <div class="sbox"><span class="lbl">炸弹分</span><span class="val ${clsOf(bombMe)}">${formatSigned(bombMe)}</span></div>
      <div class="sbox"><span class="lbl">本局净分</span><span class="val ${clsOf(netMe)}">${formatSigned(netMe)}</span></div>
      <div class="sbox"><span class="lbl">18 局累计</span><span class="val ${clsOf(cumMe)}">${formatSigned(cumMe)}</span></div>
    `;

    const aiRem = (state.ai_cards || []).map((x, i) => normalizeCard(x, i));
    $("pdkRevealAiLabel").textContent = `${getOppName()} 剩余手牌（${aiRem.length} 张）`;
    const aiRow = $("pdkRevealAiCards");
    aiRow.innerHTML = "";
    if (aiRem.length === 0) {
      aiRow.innerHTML = `<span class="count-pill">无剩余（先出完）</span>`;
    } else {
      for (const c of sortCardsDesc(aiRem)) aiRow.appendChild(createCardEl(c, "mini-card"));
    }

    const deadRow = $("pdkRevealDeadCards");
    deadRow.innerHTML = "";
    for (const c of sortCardsDesc((state.dead_pile || []).map((x, i) => normalizeCard(x, i)))) {
      deadRow.appendChild(createCardEl(c, "mini-card"));
    }

    $("pdkBtnNextRound").textContent = state.match_finished
      ? "新开 18 局"
      : `下一局 (${state.round_num + 1}/${state.total_rounds || 18})`;
  }

  function recordStepCards(roundNum, stepIdx, cards) {
    if (!cards || cards.length === 0) return;
    if (!localRoundSteps.has(roundNum)) localRoundSteps.set(roundNum, new Map());
    localRoundSteps.get(roundNum).set(
      stepIdx,
      cards.map((c, i) => normalizeCard(c, i)).filter(Boolean)
    );
  }

  function saveRoundSnapshotIfDone(s) {
    if (!s || !s.done) return;
    const rMap = localRoundSteps.get(s.round_num) || new Map();
    const steps = (s.history || []).map((h) => ({
      step: h.step,
      player: h.player,
      move_type: h.move_type,
      label: h.label,
      hand_sizes_after: h.hand_sizes_after,
      bomb_settled_to: h.bomb_settled_to ?? null,
      concrete_cards: (h.concrete_cards || rMap.get(h.step) || [])
        .map((c, i) => normalizeCard(c, i))
        .filter(Boolean),
    }));
    roundSnapshots.set(s.round_num, {
      round: s.round_num,
      first_player: s.first_player,
      winner: s.winner,
      final_scores: s.outcome_detail?.final_scores || [0, 0],
      outcome_detail: s.outcome_detail,
      dead_pile: (s.dead_pile || []).map((c, i) => normalizeCard(c, i)).filter(Boolean),
      final_hands: [
        (s.human_cards || []).map((c, i) => normalizeCard(c, i)).filter(Boolean),
        (s.ai_cards || []).map((c, i) => normalizeCard(c, i)).filter(Boolean),
      ],
      history: steps,
    });
  }

  function buildLaneEntryFromHistory(h, roundNum) {
    if (!h) return null;
    if (h.move_type === MoveType.PASS) {
      return {
        isPass: true,
        label: "要不起",
        bombSettledTo: h.bomb_settled_to ?? null,
        animate: false,
      };
    }
    const rMap = localRoundSteps.get(roundNum);
    const rawCards = h.concrete_cards || (rMap && rMap.get(h.step)) || [];
    const cards = rawCards.map((c, i) => normalizeCard(c, i)).filter(Boolean);
    return {
      isPass: false,
      moveType: h.move_type,
      label: h.label || "",
      isTail: Boolean(h.is_tail),
      cards,
      animate: false,
    };
  }

  function syncLanesFromState(prev, next, animateNewAi = false) {
    const hist = next.history || [];
    const prevLen = prev && prev.round_num === next.round_num ? (prev.history || []).length : 0;

    if (hist.length === 0) {
      laneState = { ai: null, human: null };
      return;
    }

    // Store concrete cards from history items & last_move
    for (const h of hist) {
      if (Array.isArray(h.concrete_cards) && h.concrete_cards.length > 0) {
        recordStepCards(next.round_num, h.step, h.concrete_cards);
      }
    }
    if (next.last_move && Array.isArray(next.last_move.concrete_cards)) {
      const lm = next.last_move;
      // Match to most recent non-pass step by lm.player
      for (let i = hist.length - 1; i >= 0; i--) {
        if (hist[i].player === lm.player && hist[i].move_type !== MoveType.PASS) {
          recordStepCards(next.round_num, hist[i].step, lm.concrete_cards);
          break;
        }
      }
    }

    // Fresh round load or switch
    if (!prev || prev.round_num !== next.round_num) {
      laneState = { ai: null, human: null };
      const lastHuman = [...hist].reverse().find((h) => h.player === 0) || null;
      const lastAi = [...hist].reverse().find((h) => h.player === 1) || null;
      if (lastHuman) laneState.human = buildLaneEntryFromHistory(lastHuman, next.round_num);
      if (lastAi) laneState.ai = buildLaneEntryFromHistory(lastAi, next.round_num);
    } else {
      const appended = hist.slice(prevLen);
      for (const h of appended) {
        const entry = buildLaneEntryFromHistory(h, next.round_num);
        if (h.player === 0) {
          // Keep optimistic cards if server didn't send concrete_cards on history
          if (!entry.isPass && entry.cards.length === 0 && laneState.human && !laneState.human.isPass) {
            laneState.human = { ...laneState.human, label: entry.label || laneState.human.label, animate: false };
          } else {
            laneState.human = entry;
          }
        } else {
          entry.animate = animateNewAi && !entry.isPass;
          laneState.ai = entry;
        }
      }
    }

    // Ensure authoritative last_move always matches its lane
    if (next.last_move) {
      const lm = next.last_move;
      const mv = lm.move || {};
      const laneKey = lm.player === 0 ? "human" : "ai";
      const existing = laneState[laneKey];
      const wasAnim = Boolean(existing?.animate);
      laneState[laneKey] = {
        isPass: false,
        moveType: mv.move_type,
        label: lm.label || formatMove(mv),
        isTail: Boolean(mv.is_tail),
        cards: (lm.concrete_cards || []).map((c, i) => normalizeCard(c, i)).filter(Boolean),
        animate: wasAnim,
      };
    }
  }

  function applyState(next, { prevState = null, animateNewAi = false, playDiffAudio = false } = {}) {
    const prevLen = prevState && prevState.round_num === next.round_num ? (prevState.history || []).length : 0;
    state = next;
    selectedIds.clear();
    suggestIdx = 0;
    suggestionsCacheKey = "";
    overlayDismissed = false;

    if (prevState && prevState.round_num !== next.round_num) {
      laneState = { ai: null, human: null };
    }
    syncLanesFromState(prevState, next, animateNewAi);
    saveRoundSnapshotIfDone(next);

    if (playDiffAudio && prevState) {
      const appended = (next.history || []).slice(prevLen);
      const aiMove = [...appended].reverse().find((h) => h.player === 1);
      if (next.done) {
        if (next.winner === 0) sound.win();
        else sound.lose();
      } else if (aiMove) {
        if (aiMove.move_type === MoveType.BOMB) sound.bomb();
        else if (aiMove.move_type === MoveType.PASS) sound.pass();
        else sound.slide();
      }
    }

    setConnDot("online");
    renderTopStrip();
    renderCounter();
    renderOpponent();
    renderDualStage();
    renderHumanHand();
    renderSidebar();
    renderSettlement();
    updateValidatorLocal();
  }

  async function startNewMatch(overrideTier = null, { announceSwitch = false } = {}) {
    if (overrideTier) {
      activeModel = getModelByTier(gameMeta, overrideTier);
    }
    const reqId = ++matchReqSeq;
    const targetTier = activeModel?.id || "master";
    syncOpponentLabels();
    if (typeof onModelChange === "function") onModelChange(activeModel);

    isBusy = true;
    localRoundSteps.clear();
    roundSnapshots.clear();
    laneState = { ai: null, human: null };
    selectedIds.clear();
    overlayDismissed = false;
    $("pdkSettlement")?.classList.add("hidden");
    $("pdkBtnReopenSettle")?.classList.add("hidden");
    updateButtons();
    $("pdkTurnStatus").textContent = `正在连接 ${getOppDisplayName()}…`;
    try {
      const data = await api.newMatch(targetTier);
      if (destroyed || reqId !== matchReqSeq) return;
      isBusy = false;
      applyState(data);
      if (announceSwitch) {
        showToast(`已切换对手：${activeModel.dex} ${getOppDisplayName()}`, false, 2000);
      }
    } catch (err) {
      if (destroyed || reqId !== matchReqSeq) return;
      isBusy = false;
      setConnDot("offline");
      $("pdkTurnStatus").textContent = "暂时无法连接对手";
      showToast(err.message || "开局失败，请稍后重试", true);
      updateValidatorLocal();
    }
  }

  function switchModelTier(tierId) {
    const nextModel = getModelByTier(gameMeta, tierId);
    if (!nextModel || nextModel.id === activeModel?.id) return;
    if (replayOpen) closeReplay();
    activeModel = nextModel;
    const nextHash = `#/play/paodekuai?tier=${encodeURIComponent(activeModel.id)}`;
    if (window.location.hash !== nextHash) {
      history.replaceState(null, "", nextHash);
    }
    syncOpponentLabels();
    if (typeof onModelChange === "function") onModelChange(activeModel);
    startNewMatch(activeModel.id, { announceSwitch: true });
  }

  /**
   * Optimistic instant card play!
   * Cards fly immediately into the player's dedicated play lane at 0 ms,
   * while a single POST /public/match/{sid}/play fetches the AI opponent's response.
   */
  async function submitMove(passTurn) {
    if (!state || isBusy || state.done || state.current_player !== 0) return;

    const selCards = passTurn ? [] : getSelectedCards();
    if (!passTurn && selCards.length === 0) return;
    if (!passTurn && !currentSelection.valid) {
      showToast(currentSelection.reason || "所选牌型不合法", true, 1800);
      return;
    }

    const pairs = passTurn ? [] : selCards.map((c) => [c.rank, c.suit]);
    const prevState = state;
    const prevSelected = new Set(selectedIds);
    const prevLane = {
      ai: laneState.ai ? { ...laneState.ai } : null,
      human: laneState.human ? { ...laneState.human } : null,
    };
    const predictedMove = currentSelection.move;
    const predictedLabel = currentSelection.label;
    const predictedStepIdx = (prevState.history || []).length;

    // 1. Optimistic immediate visual & audio feedback at 0 ms
    isBusy = true;
    const remainingHand = passTurn
      ? (prevState.human_cards || []).slice()
      : (prevState.human_cards || []).filter((c) => !prevSelected.has(c.id));

    if (passTurn) {
      sound.pass();
      laneState.human = {
        isPass: true,
        label: "要不起",
        bombSettledTo: null,
        animate: false,
      };
    } else {
      if (predictedMove?.move_type === MoveType.BOMB) sound.bomb();
      else sound.slide();
      recordStepCards(prevState.round_num, predictedStepIdx, selCards);
      laneState.human = {
        isPass: false,
        moveType: predictedMove?.move_type ?? MoveType.SINGLE,
        label: predictedLabel,
        isTail: Boolean(predictedMove?.is_tail),
        cards: selCards,
        animate: true,
      };
    }

    const willEmptyHand = !passTurn && remainingHand.length === 0;
    if (!willEmptyHand) {
      laneState.ai = { thinking: true };
    }

    state = {
      ...prevState,
      human_cards: remainingHand,
      current_player: willEmptyHand ? 0 : 1,
    };
    selectedIds.clear();

    renderHumanHand();
    renderDualStage();
    renderOpponent();
    updateValidatorLocal();

    const reqId = matchReqSeq;
    // 2. Submit single move request
    try {
      const next = await api.play(prevState.session_id, pairs, passTurn);
      if (destroyed || reqId !== matchReqSeq) return;
      isBusy = false;
      applyState(next, {
        prevState,
        animateNewAi: !willEmptyHand,
        playDiffAudio: true,
      });
    } catch (err) {
      if (destroyed || reqId !== matchReqSeq) return;
      // Clean rollback on failure
      isBusy = false;
      state = prevState;
      selectedIds = prevSelected;
      laneState = prevLane;
      renderHumanHand();
      renderDualStage();
      renderOpponent();
      updateValidatorLocal();
      showToast(err.message || "出牌失败，已恢复手牌", true);
    }
  }

  async function goNextRound() {
    if (!state || isBusy) return;
    if (state.match_finished) {
      await startNewMatch();
      return;
    }
    isBusy = true;
    laneState = { ai: null, human: null };
    updateButtons();
    $("pdkTurnStatus").textContent = "正在开启下一局…";
    const reqId = matchReqSeq;
    try {
      const next = await api.nextRound(state.session_id);
      if (destroyed || reqId !== matchReqSeq) return;
      isBusy = false;
      applyState(next);
    } catch (err) {
      if (destroyed || reqId !== matchReqSeq) return;
      isBusy = false;
      updateValidatorLocal();
      showToast(err.message || "开启下一局失败", true);
    }
  }

  function cycleSuggestion() {
    if (!state || isBusy || state.done || state.current_player !== 0) return;
    if (getLocalMustPass()) {
      showToast("当前没有可压牌型");
      return;
    }
    const list = getLocalSuggestions();
    if (list.length === 0) {
      showToast("当前没有可压牌型");
      return;
    }
    const pick = list[suggestIdx % list.length];
    suggestIdx += 1;
    selectedIds = new Set(pick.card_ids);
    sound.click();
    refreshSelectionClasses();
    updateValidatorLocal();
  }

  function switchTab(tab) {
    activeTab = tab;
    $("pdkTabRounds").classList.toggle("active", tab === "rounds");
    $("pdkTabMoves").classList.toggle("active", tab === "moves");
    $("pdkTabRounds").setAttribute("aria-selected", String(tab === "rounds"));
    $("pdkTabMoves").setAttribute("aria-selected", String(tab === "moves"));
    $("pdkPanelRounds").classList.toggle("hidden", tab !== "rounds");
    $("pdkPanelMoves").classList.toggle("hidden", tab !== "moves");
  }

  // ---- Post-Round Step-by-Step Replay Modal ----
  function stopReplayAuto() {
    if (replayTimer) {
      clearInterval(replayTimer);
      replayTimer = null;
    }
    const btn = $("pdkReplayAuto");
    if (btn) btn.textContent = "▶ 自动播放";
  }

  function closeReplay() {
    stopReplayAuto();
    replayOpen = false;
    replayData = null;
    $("pdkReplayBackdrop").classList.add("hidden");
  }

  function normalizeReplayPayload(raw, fallbackRound) {
    const history = (raw.history || raw.steps || raw.moves || []).map((h, idx) => ({
      step: h.step ?? idx,
      player: h.player ?? 0,
      move_type: h.move_type ?? (h.move ? h.move.move_type : 0),
      label: h.label || (h.move ? formatMove(h.move) : ""),
      hand_sizes_after: h.hand_sizes_after || null,
      bomb_settled_to: h.bomb_settled_to ?? null,
      concrete_cards: (h.concrete_cards || h.cards_concrete || [])
        .map((c, i) => normalizeCard(c, i))
        .filter(Boolean),
      card_counts: Array.isArray(h.cards) && h.cards.length === 13 ? h.cards : null,
    }));

    const deadPile = (raw.dead_pile || raw.dead_cards || [])
      .map((c, i) => normalizeCard(c, i))
      .filter(Boolean);

    let initialHands = null;
    if (Array.isArray(raw.initial_hands) && raw.initial_hands.length === 2) {
      initialHands = raw.initial_hands.map((h, p) => {
        if (Array.isArray(h) && h.length === 13 && typeof h[0] === "number") {
          return countsToCards(h, `ih${p}`);
        }
        return (h || []).map((c, i) => normalizeCard(c, i)).filter(Boolean);
      });
    } else if (Array.isArray(raw.final_hands) && raw.final_hands.length === 2) {
      // Reconstruct exact initial hands from final remaining + played cards
      const played0 = [];
      const played1 = [];
      for (const st of history) {
        const list =
          st.concrete_cards.length > 0
            ? st.concrete_cards
            : st.card_counts
              ? countsToCards(st.card_counts, `st${st.step}`)
              : [];
        if (st.player === 0) played0.push(...list);
        else played1.push(...list);
      }
      initialHands = [
        sortCardsDesc([...raw.final_hands[0], ...played0]),
        sortCardsDesc([...raw.final_hands[1], ...played1]),
      ];
    }

    const roundResult = (state?.round_results || []).find((r) => r.round === fallbackRound);
    return {
      round: raw.round || fallbackRound,
      first_player: raw.first_player ?? roundResult?.first_player ?? 0,
      winner: raw.winner ?? roundResult?.winner ?? 0,
      final_scores: raw.final_scores || raw.outcome_detail?.final_scores || roundResult?.final_scores || [0, 0],
      outcome_detail: raw.outcome_detail || roundResult?.outcome_detail || null,
      dead_pile: deadPile,
      initial_hands: initialHands,
      history,
    };
  }

  function renderReplayStep() {
    if (!replayData) return;
    const total = replayData.history.length;
    replayStepIdx = Math.max(0, Math.min(replayStepIdx, total));

    $("pdkReplayTitle").textContent = `第 ${replayData.round} 局复盘`;
    const od = replayData.outcome_detail || {};
    const myNet = Number((replayData.final_scores || [0, 0])[0] || 0);
    const tags = [
      `<span class="otag ${replayData.winner === 0 ? "win" : "red"}">${replayData.winner === 0 ? "我方胜" : `${esc(getOppName())}胜`}</span>`,
      `<span class="otag">${replayData.first_player === 0 ? "我方先手" : `${esc(getOppName())}先手`}</span>`,
      `<span class="otag">净分 ${formatSigned(myNet)}</span>`,
    ];
    if (od.is_full_guan) tags.push(`<span class="otag red">全关 ×2</span>`);
    else if (od.is_reverse_guan) tags.push(`<span class="otag red">反关 ×2</span>`);
    else if (od.is_safe_one) tags.push(`<span class="otag win">剩 1 保本</span>`);
    $("pdkReplayTags").innerHTML = tags.join("");

    const slider = $("pdkReplaySlider");
    slider.max = String(total);
    slider.value = String(replayStepIdx);
    $("pdkReplayCounter").textContent = `${replayStepIdx} / ${total}`;

    $("pdkReplayFirst").disabled = replayStepIdx === 0;
    $("pdkReplayPrev").disabled = replayStepIdx === 0;
    $("pdkReplayNext").disabled = replayStepIdx === total;
    $("pdkReplayLast").disabled = replayStepIdx === total;

    // Compute remaining hands at replayStepIdx
    const playedWrap = $("pdkReplayPlayedCards");
    playedWrap.innerHTML = "";
    const captionEl = $("pdkReplayCaption");

    let hands = replayData.initial_hands
      ? [replayData.initial_hands[0].slice(), replayData.initial_hands[1].slice()]
      : null;

    if (replayStepIdx === 0) {
      captionEl.textContent = `开局发牌 · ${replayData.first_player === 0 ? "我方先手" : `${getOppName()}先手`}`;
      playedWrap.innerHTML = `<span class="lane-placeholder">点击「下一步」或「自动播放」逐步查看</span>`;
    } else {
      for (let i = 0; i < replayStepIdx; i++) {
        const st = replayData.history[i];
        if (hands && st.move_type !== MoveType.PASS) {
          const cards =
            st.concrete_cards.length > 0
              ? st.concrete_cards
              : st.card_counts
                ? countsToCards(st.card_counts, `r${st.step}`)
                : [];
          hands[st.player] = subtractCardsList(hands[st.player], cards);
        }
      }
      const cur = replayData.history[replayStepIdx - 1];
      const who = cur.player === 0 ? "我方" : getOppName();
      const bNote =
        cur.bomb_settled_to !== null && cur.bomb_settled_to !== undefined
          ? ` · 💣 ${cur.bomb_settled_to === 0 ? "我方" : getOppName()} +10`
          : "";
      captionEl.textContent = `第 ${replayStepIdx} 手 · ${who}：${cur.label}${bNote}`;

      if (cur.move_type === MoveType.PASS) {
        playedWrap.innerHTML = `<div class="lane-pass-stamp">要不起</div>`;
      } else {
        const curCards =
          cur.concrete_cards.length > 0
            ? cur.concrete_cards
            : cur.card_counts
              ? countsToCards(cur.card_counts, `cur`)
              : [];
        for (const c of sortCardsDesc(curCards)) {
          playedWrap.appendChild(createCardEl(c, "table-card"));
        }
      }
    }

    const aiHandEl = $("pdkReplayAiHand");
    const meHandEl = $("pdkReplayHumanHand");
    aiHandEl.innerHTML = "";
    meHandEl.innerHTML = "";

    const curStep = replayStepIdx > 0 ? replayData.history[replayStepIdx - 1] : null;
    if (hands) {
      $("pdkReplayHumanCount").textContent = `${hands[0].length} 张`;
      $("pdkReplayAiCount").textContent = `${hands[1].length} 张`;
      if (hands[1].length === 0) {
        aiHandEl.innerHTML = `<span class="count-pill">已出完</span>`;
      } else {
        for (const c of sortCardsDesc(hands[1])) aiHandEl.appendChild(createCardEl(c, "mini-card"));
      }
      if (hands[0].length === 0) {
        meHandEl.innerHTML = `<span class="count-pill">已出完</span>`;
      } else {
        for (const c of sortCardsDesc(hands[0])) meHandEl.appendChild(createCardEl(c, "mini-card"));
      }
    } else {
      const rem = curStep?.hand_sizes_after || [16, 16];
      $("pdkReplayHumanCount").textContent = `${rem[0]} 张`;
      $("pdkReplayAiCount").textContent = `${rem[1]} 张`;
      aiHandEl.innerHTML = `<span class="count-pill">仅展示出牌轨迹</span>`;
      meHandEl.innerHTML = `<span class="count-pill">仅展示出牌轨迹</span>`;
    }

    const deadEl = $("pdkReplayDeadHand");
    deadEl.innerHTML = "";
    if (replayData.dead_pile && replayData.dead_pile.length > 0) {
      $("pdkReplayDeadBlock").classList.remove("hidden");
      for (const c of sortCardsDesc(replayData.dead_pile)) {
        deadEl.appendChild(createCardEl(c, "mini-card"));
      }
    } else {
      $("pdkReplayDeadBlock").classList.add("hidden");
    }
  }

  async function openReplay(roundNum) {
    if (!state || !roundNum) return;
    stopReplayAuto();
    replayOpen = true;
    $("pdkReplayBackdrop").classList.remove("hidden");
    $("pdkReplayTitle").textContent = `第 ${roundNum} 局复盘`;
    $("pdkReplayCaption").textContent = "正在加载对局记录…";
    $("pdkReplayPlayedCards").innerHTML = "";

    try {
      const raw = await api.getReplay(state.session_id, roundNum);
      if (destroyed || !replayOpen) return;
      replayData = normalizeReplayPayload(raw, roundNum);
      replayStepIdx = 0;
      renderReplayStep();
    } catch {
      if (destroyed || !replayOpen) return;
      const snap = roundSnapshots.get(roundNum);
      if (snap) {
        replayData = normalizeReplayPayload(snap, roundNum);
        replayStepIdx = 0;
        renderReplayStep();
      } else {
        closeReplay();
        showToast("暂无该局详细复盘记录", true);
      }
    }
  }

  function toggleReplayAuto() {
    if (!replayData) return;
    if (replayTimer) {
      stopReplayAuto();
      return;
    }
    if (replayStepIdx >= replayData.history.length) replayStepIdx = 0;
    $("pdkReplayAuto").textContent = "⏸ 暂停";
    replayTimer = setInterval(() => {
      if (!replayData || replayStepIdx >= replayData.history.length) {
        stopReplayAuto();
        return;
      }
      replayStepIdx += 1;
      renderReplayStep();
    }, 850);
  }

  // Event bindings
  container.querySelectorAll("#pdkTierSwitcher [data-tier]").forEach((btn) => {
    btn.addEventListener("click", () => switchModelTier(btn.dataset.tier));
  });
  $("pdkNewMatch").addEventListener("click", () => startNewMatch());
  $("pdkBtnRestartSettle").addEventListener("click", () => startNewMatch());
  $("pdkBtnPlay").addEventListener("click", () => submitMove(false));
  $("pdkBtnPass").addEventListener("click", () => submitMove(true));
  $("pdkBtnSuggest").addEventListener("click", cycleSuggestion);
  $("pdkBtnClear").addEventListener("click", () => {
    selectedIds.clear();
    refreshSelectionClasses();
    updateValidatorLocal();
  });
  $("pdkBtnNextRound").addEventListener("click", goNextRound);
  $("pdkBtnReplayRound").addEventListener("click", () => {
    if (state) openReplay(state.round_num);
  });
  $("pdkBtnDismissSettle").addEventListener("click", () => {
    overlayDismissed = true;
    renderSettlement();
  });
  $("pdkBtnReopenSettle").addEventListener("click", () => {
    overlayDismissed = false;
    renderSettlement();
  });
  $("pdkToggleCounter").addEventListener("click", () => {
    showCounter = !showCounter;
    $("pdkToggleCounter").setAttribute("aria-pressed", String(showCounter));
    renderCounter();
  });
  $("pdkTabRounds").addEventListener("click", () => switchTab("rounds"));
  $("pdkTabMoves").addEventListener("click", () => switchTab("moves"));

  // Right-click or double-click blank felt clears selection
  $("pdkFelt").addEventListener("contextmenu", (e) => {
    if (e.target.closest("button, .settlement-card")) return;
    if (selectedIds.size > 0) {
      e.preventDefault();
      selectedIds.clear();
      refreshSelectionClasses();
      updateValidatorLocal();
    }
  });
  $("pdkFelt").addEventListener("dblclick", (e) => {
    if (e.target.closest(".hand-card, button, .settlement-card")) return;
    if (selectedIds.size > 0) {
      selectedIds.clear();
      refreshSelectionClasses();
      updateValidatorLocal();
    }
  });

  // Replay modal controls
  $("pdkReplayClose").addEventListener("click", closeReplay);
  $("pdkReplayBackdrop").addEventListener("click", (e) => {
    if (e.target === $("pdkReplayBackdrop")) closeReplay();
  });
  $("pdkReplayFirst").addEventListener("click", () => {
    stopReplayAuto();
    replayStepIdx = 0;
    renderReplayStep();
  });
  $("pdkReplayPrev").addEventListener("click", () => {
    stopReplayAuto();
    replayStepIdx = Math.max(0, replayStepIdx - 1);
    renderReplayStep();
  });
  $("pdkReplayNext").addEventListener("click", () => {
    stopReplayAuto();
    if (!replayData) return;
    replayStepIdx = Math.min(replayData.history.length, replayStepIdx + 1);
    renderReplayStep();
  });
  $("pdkReplayLast").addEventListener("click", () => {
    stopReplayAuto();
    if (!replayData) return;
    replayStepIdx = replayData.history.length;
    renderReplayStep();
  });
  $("pdkReplayAuto").addEventListener("click", toggleReplayAuto);
  $("pdkReplaySlider").addEventListener("input", (e) => {
    stopReplayAuto();
    replayStepIdx = Number(e.target.value || 0);
    renderReplayStep();
  });

  // Responsive card overlap recompute
  function onResize() {
    if (!state) return;
    const ov = computeHandOverlap((state.human_cards || []).length);
    const row = $("pdkHandRow");
    if (row) {
      row.style.setProperty("--hand-overlap", `${ov}px`);
      row.style.setProperty("--hand-overlap-sm", `${ov}px`);
    }
  }
  window.addEventListener("resize", onResize);

  // Keyboard shortcuts
  function onKeyDown(e) {
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

    if (replayOpen) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeReplay();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stopReplayAuto();
        replayStepIdx = Math.max(0, replayStepIdx - 1);
        renderReplayStep();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stopReplayAuto();
        if (replayData) replayStepIdx = Math.min(replayData.history.length, replayStepIdx + 1);
        renderReplayStep();
      } else if (e.key === " ") {
        e.preventDefault();
        toggleReplayAuto();
      }
      return;
    }

    if (!state || isBusy) return;
    if (state.done) {
      if (e.key === "Enter") {
        e.preventDefault();
        goNextRound();
      }
      return;
    }
    if (state.current_player !== 0) return;

    if (e.key === "Enter" || e.key === " ") {
      if (!$("pdkBtnPlay").disabled) {
        e.preventDefault();
        submitMove(false);
      } else if (!$("pdkBtnPass").disabled) {
        e.preventDefault();
        submitMove(true);
      }
    } else if (e.key === "Escape") {
      selectedIds.clear();
      refreshSelectionClasses();
      updateValidatorLocal();
    } else if (e.key === "h" || e.key === "H") {
      e.preventDefault();
      cycleSuggestion();
    } else if (e.key === "p" || e.key === "P") {
      if (!$("pdkBtnPass").disabled) {
        e.preventDefault();
        submitMove(true);
      }
    }
  }
  window.addEventListener("keydown", onKeyDown);

  // Auto-start first match
  startNewMatch();

  // Clean unmount when switching routes
  return () => {
    destroyed = true;
    stopReplayAuto();
    window.removeEventListener("pointerup", onGlobalPointerUp);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("resize", onResize);
  };
}
