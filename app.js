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

  const RANKS = ["2", "A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3"];
  const SUITS = [
    { sym: "♠", red: false },
    { sym: "♥", red: true },
    { sym: "♣", red: false },
    { sym: "♦", red: true },
  ];

  function dealSampleHand() {
    const deck = [];
    for (const r of RANKS) {
      for (const s of SUITS) {
        if (r === "2" && s.sym !== "♠") continue;
        if (r === "A" && s.sym === "♠") continue;
        deck.push({ rank: r, suit: s.sym, red: s.red, order: RANKS.indexOf(r) });
      }
    }
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const hand = deck.slice(0, 16).sort((a, b) => a.order - b.order);
    const root = document.getElementById("hand-preview");
    if (!root) return;
    root.innerHTML = hand
      .map(
        (c) =>
          `<div class="playing-card${c.red ? " red" : ""}" title="${c.suit}${c.rank}">${c.rank}<span>${c.suit}</span></div>`
      )
      .join("");
  }

  async function probeApi() {
    const dot = document.getElementById("api-status-dot");
    const statusText = document.getElementById("api-status-text");
    const title = document.getElementById("arena-title");
    const desc = document.getElementById("arena-desc");

    if (!apiBase) {
      if (dot) dot.className = "dot dot-pending";
      if (statusText) {
        statusText.textContent = `云端对局 API 接入准备中 · 可联系 TG ${cfg.telegramHandle || "@pkmaicard"}`;
      }
      if (title) title.textContent = "公开体验通道接入中";
      if (desc) {
        desc.innerHTML =
          "独立 HTTPS 体验域名配置完成后，访客即可在此直接调用服务端 <strong>Charizard-XL</strong> API 在线挑战。当前为静态预览。";
      }
      return;
    }

    try {
      const res = await fetch(`${apiBase}/health`, { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (dot) dot.className = "dot dot-online";
      if (statusText) {
        statusText.textContent = `在线 API 已连通 · 现役模型 ${data.model_version || "Charizard-XL"}`;
      }
      if (title) title.textContent = "在线 API 已就绪";
      if (desc) {
        desc.textContent = "公开体验服务已连通，支持后续接入完整回合制对局交互。";
      }
    } catch {
      if (dot) dot.className = "dot dot-pending";
      if (statusText) {
        statusText.textContent = "体验 API 暂未响应，请稍后重试或联系 TG";
      }
      if (title) title.textContent = "体验 API 暂未连通";
    }
  }

  document.getElementById("btn-demo-deal")?.addEventListener("click", dealSampleHand);
  document.getElementById("btn-check-api")?.addEventListener("click", probeApi);

  dealSampleHand();
  if (apiBase) {
    probeApi();
  }
})();
