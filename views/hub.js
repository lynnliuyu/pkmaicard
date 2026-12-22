import { CONFIG } from "../config.js";
import { GAMES, getGameModels, renderCrestSvg } from "../core/registry.js";

export function mountHub(container) {
  const live = GAMES.find((g) => g.slug === "paodekuai") || GAMES[0];
  const liveModels = getGameModels(live);
  const masterModel = liveModels.find((m) => m.id === "master") || liveModels[liveModels.length - 1];
  const standardModel = liveModels.find((m) => m.id === "standard") || liveModels[0];
  const upcoming = GAMES.filter((g) => g.slug !== live.slug);

  container.innerHTML = `
    <div class="page-shell">
      <section class="page-hero">
        <span class="kicker">PKMAICARD · ARCADE</span>
        <h1>${CONFIG.siteTag}</h1>
        <p>
          极简、克制的在线人机对战与博弈算法研习空间。不同棋牌玩法与风格对手在此独立入档，打开即玩，持续上新。
        </p>
      </section>

      <article class="hub-hero-card">
        <div class="hub-hero-copy">
          <span class="hub-live-pill">${live.statusLabel} · ${standardModel.dex} / ${masterModel.dex} 双档对手</span>
          <h2>${live.title} · ${masterModel.zhName} / ${standardModel.zhName}</h2>
          <p class="hub-hero-sub">${live.summary}</p>
          <div class="hub-specs">
            <span class="hub-spec">${live.formatTag}</span>
            ${live.tags.map((t) => `<span class="hub-spec">${t}</span>`).join("")}
          </div>
          <div class="hub-cta-row">
            <a class="cta-btn" href="${masterModel.route}">挑战 ${masterModel.zhName}（${masterModel.shortLabel || "旗舰"}）→</a>
            <a class="cta-btn-secondary" href="${standardModel.route}">挑战 ${standardModel.zhName}（${standardModel.shortLabel || "标准"}）</a>
            <a class="cta-btn-ghost" href="#/rules">查看规则</a>
          </div>
        </div>

        <div class="hub-hero-visual" aria-hidden="true">
          <div class="hub-fan">
            <div class="hub-fan-card red"><span class="rk">A</span><span class="st">♥</span><span class="pip">♥</span></div>
            <div class="hub-fan-card red"><span class="rk">A</span><span class="st">♦</span><span class="pip">♦</span></div>
            <div class="hub-fan-card"><span class="rk">2</span><span class="st">♠</span><span class="pip">♠</span></div>
          </div>
        </div>
      </article>

      <div class="section-label">即将上线 · 规划中项目</div>
      <div class="project-grid">
        ${upcoming
          .map(
            (g) => `
            <article class="project-card">
              <div class="project-card-top">
                <div class="crest-box" style="background:${g.accentSoft};">
                  ${renderCrestSvg(g.crestType, g.accent, 26)}
                </div>
                <span class="status-pill">${g.statusLabel}</span>
              </div>
              <h3>${g.title}</h3>
              <p class="project-sub">${g.dexId} ${g.codename} · ${g.cnName}</p>
              <p class="project-desc">${g.summary}</p>
              <div class="project-foot">
                <span>${g.formatTag} · ${g.subtitle}</span>
                <a href="#/dex" style="color:${g.accent};font-weight:650;">图鉴 ›</a>
              </div>
            </article>
          `
          )
          .join("")}
      </div>

      <section class="contact-banner">
        <div>
          <h3>私人开发及商业合作</h3>
          <p>
            欢迎棋牌 AI 博弈算法定制、私人项目开发、在线对战体验共建与商业合作交流，通过 Telegram 直接联系沟通。
          </p>
        </div>
        <a class="tg-cta-btn" href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">
          TG ${CONFIG.telegramHandle} ↗
        </a>
      </section>
    </div>
  `;

  return () => {};
}
