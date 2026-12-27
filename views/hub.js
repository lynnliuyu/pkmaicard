import { CONFIG } from "../config.js";
import { GAMES, getGameModels } from "../core/registry.js";

export function mountHub(container) {
  const live = GAMES.find((g) => g.slug === "paodekuai") || GAMES[0];
  const liveModels = getGameModels(live);
  const masterModel = liveModels.find((m) => m.id === "master") || liveModels[liveModels.length - 1];
  const standardModel = liveModels.find((m) => m.id === "standard") || liveModels[0];

  const desktopReady = GAMES.filter(
    (g) => g.slug !== live.slug && (g.clientStatus === "live" || g.clientStatus === "beta")
  );
  const planned = GAMES.filter(
    (g) => g.slug !== live.slug && g.clientStatus === "planned"
  );

  container.innerHTML = `
    <div class="page-shell">
      <section class="page-hero">
        <span class="kicker">PKMAICARD · ARCADE &amp; LAB</span>
        <h1>${CONFIG.siteTag}</h1>
        <p>
          极简、克制的不完全信息棋牌博弈研习空间。一项目一进化系独立入档，网页端即开即战，桌面端解锁多玩法深度复盘与对练分析。
        </p>
      </section>

      <article class="hub-hero-card">
        <div class="hub-hero-copy">
          <div class="hub-hero-eyebrow">
            <img
              class="hub-pdk-icon"
              src="./${live.icon}"
              alt="PKM-AI-${live.projectCode}"
              width="44"
              height="44"
            />
            <div class="hub-eyebrow-meta">
              <span class="hub-project-code">PKM-AI-${live.projectCode} · ${live.evolutionLine} · ${live.engineName}</span>
              <span class="hub-live-pill">${live.statusLabel} · ${standardModel.dex} / ${masterModel.dex} 双档对手</span>
            </div>
          </div>

          <h2>${live.title} · ${masterModel.zhName} / ${standardModel.zhName}</h2>
          <p class="hub-hero-sub">${live.summary}</p>
          <div class="hub-specs">
            <span class="hub-spec">${live.formatTag}</span>
            ${live.tags.map((t) => `<span class="hub-spec">${t}</span>`).join("")}
          </div>
          <div class="hub-cta-row">
            <a class="cta-btn" href="${masterModel.route}">挑战 ${masterModel.zhName}（v3-Cal）→</a>
            <a class="cta-btn-secondary" href="${standardModel.route}">挑战 ${standardModel.zhName}（标准版）</a>
            <a class="cta-btn-ghost" href="#/download">下载桌面端 ${CONFIG.releases.pdk.version}</a>
          </div>
        </div>

        <div class="hub-hero-visual">
          <div class="hub-hero-art-frame">
            <img
              class="hub-hero-art"
              src="./${masterModel.art}"
              alt="${masterModel.displayName}"
              width="1024"
              height="576"
              loading="eager"
            />
          </div>
          <div class="hub-hero-caption">
            <span class="hub-caption-dex">${masterModel.dex}</span>
            <span>${masterModel.displayName} · PDK2P-Zero v3-Cal</span>
          </div>
        </div>
      </article>

      <div class="section-label">桌面端已实装 / 内测中 · 网页在线挑战即将开放</div>
      <div class="desktop-ready-grid">
        ${desktopReady
          .map((g) => {
            const is3p = g.slug === "paodekuai-3p";
            return `
            <article class="project-card project-card-featured">
              <a class="project-media project-media-shot" href="${g.route}" title="查看 ${g.title} 网页挑战筹备详情">
                <img
                  class="project-art is-shot"
                  src="./${g.art}"
                  alt="${g.displayName} 桌面端界面实拍"
                  width="1560"
                  height="1120"
                  loading="lazy"
                />
              </a>
              <div class="project-body">
                <div class="project-card-top">
                  <span class="project-code">${g.projectCode} · ${g.dexId} · ${g.engineName}</span>
                  <span class="status-pill ${is3p ? "live" : "beta"}">${g.shortStatusLabel}</span>
                </div>
                <h3>${g.title}</h3>
                <p class="project-sub" style="color:${g.accent};">${g.displayName} · ${g.webStatusLabel}</p>
                <p class="project-desc">${g.summary}</p>
                <div class="project-card-actions">
                  ${
                    is3p
                      ? `<a class="card-btn card-btn-primary" href="#/download">下载桌面端体验</a>
                         <a class="card-btn card-btn-outline" href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">进 TG ${CONFIG.telegramHandle} 催更/领卡密 ↗</a>`
                      : `<a class="card-btn card-btn-blue" href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">进 TG ${CONFIG.telegramHandle} 领内测包 ↗</a>
                         <a class="card-btn card-btn-outline" href="#/download">查看桌面端介绍</a>`
                  }
                </div>
                <div class="project-foot">
                  <span>${g.formatTag} · ${g.subtitle}</span>
                  <a href="${g.route}" style="color:${g.accent};font-weight:650;">网页预告 ›</a>
                </div>
              </div>
            </article>
          `;
          })
          .join("")}
      </div>

      <div class="section-label">更多规划中项目</div>
      <div class="project-grid">
        ${planned
          .map(
            (g) => `
            <article class="project-card">
              <div class="project-media">
                <img
                  class="project-art"
                  src="./${g.art}"
                  alt="${g.displayName}"
                  width="1024"
                  height="576"
                  loading="lazy"
                />
              </div>
              <div class="project-body">
                <div class="project-card-top">
                  <span class="project-code">${g.projectCode} · ${g.dexId}</span>
                  <span class="status-pill">${g.statusLabel}</span>
                </div>
                <h3>${g.title}</h3>
                <p class="project-sub" style="color:${g.accent};">${g.displayName}</p>
                <p class="project-desc">${g.summary}</p>
                <div class="project-foot">
                  <span>${g.formatTag} · ${g.subtitle}</span>
                  <a href="#/dex" style="color:${g.accent};font-weight:650;">图鉴 ›</a>
                </div>
              </div>
            </article>
          `
          )
          .join("")}
      </div>

      <section class="contact-banner">
        <div>
          <h3>体验卡密领取 · 内测社群与私人定制</h3>
          <p>
            加入 Telegram ${CONFIG.telegramHandle} 领取跑得快免费体验卡密与长沙麻将内测包，亦欢迎专属棋牌 AI 算法研习、私有部署及商业合作沟通。
          </p>
        </div>
        <div class="contact-banner-actions">
          <a class="tg-cta-btn-ghost" href="#/download">下载客户端</a>
          <a class="tg-cta-btn" href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">
            加入 TG ${CONFIG.telegramHandle} ↗
          </a>
        </div>
      </section>
    </div>
  `;

  return () => {};
}
