import { CONFIG } from "../../config.js";
import { api } from "../../core/api.js";
import { sound } from "../../core/sound.js";
import { getTileMeta, isBirdHit, renderMahjongTile } from "./tiles.js";

const WINDS = ["东", "南", "西", "北"];
const SEAT_SHORT = ["你", "下家", "对家", "上家"];
const SEAT_LABELS = ["我方", "下家 · 水箭龟", "对家 · 水箭龟", "上家 · 水箭龟"];

const PHASE_LABELS = {
  Piao: "飘分阶段",
  QishouHu: "起手胡阶段",
  MainPlay: "出牌阶段",
  Claim: "吃碰杠胡响应",
  KaiGangResolve: "开杠结算",
  QiangGang: "抢杠胡响应",
  HaidingOffer: "海底捞月",
  Done: "本局结束",
};

const WATER_CREST_SVG = `<svg viewBox="0 0 36 36" width="22" height="22" fill="none" aria-hidden="true">
  <path d="M18 5.5C18 5.5 27.5 15.6 27.5 21.8C27.5 27 23.2 31 18 31C12.8 31 8.5 27 8.5 21.8C8.5 15.6 18 5.5 18 5.5Z" fill="rgba(125,211,252,0.22)" stroke="#93e2ff" stroke-width="2" stroke-linejoin="round"/>
  <path d="M13.8 22.8C14.8 25 16.8 26.2 19.3 26.2" stroke="#e0f7ff" stroke-width="2" stroke-linecap="round"/>
</svg>`;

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

function scoreCls(v) {
  const n = Number(v || 0);
  return n > 0 ? "pos" : n < 0 ? "neg" : "";
}

function seatWind(seat, dealer) {
  return WINDS[(seat - (Number(dealer) || 0) + 4) % 4] || "东";
}

function expandCountsToTiles(counts) {
  const out = [];
  if (!Array.isArray(counts)) return out;
  for (let t = 0; t < 27; t++) {
    const n = Number(counts[t] || 0);
    for (let k = 0; k < n; k++) out.push(t);
  }
  return out;
}

function renderOppBacks(count, orientation = "h") {
  const n = Math.min(Math.max(Number(count || 0), 0), orientation === "h" ? 13 : 9);
  if (n === 0) return "";
  let html = "";
  for (let i = 0; i < n; i++) {
    html += `<span class="cm-opp-back${orientation === "v" ? " is-v" : ""}"></span>`;
  }
  return html;
}

function renderMelds(melds, { isSelf = false, variant = "meld" } = {}) {
  if (!Array.isArray(melds) || !melds.length) return "";
  return melds
    .map((m) => {
      const t = m.tile;
      if (m.kind === "AnGang") {
        if (t === null || t === undefined) {
          return `<span class="cm-meld-grp is-angang" title="暗杠">${renderMahjongTile(0, { variant, back: true }).repeat(4)}</span>`;
        }
        const face = renderMahjongTile(t, { variant, show258: false });
        const bk = renderMahjongTile(0, { variant, back: true });
        return `<span class="cm-meld-grp is-angang" title="暗杠 ${esc(getTileMeta(t).label)}">${isSelf ? bk + face + face + bk : bk + bk + bk + bk}</span>`;
      }
      if (m.kind === "Chi") {
        const base = Number(t);
        return `<span class="cm-meld-grp" title="吃">${renderMahjongTile(base, { variant, show258: false })}${renderMahjongTile(base + 1, { variant, show258: false })}${renderMahjongTile(base + 2, { variant, show258: false })}</span>`;
      }
      const cnt = m.kind === "Pon" ? 3 : 4;
      const lbl = m.kind === "Pon" ? "碰" : "杠";
      return `<span class="cm-meld-grp" title="${lbl} ${esc(getTileMeta(t).label)}">${renderMahjongTile(t, { variant, show258: false }).repeat(cnt)}</span>`;
    })
    .join("");
}

function renderRiver(discards, latestSeat, seatIdx) {
  if (!Array.isArray(discards) || !discards.length) {
    return `<span class="cm-river-empty"></span>`;
  }
  const lastIdx = discards.length - 1;
  return discards
    .map((d, idx) => {
      const isLatest = latestSeat === seatIdx && idx === lastIdx && !d.claimed;
      return renderMahjongTile(d.tile, {
        variant: "river",
        claimed: Boolean(d.claimed),
        latest: isLatest,
        show258: false,
      });
    })
    .join("");
}

