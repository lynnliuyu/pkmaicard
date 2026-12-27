import { CONFIG } from "./config.js";

const PDK_SHOTS = {
  "2p": {
    src: "./assets/showcase/pdk-2p-ui.png",
    alt: "PKM-AI-PDK 微乐跑得快 2人单挑桌面界面实拍",
    badge: "2人单挑 · PDK2P-Zero v3-Cal",
    caption: "16 张盲底牌概率记牌矩阵 + 候选出牌胜率与预期净分实时对比",
  },
  "3p": {
    src: "./assets/showcase/pdk-3p-ui.png",
    alt: "PKM-AI-PDK 微乐跑得快 3人牌桌桌面界面实拍",
    badge: "3人牌桌 · PDK3P-Zero v2",
    caption: "48 张零盲精确记牌带 + 上下家牌权追踪、报单防单与潜炸预警",
  },
};

const ICON_GITHUB = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>
</svg>`;

const ICON_TG = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
  <path d="M21.93 4.66c.29-1.18-.44-1.65-1.22-1.36L2.95 10.14c-1.21.48-1.19 1.16-.21 1.47l4.55 1.42 10.55-6.65c.5-.33.95-.15.58.18l-8.54 7.72-.33 4.8c.48 0 .69-.22.96-.48l2.31-2.24 4.8 3.55c.89.49 1.52.24 1.74-.82l2.57-13.43Z"/>
</svg>`;

const ICON_QQ = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
  <path d="M12 2c-3.87 0-6.6 2.86-6.6 6.84 0 1.24.22 2.4.55 3.36-.98 1.21-1.7 2.85-1.7 4.25 0 .77.27 1.32.78 1.32.49 0 1.01-.47 1.46-1.12.23.68.58 1.28 1.03 1.74-.79.31-1.35.75-1.35 1.32 0 .93 1.25 1.29 2.72 1.29 1.25 0 2.38-.22 3.11-.57.73.35 1.86.57 3.11.57 1.47 0 2.72-.36 2.72-1.29 0-.57-.56-1.01-1.35-1.32.45-.46.8-1.06 1.03-1.74.45.65.97 1.12 1.46 1.12.51 0 .78-.55.78-1.32 0-1.4-.72-3.04-1.7-4.25.33-.96.55-2.12.55-3.36C18.6 4.86 15.87 2 12 2Zm0 17.3c-2.34 0-4.24-1.66-4.24-4.08 0-.47.08-.91.21-1.33.95.67 2.39 1.08 4.03 1.08s3.08-.41 4.03-1.08c.13.42.21.86.21 1.33 0 2.42-1.9 4.08-4.24 4.08Z"/>
</svg>`;

const ICON_DOWNLOAD = `<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M10 3v10m0 0-4-4m4 4 4-4M4 16.5h12"/>
</svg>`;

const ICON_BRAND = `<svg viewBox="0 0 28 28" width="17" height="17" fill="none" aria-hidden="true">
  <circle cx="14" cy="14" r="10.2" stroke="currentColor" stroke-width="2" />
  <circle cx="14" cy="14" r="3.2" stroke="currentColor" stroke-width="2" />
  <line x1="3.8" y1="14" x2="10.6" y2="14" stroke="currentColor" stroke-width="2" />
  <line x1="17.4" y1="14" x2="24.2" y2="14" stroke="currentColor" stroke-width="2" />
