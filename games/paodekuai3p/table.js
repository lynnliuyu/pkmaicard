import { CONFIG } from "../../config.js";
import { api } from "../../core/api.js";
import { sound } from "../../core/sound.js";
import { RANK_NAMES, SUIT_ORDER } from "../paodekuai/rules.js";

const RED_SUITS = new Set(["H", "D"]);
const SEAT_NAMES = ["我方", "下家 · 妙蛙草", "上家 · 妙蛙草"];
const SEAT_SHORT = ["我方", "下家", "上家"];

const SUIT_NAME = { S: "黑桃", H: "红桃", C: "梅花", D: "方块" };

const SUIT_SVG = {
  S: `<svg class="p3-suit-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.1C8.8 6.4 3.6 10.3 3.6 14.5c0 2.7 2.1 4.6 4.7 4.6 1.5 0 2.6-.7 3.3-1.8-.2 1.9-1 3.5-2.6 4.6h6c-1.6-1.1-2.4-2.7-2.6-4.6.7 1.1 1.8 1.8 3.3 1.8 2.6 0 4.7-1.9 4.7-4.6C20.4 10.3 15.2 6.4 12 2.1z"/></svg>`,
  H: `<svg class="p3-suit-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.4c-2.2-1.7-9.2-6.9-9.2-12.1 0-3.2 2.2-5.6 5.1-5.6 1.8 0 3.3 1 4.1 2.7.8-1.7 2.3-2.7 4.1-2.7 2.9 0 5.1 2.4 5.1 5.6 0 5.2-7 10.4-9.2 12.1z"/></svg>`,
  C: `<svg class="p3-suit-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.4a4.2 4.2 0 0 0-3.3 6.8 4.4 4.4 0 1 0 2.9 7.6c-.2 1.9-1 3.6-2.6 4.8h6c-1.6-1.2-2.4-2.9-2.6-4.8a4.4 4.4 0 1 0 2.9-7.6A4.2 4.2 0 0 0 12 2.4z"/></svg>`,
  D: `<svg class="p3-suit-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c2.7 4.4 5.4 7.4 9.2 10-3.8 2.6-6.5 5.6-9.2 10-2.7-4.4-5.4-7.4-9.2-10C6.6 9.4 9.3 6.4 12 2z"/></svg>`,
};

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

function scoreClass(v) {
  const n = Number(v || 0);
  return n > 0 ? "pos" : n < 0 ? "neg" : "";
}

function sortCardsDesc(cards) {
  return [...(cards || [])].sort((a, b) => {
    if (b.rank !== a.rank) return b.rank - a.rank;
    return (SUIT_ORDER[a.suit] ?? 9) - (SUIT_ORDER[b.suit] ?? 9);
  });
}