function resolveChiTiles(actionId, focusTile) {
  if (focusTile === null || focusTile === undefined) return null;
  const f = Number(focusTile);
  const suit = Math.floor(f / 9);
  const base = actionId === 27 ? f - 2 : actionId === 28 ? f - 1 : f;
  const seq = [base, base + 1, base + 2];
  if (seq.some((t) => t < 0 || t > 26 || Math.floor(t / 9) !== suit)) return null;
  return seq;
}

function getActionGroup(id) {
  if (id === 85) return { cls: "hu", priority: 1 };
  if (id === 87) return { cls: "haiding", priority: 2 };
  if (id >= 58 && id <= 84) return { cls: "gang", priority: 3, tile: id - 58 };
  if (id >= 31 && id <= 57) return { cls: "bu", priority: 4, tile: id - 31 };
  if (id === 30) return { cls: "pon", priority: 5 };
  if (id >= 27 && id <= 29) return { cls: "chi", priority: 6 };
  if (id >= 88 && id <= 91) return { cls: "piao", priority: 7 };
  return { cls: "pass", priority: 99 };
}

function findLatestDiscardSeat(data, fallbackSeat) {
  const st = data?.state || {};
  const discards = st.discards || [[], [], [], []];
  const evs = data?.events || [];

  for (let i = evs.length - 1; i >= 0; i--) {
    const ev = evs[i];
    if (ev && ev.action >= 0 && ev.action < 27 && Number.isInteger(ev.seat)) {
      const arr = discards[ev.seat] || [];
      const tail = arr[arr.length - 1];
      if (tail && !tail.claimed && tail.tile === ev.action) {
        return ev.seat;
      }
      return -1;
    }
    if (ev && ev.action >= 27 && ev.action <= 84) {
      // Last action was a claim (chi/pon/gang), so prior discard was consumed
      return -1;
    }
  }

  if (fallbackSeat >= 0 && fallbackSeat < 4) {
    const arr = discards[fallbackSeat] || [];
    const tail = arr[arr.length - 1];
    if (tail && !tail.claimed) return fallbackSeat;
  }

  // Fallback during Claim phase: match focus_tile against unclaimed river tails
  if (st.focus_tile !== null && st.focus_tile !== undefined) {
    for (let s = 3; s >= 0; s--) {
      const arr = discards[s] || [];
      const tail = arr[arr.length - 1];
      if (tail && !tail.claimed && tail.tile === st.focus_tile) return s;
    }
  }
  return -1;
}