</svg>`;

let toastTimer = null;
let activePdkShot = "2p";

function showToast(message, isError = false, duration = 2200) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.className = isError ? "toast error" : "toast";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), duration);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error("copy_failed");
  }
}

function setPdkShot(mode) {
  const meta = PDK_SHOTS[mode];
  if (!meta) return;
  activePdkShot = mode;

  const imgEl = document.getElementById("pdkShotImg");
  const badgeEl = document.getElementById("pdkShotBadge");
  const captionEl = document.getElementById("pdkShotCaption");
  const frameEl = document.getElementById("pdkShotFrame");

  if (imgEl) {
    imgEl.src = meta.src;
    imgEl.alt = meta.alt;
  }
  if (badgeEl) badgeEl.textContent = meta.badge;
  if (captionEl) captionEl.textContent = meta.caption;
  if (frameEl) {
    frameEl.dataset.zoomSrc = meta.src;
    frameEl.dataset.zoomCaption = `${meta.badge} — ${meta.caption}`;
  }

  document.querySelectorAll("[data-shot]").forEach((btn) => {
    const isAct = btn.dataset.shot === mode;
    btn.classList.toggle("active", isAct);
    btn.setAttribute("aria-selected", String(isAct));
  });
}

function renderPage() {
  const appEl = document.getElementById("app");
  if (!appEl) return;
  const pdk = CONFIG.releases.pdk;

  appEl.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="brand" href="#top" id="brandHomeLink">
          <span class="brand-mark">${ICON_BRAND}</span>
          <span class="brand-name">${CONFIG.siteName}</span>
          <span class="brand-sep">·</span>
          <span class="brand-tag">${CONFIG.siteTag}</span>
        </a>

        <nav class="topnav" aria-label="主导航">
          <a href="#pdk" data-anchor="pdk">微乐跑得快 AI</a>
          <a href="#csmj" data-anchor="csmj">JJ麻将 / 长沙麻将 AI</a>
          <a href="#testers" data-anchor="testers">招募测试员</a>
          <a href="#tech" data-anchor="tech">技术特性</a>
        </nav>

        <div class="topbar-actions">
          <a
            class="nav-github-btn"
            href="${CONFIG.githubUrl}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="访问 GitHub 仓库"
          >
            ${ICON_GITHUB}
            <span>GitHub ↗</span>
          </a>
          <a
            class="nav-tg-btn"
            href="${CONFIG.telegramGroupUrl}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="加入 TG 交流群领取测试激活码"
          >
            ${ICON_TG}
            <span class="label-long">加入 TG 交流群 ↗</span>
            <span class="label-short">TG 群 ↗</span>
          </a>
        </div>
      </div>
    </header>

    <nav class="mobile-subnav" aria-label="快捷导航">
      <a href="#pdk" data-anchor="pdk">跑得快 AI</a>
      <a href="#csmj" data-anchor="csmj">长沙麻将 AI</a>
      <a href="#testers" data-anchor="testers">招募测试员</a>
      <a href="#tech" data-anchor="tech">技术特性</a>
    </nav>

    <main class="main-wrap" id="top">
      <!-- Hero -->
      <section class="hero" aria-label="客户端简介">
        <div class="hero-header">
          <div class="hero-eyebrow">
            <span class="hero-eyebrow-dot" aria-hidden="true"></span>
            <span>PKM-AI DESKTOP · WINDOWS X64</span>
          </div>
          <h1>轻量级棋牌 AI 桌面客户端</h1>
          <p class="hero-lead">
            支持 <strong>微乐跑得快（2人 / 3人）</strong> 与 <strong>JJ麻将（长沙麻将）</strong>，零先验自博弈神经网络引擎，纯本地屏幕视觉识别，不修改内存。
          </p>
        </div>

        <div class="hero-banner">
          <div class="hero-banner-inner">
            <div class="hero-hook-row">
              <span class="hero-hook-badge">🧪 寻找测试员 · 免费送天数</span>
              <h2 class="hero-hook-title">
                寻找测试员｜进 TG 交流群或 QQ 群 ${CONFIG.qqGroup} 领取激活码，完成 3 轮测试后免费送天数
              </h2>
              <p class="hero-hook-sub">
                群内同步发放 <strong>微乐跑得快（2人 / 3人）测试激活码</strong> 与 <strong>JJ麻将 / 长沙麻将内测客户端</strong>，欢迎棋牌AI研究者与玩家加入体验反馈。
              </p>
            </div>

            <div class="hero-actions">
              <a class="btn btn-gold" href="#pdk">
                ${ICON_DOWNLOAD}
                <span>下载微乐跑得快客户端</span>
              </a>
              <a
                class="btn btn-emerald-glass"
                href="${CONFIG.telegramGroupUrl}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${ICON_TG}
                <span>加入 TG 交流群 ↗</span>
              </a>
              <button
                type="button"
                class="btn btn-qq-glass"
                data-copy-qq
                aria-label="复制 QQ 群号 ${CONFIG.qqGroup}"
              >
                ${ICON_QQ}
                <span class="tabular">复制 QQ 群：${CONFIG.qqGroup}</span>
              </button>
              <a
                class="btn btn-dark-ghost"
                href="${CONFIG.githubUrl}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${ICON_GITHUB}
                <span>查看 GitHub 仓库 ↗</span>
              </a>
            </div>
          </div>
        </div>

        <div class="specs-grid" aria-label="核心引擎参数">
          <div class="spec-card">
            <span class="spec-value tabular">11.1 MB</span>
            <span class="spec-label">轻量化 INT8 模型</span>
            <span class="spec-desc">无需独立显卡，普通轻薄本即装即用</span>
          </div>
          <div class="spec-card">
            <span class="spec-value tabular">3–28 ms</span>
            <span class="spec-label">纯 CPU 毫秒推理</span>
            <span class="spec-desc">本地离线实时推演 Top-3 候选策略与胜率</span>
          </div>
          <div class="spec-card">
            <span class="spec-value">2P / 3P / 麻将</span>
            <span class="spec-label">三套自研引擎</span>
            <span class="spec-desc">覆盖微乐跑得快 2人/3人 与 JJ 长沙麻将</span>
          </div>
          <div class="spec-card">
            <span class="spec-value">纯视觉</span>
            <span class="spec-label">零内存修改</span>
            <span class="spec-desc">纯屏幕视觉识别，独立运行不注入进程</span>
          </div>
        </div>
      </section>

      <!-- Showcase 1: PKM-AI-PDK -->
      <section class="section-block" id="pdk" aria-labelledby="pdk-heading">
        <div class="section-head">
          <div>
            <span class="section-kicker">CLIENT 01 · PKM-AI-PDK · ${pdk.version.toUpperCase()}</span>
            <h2 class="section-title" id="pdk-heading">微乐跑得快 AI 客户端（支持 2人 &amp; 3人）</h2>
          </div>
          <a
            class="section-meta-link"
            href="${pdk.releasePageUrl}"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${ICON_GITHUB}
            <span>GitHub Releases ${pdk.version} ↗</span>
          </a>
        </div>

        <article class="product-card">
          <div class="showcase-col">
            <div class="showcase-bar">
              <div class="shot-tabs" role="tablist" aria-label="切换微乐跑得快 2人/3人界面实拍">
                <button
                  type="button"
                  class="shot-tab active"
                  data-shot="2p"
                  role="tab"
                  aria-selected="true"
                >
                  2人单挑界面
                </button>
                <button
                  type="button"
                  class="shot-tab"
                  data-shot="3p"
                  role="tab"
                  aria-selected="false"
                >
                  3人牌桌界面
                </button>
              </div>
              <span class="shot-engine-pill" id="pdkShotBadge">${PDK_SHOTS["2p"].badge}</span>
            </div>

            <div
              class="shot-frame"
              id="pdkShotFrame"
              data-zoom-src="${PDK_SHOTS["2p"].src}"
              data-zoom-caption="${PDK_SHOTS["2p"].badge} — ${PDK_SHOTS["2p"].caption}"
              title="点击查看大图"
            >
              <img
                id="pdkShotImg"
                src="${PDK_SHOTS["2p"].src}"
                alt="${PDK_SHOTS["2p"].alt}"
                width="1560"
                height="1120"
                loading="eager"
              />
              <span class="shot-zoom-hint">点击放大查看</span>
            </div>

            <p class="shot-caption" id="pdkShotCaption">${PDK_SHOTS["2p"].caption}</p>
            <div class="shot-meta-row" aria-label="客户端基础规格">
              <div class="shot-meta-item">
                <span>支持玩法</span>
                <strong>2人 16张 / 3人 48张</strong>
              </div>
              <div class="shot-meta-item">
                <span>视觉识别</span>
                <strong>v6 纯屏幕视觉</strong>
              </div>
              <div class="shot-meta-item">
                <span>模型响应</span>
                <strong class="tabular">11.1 MB · 3–24 ms</strong>
              </div>
            </div>
          </div>

          <div class="detail-col">
            <div class="product-identity">
              <img
                class="app-icon"
                src="./assets/art/pkm-ai-pdk-icon.png"
                alt="PKM-AI-PDK 图标"
                width="48"
                height="48"
              />
              <div>
                <div class="pill-row">
                  <span class="ver-pill">${pdk.version} 最新版</span>
                  <span class="plat-pill">${pdk.platform}</span>
                </div>
                <h3 class="product-name">PKM-AI-PDK · 微乐跑得快 AI</h3>
              </div>
            </div>

            <p class="product-lead">
              一套桌面客户端同时内置 <strong>微乐跑得快 2人（16 张）</strong> 与 <strong>3人（48 张）</strong> 双玩法，自动识别桌况与残局牌权，毫秒级输出 Top-3 策略与预期净分。
            </p>

            <ul class="feature-list">
              <li>
                <span class="feat-dot" aria-hidden="true"></span>
                <div>
                  <strong>双旗舰零先验引擎</strong>
                  <span>内置 2人 <code>PDK2P-Zero v3-Cal</code> 与 3人 <code>PDK3P-Zero v2</code> 自博弈神经网络模型。</span>
                </div>
              </li>
              <li>
                <span class="feat-dot" aria-hidden="true"></span>
                <div>
                  <strong>新一代 <code>v6</code> 视觉识别</strong>
                  <span>高精度牌面、剩余张数与牌权状态识别，纯屏幕视觉读取，零内存修改。</span>
                </div>
              </li>
              <li>
                <span class="feat-dot" aria-hidden="true"></span>
                <div>
                  <strong>48 张精确记牌矩阵</strong>
                  <span>2人 16 张盲底牌概率推演 + 3人 48 张零盲精确记牌带，实时预警潜在炸弹与报单防单。</span>
                </div>
              </li>
              <li>
                <span class="feat-dot" aria-hidden="true"></span>
                <div>
                  <strong>5 档动态拟人思考节奏</strong>
                  <span>支持多档分析节奏自由切换，清晰展示每手牌的胜率曲线与候选拆解。</span>
                </div>
              </li>
            </ul>

            <div class="download-actions">
              <a
                class="btn btn-primary"
                href="${pdk.githubUrl}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${ICON_GITHUB}
                <span>GitHub Releases 下载 (${pdk.version})</span>
              </a>
              <a
                class="btn btn-secondary"
                href="${pdk.mirrorUrl}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${ICON_DOWNLOAD}
                <span>国内高速镜像下载</span>
              </a>
            </div>

            <div class="sha-box">
              <div class="sha-top">
                <span class="sha-label">SHA-256 · ${pdk.filename}</span>
                <div class="sha-links">
                  <button type="button" class="sha-copy-btn" id="copyShaBtn">复制 SHA-256</button>
                  <a
                    class="sha-release-link"
                    href="${pdk.releasePageUrl}"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Release Notes (GitHub) ↗
                  </a>
                </div>
              </div>
              <code class="sha-code">${pdk.sha256}</code>
            </div>

            <div class="tg-mini-strip">
              <div class="tg-mini-text">
                <strong>🧪 寻找测试员：进 TG 交流群或 QQ 群 ${CONFIG.qqGroup} 领激活码</strong>
                <span>免费领 2人/3人测试激活码与内测客户端，完成 3 轮测试免费送天数</span>
              </div>
              <div class="tg-mini-actions">
                <a
                  class="tg-mini-btn is-tg"
                  href="${CONFIG.telegramGroupUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  TG 交流群 ↗
                </a>
                <button
                  type="button"
                  class="tg-mini-btn is-qq tabular"
                  data-copy-qq
                  aria-label="复制 QQ 群号 ${CONFIG.qqGroup}"
                >
                  复制 QQ 群：${CONFIG.qqGroup}
                </button>
              </div>
            </div>
          </div>
        </article>
      </section>

      <!-- Showcase 2: PKM-AI-CSMJ -->
      <section class="section-block" id="csmj" aria-labelledby="csmj-heading">
        <div class="section-head">
          <div>
            <span class="section-kicker is-slate">CLIENT 02 · PKM-AI-CSMJ · CLOSED BETA</span>
            <h2 class="section-title" id="csmj-heading">JJ麻将 / 长沙麻将 AI 客户端（内测版）</h2>
          </div>
          <a
            class="section-meta-link"
            href="${CONFIG.telegramGroupUrl}"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${ICON_TG}
            <span>进群获取内测包 ↗</span>
          </a>
        </div>

        <article class="product-card is-csmj">
          <div class="showcase-col">
            <div class="showcase-bar">
              <span class="shot-label-tag">JJ麻将 / 长沙麻将桌面实拍界面</span>
              <span class="shot-engine-pill is-slate">CSMJ-Zero v2 · 内测版</span>
            </div>

            <div
              class="shot-frame"
              data-zoom-src="./assets/showcase/csmj-ui.png"
              data-zoom-caption="CSMJ-Zero v2 · 108 张守恒校验、258 将双面听牌向听计算与三家牌河危险张提示"
              title="点击查看大图"
            >
              <img
                src="./assets/showcase/csmj-ui.png"
                alt="PKM-AI-CSMJ JJ麻将 长沙麻将 AI 桌面界面实拍"
                width="1560"
                height="1120"
                loading="lazy"
              />
              <span class="shot-zoom-hint">点击放大查看</span>
            </div>

            <p class="shot-caption">
              108 张守恒校验 + 258 将双面听牌向听计算、Top-3 弃牌期望对比与四家牌河危险张实时评估
            </p>
            <div class="shot-meta-row is-slate" aria-label="长沙麻将基础规格">
              <div class="shot-meta-item">
                <span>核心规则</span>
                <strong>258将 · 起手胡 · 扎鸟</strong>
              </div>
              <div class="shot-meta-item">
                <span>牌局校验</span>
                <strong>108 张实时守恒</strong>
              </div>
              <div class="shot-meta-item">
                <span>获取方式</span>
                <strong>TG / QQ 群领包</strong>
              </div>
            </div>
          </div>

          <div class="detail-col">
            <div class="product-identity">
              <div class="csmj-emblem" aria-hidden="true">雀</div>
              <div>
                <div class="pill-row">
                  <span class="ver-pill is-beta">内测版 · 群内定向发放</span>
                  <span class="plat-pill">${pdk.platform}</span>
                </div>
                <h3 class="product-name">PKM-AI-CSMJ · 长沙麻将 AI</h3>
              </div>
            </div>

            <p class="product-lead">
              面向 <strong>JJ麻将（长沙麻将）</strong> 规则体系训练的新一代棋牌AI桌面客户端，兼顾大胡番型期望、防守安全度与残局海底捞策略，纯屏幕视觉识别不修改内存。
            </p>

            <ul class="feature-list is-slate">
              <li>
                <span class="feat-dot" aria-hidden="true"></span>
                <div>
                  <strong><code>CSMJ-Zero v2</code> 零先验强化学习</strong>
                  <span>无人工规则偏见，通过海量四家不完全信息自博弈涌现进攻与防守直觉。</span>
                </div>
              </li>
              <li>
                <span class="feat-dot" aria-hidden="true"></span>
                <div>
                  <strong>毫秒级 258 将与大胡算番 / 听牌建议</strong>
                  <span>实时推演平胡 258 将、七对、碰碰胡、将一色向听数与 Top-3 弃牌优势对比。</span>
                </div>
              </li>
              <li>
                <span class="feat-dot" aria-hidden="true"></span>
                <div>
                  <strong>完整覆盖起手胡 / 海底捞 / 扎鸟</strong>
                  <span>精准支持大四喜、板板胡、缺一色、六六顺、海底捞与扎鸟期望评估。</span>
                </div>
              </li>
              <li>
                <span class="feat-dot" aria-hidden="true"></span>
                <div>
                  <strong>四家牌河危险张提示</strong>
                  <span>动态追踪四家牌河舍牌与副露节奏，及时标出高危弃牌与疑似听牌对手。</span>
                </div>
              </li>
            </ul>

            <div class="csmj-cta-box">
              <div class="csmj-cta-actions">
                <a
                  class="btn btn-slate"
                  href="${CONFIG.telegramGroupUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ${ICON_TG}
                  <span>加入 TG 交流群 ↗</span>
                </a>
                <button
                  type="button"
                  class="btn btn-qq-slate tabular"
                  data-copy-qq
                  aria-label="复制 QQ 群号 ${CONFIG.qqGroup}"
                >
                  ${ICON_QQ}
                  <span>复制 QQ 群：${CONFIG.qqGroup}</span>
                </button>
              </div>
              <p class="csmj-cta-note">
                内测阶段暂不提供公开裸包下载；加入 <strong>TG 交流群</strong> 或 <strong>QQ 群 ${CONFIG.qqGroup}</strong>（点击即可一键复制）即可免费领激活码与 JJ麻将 / 长沙麻将内测客户端，完成 3 轮测试后免费赠送使用天数。
              </p>
            </div>
          </div>
        </article>
      </section>

      <!-- Tester Recruitment 3-Step Flow -->
      <section class="section-block" id="testers" aria-labelledby="testers-heading">
        <div class="testers-card">
          <div class="testers-inner">
            <div class="testers-head">
              <div>
                <span class="testers-kicker">TESTERS WANTED · 招募测试员</span>
                <h2 id="testers-heading">🧪 寻找测试员：3 步领激活码，完成 3 轮测试免费送天数</h2>
                <p>覆盖微乐跑得快（2人/3人）与 JJ麻将（长沙麻将），欢迎提交体验反馈帮助模型持续进化。</p>
              </div>
            </div>

            <div class="testers-steps">
              <div class="step-card">
                <span class="step-num">STEP 01</span>
                <h3>下载客户端（或进群领麻将内测包）</h3>
                <p>Windows x64 可直接下载安装 <strong>PKM-AI-PDK ${pdk.version}</strong>（微乐跑得快 2人/3人），或在群内领取 <strong>PKM-AI-CSMJ</strong> 长沙麻将内测包。</p>
              </div>
              <div class="step-card">
                <span class="step-num">STEP 02</span>
                <h3>进 TG 交流群或 QQ 群领测试激活码</h3>
                <p>加入 Telegram 交流群或 <strong>QQ 群 ${CONFIG.qqGroup}</strong>（点击下方一键复制），免费领取微乐跑得快或 JJ麻将 / 长沙麻将专属测试激活码与内测客户端。</p>
              </div>
              <div class="step-card">
                <span class="step-num">STEP 03</span>
                <h3>完成 3 轮测试并反馈，免费赠送使用天数</h3>
                <p>体验常见牌局场景并提交简短识别或策略反馈，确认完成 3 轮测试即可免费获赠对应客户端使用天数。</p>
              </div>
            </div>

            <div class="testers-actions">
              <a
                class="btn btn-gold"
                href="${CONFIG.telegramGroupUrl}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${ICON_TG}
                <span>加入 TG 交流群 ↗</span>
              </a>
              <button
                type="button"
                class="btn btn-qq-glass tabular"
                data-copy-qq
                aria-label="复制 QQ 群号 ${CONFIG.qqGroup}"
              >
                ${ICON_QQ}
                <span>复制 QQ 群：${CONFIG.qqGroup}</span>
              </button>
              <a
                class="btn btn-dark-ghost"
                href="${CONFIG.githubUrl}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${ICON_GITHUB}
                <span>访问 GitHub ↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- Technical Highlights -->
      <section class="section-block" id="tech" aria-labelledby="tech-heading">
        <div class="section-head">
          <div>
            <span class="section-kicker">ARCHITECTURE · 核心技术特性</span>
            <h2 class="section-title" id="tech-heading">为真实桌面环境打磨的轻量化棋牌 AI 架构</h2>
          </div>
          <a
            class="section-meta-link"
            href="${CONFIG.githubUrl}"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${ICON_GITHUB}
            <span>查看 GitHub 项目 ↗</span>
          </a>
        </div>

        <div class="tech-grid">
          <article class="tech-card">
            <div class="tech-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a7 7 0 0 1 7 7c0 2.5-1.3 4.7-3.3 5.9-.4.3-.7.8-.7 1.3V18H9v-1.8c0-.5-.3-1-.7-1.3A7 7 0 0 1 12 2Z"/>
                <path d="M9 21h6"/>
              </svg>
            </div>
            <h3>零先验自博弈神经网络</h3>
            <p>PDK2P-Zero v3-Cal、PDK3P-Zero v2 与 CSMJ-Zero v2 均经上亿局自博弈演进，不依赖人工规则硬编码，涌现残局牌权、拆炸与麻将攻守直觉。</p>
          </article>

          <article class="tech-card">
            <div class="tech-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </div>
            <h3>纯屏幕视觉识别 · 零内存修改</h3>
            <p>新一代 v6 视觉管线仅读取屏幕画面进行分析与牌局守恒校验，独立进程本地运行，不注入游戏、不修改任何内存数据。</p>
          </article>

          <article class="tech-card">
            <div class="tech-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="4" width="16" height="16" rx="2"/>
                <rect x="9" y="9" width="6" height="6"/>
                <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>
              </svg>
            </div>
            <h3>11.1 MB INT8 毫秒离线推理</h3>
            <p>量化压缩与算子融合后单模型仅 11.1 MB，普通 CPU 即可在 3–28 ms 内完成推演，核心策略计算完全在本地执行。</p>
          </article>

          <article class="tech-card">
            <div class="tech-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>
                <path d="m9 12 2 2 4-4"/>
              </svg>
            </div>
            <h3>GitHub 公开与 SHA-256 校验</h3>
            <p>官网源码与版本日志均托管于 GitHub，每个正式安装包提供完整 SHA-256 校验及 GitHub / 国内镜像双下载通道。</p>
          </article>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="footer-inner">
        <div class="disclaimer-card">
          <strong>免责声明：</strong>
          仅供棋牌 AI 博弈算法技术学习与研究使用，纯屏幕视觉识别不修改内存，严禁用于任何非法或违规用途；文中涉及的微乐跑得快、JJ麻将等名称归原权利人所有，如有侵权请进<a href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer">TG 交流群</a>、<button type="button" class="inline-copy-btn tabular" data-copy-qq>QQ 群 ${CONFIG.qqGroup}</button> 或联系 <a href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">${CONFIG.telegramHandle}</a>，核实后第一时间删除处理。
        </div>

        <div class="footer-bar">
          <div class="footer-brand">
            <span>${CONFIG.siteName} · 棋牌AI桌面客户端</span>
          </div>
          <div class="footer-links">
            <a href="${CONFIG.githubUrl}" target="_blank" rel="noopener noreferrer">
              ${ICON_GITHUB}
              <span>GitHub 仓库 ↗</span>
            </a>
            <a href="${CONFIG.githubReleasesUrl}" target="_blank" rel="noopener noreferrer">
              <span>GitHub Releases ↗</span>
            </a>
            <a href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer">
              ${ICON_TG}
              <span>加入 TG 交流群 ↗</span>
            </a>
            <button type="button" class="footer-qq-btn tabular" data-copy-qq aria-label="复制 QQ 群号 ${CONFIG.qqGroup}">
              ${ICON_QQ}
              <span>QQ 群：${CONFIG.qqGroup}（点击复制）</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  `;
}

