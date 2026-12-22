import { CONFIG } from "./config.js";
import {
  GAMES,
  getDefaultModel,
  getGameBySlug,
  getGameModels,
  getModelByTier,
  renderCrestSvg,
} from "./core/registry.js";
import { navigate, startRouter } from "./core/router.js";
import { sound } from "./core/sound.js";
import { mountHub } from "./views/hub.js";
import { mountDex } from "./views/dex.js";
import { mountRules } from "./views/rules.js";

const appEl = document.getElementById("app");
let cleanupActiveView = null;
let toastTimer = null;

function updateSwitcherLabel(game, model) {
  const labelEl = document.getElementById("switcherLabel");
  if (!labelEl || !game) return;
  const targetModel = model || getDefaultModel(game);
  const suffix = targetModel?.zhName || targetModel?.codename || "";
  labelEl.innerHTML = `${game.shortTitle}${suffix ? `<span class="sw-codename"> · ${suffix}</span>` : ""}`;
}

function showToast(msg, isError = false, ms = 2400) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.className = isError ? "toast error" : "toast";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), ms);
}

function speakerIcon(muted) {
  if (muted) {
    return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <line x1="23" y1="9" x2="17" y2="15"></line>
      <line x1="17" y1="9" x2="23" y2="15"></line>
    </svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
    <path d="M15.5 8.5a5 5 0 0 1 0 7"></path>
    <path d="M18.8 5.2a9.5 9.5 0 0 1 0 13.6"></path>
  </svg>`;
}

function renderShell() {
  const defaultGame = getGameBySlug(CONFIG.defaultGame) || GAMES[0];
  const defaultModel = getDefaultModel(defaultGame);
  appEl.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="topbar-left">
          <a class="brand" href="#/play/${defaultGame.slug}">
            <span class="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="17" height="17" fill="none">
                <circle cx="14" cy="14" r="10.2" stroke="currentColor" stroke-width="2" />
                <circle cx="14" cy="14" r="3.2" stroke="currentColor" stroke-width="2" />
                <line x1="3.8" y1="14" x2="10.6" y2="14" stroke="currentColor" stroke-width="2" />
                <line x1="17.4" y1="14" x2="24.2" y2="14" stroke="currentColor" stroke-width="2" />
              </svg>
            </span>
            <span class="brand-name">${CONFIG.siteName}</span>
            <span class="brand-sep">·</span>
            <span class="brand-tag">${CONFIG.siteTag}</span>
          </a>

          <div class="switcher-wrap" id="switcherWrap">
            <button
              type="button"
              class="switcher-btn"
              id="switcherBtn"
              aria-haspopup="menu"
              aria-expanded="false"
            >
              <img class="switcher-icon" src="./assets/art/favicon-192.png" alt="" width="20" height="20" />
              <span class="switcher-label" id="switcherLabel">${defaultGame.shortTitle}<span class="sw-codename"> · ${defaultModel?.zhName || defaultModel?.codename || ""}</span></span>
              <span class="switcher-caret" aria-hidden="true">▾</span>
            </button>

            <div class="switcher-menu hidden" id="switcherMenu" role="menu">
              <div class="switcher-head">切换研习项目</div>
              ${GAMES.map((g) => {
                const models = getGameModels(g);
                const primary = getDefaultModel(g);
                const itemTitle =
                  models.length > 1
                    ? `${g.title} · ${g.evolutionLine || "双档对手"}`
                    : `${g.title} · ${primary?.zhName || ""}`;
                const itemSub =
                  models.length > 1
                    ? `${models.map((m) => `${m.dex} ${m.zhName}`).join(" / ")}`
                    : `${primary?.dex || ""} ${primary?.codename || ""} · ${g.subtitle}`;
                const iconHtml = g.icon
                  ? `<img class="switcher-item-img" src="./${g.icon}" alt="" width="28" height="28" />`
                  : `<span class="switcher-item-crest" style="background:${g.accentSoft};">${renderCrestSvg(primary?.crest, g.accent, 18)}</span>`;
                return `
                  <button type="button" class="switcher-item" data-switch-slug="${g.slug}" role="menuitem">
                    <div class="switcher-item-lead">
                      ${iconHtml}
                      <div class="switcher-item-main">
                        <span class="switcher-item-title">${itemTitle}</span>
                        <span class="switcher-item-sub">${itemSub}</span>
                      </div>
                    </div>
                    <span class="switcher-badge${g.status === "live" ? " live" : ""}">${g.status === "live" ? "在线" : "筹备"}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        </div>

        <nav class="topnav" aria-label="主导航">
          <a href="#/play/${defaultGame.slug}" data-nav="play">对战台</a>
          <a href="#/hub" data-nav="hub">大厅</a>
          <a href="#/dex" data-nav="dex">图鉴</a>
          <a href="#/rules" data-nav="rules">规则</a>
        </nav>

        <div class="topbar-right">
          <button
            type="button"
            class="icon-btn${sound.isMuted() ? " muted" : ""}"
            id="btnSound"
            title="${sound.isMuted() ? "开启音效" : "静音"}"
            aria-label="切换音效"
            aria-pressed="${!sound.isMuted()}"
          >${speakerIcon(sound.isMuted())}</button>

          <a
            class="tg-pill"
            href="${CONFIG.telegramUrl}"
            target="_blank"
            rel="noopener noreferrer"
            title="私人开发及商业合作 · TG ${CONFIG.telegramHandle}"
          >
            <span class="tg-pill-long">私人开发及商业合作 · TG ${CONFIG.telegramHandle} ↗</span>
            <span class="tg-pill-short">TG 合作 ↗</span>
          </a>
        </div>
      </div>
    </header>

    <nav class="mobile-nav" aria-label="移动端导航">
      <a href="#/play/${defaultGame.slug}" data-nav="play">对战台</a>
      <a href="#/hub" data-nav="hub">大厅</a>
      <a href="#/dex" data-nav="dex">图鉴</a>
      <a href="#/rules" data-nav="rules">规则</a>
    </nav>

    <main class="app-main" id="viewRoot"></main>

    <footer class="footer" id="globalFooter">
      <div class="footer-inner">
        <div class="footer-left">
          <strong>${CONFIG.siteTitle}</strong> · 仅用于 AI 博弈算法学习与人机对战体验交流，不涉及任何资金交易或赌博功能；非官方研习项目，与 Nintendo / The Pokémon Company 无关。
        </div>
        <div class="footer-right">
          <a href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">私人开发及商业合作 · TG ${CONFIG.telegramHandle} ↗</a>
          <a href="${CONFIG.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>
        </div>
      </div>
    </footer>
  `;

  // Sound toggle
  const btnSound = document.getElementById("btnSound");
  btnSound.addEventListener("click", () => {
    const muted = sound.toggleMute();
    btnSound.innerHTML = speakerIcon(muted);
    btnSound.classList.toggle("muted", muted);
    btnSound.setAttribute("aria-pressed", String(!muted));
    btnSound.title = muted ? "开启音效" : "静音";
  });

  // Switcher menu
  const switcherBtn = document.getElementById("switcherBtn");
  const switcherMenu = document.getElementById("switcherMenu");
  const closeMenu = () => {
    switcherMenu.classList.add("hidden");
    switcherBtn.setAttribute("aria-expanded", "false");
  };
  switcherBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = switcherMenu.classList.contains("hidden");
    switcherMenu.classList.toggle("hidden", !open);
    switcherBtn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#switcherWrap")) closeMenu();
  });
  switcherMenu.querySelectorAll("[data-switch-slug]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const slug = btn.dataset.switchSlug;
      const g = getGameBySlug(slug);
      closeMenu();
      if (!g) return;
      if (g.status === "live") {
        navigate(`#/play/${g.slug}`);
      } else {
        const primary = getDefaultModel(g);
        showToast(`${g.title} · ${primary?.displayName || ""}，先逛逛大厅吧`);
        navigate("#/hub");
      }
    });
  });
}

