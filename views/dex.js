import { CONFIG } from "../config.js";
import { GAMES, getGameModels } from "../core/registry.js";

function renderDexCard({ game: g, model: m, isLive, isDesktopReady }) {
  const accent = m.accent || g.accent;
  const href = m.route || g.route;
  const desc = m.tagline || g.dexSummary || g.summary;
  const isPdkFamily = g.projectCode === "PDK" || g.projectCode === "PDK-3P";
  const isShot = m.artKind === "screenshot" || g.artKind === "screenshot";
  const isBeta = g.clientStatus === "beta";

  let actionHtml = `<span class="dex-action" style="color:var(--subtle);cursor:default;">规划中 · 敬请期待</span>`;
  if (isLive) {
    actionHtml = `<div class="dex-action-row">
      <a class="dex-action" href="${href}" style="color:${accent};">立即在线挑战 →</a>
      <a class="dex-action-sub" href="#/download">下载桌面端</a>
    </div>`;
  } else if (isDesktopReady && g.slug === "paodekuai-3p") {
    actionHtml = `<div class="dex-action-row">
      <a class="dex-action" href="#/download" style="color:${accent};">下载桌面端体验 →</a>
      <a class="dex-action-sub" href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer">TG 群催更/领卡密 ↗</a>
    </div>`;
  } else if (isDesktopReady && g.slug === "changsha-mahjong") {
    actionHtml = `<div class="dex-action-row">
      <a class="dex-action" href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer" style="color:${accent};">进 TG 交流群领内测包 ↗</a>
      <a class="dex-action-sub" href="#/download">查看详情</a>
    </div>`;
  }

  return `
    <article class="dex-card${isLive || isDesktopReady ? " is-live" : ""}">
      <div class="dex-media${isShot ? " is-shot" : ""}">
        <img
          class="dex-art${isShot ? " is-shot" : ""}"
          src="./${m.art}"
          alt="${m.displayName}"
          width="${isShot ? "1560" : "1024"}"
          height="${isShot ? "1120" : "576"}"
          loading="lazy"
        />
      </div>
      <div class="dex-body">
        <div class="dex-meta-row">
          <div class="dex-id-group">
            <span class="dex-code">${m.dex}</span>
            ${
              isPdkFamily && g.icon
                ? `<span class="dex-pdk-chip" title="PKM-AI-${g.projectCode}">
                    <img src="./${g.icon}" alt="" width="16" height="16" />
                    <span>${g.projectCode}</span>
                  </span>`
                : `<span class="dex-proj-chip">${g.projectCode}</span>`
            }
          </div>
          <div class="dex-pills">
            ${
              m.badge
                ? `<span class="tier-pill${m.id === "master" ? " master" : isBeta ? " beta" : " standard"}">${m.badge}</span>`
                : ""
            }
            <span class="status-pill${isLive || g.clientStatus === "live" ? " live" : isBeta ? " beta" : ""}">${g.shortStatusLabel || g.statusLabel}</span>
          </div>
        </div>
        <h2>${m.zhName}</h2>
        <p class="dex-subtitle" style="color:${accent};">${m.codename} · ${m.edition} · ${g.title}（${g.subtitle}）</p>
        <p class="dex-desc">${desc}</p>
        <div class="dex-tags">
          ${g.tags.map((t) => `<span class="dex-tag">${t}</span>`).join("")}
        </div>
        ${actionHtml}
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
      isDesktopReady: g.status !== "live" && (g.clientStatus === "live" || g.clientStatus === "beta"),
    }))
  );
  const liveEntries = entries.filter((e) => e.isLive);
  const desktopEntries = entries.filter((e) => e.isDesktopReady);
  const plannedEntries = entries.filter((e) => !e.isLive && !e.isDesktopReady);

  container.innerHTML = `
    <div class="page-shell">
      <section class="page-hero">
        <span class="kicker">MODEL DEX</span>
        <h1>模型图鉴</h1>
        <p>
          每一款玩法以独立进化系入档，按「中文名（英文名 · 版本）」统一编号收录。覆盖网页在线挑战与 Windows 桌面复盘工具全线引擎。
        </p>
      </section>

      <div class="section-label section-label-first">在线可挑战 · 全线网页挑战已开放（妙蛙系 / 水箭龟）</div>
      <div class="dex-grid dex-grid-live">
        ${liveEntries.map(renderDexCard).join("")}
      </div>

      ${
        desktopEntries.length
          ? `<div class="section-label">桌面端已实装 / 内测中 · 网页挑战即将开放</div>
      <div class="dex-grid dex-grid-live">
        ${desktopEntries.map(renderDexCard).join("")}
      </div>`
          : ""
      }

      <div class="section-label">规划中 · 更多玩法进化系</div>
      <div class="dex-grid dex-grid-upcoming">
        ${plannedEntries.map(renderDexCard).join("")}
      </div>

      <section class="contact-banner">
        <div>
          <h3>免费体验卡密与专属算法定制</h3>
          <p>
            加入 <a href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">Telegram 交流群</a> 领取桌面端体验卡密与长沙麻将内测包；探讨专属棋牌规则 AI 研发合作请联系 <a href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">${CONFIG.telegramHandle}</a>。
          </p>
        </div>
        <div class="contact-banner-actions">
          <a class="tg-cta-btn-ghost" href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">商务联系 ${CONFIG.telegramHandle} ↗</a>
          <a class="tg-cta-btn" href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer">
            加入 TG 交流群 ↗
          </a>
        </div>
      </section>
    </div>
  `;

  return () => {};
}