export function mount(container, { showToast } = {}) {
  let data = null;
  let busy = false;
  let destroyed = false;
  let selectedTileIdx = null;
  let selectedTileId = null;
  let lastDiscardSeat = -1;
  let settleDismissed = false;
  let lastTapIdx = null;
  let lastTapTs = 0;

  const toast = (msg, isErr = false) => {
    if (typeof showToast === "function") showToast(msg, isErr);
  };

  container.innerHTML = `
    <section class="cm-view" aria-label="长沙麻将在线对战台">
      <div class="cm-table-frame">
        <div class="cm-tabletop">
          <!-- Top Bar -->
          <header class="cm-head">
            <div class="cm-head-left">
              <span class="status-dot online" id="cmConnDot" aria-hidden="true"></span>
              <span class="cm-brand-pill">
                <span class="cm-brand-dex">#009</span>
                <span>水箭龟 · CSMJ-Zero v2</span>
              </span>
              <span class="cm-meta-pill tabular" id="cmRoundChip">第 — 局</span>
              <span class="cm-meta-pill cm-rule-pill" id="cmPresetChip">258 将 · 起手胡 · 扎鸟</span>
            </div>
            <div class="cm-head-right">
              <button type="button" class="tbtn" id="cmNewBtn">新开一局</button>
            </div>
          </header>

          <!-- 4-Player Solid Walnut & Pine Felt Mahjong Table -->
          <div class="cm-board">
            <!-- North Seat (Seat 2 · 对家) -->
            <div class="cm-seat cm-seat-north" id="cmSeat2">
              <div class="cm-seat-bar">
                <div class="cm-avatar-badge" aria-hidden="true">${WATER_CREST_SVG}</div>
                <div class="cm-seat-id">
                  <div class="cm-seat-row">
                    <span class="cm-wind-tag" id="cmWind2">西</span>
                    <span class="cm-seat-name">对家 · 水箭龟</span>
                    <span class="cm-dealer-seal hidden" id="cmDlr2">庄</span>
                  </div>
                  <div class="cm-seat-sub">
                    <span class="tabular" id="cmLen2">13 张</span>
                    <span class="cm-score tabular" id="cmSc2">0</span>
                  </div>
                </div>
              </div>
              <div class="cm-opp-rack">
                <div class="cm-opp-backs" id="cmBacks2" aria-hidden="true"></div>
                <div class="cm-melds" id="cmMeld2"></div>
              </div>
            </div>

            <!-- West Seat (Seat 3 · 上家) -->
            <div class="cm-seat cm-seat-west" id="cmSeat3">
              <div class="cm-seat-bar">
                <div class="cm-avatar-badge" aria-hidden="true">${WATER_CREST_SVG}</div>
                <div class="cm-seat-id">
                  <div class="cm-seat-row">
                    <span class="cm-wind-tag" id="cmWind3">北</span>
                    <span class="cm-seat-name">上家 · 水箭龟</span>
                    <span class="cm-dealer-seal hidden" id="cmDlr3">庄</span>
                  </div>
                  <div class="cm-seat-sub">
                    <span class="tabular" id="cmLen3">13 张</span>
                    <span class="cm-score tabular" id="cmSc3">0</span>
                  </div>
                </div>
              </div>
              <div class="cm-opp-backs is-side" id="cmBacks3" aria-hidden="true"></div>
              <div class="cm-melds is-side" id="cmMeld3"></div>
            </div>

            <!-- Center Mahjong Well: 4 Tidy Rivers + Central Square Control Compass -->
            <div class="cm-well">
              <div class="cm-river-zone cm-river-north" aria-label="对家牌河">
                <span class="cm-river-lbl">对家牌河</span>
                <div class="cm-river-grid" id="cmRiver2"></div>
              </div>

              <div class="cm-river-zone cm-river-west" aria-label="上家牌河">
                <span class="cm-river-lbl">上家</span>
                <div class="cm-river-grid" id="cmRiver3"></div>
              </div>

              <!-- Square Central Mahjong Compass -->
              <div class="cm-compass" id="cmCompass" aria-label="牌桌中控罗盘">
                <span class="cm-cwind cm-cwind-n" id="cmCWind2">西</span>
                <span class="cm-cwind cm-cwind-w" id="cmCWind3">北</span>
                <span class="cm-cwind cm-cwind-e" id="cmCWind1">南</span>
                <span class="cm-cwind cm-cwind-s" id="cmCWind0">东</span>
                <div class="cm-compass-core">
                  <div class="cm-wall-readout tabular">
                    <span class="cm-wall-pre">余</span>
                    <strong id="cmWallNum">—</strong>
                    <span class="cm-wall-suf">张</span>
                  </div>
                  <div class="cm-compass-sub" id="cmCompassSub">
                    <span id="cmCompassRound">第 1 局</span>
                    <span class="cm-compass-dealer" id="cmCompassDealer">庄：我方</span>
                  </div>
                  <div class="cm-phase-tag" id="cmPhaseChip">连接引擎…</div>
                </div>
              </div>

              <div class="cm-river-zone cm-river-east" aria-label="下家牌河">
                <span class="cm-river-lbl">下家</span>
                <div class="cm-river-grid" id="cmRiver1"></div>
              </div>

              <div class="cm-river-zone cm-river-south" aria-label="自家牌河">
                <span class="cm-river-lbl">自家牌河</span>
                <div class="cm-river-grid" id="cmRiver0"></div>
              </div>
            </div>

            <!-- East Seat (Seat 1 · 下家) -->
            <div class="cm-seat cm-seat-east" id="cmSeat1">
              <div class="cm-seat-bar">
                <div class="cm-avatar-badge" aria-hidden="true">${WATER_CREST_SVG}</div>
                <div class="cm-seat-id">
                  <div class="cm-seat-row">
                    <span class="cm-wind-tag" id="cmWind1">南</span>
                    <span class="cm-seat-name">下家 · 水箭龟</span>
                    <span class="cm-dealer-seal hidden" id="cmDlr1">庄</span>
                  </div>
                  <div class="cm-seat-sub">
                    <span class="tabular" id="cmLen1">13 张</span>
                    <span class="cm-score tabular" id="cmSc1">0</span>
                  </div>
                </div>
              </div>
              <div class="cm-opp-backs is-side" id="cmBacks1" aria-hidden="true"></div>
              <div class="cm-melds is-side" id="cmMeld1"></div>
            </div>

            <!-- South Seat (Seat 0 · Human Player) -->
            <div class="cm-seat-south" id="cmSeat0">
              <!-- Floating Non-Obstructive Claim / Hu / Chi / Pon / Gang Action Strip -->
              <div class="cm-float-actions hidden" id="cmActions" aria-label="可执行操作"></div>

              <div class="cm-south-bar">
                <div class="cm-south-left">
                  <span class="cm-wind-tag is-mine" id="cmWind0">东</span>
                  <span class="cm-my-title">我方</span>
                  <span class="cm-dealer-seal hidden" id="cmDlr0">庄</span>
                  <span class="cm-score tabular" id="cmSc0">0</span>
                  <span class="cm-shanten-pill" id="cmTing0"></span>
                </div>

                <div class="cm-waits-strip hidden" id="cmWaitsBar" aria-label="听牌提示"></div>

                <div class="cm-south-right">
                  <span class="cm-tap-hint" id="cmTapHint">点选立牌再点打出 · 双击快打 · <a href="${esc(CONFIG.telegramGroupUrl)}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">🧪 进群领 JJ麻将/长沙麻将内测端与激活码 ↗</a></span>
                  <div class="cm-feed-pills" id="cmFeed"></div>
                </div>
              </div>

              <div class="cm-hand-stage">
                <div class="cm-melds cm-my-melds" id="cmMeld0"></div>
                <div class="cm-hand-divider hidden" id="cmHandDivider" aria-hidden="true"></div>
                <div class="cm-hand-rack" id="cmHand" aria-label="你的麻将手牌"></div>
              </div>
            </div>
          </div>

          <!-- Grand Hu & Zha-Niao Settlement Modal -->
          <div class="cm-modal-backdrop hidden" id="cmModal" role="dialog" aria-modal="true" aria-labelledby="cmModalTitle">
            <div class="cm-modal">
              <div class="cm-modal-head">
                <div>
                  <h2 id="cmModalTitle">本局结算</h2>
                  <p class="cm-modal-sub" id="cmModalSub"></p>
                </div>
                <button type="button" class="icon-close" id="cmDismissModal" title="收起查看牌桌">×</button>
              </div>

              <div class="cm-fan-badges" id="cmFanBadges"></div>

              <div class="cm-winner-showcase hidden" id="cmWinnerShowcase">
                <div class="cm-showcase-lbl" id="cmWinnerLbl">赢家牌型展示</div>
                <div class="cm-showcase-tiles" id="cmWinnerTiles"></div>
              </div>

              <div class="cm-birds-box hidden" id="cmBirdsBox">
                <div class="cm-showcase-lbl">扎鸟翻牌（1 / 5 / 9 中鸟）</div>
                <div class="cm-birds-row" id="cmBirdsRow"></div>
              </div>

              <table class="cm-score-table">
                <thead>
                  <tr>
                    <th>座位</th>
                    <th>风位</th>
                    <th>本局分</th>
                    <th>累计总分</th>
                  </tr>
                </thead>
                <tbody id="cmModalRows"></tbody>
              </table>

              <div class="cm-modal-actions">
                <button type="button" class="cm-mbtn cm-mbtn-soft" id="cmModalNewBtn">重开新局</button>
                <button type="button" class="cm-mbtn cm-mbtn-primary" id="cmNextRoundBtn">再来一局</button>
              </div>

              <div class="cm-modal-promo">
                <a class="cm-promo-tg" href="${esc(CONFIG.telegramGroupUrl)}" target="_blank" rel="noopener noreferrer">
                  🧪 寻找测试员：进 TG 交流群领 JJ麻将 / 长沙麻将内测端与激活码，完成 3 轮测试送使用天数 ↗
                </a>
              </div>
            </div>
          </div>

          <button type="button" class="cm-reopen-pill hidden" id="cmReopenModal">查看胡牌结算 / 再来一局</button>
        </div>
      </div>
    </section>
  `;

  const el = (id) => container.querySelector(`#${id}`);

  function renderActionBar(nonDiscard, focusTile) {
    const actBar = el("cmActions");
    if (!nonDiscard.length || data.is_done || data.current_player !== 0) {
      actBar.innerHTML = "";
      actBar.classList.add("hidden");
      return;
    }

    const sorted = [...nonDiscard].sort(
      (a, b) => getActionGroup(a.id).priority - getActionGroup(b.id).priority
    );

    const html = sorted
      .map((a) => {
        const grp = getActionGroup(a.id);
        // Chi options: show visual 3-tile sequence card directly on the button!
        if (grp.cls === "chi") {
          const seq = resolveChiTiles(a.id, focusTile);
          const tilesHtml = seq
            ? `<span class="cm-chi-seq">${seq
                .map((t) =>
                  renderMahjongTile(t, {
                    variant: "mini",
                    drawn: false,
                    selected: t === Number(focusTile),
                    show258: false,
                  })
                )
                .join("")}</span>`
            : "";
          return `<button type="button" class="cm-act-btn is-chi has-tiles" data-act="${a.id}"${busy ? " disabled" : ""}>
            <span class="cm-act-lbl">${esc(a.label)}</span>
            ${tilesHtml}
          </button>`;
        }

        // Gang / Bu options with specific tile preview
        if ((grp.cls === "gang" || grp.cls === "bu") && Number.isInteger(grp.tile)) {
          const mini = renderMahjongTile(grp.tile, { variant: "mini", show258: false });
          return `<button type="button" class="cm-act-btn is-${grp.cls} has-tiles" data-act="${a.id}"${busy ? " disabled" : ""}>
            <span class="cm-act-lbl">${esc(a.label)}</span>
            <span class="cm-chi-seq">${mini}</span>
          </button>`;
        }

        // Pon preview of focus tile
        if (grp.cls === "pon" && focusTile !== null && focusTile !== undefined) {
          const mini = renderMahjongTile(focusTile, { variant: "mini", show258: false });
          return `<button type="button" class="cm-act-btn is-pon has-tiles" data-act="${a.id}"${busy ? " disabled" : ""}>
            <span class="cm-act-lbl">${esc(a.label)}</span>
            <span class="cm-chi-seq">${mini}</span>
          </button>`;
        }

        return `<button type="button" class="cm-act-btn is-${grp.cls}" data-act="${a.id}"${busy ? " disabled" : ""}>
          <span class="cm-act-lbl">${esc(a.label)}</span>
        </button>`;
      })
      .join("");

    actBar.innerHTML = html;
    actBar.classList.remove("hidden");
  }

  function renderSettlementModal(st, totalSc) {
    const modal = el("cmModal");
    const reopenBtn = el("cmReopenModal");
    if (!data.is_done) {
      modal.classList.add("hidden");
      reopenBtn.classList.add("hidden");
      return;
    }

    modal.classList.toggle("hidden", settleDismissed);
    reopenBtn.classList.toggle("hidden", !settleDismissed);

    const r = st.result || {};
    const winners = Array.isArray(r.winners) ? r.winners : [];
    const dealer = Number(st.dealer ?? 0);
    const titleEl = el("cmModalTitle");

    if (r.is_draw) {
      titleEl.textContent = "荒庄流局";
      titleEl.className = "is-draw";
    } else if (winners.includes(0)) {
      const isZimo = r.loser === null || r.loser === undefined;
      titleEl.textContent = isZimo ? "恭喜自摸胡牌！" : "恭喜胡牌获胜！";
      titleEl.className = "is-win";
    } else {
      titleEl.textContent = `${winners.map((w) => SEAT_LABELS[w] || `座位${w}`).join(" / ")} 胡牌`;
      titleEl.className = "is-lose";
    }

    const winModeTxt = r.is_draw
      ? "牌墙摸尽无人胡牌"
      : r.loser === null || r.loser === undefined
        ? "自摸"
        : `${SEAT_SHORT[r.loser] ?? r.loser} 点炮`;
    el("cmModalSub").textContent = `第 ${data.round_num} 局 · ${winModeTxt} · 四家严格零和`;

    // Winning fan badges & Qishou Hu badges
    const badges = [];
    for (const entry of r.winning_patterns || []) {
      const [seat, names, mult] = entry;
      const who = SEAT_SHORT[seat] ?? seat;
      for (const nm of names || []) {
        const isDahu = nm !== "平胡";
        badges.push(
          `<span class="cm-fan-pill${isDahu ? " is-dahu" : ""}">${esc(who)} · ${esc(nm)}</span>`
        );
      }
      if (mult) {
        badges.push(`<span class="cm-fan-pill is-mult">${esc(who)} ×${mult} 倍</span>`);
      }
    }
    for (const q of r.qishou_logs || []) {
      const [seat, names, mult] = q;
      const who = SEAT_SHORT[seat] ?? seat;
      badges.push(
        `<span class="cm-fan-pill is-qishou">起手胡 · ${esc(who)}：${esc((names || []).join(" / "))} ×${mult}</span>`
      );
    }
    el("cmFanBadges").innerHTML = badges.join("");

    // Winner's complete hand & melds showcase
    const showcaseEl = el("cmWinnerShowcase");
    if (!r.is_draw && winners.length > 0) {
      const w = winners[0];
      const wMelds = st.melds?.[w] || [];
      const wTiles = expandCountsToTiles(st.hands?.[w] || []);
      const focus = st.focus_tile;
      let winTileHtml = "";
      let mainTiles = wTiles;
      if (focus !== null && focus !== undefined) {
        const idx = wTiles.lastIndexOf(Number(focus));
        if (idx >= 0) {
          mainTiles = [...wTiles.slice(0, idx), ...wTiles.slice(idx + 1)];
          winTileHtml = renderMahjongTile(focus, { variant: "meld", drawn: true, show258: false });
        } else {
          winTileHtml = renderMahjongTile(focus, { variant: "meld", drawn: true, show258: false });
        }
      }
      el("cmWinnerLbl").textContent = `${SEAT_LABELS[w] || "赢家"} 完整胡牌手牌与副露`;
      el("cmWinnerTiles").innerHTML =
        (wMelds.length ? `<div class="cm-showcase-melds">${renderMelds(wMelds, { isSelf: true, variant: "meld" })}</div>` : "") +
        `<div class="cm-showcase-hand">${mainTiles.map((t) => renderMahjongTile(t, { variant: "meld", show258: false })).join("")}${winTileHtml}</div>`;
      showcaseEl.classList.remove("hidden");
    } else {
      showcaseEl.classList.add("hidden");
    }

    // 3D Zha-Niao Bird Flip Cards
    const birdsBox = el("cmBirdsBox");
    const birds = Array.isArray(r.birds) ? r.birds : [];
    if (birds.length > 0) {
      el("cmBirdsRow").innerHTML = birds
        .map((b) => {
          const hit = isBirdHit(b);
          return `<div class="cm-bird-card${hit ? " is-hit" : ""}">
            ${renderMahjongTile(b, { variant: "bird", birdHit: hit, show258: false })}
            <span class="cm-bird-tag">${hit ? "✦ 中鸟" : esc(getTileMeta(b).label)}</span>
          </div>`;
        })
        .join("");
      birdsBox.classList.remove("hidden");
    } else {
      birdsBox.classList.add("hidden");
    }

    // 4-player score table
    el("cmModalRows").innerHTML = [0, 1, 2, 3]
      .map((i) => {
        const isW = winners.includes(i);
        const isL = r.loser === i;
        const sc = data.scores?.[i] || 0;
        const tot = totalSc[i] || 0;
        return `<tr class="${isW ? "is-win-row" : ""}">
          <td>
            ${esc(SEAT_LABELS[i])}
            ${dealer === i ? `<span class="cm-row-tag dealer">庄</span>` : ""}
            ${isW ? `<span class="cm-row-tag win">胡</span>` : ""}
            ${isL ? `<span class="cm-row-tag lose">点炮</span>` : ""}
          </td>
          <td>${seatWind(i, dealer)}风</td>
          <td class="tabular cm-net ${scoreCls(sc)}">${fmtSigned(sc)}</td>
          <td class="tabular ${scoreCls(tot)}">${fmtSigned(tot)}</td>
        </tr>`;
      })
      .join("");
  }

  function render() {
    if (!data) return;
    const st = data.state || {};
    const dealer = Number(st.dealer ?? data.dealer ?? 0);
    const totalSc = data.total_scores || [0, 0, 0, 0];

    lastDiscardSeat = findLatestDiscardSeat(data, lastDiscardSeat);

    el("cmRoundChip").textContent = `第 ${data.round_num} 局`;
    el("cmWallNum").textContent = String(st.wall_remaining ?? "—");
    el("cmCompassRound").textContent = `第 ${data.round_num} 局`;
    el("cmCompassDealer").textContent = `庄：${SEAT_SHORT[dealer] ?? "东"}`;
    el("cmPhaseChip").textContent = data.is_done
      ? "本局已结算"
      : data.current_player === 0
        ? `${PHASE_LABELS[data.phase] || data.phase} · 轮到你`
        : `${SEAT_SHORT[data.current_player] || ""} 思考中…`;
    el("cmPhaseChip").classList.toggle("is-my-turn", !data.is_done && data.current_player === 0);

    for (let s = 0; s < 4; s++) {
      const wind = seatWind(s, dealer);
      const active = !data.is_done && data.current_player === s;

      el(`cmWind${s}`).textContent = wind;
      el(`cmCWind${s}`).textContent = wind;
      el(`cmCWind${s}`).classList.toggle("is-active", active);
      el(`cmCWind${s}`).classList.toggle("is-dealer", dealer === s);

      el(`cmDlr${s}`).classList.toggle("hidden", dealer !== s);
      el(`cmSeat${s}`).classList.toggle("is-active", active);

      const scEl = el(`cmSc${s}`);
      scEl.textContent = fmtSigned(totalSc[s]);
      scEl.className = `cm-score tabular ${scoreCls(totalSc[s])}`;

      if (s > 0) {
        const len = st.hand_lens?.[s] ?? 0;
        el(`cmLen${s}`).textContent = `${len} 张`;
        el(`cmBacks${s}`).innerHTML = renderOppBacks(len, s === 2 ? "h" : "v");
      }

      el(`cmMeld${s}`).innerHTML = renderMelds(st.melds?.[s] || [], { isSelf: s === 0 });
      el(`cmRiver${s}`).innerHTML = renderRiver(st.discards?.[s] || [], lastDiscardSeat, s);
    }

    // Shanten & Ting waits bar
    const tingLocked = Boolean(st.is_ting_locked?.[0]);
    const bestSh = data.shanten?.best;
    const tingEl = el("cmTing0");
    if (tingLocked) {
      tingEl.textContent = "已报听锁定";
      tingEl.className = "cm-shanten-pill is-ting";
    } else if (bestSh === 0) {
      tingEl.textContent = "已听牌";
      tingEl.className = "cm-shanten-pill is-ting";
    } else if (Number.isFinite(bestSh)) {
      tingEl.textContent = `${bestSh} 向听`;
      tingEl.className = "cm-shanten-pill";
    } else {
      tingEl.textContent = "";
      tingEl.className = "cm-shanten-pill hidden";
    }

    const waits = data.shanten?.waits || [];
    const waitsBar = el("cmWaitsBar");
    if (waits.length > 0 && !data.is_done) {
      waitsBar.classList.remove("hidden");
      waitsBar.innerHTML =
        `<span class="cm-waits-lbl">听牌</span>` +
        waits
          .slice(0, 7)
          .map(
            (w) =>
              `<span class="cm-wait-chip${w.is_dahu ? " is-dahu" : ""}">
                ${Number.isInteger(w.tile) ? renderMahjongTile(w.tile, { variant: "mini", show258: false }) : `<span>${esc(w.tile_name)}</span>`}
                <span class="cm-wait-rem tabular">余${w.remaining}${w.is_dahu ? "·大" : ""}</span>
              </span>`
          )
          .join("");
    } else {
      waitsBar.classList.add("hidden");
    }

    // Compact recent events pills
    const evs = (data.events || []).slice(-3).reverse();
    el("cmFeed").innerHTML = evs
      .map(
        (e) =>
          `<span class="cm-feed-pill">${esc(SEAT_SHORT[e.seat] ?? e.seat)}·${esc(e.label)}</span>`
      )
      .join("");

    // Floating Action Bar (Hu / Gang / Bu / Pon / Chi / Haiding / Piao / Pass)
    const legal = data.legal_named || [];
    const legalDiscardSet = new Set(legal.filter((a) => a.id >= 0 && a.id < 27).map((a) => a.id));
    const nonDiscard = legal.filter((a) => a.id >= 27);
    renderActionBar(nonDiscard, st.focus_tile);

    // Human Hand Tiles (Standing 3D Ivory-Jade Porcelain + 12px draw gap on 14th tile)
    const tiles = expandCountsToTiles(st.hands?.[0] || []);
    const focus = st.focus_tile;
    let drawnIdx = -1;
    if (
      data.phase === "MainPlay" &&
      data.current_player === 0 &&
      focus !== null &&
      focus !== undefined &&
      tiles.length % 3 === 2
    ) {
      drawnIdx = tiles.lastIndexOf(Number(focus));
    }
    const ordered =
      drawnIdx >= 0
        ? [...tiles.slice(0, drawnIdx), ...tiles.slice(drawnIdx + 1), tiles[drawnIdx]]
        : tiles;

    const myTurnDiscard = !busy && !data.is_done && data.current_player === 0 && legalDiscardSet.size > 0;
    if (
      selectedTileIdx !== null &&
      (selectedTileIdx >= ordered.length ||
        ordered[selectedTileIdx] !== selectedTileId ||
        !myTurnDiscard ||
        !legalDiscardSet.has(ordered[selectedTileIdx]))
    ) {
      selectedTileIdx = null;
      selectedTileId = null;
    }

    const hasSelfMelds = (st.melds?.[0] || []).length > 0;
    el("cmHandDivider").classList.toggle("hidden", !hasSelfMelds);

    el("cmHand").innerHTML = ordered
      .map((t, idx) => {
        const canDiscard = myTurnDiscard && legalDiscardSet.has(t);
        const dimmed = myTurnDiscard && !canDiscard;
        return renderMahjongTile(t, {
          variant: "hand",
          playable: canDiscard,
          dimmed,
          selected: selectedTileIdx === idx,
          drawn: drawnIdx >= 0 && idx === ordered.length - 1,
          tileIdx: idx,
        });
      })
      .join("");

    const tapHint = el("cmTapHint");
    if (data.is_done) {
      tapHint.textContent = "本局已结束";
    } else if (busy) {
      tapHint.textContent = "等待水箭龟响应…";
    } else if (selectedTileIdx !== null && selectedTileId !== null) {
      tapHint.textContent = `再点一次打出「${getTileMeta(selectedTileId).label}」`;
      tapHint.classList.add("is-accent");
    } else if (nonDiscard.length > 0 && data.current_player === 0) {
      tapHint.textContent = "请在上方选择操作";
      tapHint.classList.add("is-accent");
    } else {
      tapHint.textContent = "点选立牌再点打出 · 双击快打";
      tapHint.classList.remove("is-accent");
    }

    renderSettlementModal(st, totalSc);
  }

  async function runCall(fn, errMsg, soundType = "slide") {
    if (busy) return;
    busy = true;
    selectedTileIdx = null;
    selectedTileId = null;
    render();
    try {
      const next = await fn();
      if (!destroyed) {
        data = next;
        settleDismissed = false;
        el("cmConnDot").className = "status-dot online";
        try {
          if (next.is_done) {
            const winners = next.state?.result?.winners || [];
            if (winners.includes(0)) sound.win?.();
            else sound.lose?.();
          } else if (soundType === "slide") {
            sound.slide?.();
          }
        } catch {
          /* ignore audio errors */
        }
      }
    } catch (err) {
      el("cmConnDot").className = "status-dot offline";
      toast(err?.message || errMsg, true);
    } finally {
      if (!destroyed) {
        busy = false;
        render();
      }
    }
  }

  el("cmNewBtn").addEventListener("click", () => {
    lastDiscardSeat = -1;
    runCall(() => api.csmjNew(), "开局失败", "none");
  });
  el("cmModalNewBtn").addEventListener("click", () => {
    lastDiscardSeat = -1;
    runCall(() => api.csmjNew(), "开局失败", "none");
  });
  el("cmNextRoundBtn").addEventListener("click", () => {
    lastDiscardSeat = -1;
    if (data?.session_id) runCall(() => api.csmjNextRound(data.session_id), "开启下一局失败", "none");
  });
  el("cmDismissModal").addEventListener("click", () => {
    settleDismissed = true;
    render();
  });
  el("cmReopenModal").addEventListener("click", () => {
    settleDismissed = false;
    render();
  });

  el("cmActions").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn || !data?.session_id || busy) return;
    runCall(() => api.csmjAction(data.session_id, Number(btn.dataset.act)), "操作失败");
  });

  // Single-click select & raise -> second click discards (or double-click instant discard)
  el("cmHand").addEventListener("click", (e) => {
    const tileEl = e.target.closest(".mj3d.is-playable");
    if (!tileEl || !data?.session_id || busy) return;
    const tid = Number(tileEl.dataset.tile);
    const tidx = Number(tileEl.dataset.tidx);
    const now = Date.now();

    if ((selectedTileIdx === tidx && selectedTileId === tid) || (lastTapIdx === tidx && now - lastTapTs < 360)) {
      lastTapIdx = null;
      runCall(() => api.csmjAction(data.session_id, tid), "出牌失败");
      return;
    }

    lastTapIdx = tidx;
    lastTapTs = now;
    selectedTileIdx = tidx;
    selectedTileId = tid;
    try {
      sound.click?.();
    } catch {
      /* ignore */
    }
    render();
  });

  runCall(() => api.csmjNew(), "连接长沙麻将引擎失败", "none");

  return () => {
    destroyed = true;
  };
}