function bindInteractions() {
  // 2P / 3P showcase toggle
  document.querySelectorAll("[data-shot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.shot;
      if (mode && mode !== activePdkShot) {
        setPdkShot(mode);
      }
    });
  });

  // Copy SHA-256
  const copyBtn = document.getElementById("copyShaBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await copyText(CONFIG.releases.pdk.sha256);
        copyBtn.textContent = "已复制 ✓";
        showToast("已复制 SHA-256 校验值");
        setTimeout(() => {
          copyBtn.textContent = "复制 SHA-256";
        }, 1800);
      } catch {
        showToast("请手动选中复制 SHA-256 校验值", true);
      }
    });
  }

  // Copy QQ Group
  document.querySelectorAll("[data-copy-qq]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await copyText(CONFIG.qqGroup);
        showToast(`已复制 QQ 群号 ${CONFIG.qqGroup}`);
      } catch {
        showToast(`请手动复制 QQ 群号 ${CONFIG.qqGroup}`, true);
      }
    });
  });

  // Lightbox zoom preview for showcase screenshots
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.add("hidden");
    document.body.style.overflow = "";
  };

  document.querySelectorAll(".shot-frame").forEach((frame) => {
    frame.addEventListener("click", () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      const src = frame.dataset.zoomSrc || frame.querySelector("img")?.src || "";
      const caption = frame.dataset.zoomCaption || "";
      if (!src) return;
      lightboxImg.src = src;
      lightboxImg.alt = caption;
      lightboxCaption.textContent = caption;
      lightbox.classList.remove("hidden");
      document.body.style.overflow = "hidden";
    });
  });

  document.querySelectorAll("[data-close-lightbox]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // Brand scroll-to-top
  const brandHome = document.getElementById("brandHomeLink");
  if (brandHome) {
    brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
  }

  // Scroll-spy for topnav & mobile subnav
  const sections = ["pdk", "csmj", "testers", "tech"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const activeId = visible.target.id;
        document.querySelectorAll("[data-anchor]").forEach((link) => {
          link.classList.toggle("active", link.dataset.anchor === activeId);
        });
      },
      { rootMargin: "-22% 0px -58% 0px", threshold: [0.1, 0.3, 0.6] }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
}