function renderCardHtml(card, variant = "hand", { selected = false, animDelay = 0 } = {}) {
  const suit = card.suit || "S";
  const isRed = RED_SUITS.has(suit);
  const rk = card.rank_name || RANK_NAMES[card.rank] || "";
  const svg = SUIT_SVG[suit] || SUIT_SVG.S;
  const isHand = variant === "hand";
  const isTen = rk === "10";
  const classes = [
    "p3-card",
    `p3-card-${variant}`,
    isRed ? "is-red" : "is-black",
    isTen ? "is-ten" : "",
    selected ? "is-selected" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const styleAttr = animDelay > 0 ? ` style="animation-delay:${animDelay}ms"` : "";
  const interactiveAttrs = isHand
    ? ` data-cid="${card.id}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${esc((SUIT_NAME[suit] || "") + rk)}"`
    : ` aria-label="${esc((SUIT_NAME[suit] || "") + rk)}"`;

  const bottomIndex =
    variant === "center"
      ? `<div class="p3-corner p3-corner-br" aria-hidden="true"><span class="p3-rk">${esc(rk)}</span><span class="p3-st">${svg}</span></div>`
      : "";

  return `<div class="${classes}"${interactiveAttrs}${styleAttr}>
    <div class="p3-corner p3-corner-tl"><span class="p3-rk">${esc(rk)}</span><span class="p3-st">${svg}</span></div>
    <div class="p3-center-watermark" aria-hidden="true">${svg}</div>
    ${bottomIndex}
  </div>`;
}

function renderFallbackRankCards(ranks, variant = "wing") {
  if (!Array.isArray(ranks) || !ranks.length) return "";
  return ranks
    .map((rk, i) =>
      renderCardHtml(
        { id: `fb-${i}`, rank: Math.max(0, RANK_NAMES.indexOf(rk)), suit: "S", rank_name: rk },
        variant,
        { animDelay: i * 24 }
      )
    )
    .join("");
}

function renderCardStackBacks(count) {
  const n = Math.min(Math.max(Number(count || 0), 0), 7);
  if (n === 0) return `<span class="p3-stack-empty">已清空</span>`;
  let html = "";
  for (let i = 0; i < n; i++) {
    html += `<span class="p3-back-card" style="--bi:${i}"></span>`;
  }
  return html;
}

function rankSigFromCards(cards) {
  const counts = new Array(13).fill(0);
  for (const c of cards || []) {
    const r = typeof c === "number" ? c : c.rank;
    if (r >= 0 && r < 13) counts[r] += 1;
  }
  return counts.join(",");
}

function rankSigFromNames(names) {
  const counts = new Array(13).fill(0);
  for (const nm of names || []) {
    const r = RANK_NAMES.indexOf(nm);
    if (r >= 0) counts[r] += 1;
  }
  return counts.join(",");
}

function findMatchedLegalMove(state, selectedIds) {
  if (!state || !selectedIds.size) return null;
  const moves = state.legal_moves || [];
  if (!moves.length) return null;

  const selArr = [...selectedIds].sort((a, b) => a - b);
  const exact = moves.find((m) => {
    if (!Array.isArray(m.card_ids) || m.card_ids.length !== selArr.length) return false;
    const sorted = [...m.card_ids].sort((a, b) => a - b);
    return sorted.every((id, idx) => id === selArr[idx]);
  });
  if (exact) return exact;

  const selCards = (state.hand_cards || []).filter((c) => selectedIds.has(c.id));
  if (state.must_include_three) {
    const hasSpade3 = selCards.some((c) => c.rank === 0 && c.suit === "S");
    if (!hasSpade3) return null;
  }
  const sig = rankSigFromCards(selCards);
  return moves.find((m) => rankSigFromNames(m.cards) === sig) || null;
}

function getMoveShortTag(move) {
  if (!move) return "";
  if (move.move_type === 8 || move.move_name === "BOMB") return "炸弹";
  const lbl = String(move.label || "").trim();
  const part = lbl.split(/\s+/)[0];
  return part || lbl;
}

export function mount(container, { showToast } = {}) {
  let state = null;
  let selectedIds = new Set();
  let hintIdx = 0;
  let busy = false;
  let destroyed = false;
  let settleDismissed = false;
  let lastRenderStep = -1;
  let roundOutcomes = new Map();

  let dragging = false;
  let dragMode = true;
  let dragSeen = new Set();
  let lastTapId = null;
  let lastTapTs = 0;

  const toast = (msg, isErr = false) => {
    if (typeof showToast === "function") showToast(msg, isErr);
  };

  container.innerHTML = `
    <section class="p3-arena-view" aria-label="3人跑得快在线对战台">
      <div class="p3-arena-layout">
        <!-- Main Walnut & Emerald Luxury Poker Salon -->
        <div class="p3-table-frame">
          <div class="p3-tabletop">
            <header class="p3-head">
              <div class="p3-head-left">
                <span class="status-dot online" id="p3ConnDot" aria-hidden="true"></span>
                <span class="p3-model-pill">
                  <span class="p3-model-dex">#002</span>
                  <span>妙蛙草<span class="p3-model-engine"> · PDK3P-Zero v2</span></span>
                </span>
                <span class="p3-round-chip tabular" id="p3RoundChip">第 — / 18 局</span>
                <div class="p3-round-dots" id="p3RoundDots" aria-label="18 局进度"></div>
              </div>
              <div class="p3-head-right">
                <button class="tbtn" id="p3NewMatch" type="button">新开一场</button>
              </div>
            </header>

            <div class="p3-felt">
              <!-- Tri-Seat Stage: Left Wing (上家 Seat 2) · Center Focal Trick · Right Wing (下家 Seat 1) -->
              <div class="p3-tri-stage">
                <!-- Left Wing: 上家 AI (Seat 2) -->
                <div class="p3-wing p3-wing-left" id="p3Seat2">
                  <div class="p3-seat-card">
                    <div class="p3-avatar-wrap">
                      <img class="p3-avatar-img" src="./assets/art/pkm-ai-pdk-icon.png" alt="妙蛙草头像" width="44" height="44" />
                      <span class="p3-lead-crown hidden" id="p3Lead2" title="当前掌权">掌权</span>
                    </div>
                    <div class="p3-seat-info">
                      <div class="p3-seat-title-row">
                        <span class="p3-seat-name">上家 · 妙蛙草</span>
                        <span class="p3-baodan hidden" id="p3Bao2">报单</span>
                      </div>
                      <div class="p3-seat-count-row">
                        <div class="p3-mini-stack" id="p3Stack2" aria-hidden="true"></div>
                        <span class="p3-rem-num tabular" id="p3Cnt2">—</span>
                        <span class="p3-rem-unit">张</span>
                      </div>
                    </div>
                  </div>
                  <div class="p3-wing-play" id="p3Lane2" aria-label="上家出牌区">
                    <span class="p3-idle-txt">等待出牌</span>
                  </div>
                </div>

                <!-- Center Focal Trick Zone -->
                <div class="p3-center-stage">
                  <div class="p3-turn-bar">
                    <span class="p3-turn-pill" id="p3TurnPill">正在连接 3P 引擎…</span>
                  </div>

                  <div class="p3-focal-well" id="p3FocalWell">
                    <div class="p3-focal-owner" id="p3CenterOwner">48 张零盲 · 黑桃 3 先手</div>
                    <div class="p3-focal-cards" id="p3CenterCards">
                      <span class="p3-idle-txt">正在发牌，三家各 16 张无底牌</span>
                    </div>
                  </div>

                  <div class="p3-bomb-chip" id="p3BombChip">
                    <span class="p3-chip-icon" aria-hidden="true">✦</span>
                    <span id="p3BombChipText">末炸归属 · +20 / -10 / -10 · 有牌必管</span>
                  </div>
                </div>

                <!-- Right Wing: 下家 AI (Seat 1) -->
                <div class="p3-wing p3-wing-right" id="p3Seat1">
                  <div class="p3-seat-card">
                    <div class="p3-avatar-wrap">
                      <img class="p3-avatar-img" src="./assets/art/pkm-ai-pdk-icon.png" alt="妙蛙草头像" width="44" height="44" />
                      <span class="p3-lead-crown hidden" id="p3Lead1" title="当前掌权">掌权</span>
                    </div>
                    <div class="p3-seat-info">
                      <div class="p3-seat-title-row">
                        <span class="p3-seat-name">下家 · 妙蛙草</span>
                        <span class="p3-baodan hidden" id="p3Bao1">报单</span>
                      </div>
                      <div class="p3-seat-count-row">
                        <div class="p3-mini-stack" id="p3Stack1" aria-hidden="true"></div>
                        <span class="p3-rem-num tabular" id="p3Cnt1">—</span>
                        <span class="p3-rem-unit">张</span>
                      </div>
                    </div>
                  </div>
                  <div class="p3-wing-play" id="p3Lane1" aria-label="下家出牌区">
                    <span class="p3-idle-txt">等待出牌</span>
                  </div>
                </div>
              </div>

              <!-- Human Player Zone (Seat 0) -->
              <div class="p3-human-zone">
                <div class="p3-human-meta-bar">
                  <div class="p3-human-badges">
                    <span class="p3-my-pill" id="p3MyPill">我方</span>
                    <span class="p3-lead-tag hidden" id="p3Lead0">掌权</span>
                    <span class="p3-my-count tabular" id="p3Cnt0">— 张</span>
                    <span class="p3-baodan hidden" id="p3Bao0">报单</span>
                  </div>
                  <div class="p3-sel-pill" id="p3SelHint">点击或横划选牌 · 双击快出</div>
                </div>

                <div class="p3-hand-tray" id="p3Hand" aria-label="我的手牌"></div>

                <div class="p3-action-bar">
                  <button type="button" class="p3-abtn p3-abtn-pass" id="p3PassBtn" disabled>要不起</button>
                  <button type="button" class="p3-abtn p3-abtn-soft" id="p3ClearBtn" disabled>重选</button>
                  <button type="button" class="p3-abtn p3-abtn-soft" id="p3HintBtn" disabled>提示 (H)</button>
                  <button type="button" class="p3-abtn p3-abtn-play" id="p3PlayBtn" disabled>出牌 (Enter)</button>
                </div>
              </div>

              <!-- In-Table Settlement Overlay -->
              <div class="p3-settle-overlay hidden" id="p3Modal" role="dialog" aria-modal="true" aria-labelledby="p3ModalTitle">
                <div class="p3-settle-card">
                  <div class="p3-settle-head">
                    <div>
                      <h2 id="p3ModalTitle">本局结算</h2>
                      <div class="p3-settle-tags" id="p3ModalTags"></div>
                    </div>
                    <button type="button" class="icon-close" id="p3DismissSettle" title="收起查看牌面">×</button>
                  </div>

                  <p class="p3-settle-sub" id="p3ModalSub"></p>

                  <table class="p3-score-table">
                    <thead>
                      <tr>
                        <th>座位</th>
                        <th>牌分</th>
                        <th>末炸分</th>
                        <th>本局净分</th>
                        <th>累计总分</th>
                      </tr>
                    </thead>
                    <tbody id="p3ModalRows"></tbody>
                  </table>

                  <div class="p3-settle-actions">
                    <button type="button" class="p3-abtn p3-abtn-soft" id="p3ModalNewBtn">再来一局</button>
                    <button type="button" class="p3-abtn p3-abtn-play is-ready" id="p3NextRoundBtn">下一局</button>
                  </div>

                  <div class="p3-settle-promo">
                    <a class="p3-promo-btn" href="#/download">微乐跑得快桌面端下载</a>
                    <a class="p3-promo-btn is-tg" href="${esc(CONFIG.telegramGroupUrl)}" target="_blank" rel="noopener noreferrer">🧪 进群领激活码 · 测 3 轮送天数 ↗</a>
                  </div>
                </div>
              </div>

              <button type="button" class="p3-reopen-pill hidden" id="p3ReopenSettle">查看本局结算 / 下一局</button>
            </div>
          </div>
        </div>

        <!-- Right Compact Editorial Sidebar (aligned with 2P 316px proportion) -->
        <aside class="p3-sidebar" aria-label="三人战绩与48张零盲记牌器">
          <div class="p3-side-section">
            <div class="p3-side-head">
              <span class="p3-side-title">三家实时战绩</span>
              <span class="p3-side-meta tabular" id="p3SideProgress">第 1 / 18 局</span>
            </div>
            <div class="p3-tri-scores" id="p3TriScores">
              <div class="p3-score-box is-me">
                <span class="p3-sc-lbl">我方</span>
                <strong class="p3-sc-val tabular" id="p3Sc0">0</strong>
              </div>
              <div class="p3-score-box">
                <span class="p3-sc-lbl">下家</span>
                <strong class="p3-sc-val tabular" id="p3Sc1">0</strong>
              </div>
              <div class="p3-score-box">
                <span class="p3-sc-lbl">上家</span>
                <strong class="p3-sc-val tabular" id="p3Sc2">0</strong>
              </div>
            </div>
          </div>

          <div class="p3-side-section">
            <div class="p3-side-head">
              <span class="p3-side-title">48 张零盲精确记牌</span>
              <span class="p3-side-meta tabular" id="p3UnseenTotal">外牌 32 张</span>
            </div>
            <div class="p3-bomb-alert-row hidden" id="p3PotBombBar"></div>
            <div class="p3-matrix" id="p3Matrix" aria-label="13 点剩余外牌矩阵"></div>
          </div>

          <div class="p3-side-log-wrap">
            <div class="p3-side-head">
              <span class="p3-side-title">本局出牌记录</span>
              <span class="p3-side-meta tabular" id="p3MoveCount">0 手</span>
            </div>
            <div class="p3-log-list" id="p3Feed" aria-label="本局出牌记录">
              <div class="p3-log-empty">发牌就绪后实时记录每手出牌。</div>
            </div>
          </div>

          <div class="p3-side-foot">
            <div class="p3-shortcuts">Enter 出牌 · H 提示 · P 要不起 · Esc 重选</div>
            <div class="p3-side-links">
              <a href="#/download">桌面端下载</a>
              <span aria-hidden="true">·</span>
              <a href="${esc(CONFIG.telegramGroupUrl)}" target="_blank" rel="noopener noreferrer">🧪 TG 群领激活码 ↗</a>
            </div>
          </div>
        </aside>
      </div>
    </section>
  `;

  const el = (id) => container.querySelector(`#${id}`);

  function setBusy(v) {
    busy = v;
    renderControls();
  }

  function renderRoundDots() {
    if (!state) return;
    const total = Number(state.total_rounds || 18);
    const cur = Number(state.round_num || 1);
    const dots = [];
    for (let i = 1; i <= total; i++) {
      const outcome = roundOutcomes.get(i);
      if (outcome) {
        dots.push(`<span class="p3-rdot ${outcome}" title="第 ${i} 局"></span>`);
      } else if (i === cur) {
        dots.push(`<span class="p3-rdot current" title="当前第 ${i} 局"></span>`);
      } else {
        dots.push(`<span class="p3-rdot" title="第 ${i} 局"></span>`);
      }
    }
    el("p3RoundDots").innerHTML = dots.join("");
  }

  function renderMatrix() {
    if (!state) return;
    const unseen = state.unseen_counts || new Array(13).fill(0);
    const oppTotal = (state.seat_sizes?.[1] || 0) + (state.seat_sizes?.[2] || 0);
    el("p3UnseenTotal").textContent = `外牌 ${oppTotal} 张`;

    const potBombs = [];
    const cells = [];
    for (let r = 12; r >= 0; r--) {
      const cnt = Number(unseen[r] || 0);
      const isPotBomb = (r === 11 && cnt === 3) || (r < 11 && cnt === 4);
      const isBig = cnt > 0 && r >= 10; // 2, A, K
      if (isPotBomb) potBombs.push(RANK_NAMES[r]);

      const cls = [
        "p3-mcell",
        cnt === 0 ? "is-zero" : "",
        isPotBomb ? "is-bomb" : isBig ? "is-high" : "",
      ]
        .filter(Boolean)
        .join(" ");

      cells.push(
        `<div class="${cls}" title="${esc(RANK_NAMES[r])}：两家外牌余 ${cnt} 张${isPotBomb ? "（潜在炸弹）" : ""}">
          <span class="p3-mr">${esc(RANK_NAMES[r])}</span>
          <span class="p3-mc tabular">${cnt}</span>
        </div>`
      );
    }

    el("p3Matrix").innerHTML = cells.join("");

    const alertBar = el("p3PotBombBar");
    if (potBombs.length > 0) {
      alertBar.classList.remove("hidden");
      alertBar.innerHTML = `<span class="p3-pot-badge">潜炸预警</span><span>外牌满炸：<strong>${potBombs.map(esc).join(" / ")}</strong></span>`;
    } else {
      alertBar.classList.add("hidden");
    }
  }

  function renderControls() {
    const playBtn = el("p3PlayBtn");
    const passBtn = el("p3PassBtn");
    const hintBtn = el("p3HintBtn");
    const clearBtn = el("p3ClearBtn");
    const selHint = el("p3SelHint");

    if (!state) {
      playBtn.disabled = true;
      passBtn.disabled = true;
      hintBtn.disabled = true;
      clearBtn.disabled = true;
      return;
    }

    if (state.done) {
      playBtn.disabled = true;
      playBtn.classList.remove("is-ready");
      passBtn.disabled = true;
      hintBtn.disabled = true;
      clearBtn.disabled = true;
      selHint.className = "p3-sel-pill";
      selHint.textContent = "本局已结束 · 可查看结算或开启下一局";
      return;
    }

    const myTurn = state.current_player === 0 && !busy;
    const hasSel = selectedIds.size > 0;
    const matched = hasSel ? findMatchedLegalMove(state, selectedIds) : null;

    playBtn.disabled = !myTurn || !hasSel;
    playBtn.classList.toggle("is-ready", myTurn && hasSel && (Boolean(matched) || (state.legal_moves?.length || 0) >= 40));
    playBtn.textContent = busy
      ? "出牌中…"
      : hasSel
        ? `出牌 (${selectedIds.size})`
        : "出牌 (Enter)";

    passBtn.disabled = !myTurn || !state.can_pass;
    passBtn.classList.toggle("is-urgent", myTurn && Boolean(state.must_pass));
    hintBtn.disabled = !myTurn || !(state.legal_moves?.length > 0);
    clearBtn.disabled = !myTurn || !hasSel;

    if (busy) {
      selHint.className = "p3-sel-pill";
      selHint.textContent = "正在结算牌权…";
    } else if (!myTurn) {
      selHint.className = "p3-sel-pill";
      selHint.textContent = `${SEAT_NAMES[state.current_player] || "对手"} 思考中…`;
    } else if (state.must_pass) {
      selHint.className = "p3-sel-pill is-warn";
      selHint.textContent = "当前无牌可管，请点「要不起」";
    } else if (hasSel && matched) {
      selHint.className = "p3-sel-pill is-valid";
      selHint.textContent = `✓ 可出：${matched.label}`;
    } else if (hasSel) {
      selHint.className = "p3-sel-pill is-warn";
      selHint.textContent = state.must_include_three
        ? `已选 ${selectedIds.size} 张 · 首局须含黑桃 3`
        : `已选 ${selectedIds.size} 张 · 请核对牌型或点「提示」`;
    } else if (state.must_include_three) {
      selHint.className = "p3-sel-pill is-valid";
      selHint.textContent = "首局先手 · 必须包含黑桃 3";
    } else {
      selHint.className = "p3-sel-pill";
      selHint.textContent = "点击或横划选牌 · 双击单张快出 · 右键清空";
    }
  }

  function renderWing(seatIdx, animate) {
    const wingEl = el(`p3Seat${seatIdx}`);
    const laneEl = el(`p3Lane${seatIdx}`);
    const cntEl = el(`p3Cnt${seatIdx}`);
    const baoEl = el(`p3Bao${seatIdx}`);
    const leadEl = el(`p3Lead${seatIdx}`);
    const stackEl = el(`p3Stack${seatIdx}`);

    const sz = Number(state.seat_sizes?.[seatIdx] ?? 0);
    const isBao = Boolean(state.baodan?.[seatIdx]) || (!state.done && sz === 1);
    const isActive = !state.done && state.current_player === seatIdx;
    const isLead = !state.done && state.last_move && state.last_move.player === seatIdx;

    cntEl.textContent = String(sz);
    stackEl.innerHTML = renderCardStackBacks(sz);
    baoEl.classList.toggle("hidden", !isBao);
    leadEl.classList.toggle("hidden", !isLead);

    wingEl.classList.toggle("is-active", isActive);
    wingEl.classList.toggle("is-lead", Boolean(isLead));
    wingEl.classList.toggle("is-baodan", isBao);

    const last = state.last_move_by_seat?.[seatIdx];
    if (!last) {
      laneEl.innerHTML = `<span class="p3-idle-txt">${isActive ? "思考出牌中…" : "等待出牌"}</span>`;
      return;
    }

    if (last.move_type === 0) {
      laneEl.innerHTML = `<span class="p3-pass-stamp">要不起</span>`;
      return;
    }

    const isBomb = last.move_type === 8 || last.move_name === "BOMB";
    const cardsHtml =
      Array.isArray(last.concrete_cards) && last.concrete_cards.length > 0
        ? sortCardsDesc(last.concrete_cards)
            .map((c, idx) => renderCardHtml(c, "wing", { animDelay: animate ? idx * 22 : 0 }))
            .join("")
        : renderFallbackRankCards(last.cards, "wing");

    const tag = getMoveShortTag(last);
    laneEl.innerHTML = `
      <div class="p3-wing-cards${animate ? " is-anim" : ""}">${cardsHtml}</div>
      ${tag ? `<span class="p3-move-tag${isBomb ? " is-bomb" : ""}">${isBomb ? "💣 " : ""}${esc(tag)}</span>` : ""}
    `;
  }

  function render() {
    if (!state) return;

    const total = Number(state.total_rounds || 18);
    el("p3RoundChip").textContent = `第 ${state.round_num} / ${total} 局`;
    el("p3SideProgress").textContent = `第 ${state.round_num} / ${total} 局`;
    renderRoundDots();

    const ms = state.match_scores || [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const scEl = el(`p3Sc${i}`);
      scEl.textContent = fmtSigned(ms[i]);
      scEl.className = `p3-sc-val tabular ${scoreClass(ms[i])}`;
    }

    const curStep = (state.history || []).length;
    const shouldAnimate = curStep !== lastRenderStep;
    lastRenderStep = curStep;

    renderMatrix();
    renderWing(1, shouldAnimate);
    renderWing(2, shouldAnimate);

    // Human meta
    const mySz = Number(state.seat_sizes?.[0] ?? (state.hand_cards || []).length);
    const myBao = Boolean(state.baodan?.[0]) || (!state.done && mySz === 1);
    const myLead = !state.done && state.last_move && state.last_move.player === 0;
    const myTurn = !state.done && state.current_player === 0;
    el("p3Cnt0").textContent = `${mySz} 张`;
    el("p3Bao0").classList.toggle("hidden", !myBao);
    el("p3Lead0").classList.toggle("hidden", !myLead);
    el("p3MyPill").classList.toggle("is-turn", myTurn);

    // Turn pill
    const turnPill = el("p3TurnPill");
    if (state.done) {
      turnPill.className = "p3-turn-pill is-done";
      turnPill.textContent =
        state.winner === 0 ? "本局结束 · 我方率先跑完！" : `本局结束 · ${SEAT_NAMES[state.winner]} 获胜`;
    } else if (myTurn) {
      turnPill.className = "p3-turn-pill is-mine";
      turnPill.textContent = state.must_pass
        ? "轮到你 · 无牌可管"
        : state.last_player === null || state.last_player === 0
          ? "轮到你 · 自由领出"
          : "轮到你 · 压牌（有牌必管）";
    } else {
      turnPill.className = "p3-turn-pill";
      turnPill.textContent = `${SEAT_NAMES[state.current_player] || "对手"} 思考中…`;
    }

    // Center focal trick cards
    const centerCards = el("p3CenterCards");
    const centerOwner = el("p3CenterOwner");
    const focalWell = el("p3FocalWell");
    if (state.last_move) {
      const lm = state.last_move;
      const isBomb = lm.move_type === 8 || lm.move_name === "BOMB";
      focalWell.classList.toggle("is-bomb", isBomb);
      focalWell.classList.add("has-trick");
      centerOwner.innerHTML = `<span class="p3-owner-dot"></span><strong>${esc(SEAT_NAMES[lm.player])}</strong> 掌权 · <span class="p3-owner-type">${isBomb ? "💣 " : ""}${esc(lm.label)}</span>`;
      const html =
        Array.isArray(lm.concrete_cards) && lm.concrete_cards.length > 0
          ? sortCardsDesc(lm.concrete_cards)
              .map((c, idx) => renderCardHtml(c, "center", { animDelay: shouldAnimate ? idx * 24 : 0 }))
              .join("")
          : renderFallbackRankCards(lm.cards, "center");
      centerCards.innerHTML = `<div class="p3-center-fan${shouldAnimate ? " is-anim" : ""}">${html}</div>`;
    } else {
      focalWell.classList.remove("is-bomb", "has-trick");
      centerOwner.textContent = state.must_include_three
        ? "首局黑桃 3 先手 · 必须包含黑桃 3"
        : "桌面已清空 · 新一轮自由领出";
      centerCards.innerHTML = `<span class="p3-idle-txt">等待新一手领出</span>`;
    }

    // Bomb chip bar
    const bombChip = el("p3BombChip");
    const bombText = el("p3BombChipText");
    if (state.trick_bomb_player !== null && state.trick_bomb_player !== undefined) {
      bombChip.classList.add("is-live");
      bombText.textContent = `💣 末炸归属：${SEAT_NAMES[state.trick_bomb_player]}（结算 +20 / -10 / -10）`;
    } else {
      bombChip.classList.remove("is-live");
      bombText.textContent = "48 张零盲 · 末炸归属 +20 / -10 / -10 · 报单必大";
    }

    // Hand fan
    const handCards = sortCardsDesc(state.hand_cards || []);
    const validIds = new Set(handCards.map((c) => c.id));
    selectedIds = new Set([...selectedIds].filter((id) => validIds.has(id)));
    const handEl = el("p3Hand");
    const overlap = handCards.length >= 14 ? "-19px" : handCards.length >= 10 ? "-14px" : "-8px";
    handEl.style.setProperty("--p3-hand-overlap", overlap);
    if (handCards.length === 0) {
      handEl.innerHTML = `<span class="p3-idle-txt" style="color:var(--gold-hi);font-weight:700;">手牌已全部出完！</span>`;
    } else {
      handEl.innerHTML = handCards.map((c) => renderCardHtml(c, "hand", { selected: selectedIds.has(c.id) })).join("");
    }

    // Sidebar play log
    const history = state.history || [];
    el("p3MoveCount").textContent = `${history.length} 手`;
    const feedEl = el("p3Feed");
    if (history.length === 0) {
      feedEl.innerHTML = `<div class="p3-log-empty">发牌就绪后实时记录每手出牌。</div>`;
    } else {
      feedEl.innerHTML = [...history]
        .reverse()
        .slice(0, 24)
        .map((ev) => {
          const isBomb = ev.move_type === 8 || ev.move_name === "BOMB";
          const isPass = ev.move_type === 0;
          const seatCls = ev.player === 0 ? "is-me" : ev.player === 1 ? "is-right" : "is-left";
          return `<div class="p3-log-row ${seatCls}${isBomb ? " is-bomb" : ""}">
            <span class="p3-log-step tabular">#${ev.step ?? ""}</span>
            <span class="p3-log-who">${esc(SEAT_SHORT[ev.player] ?? ev.player)}</span>
            <span class="p3-log-act${isPass ? " is-pass" : ""}">${isBomb ? "💣 " : ""}${esc(ev.label)}</span>
          </div>`;
        })
        .join("");
    }

    // Settlement modal
    const modal = el("p3Modal");
    const reopenBtn = el("p3ReopenSettle");
    if (state.done) {
      roundOutcomes.set(Number(state.round_num), state.winner === 0 ? "win" : "lose");
      renderRoundDots();
      modal.classList.toggle("hidden", settleDismissed);
      reopenBtn.classList.toggle("hidden", !settleDismissed);

      const won = state.winner === 0;
      const titleEl = el("p3ModalTitle");
      titleEl.textContent = state.match_done
        ? "18 局完赛总结算"
        : won
          ? "你赢下了本局！"
          : `${SEAT_NAMES[state.winner]} 率先跑完`;
      titleEl.className = won ? "is-win" : "is-lose";

      const tags = [];
      tags.push(`<span class="p3-stag ${won ? "is-win" : "is-lose"}">${won ? "我方胜出" : "惜败"}</span>`);
      const anyShutdown = [0, 1, 2].some(
        (i) => i !== state.winner && (state.seat_sizes?.[i] ?? 0) >= 16
      );
      if (anyShutdown) tags.push(`<span class="p3-stag is-gold">全关双倍</span>`);
      const anyBomb = (state.bomb_scores || []).some((v) => v !== 0);
      if (anyBomb) tags.push(`<span class="p3-stag is-bomb">💣 末炸结算</span>`);
      el("p3ModalTags").innerHTML = tags.join("");

      el("p3ModalSub").textContent = `第 ${state.round_num} / ${total} 局 · 三人严格零和（总和恒为 0）`;
      el("p3ModalRows").innerHTML = [0, 1, 2]
        .map((i) => {
          const isW = state.winner === i;
          const isShut = !isW && (state.seat_sizes?.[i] ?? 0) >= 16;
          const rSc = state.round_scores?.[i] || 0;
          const mSc = state.match_scores?.[i] || 0;
          return `<tr class="${isW ? "is-winner-row" : ""}">
            <td>${esc(SEAT_NAMES[i])}${isW ? ` <span class="p3-row-badge win">胜</span>` : ""}${isShut ? ` <span class="p3-row-badge shut">全关</span>` : ""}</td>
            <td class="tabular">${fmtSigned(state.card_scores?.[i] || 0)}</td>
            <td class="tabular">${fmtSigned(state.bomb_scores?.[i] || 0)}</td>
            <td class="tabular p3-net ${scoreClass(rSc)}">${fmtSigned(rSc)}</td>
            <td class="tabular ${scoreClass(mSc)}">${fmtSigned(mSc)}</td>
          </tr>`;
        })
        .join("");

      const nextBtn = el("p3NextRoundBtn");
      nextBtn.style.display = state.match_done ? "none" : "";
      el("p3ModalNewBtn").textContent = state.match_done ? "再来一场" : "重新开场";
    } else {
      modal.classList.add("hidden");
      reopenBtn.classList.add("hidden");
    }

    renderControls();
  }

  function applyState(next) {
    if (destroyed) return;
    state = next;
    hintIdx = 0;
    selectedIds.clear();
    settleDismissed = false;
    el("p3ConnDot").className = "status-dot online";
    render();
    try {
      const evs = next.events || [];
      if (next.done) {
        if (next.winner === 0) sound.win?.();
        else sound.lose?.();
      } else if (evs.some((e) => e.move_type === 8 || e.move_name === "BOMB")) {
        sound.bomb?.();
      } else if (evs.some((e) => e.move_type > 0)) {
        sound.slide?.();
      } else if (evs.some((e) => e.move_type === 0)) {
        sound.pass?.();
      }
    } catch {
      /* ignore audio errors */
    }
  }

  async function startNew() {
    if (busy) return;
    roundOutcomes.clear();
    lastRenderStep = -1;
    setBusy(true);
    try {
      const data = await api.pdk3pNew();
      applyState(data);
    } catch (err) {
      el("p3ConnDot").className = "status-dot offline";
      toast(err?.message || "开局失败，请稍后重试", true);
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
      toast(err?.message || "所选牌型不合法", true);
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
      toast(err?.message || "开启下一局失败", true);
    } finally {
      if (!destroyed) setBusy(false);
    }
  }

  function refreshSelectionDom() {
    const handEl = el("p3Hand");
    if (!handEl) return;
    handEl.querySelectorAll(".p3-card-hand").forEach((node) => {
      const cid = Number(node.dataset.cid);
      const isSel = selectedIds.has(cid);
      node.classList.toggle("is-selected", isSel);
      node.setAttribute("aria-pressed", String(isSel));
    });
    renderControls();
  }

  function applyDragToggle(cardEl) {
    if (!cardEl) return;
    const cid = Number(cardEl.dataset.cid);
    if (!Number.isFinite(cid) || dragSeen.has(cid)) return;
    dragSeen.add(cid);
    if (dragMode) selectedIds.add(cid);
    else selectedIds.delete(cid);
    cardEl.classList.toggle("is-selected", selectedIds.has(cid));
    cardEl.setAttribute("aria-pressed", String(selectedIds.has(cid)));
    try {
      sound.click?.();
    } catch {
      /* ignore */
    }
    renderControls();
  }

  const handEl = el("p3Hand");
  const onPointerDown = (e) => {
    if (e.button === 2) return;
    const cardEl = e.target.closest(".p3-card-hand");
    if (!cardEl || !state || state.done || state.current_player !== 0 || busy) return;
    const cid = Number(cardEl.dataset.cid);
    const now = Date.now();

    // Quick double-tap single card play
    if (lastTapId === cid && now - lastTapTs < 340 && selectedIds.size === 1 && selectedIds.has(cid)) {
      const matched = findMatchedLegalMove(state, selectedIds);
      if (matched) {
        lastTapId = null;
        playSelected(false);
        return;
      }
    }
    lastTapId = cid;
    lastTapTs = now;

    dragging = true;
    dragSeen = new Set();
    dragMode = !selectedIds.has(cid);
    applyDragToggle(cardEl);
    handEl.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragging) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".p3-card-hand");
    if (hit && handEl.contains(hit)) applyDragToggle(hit);
  };

  const onPointerUp = () => {
    dragging = false;
    dragSeen.clear();
  };

  const onContextMenu = (e) => {
    e.preventDefault();
    if (selectedIds.size > 0) {
      selectedIds.clear();
      refreshSelectionDom();
    }
  };

  const onKeyDown = (e) => {
    if (destroyed || !state || busy) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (state.done) {
      if (e.key === "Enter" && !state.match_done) {
        e.preventDefault();
        goNextRound();
      }
      return;
    }
    if (state.current_player !== 0) return;

    if (e.key === "Enter" && selectedIds.size > 0) {
      e.preventDefault();
      playSelected(false);
    } else if ((e.key === "h" || e.key === "H") && state.legal_moves?.length) {
      e.preventDefault();
      triggerHint();
    } else if ((e.key === "p" || e.key === "P") && state.can_pass) {
      e.preventDefault();
      playSelected(true);
    } else if (e.key === "Escape" && selectedIds.size > 0) {
      e.preventDefault();
      selectedIds.clear();
      refreshSelectionDom();
    }
  };

  function triggerHint() {
    const moves = state?.legal_moves || [];
    if (!moves.length) {
      toast("当前无牌可管，请点「要不起」");
      return;
    }
    const mv = moves[hintIdx % moves.length];
    hintIdx += 1;
    selectedIds = new Set(mv.card_ids);
    refreshSelectionDom();
    try {
      sound.click?.();
    } catch {
      /* ignore */
    }
  }

  handEl.addEventListener("pointerdown", onPointerDown);
  handEl.addEventListener("pointermove", onPointerMove);
  handEl.addEventListener("contextmenu", onContextMenu);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("keydown", onKeyDown);

  el("p3NewMatch").addEventListener("click", startNew);
  el("p3ModalNewBtn").addEventListener("click", startNew);
  el("p3NextRoundBtn").addEventListener("click", goNextRound);
  el("p3DismissSettle").addEventListener("click", () => {
    settleDismissed = true;
    render();
  });
  el("p3ReopenSettle").addEventListener("click", () => {
    settleDismissed = false;
    render();
  });
  el("p3ClearBtn").addEventListener("click", () => {
    selectedIds.clear();
    refreshSelectionDom();
  });
  el("p3HintBtn").addEventListener("click", triggerHint);
  el("p3PassBtn").addEventListener("click", () => playSelected(true));
  el("p3PlayBtn").addEventListener("click", () => playSelected(false));

  startNew();

  return () => {
    destroyed = true;
    handEl.removeEventListener("pointerdown", onPointerDown);
    handEl.removeEventListener("pointermove", onPointerMove);
    handEl.removeEventListener("contextmenu", onContextMenu);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("keydown", onKeyDown);
  };
}
