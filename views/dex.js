import { CONFIG } from "../config.js";
import { GAMES, getGameModels, renderCrestSvg } from "../core/registry.js";

export function mountDex(container) {
  const entries = GAMES.flatMap((g) =>
    getGameModels(g).map((m) => ({
      game: g,
      model: m,
      isLive: g.status === "live",
    }))
  );

  container.innerHTML = `
    <div class="page-shell">
      <section class="page-hero">
        <span class="kicker">MODEL DEX</span>
        <h1>模型图鉴</h1>
        <p>
          每一款玩法与档位的在线博弈对手，都以独立编号与代号归档收录，持续开放给玩家实战切磋。
        </p>
      </section>

      <div class="dex-grid">
        ${entries
          .map(({ game: g, model: m, isLive }) => {
            const crest = m.crest || g.crestType;
            const accent = m.accent || g.accent;
            const accentSoft = m.accentSoft || g.accentSoft;
            const href = m.route || g.route;
            const desc = m.tagline || g.dexSummary || g.summary;
            return `
              <article class="dex-card${isLive ? " is-live" : ""}">
                <div class="dex-crest" style="background:${accentSoft};">
                  ${renderCrestSvg(crest, accent, 38)}
                </div>
                <div class="dex-body">
                  <div class="dex-meta-row">
                    <span class="dex-code">${m.dex}</span>
                    <div class="dex-pills">
                      ${m.badge ? `<span class="tier-pill${m.id === "master" ? " master" : " standard"}">${m.badge}</span>` : ""}
                      <span class="status-pill${isLive ? " live" : ""}">${g.statusLabel}</span>
                    </div>
                  </div>
                  <h2>${m.codename}</h2>
                  <p class="dex-subtitle">${m.zhName}${m.tierLabel ? ` · ${m.tierLabel}` : ""} · ${g.title}（${g.subtitle}）</p>
                  <p class="dex-desc">${desc}</p>
                  <div class="dex-tags">
                    ${g.tags.map((t) => `<span class="dex-tag">${t}</span>`).join("")}
                  </div>
                  ${
                    isLive
                      ? `<a class="dex-action" href="${href}" style="color:${accent};">立即挑战 →</a>`
                      : `<span class="dex-action" style="color:var(--subtle);cursor:default;">筹备中 · 敬请期待</span>`
                  }
                </div>
              </article>
            `;
          })
          .join("")}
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