/**
 * Gracefully handle legacy SPA hash routes (#/play/*, #/hub, #/dex, #/download, #/rules)
 * so old bookmarks never error or 404, and clean the URL cleanly.
 */
function handleHashNavigation(isInitial = false) {
  const rawHash = window.location.hash || "";
  if (!rawHash || rawHash === "#" || rawHash === "#top") return;

  const validAnchors = new Set(["#pdk", "#csmj", "#testers", "#tech"]);
  if (validAnchors.has(rawHash)) {
    const target = document.querySelector(rawHash);
    if (target) {
      target.scrollIntoView({ behavior: isInitial ? "auto" : "smooth", block: "start" });
    }
    return;
  }

  const normalized = rawHash.replace(/^#\/?/, "").toLowerCase();
  let targetId = null;

  if (normalized.startsWith("play/changsha-mahjong") || normalized.includes("csmj")) {
    targetId = "csmj";
  } else if (normalized.startsWith("play/paodekuai-3p") || normalized.includes("3p")) {
    setPdkShot("3p");
    targetId = "pdk";
  } else if (normalized.startsWith("play/paodekuai") || normalized.startsWith("download")) {
    setPdkShot("2p");
    targetId = "pdk";
  }

  // Clean legacy hash from URL
  const nextUrl = targetId
    ? `${window.location.pathname}${window.location.search}#${targetId}`
    : `${window.location.pathname}${window.location.search}`;
  history.replaceState(null, "", nextUrl);

  if (targetId) {
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      requestAnimationFrame(() => {
        targetEl.scrollIntoView({ behavior: isInitial ? "auto" : "smooth", block: "start" });
      });
    }
  } else {
    window.scrollTo({ top: 0, behavior: isInitial ? "auto" : "smooth" });
  }
}

renderPage();
bindInteractions();
handleHashNavigation(true);
window.addEventListener("hashchange", () => handleHashNavigation(false));
