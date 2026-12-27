import { CONFIG } from "../../config.js";
import { api } from "../../core/api.js";

const ZH_NUM = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];
const SEAT_NAMES = ["你（东）", "下家 · 水箭龟", "对家 · 水箭龟", "上家 · 水箭龟"];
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

function tileMeta(tid) {
  const t = Number(tid);
  const suitIdx = Math.floor(t / 9);
  const rank0 = t % 9;
  const is258 = rank0 === 1 || rank0 === 4 || rank0 === 7;
  if (suitIdx === 0) return { cls: "wan", top: ZH_NUM[rank0], bot: "万", label: `${ZH_NUM[rank0]}万`, is258 };
  if (suitIdx === 1) return { cls: "tong", top: String(rank0 + 1), bot: "筒", label: `${ZH_NUM[rank0]}筒`, is258 };
  return { cls: "tiao", top: String(rank0 + 1), bot: "条", label: `${ZH_NUM[rank0]}条`, is258 };
}

function renderTile(tid, { sm = false, playable = false, drawn = false, claimed = false, back = false } = {}) {
  if (back) {
    return `<span class="mj-tile${sm ? " sm" : ""} back" aria-label="暗杠"></span>`;
  }
  const m = tileMeta(tid);
  const classes = [
    "mj-tile",
    m.cls,
    sm ? "sm" : "",
    playable ? "playable" : "",
    drawn ? "is-drawn" : "",
    claimed ? "claimed" : "",
    m.is258 ? "is-258" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const attr = playable ? ` data-tile="${tid}" role="button" tabindex="0" aria-label="打${esc(m.label)}"` : ` aria-label="${esc(m.label)}"`;
  return `<span class="${classes}"${attr}><span class="mj-num">${m.top}</span><span class="mj-suit">${m.bot}</span></span>`;
}

function renderMelds(melds) {
  if (!Array.isArray(melds) || !melds.length) return "";
  return melds
    .map((m) => {
      const t = m.tile;
      if (m.kind === "AnGang" && (t === null || t === undefined)) {
        return `<span class="csmj-meld-grp">${renderTile(0, { sm: true, back: true }).repeat(4)}</span>`;
      }
      if (m.kind === "Chi") {
        const base = Number(t);
        return `<span class="csmj-meld-grp">${renderTile(base, { sm: true })}${renderTile(base + 1, { sm: true })}${renderTile(base + 2, { sm: true })}</span>`;
      }
      const cnt = m.kind === "Pon" ? 3 : 4;
      return `<span class="csmj-meld-grp">${renderTile(t, { sm: true }).repeat(cnt)}</span>`;
    })
    .join("");
}

function renderRiver(discards) {
  if (!Array.isArray(discards) || !discards.length) return "";
  return discards.map((d) => renderTile(d.tile, { sm: true, claimed: Boolean(d.claimed) })).join("");
}

function actionBtnClass(id) {
  if (id === 85) return "hu";
  if (id >= 58 && id <= 84) return "gang";
  if (id >= 31 && id <= 57) return "bu";
  if (id === 30) return "pon";
  if (id >= 27 && id <= 29) return "chi";
  if (id === 87) return "haiding";
  if (id >= 88 && id <= 91) return "piao";
  return "pass";
}

export function mount(container, { showToast } = {}) {
  let data = null;
  let busy = false;
  let destroyed = false;

  const toast = (msg) => {
    if (typeof showToast === "function") showToast(msg);
  };

  container.innerHTML = `
    <section class="csmj-view" aria-label="长沙麻将在线挑战台">
      <div class="csmj-table">
        <div class="csmj-head">
          <div class="csmj-head-left">
            <span class="status-dot online" id="cmConnDot" aria-hidden="true"></span>
            <span class="csmj-pill">#009 水箭龟 · 长沙麻将</span>
            <span class="csmj-pill" id="cmRoundChip">第 — 局</span>
            <span class="csmj-pill" id="cmPresetChip">JJ 标准规则</span>
          </div>
          <div class="csmj-head-right">
            <button type="button" class="tbtn" id="cmNewBtn">新开一局</button>
          </div>
        </div>

        <div class="csmj-board">
          <!-- North: Seat 2 -->
          <div class="csmj-seat csmj-seat-north" id="cmSeat2">
            <div class="csmj-seat-meta">
              <span>对家 · 水箭龟 <span class="csmj-dealer hidden" id="cmDlr2">庄</span> <span id="cmLen2" style="opacity:0.75;">13张</span></span>
              <span class="csmj-score" id="cmSc2">0</span>
            </div>
            <div class="csmj-melds" id="cmMeld2"></div>
            <div class="csmj-river" id="cmRiver2"></div>
          </div>

          <!-- West: Seat 3 -->
          <div class="csmj-seat csmj-seat-west" id="cmSeat3">
            <div class="csmj-seat-meta">
              <span>上家 · 水箭龟 <span class="csmj-dealer hidden" id="cmDlr3">庄</span> <span id="cmLen3" style="opacity:0.75;">13张</span></span>
              <span class="csmj-score" id="cmSc3">0</span>
            </div>
            <div class="csmj-melds" id="cmMeld3"></div>
            <div class="csmj-river" id="cmRiver3"></div>
          </div>

          <!-- Center Status -->
          <div class="csmj-center">
            <div class="csmj-center-top">
              <span class="csmj-wall-chip" id="cmWallChip">牌墙 — 张</span>
              <span class="csmj-phase-chip" id="cmPhaseChip">连接引擎…</span>
            </div>
            <div class="csmj-focus-box" id="cmFocusBox">
              <span style="font-size:12px;opacity:0.72;">正在发牌（108 张 · 258 将 · 起手胡 · 扎鸟）</span>
            </div>
            <div class="csmj-waits-bar hidden" id="cmWaitsBar"></div>
            <div class="csmj-feed" id="cmFeed"></div>
          </div>

          <!-- East: Seat 1 -->
          <div class="csmj-seat csmj-seat-east" id="cmSeat1">
            <div class="csmj-seat-meta">
              <span>下家 · 水箭龟 <span class="csmj-dealer hidden" id="cmDlr1">庄</span> <span id="cmLen1" style="opacity:0.75;">13张</span></span>
              <span class="csmj-score" id="cmSc1">0</span>
            </div>
            <div class="csmj-melds" id="cmMeld1"></div>
            <div class="csmj-river" id="cmRiver1"></div>
          </div>

          <!-- South: Human Seat 0 -->
          <div class="csmj-seat csmj-seat-south" id="cmSeat0">
            <div class="csmj-seat-meta">
              <span>你（东） <span class="csmj-dealer hidden" id="cmDlr0">庄</span> <span id="cmTing0" style="color:#fde68a;font-size:11px;"></span></span>
              <span class="csmj-score" id="cmSc0">0</span>
            </div>
            <div class="csmj-melds" id="cmMeld0"></div>
            <div class="csmj-river" id="cmRiver0"></div>
            <div class="csmj-action-bar" id="cmActions"></div>
            <div class="csmj-hand-wrap" id="cmHand" aria-label="你的麻将手牌"></div>
          </div>
        </div>
      </div>

      <!-- Settlement Modal -->
      <div class="csmj-modal-backdrop hidden" id="cmModal" role="dialog" aria-modal="true" aria-labelledby="cmModalTitle">
        <div class="csmj-modal">
          <h2 id="cmModalTitle">本局结算</h2>
          <p class="csmj-modal-sub" id="cmModalSub"></p>
          <div id="cmModalDetail" style="font-size:12.5px;margin-bottom:12px;color:#27443a;"></div>
          <table class="pdk3p-score-table">
            <thead>
              <tr><th>座位</th><th>本局分</th><th>累计总分</th></tr>
            </thead>
            <tbody id="cmModalRows"></tbody>
          </table>
          <div style="display:flex;gap:8px;">
            <button type="button" class="pdk3p-btn primary" style="flex:1;" id="cmNextRoundBtn">下一局</button>
            <button type="button" class="pdk3p-btn" style="flex:1;color:#164034;border-color:#c6d8d1;background:#fff;" id="cmModalNewBtn">重开新局</button>
          </div>
          <div class="pdk3p-modal-cta" style="margin-top:10px;">
            <a class="pdk3p-cta-link tg" style="grid-column:1 / -1;" href="${esc(CONFIG.telegramUrl)}" target="_blank" rel="noopener noreferrer">想体验实时桌面辅助？进 TG ${esc(CONFIG.telegramHandle)} 领长沙麻将内测包 ↗</a>
          </div>
        </div>
      </div>
    </section>
  `;

  const el = (id) => container.querySelector(`#${id}`);

  function render() {
    if (!data) return;
    const st = data.state || {};
    el("cmRoundChip").textContent = `第 ${data.round_num} 局`;
    el("cmWallChip").textContent = `牌墙 ${st.wall_remaining ?? "—"} 张`;
    el("cmPhaseChip").textContent = data.is_done
      ? "本局结束"
      : `${PHASE_LABELS[data.phase] || data.phase} · ${data.current_player === 0 ? "轮到你" : SEAT_NAMES[data.current_player] || ""}`;

    const dealer = Number(st.dealer ?? 0);
    const totalSc = data.total_scores || [0, 0, 0, 0];
    for (let s = 0; s < 4; s++) {
      el(`cmDlr${s}`).classList.toggle("hidden", dealer !== s);
      el(`cmSeat${s}`).classList.toggle("is-active", !data.is_done && data.current_player === s);
      const scEl = el(`cmSc${s}`);
      scEl.textContent = `累计 ${fmtSigned(totalSc[s])}`;
      scEl.className = `csmj-score${totalSc[s] > 0 ? " pos" : totalSc[s] < 0 ? " neg" : ""}`;
      if (s > 0) el(`cmLen${s}`).textContent = `${st.hand_lens?.[s] ?? 0}张`;
      el(`cmMeld${s}`).innerHTML = renderMelds(st.melds?.[s] || []);
      el(`cmRiver${s}`).innerHTML = renderRiver(st.discards?.[s] || []);
    }

    const tingLocked = Boolean(st.is_ting_locked?.[0]);
    const bestSh = data.shanten?.best;
    el("cmTing0").textContent = tingLocked
      ? "已报听锁定"
      : bestSh === 0
        ? "已听牌"
        : Number.isFinite(bestSh)
          ? `${bestSh} 向听`
          : "";

    // Focus tile
    const focusBox = el("cmFocusBox");
    if (st.focus_tile !== null && st.focus_tile !== undefined && !data.is_done) {
      focusBox.innerHTML = `${renderTile(st.focus_tile)}<span style="font-size:11.5px;opacity:0.8;">焦点牌 · ${esc(tileMeta(st.focus_tile).label)}</span>`;
    } else if (data.is_done) {
      focusBox.innerHTML = `<span style="font-size:14px;font-weight:800;">本局已结算</span>`;
    } else {
      focusBox.innerHTML = `<span style="font-size:12px;opacity:0.7;">等待操作…</span>`;
    }

    // Waits bar
    const waits = data.shanten?.waits || [];
    const waitsBar = el("cmWaitsBar");
    if (waits.length > 0 && !data.is_done) {
      waitsBar.classList.remove("hidden");
      waitsBar.innerHTML = `<strong>听牌：</strong>${waits
        .slice(0, 8)
        .map((w) => `<span>${esc(w.tile_name)}(${w.remaining}${w.is_dahu ? "·大" : ""})</span>`)
        .join(" ")}`;
    } else {
      waitsBar.classList.add("hidden");
    }

    // Feed
    const evs = (data.events || []).slice(-6).reverse();
    el("cmFeed").innerHTML = evs
      .map((e) => `<span>${esc(SEAT_NAMES[e.seat]?.split(" ")[0] || e.seat)}：${esc(e.label)}</span>`)
      .join("");

    // Actions (non-discard buttons)
    const legal = data.legal_named || [];
    const legalDiscardSet = new Set(legal.filter((a) => a.id >= 0 && a.id < 27).map((a) => a.id));
    const nonDiscard = legal.filter((a) => a.id >= 27);
    const actBar = el("cmActions");
    if (data.is_done || data.current_player !== 0) {
      actBar.innerHTML = "";
    } else {
      actBar.innerHTML = nonDiscard
        .map(
          (a) =>
            `<button type="button" class="csmj-act-btn ${actionBtnClass(a.id)}" data-act="${a.id}"${busy ? " disabled" : ""}>${esc(a.label)}</button>`
        )
        .join("");
    }

    // Human hand tiles
    const counts = st.hands?.[0] || [];
    const tiles = [];
    for (let t = 0; t < 27; t++) {
      for (let k = 0; k < Number(counts[t] || 0); k++) tiles.push(t);
    }
    const focus = st.focus_tile;
    let drawnIdx = -1;
    if (data.phase === "MainPlay" && data.current_player === 0 && focus !== null && focus !== undefined) {
      drawnIdx = tiles.lastIndexOf(Number(focus));
    }
    const ordered = drawnIdx >= 0 ? [...tiles.slice(0, drawnIdx), ...tiles.slice(drawnIdx + 1), tiles[drawnIdx]] : tiles;
    el("cmHand").innerHTML = ordered
      .map((t, idx) =>
        renderTile(t, {
          playable: !busy && !data.is_done && data.current_player === 0 && legalDiscardSet.has(t),
          drawn: drawnIdx >= 0 && idx === ordered.length - 1,
        })
      )
      .join("");

    // Settlement modal
    const modal = el("cmModal");
    if (data.is_done) {
      modal.classList.remove("hidden");
      const r = st.result || {};
      const winners = r.winners || [];
      el("cmModalTitle").textContent = r.is_draw
        ? "荒庄（流局）"
        : winners.includes(0)
          ? "恭喜你胡牌！"
          : `本局结束 · ${winners.map((w) => SEAT_NAMES[w]).join(" / ")} 胡牌`;
      const birdTxt = Array.isArray(r.birds) && r.birds.length ? `扎鸟：${r.birds.map((b) => tileMeta(b).label).join(" ")}` : "未扎鸟";
      el("cmModalSub").textContent = `第 ${data.round_num} 局 · ${birdTxt} · 严格零和`;
      const pats = (r.winning_patterns || [])
        .map(([seat, names, mult]) => `${SEAT_NAMES[seat]}：${(names || []).join(" / ")}（${mult} 倍）`)
        .join("；");
      const qs = (r.qishou_logs || [])
        .map(([seat, names, mult]) => `起手胡·${SEAT_NAMES[seat]}：${(names || []).join(" / ")}(${mult}倍)`)
        .join("；");
      el("cmModalDetail").textContent = [pats, qs].filter(Boolean).join(" ｜ ") || (r.is_draw ? "牌墙摸尽无人胡牌" : "");
      el("cmModalRows").innerHTML = [0, 1, 2, 3]
        .map(
          (i) => `<tr>
            <td>${esc(SEAT_NAMES[i])}${winners.includes(i) ? " 🏆" : ""}</td>
            <td style="font-weight:800;color:${(data.scores?.[i] || 0) >= 0 ? "#0f7653" : "#b91c1c"};">${fmtSigned(data.scores?.[i] || 0)}</td>
            <td>${fmtSigned(totalSc[i] || 0)}</td>
          </tr>`
        )
        .join("");
    } else {
      modal.classList.add("hidden");
    }
  }

  async function runCall(fn, errMsg) {
    if (busy) return;
    busy = true;
    render();
    try {
      const next = await fn();
      if (!destroyed) {
        data = next;
        el("cmConnDot").className = "status-dot online";
      }
    } catch (err) {
      el("cmConnDot").className = "status-dot offline";
      toast(err?.message || errMsg);
    } finally {
      if (!destroyed) {
        busy = false;
        render();
      }
    }
  }

  el("cmNewBtn").addEventListener("click", () => runCall(() => api.csmjNew(), "开局失败"));
  el("cmModalNewBtn").addEventListener("click", () => runCall(() => api.csmjNew(), "开局失败"));
  el("cmNextRoundBtn").addEventListener("click", () => {
    if (data?.session_id) runCall(() => api.csmjNextRound(data.session_id), "开启下一局失败");
  });
  el("cmActions").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn || !data?.session_id) return;
    runCall(() => api.csmjAction(data.session_id, Number(btn.dataset.act)), "操作失败");
  });
  el("cmHand").addEventListener("click", (e) => {
    const tile = e.target.closest(".mj-tile.playable");
    if (!tile || !data?.session_id) return;
    runCall(() => api.csmjAction(data.session_id, Number(tile.dataset.tile)), "出牌失败");
  });

  runCall(() => api.csmjNew(), "连接长沙麻将引擎失败");

  return () => {
    destroyed = true;
  };
}
