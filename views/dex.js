import { CONFIG } from "../config.js";
import { GAMES, renderCrestSvg } from "../core/registry.js";

export function mountDex(container) {
  container.innerHTML = `
    <div class="page-shell">
      <section class="page-hero">
        <span class="kicker">MODEL DEX</span>
        <h1>模型图鉴</h1>
        <p>
          每一款玩法与风格的在线博弈对手，都以独立编号与代号归档收录，持续开放给玩家实战切磋。
        </p>
      </section>

      <div class="dex-grid">
        ${GAMES.map((g) => {
          const isLive = g.status === "live";
          return `
            <article class="dex-card${isLive ? " is-live" : ""}">
              <div class="dex-crest" style="background:${g.accentSoft};">
                ${renderCrestSvg(g.crestType, g.accent, 38)}
              </div>
              <div class="dex-body">
                <div class="dex-meta-row">
                  <span class="dex-code">${g.dexId}</span>
                  <span class="status-pill${isLive ? " live" : ""}">${g.statusLabel}</span>
                </div>
                <h2>${g.codename}</h2>
                <p class="dex-subtitle">${g.cnName} · ${g.title}（${g.subtitle}）</p>
                <p class="dex-desc">${g.dexSummary}</p>
                <div class="dex-tags">
                  ${g.tags.map((t) => `<span class="dex-tag">${t}</span>`).join("")}
                </div>
                ${
                  isLive
                    ? `<a class="dex-action" href="${g.route}">立即前往对战台 →</a>`
                    : `<span class="dex-action" style="color:var(--subtle);cursor:default;">筹备中 · 敬请期待</span>`
                }
              </div>
            </article>
          `;
        }).join("")}
      </div>

      <section class="contact-banner">
        <div>
          <h3>私人开发及商业合作</h3>
          <p>
            如需定制专属规则棋牌 AI、独立部署对战体验或探讨商业合作，欢迎直接联系。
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