function updateActiveNav(route) {
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === route.view);
  });

  const activeGame =
    route.view === "play"
      ? getGameBySlug(route.slug) || getGameBySlug(CONFIG.defaultGame)
      : getGameBySlug(CONFIG.defaultGame);
  const activeModel =
    route.view === "play" ? getModelByTier(activeGame, route.tier) : getDefaultModel(activeGame);
  updateSwitcherLabel(activeGame, activeModel);

  document.querySelectorAll("[data-switch-slug]").forEach((btn) => {
    btn.classList.toggle("active", route.view === "play" && btn.dataset.switchSlug === activeGame?.slug);
  });

  const footer = document.getElementById("globalFooter");
  if (footer) {
    footer.classList.toggle("hidden", false);
  }
}

async function handleRoute(route) {
  if (typeof cleanupActiveView === "function") {
    cleanupActiveView();
    cleanupActiveView = null;
  }

  const root = document.getElementById("viewRoot");
  updateActiveNav(route);
  window.scrollTo({ top: 0, behavior: "instant" });

  if (route.view === "hub") {
    cleanupActiveView = mountHub(root);
    return;
  }
  if (route.view === "dex") {
    cleanupActiveView = mountDex(root);
    return;
  }
  if (route.view === "rules") {
    cleanupActiveView = mountRules(root, route.slug);
    return;
  }

  const game = getGameBySlug(route.slug) || getGameBySlug(CONFIG.defaultGame);
  if (!game || game.status !== "live" || !game.loader) {
    cleanupActiveView = mountHub(root);
    return;
  }

  try {
    const mod = await game.loader();
    const mountOpts = {
      showToast,
      initialTier: route.tier || null,
      onModelChange: (model) => updateSwitcherLabel(game, model),
    };
    if (typeof mod.mountPaodekuai === "function") {
      cleanupActiveView = mod.mountPaodekuai(root, mountOpts);
    } else if (typeof mod.mount === "function") {
      cleanupActiveView = mod.mount(root, mountOpts);
    }
  } catch (err) {
    showToast(err.message || "加载游戏模块失败", true);
    cleanupActiveView = mountHub(root);
  }
}

renderShell();
startRouter(handleRoute);
