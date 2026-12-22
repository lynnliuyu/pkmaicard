import { CONFIG } from "../config.js";
import { GAMES, getGameModels } from "../core/registry.js";

function renderDexCard({ game: g, model: m, isLive }) {
  const accent = m.accent || g.accent;
  const href = m.route || g.route;
  const desc = m.tagline || g.dexSummary || g.summary;
  const isPdk = g.projectCode === "PDK";

  return `
    <article class="dex-card${isLive ? " is-live" : ""}">
      <div class="dex-media">
        <img
          class="dex-art"
          src="./${m.art}"
          alt="${m.displayName}"
          width="1024"
          height="576"
          loading="lazy"
        />
      </div>
      <div class="dex-body">
        <div class="dex-meta-row">
          <div class="dex-id-group">
            <span class="dex-code">${m.dex}</span>
            ${
              isPdk
                ? `<span class="dex-pdk-chip" title="PKM-AI-PDK">
                    <img src="./${g.icon}" alt="" width="16" height="16" />
                    <span>${g.projectCode}</span>
                  </span>`
                : `<span class="dex-proj-chip">${g.projectCode}</span>`
            }
          </div>
          <div class="dex-pills">
            ${m.badge ? `<span class="tier-pill${m.id === "master" ? " master" : " standard"}">${m.badge}</span>` : ""}
            <span class="status-pill${isLive ? " live" : ""}">${g.statusLabel}</span>
          </div>
        </div>
        <h2>${m.zhName}</h2>
        <p class="dex-subtitle" style="color:${accent};">${m.codename} · ${m.edition} · ${g.title}（${g.subtitle}）</p>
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
}

export function mountDex(container) {
  const entries = GAMES.flatMap((g) =>
    getGameModels(g).map((m) => ({
      game: g,
      model: m,
      isLive: g.status === "live",
    }))
  );
  const liveEntries = entries.filter((e) => e.isLive);
  const upcomingEntries = entries.filter((e) => !e.isLive);

  container.innerHTML = `
    <div class="page-shell">
      <section class="page-hero">
        <span class="kicker">MODEL DEX</span>
        <h1>模型图鉴</h1>
        <p>
          每一款玩法以独立进化系入档，按「中文名（英文名 · 版本）」统一编号收录，持续开放给玩家实战切磋。
        </p>
      </section>

      <div class="section-label section-label-first">在线可挑战 · PKM-AI-PDK（妙蛙进化系）</div>
      <div class="dex-grid dex-grid-live">
        ${liveEntries.map(renderDexCard).join("")}
      </div>

      <div class="section-label">筹备中 · 更多玩法进化系</div>
      <div class="dex-grid dex-grid-upcoming">
        ${upcomingEntries.map(renderDexCard).join("")}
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
