import { CONFIG } from "../config.js";

const PDK_PREVIEWS = {
  "2p": {
    src: "./assets/showcase/pdk-2p-ui.png",
    alt: "PKM-AI-PDK 2人单挑桌面端分析界面实拍",
    badge: "2人单挑 · PDK2P-Zero v3-Cal",
    caption: "16 张盲底牌概率记牌矩阵 + 候选出牌胜率与预期净分实时对比",
  },
  "3p": {
    src: "./assets/showcase/pdk-3p-ui.png",
    alt: "PKM-AI-PDK 3人三足鼎立桌面端分析界面实拍",
    badge: "3人牌桌 · PDK3P-Zero v2",
    caption: "48 张零盲精确记牌带 + 上下家牌权追踪、报单防单与潜炸预警",
  },
};

export function mountDownload(container, { showToast } = {}) {
  const pdk = CONFIG.releases.pdk;
  let activePdkShot = "2p";

  container.innerHTML = `
    <div class="page-shell dl-page">
      <section class="dl-hero">
        <div class="dl-hero-copy">
          <span class="kicker">PKM-AI DESKTOP SUITE · WINDOWS X64</span>
          <h1>桌面端牌局复盘分析与人机对练工具</h1>
          <p>
            面向不完全信息棋牌博弈研习打造。纯本地轻量化神经网络推理，提供毫秒级候选策略拆解、精确记牌矩阵与多玩法复盘演练体验。
          </p>
        </div>

        <div class="dl-steps" aria-label="三步快速上手路径">
          <a class="dl-step-card is-link" href="#/play/paodekuai">
            <span class="dl-step-num">STEP 01</span>
            <strong>在线挑战 AI 牌桌</strong>
            <span>零安装直接进入网页对战台，体验 PDK2P-Zero v3-Cal 完整 18 局博弈。</span>
          </a>
          <a class="dl-step-card is-link" href="#pdk-client-card">
            <span class="dl-step-num">STEP 02</span>
            <strong>下载桌面端复盘对练</strong>
            <span>安装 Windows 客户端，完整体验 2人 &amp; 3人跑得快实时分析与记牌矩阵。</span>
          </a>
          <a class="dl-step-card is-link is-tg" href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer">
            <span class="dl-step-num">STEP 03</span>
            <strong>加入 TG 交流群 ↗</strong>
            <span>免费领取体验卡密、获取长沙麻将内测安装包与新版本优先通知。</span>
          </a>
        </div>
      </section>

      <!-- Card A: PKM-AI-PDK -->
      <article class="dl-product-card dl-card-pdk" id="pdk-client-card">
        <div class="dl-card-visual">
          <div class="dl-visual-bar">
            <div class="dl-shot-tabs" role="tablist" aria-label="切换跑得快桌面界面预览">
              <button type="button" class="dl-shot-tab active" data-shot="2p" role="tab" aria-selected="true">
                2人单挑界面
              </button>
              <button type="button" class="dl-shot-tab" data-shot="3p" role="tab" aria-selected="false">
                3人牌桌界面
              </button>
            </div>
            <span class="dl-shot-badge" id="dlPdkShotBadge">${PDK_PREVIEWS["2p"].badge}</span>
          </div>

          <div class="dl-screen-frame">
            <img
              id="dlPdkShotImg"
              class="dl-screen-img"
              src="${PDK_PREVIEWS["2p"].src}"
              alt="${PDK_PREVIEWS["2p"].alt}"
              width="1560"
              height="1120"
              loading="eager"
            />
          </div>
          <p class="dl-screen-caption" id="dlPdkShotCaption">${PDK_PREVIEWS["2p"].caption}</p>
        </div>

        <div class="dl-card-body">
          <div class="dl-card-head">
            <div class="dl-brand-row">
              <img
                class="dl-app-icon"
                src="./assets/art/pkm-ai-pdk-icon.png"
                alt="PKM-AI-PDK"
                width="44"
                height="44"
              />
              <div>
                <div class="dl-badges">
                  <span class="dl-ver-pill">${pdk.version} 最新正式版</span>
                  <span class="dl-plat-pill">${pdk.platform}</span>
                </div>
                <h2>PKM-AI-PDK · 跑得快 AI 桌面助手</h2>
              </div>
            </div>
            <p class="dl-card-lead">
              一套桌面工具同时覆盖 <strong>2人 16 张</strong> 与 <strong>3人 48 张</strong> 双玩法，纯本地神经网络离线推演，适合高强度复盘研习与人机对练。
            </p>
          </div>

          <ul class="dl-feature-list">
            <li>
              <span class="dl-feat-dot" aria-hidden="true"></span>
              <div>
                <strong>双旗舰零先验引擎</strong>
                <span>内置 <code>PDK2P-Zero v3-Cal</code>（2人 16 张校准旗舰）与 <code>PDK3P-Zero v2</code>（3人 48 张零盲引擎）。</span>
              </div>
            </li>
            <li>
              <span class="dl-feat-dot" aria-hidden="true"></span>
              <div>
                <strong>48 张精确记牌与概率矩阵</strong>
                <span>实时统计未见牌分布、2人 16 张底牌概率推演与潜在炸弹预警，全局信息一目了然。</span>
              </div>
            </li>
            <li>
              <span class="dl-feat-dot" aria-hidden="true"></span>
              <div>
                <strong>毫秒级本地实时分析</strong>
                <span>INT8 轻量化引擎本地运行，单步推荐与 Top-3 候选胜率对比响应低至 3–24 ms。</span>
              </div>
            </li>
            <li>
              <span class="dl-feat-dot" aria-hidden="true"></span>
              <div>
                <strong>5 档动态拟人思考节奏</strong>
                <span>支持多档分析节奏调节与观摩模式切换，完整保留每一手牌的胜率曲线与策略依据。</span>
              </div>
            </li>
          </ul>

          <div class="dl-actions">
            <a
              class="dl-btn dl-btn-primary"
              href="${pdk.githubUrl}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M10 3v10m0 0l-4-4m4 4l4-4M4 16h12"/>
              </svg>
              <span>GitHub Releases 下载（Windows x64）</span>
            </a>
            <a
              class="dl-btn dl-btn-secondary"
              href="${pdk.mirrorUrl}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>国内高速镜像下载</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div class="dl-hash-box">
            <div class="dl-hash-top">
              <span class="dl-hash-label">SHA-256 校验值 · ${pdk.filename}</span>
              <div class="dl-hash-links">
                <button type="button" class="dl-copy-btn" id="dlCopySha">复制 SHA-256</button>
                <a href="${pdk.releasePageUrl}" target="_blank" rel="noopener noreferrer">Release Notes ↗</a>
              </div>
            </div>
            <code class="dl-hash-code">${pdk.sha256}</code>
          </div>

          <a
            class="dl-tg-strip"
            href="${CONFIG.telegramGroupUrl}"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="dl-tg-strip-text">
              <strong>免费体验卡密 / 使用答疑 / 问题反馈</strong>
              <span>加入官方 Telegram 交流群，获取激活指引与版本更新</span>
            </div>
            <span class="dl-tg-strip-cta">加入 TG 交流群 ↗</span>
          </a>
        </div>
      </article>

      <!-- Card B: PKM-AI-CSMJ -->
      <article class="dl-product-card dl-card-csmj" id="csmj-client-card">
        <div class="dl-card-visual">
          <div class="dl-visual-bar">
            <span class="dl-csmj-tag">长沙麻将桌面复盘界面</span>
            <span class="dl-shot-badge is-blue">CSMJ-Zero v2 · 内测版</span>
          </div>

          <div class="dl-screen-frame">
            <img
              class="dl-screen-img"
              src="./assets/showcase/csmj-ui.png"
              alt="PKM-AI-CSMJ 长沙麻将 AI 桌面分析界面实拍"
              width="1560"
              height="1120"
              loading="lazy"
            />
          </div>
          <p class="dl-screen-caption">
            108 张守恒校验 + 258 将双面听牌向听计算、Top-3 弃牌期望对比与三家牌河危险张提示
          </p>
        </div>

        <div class="dl-card-body">
          <div class="dl-card-head">
            <div class="dl-brand-row">
              <div class="dl-csmj-emblem" aria-hidden="true">雀</div>
              <div>
                <div class="dl-badges">
                  <span class="dl-ver-pill is-beta">内测版 · 社区定向分发</span>
                  <span class="dl-plat-pill">Windows x64</span>
                </div>
                <h2>PKM-AI-CSMJ · 长沙麻将 AI 桌面助手</h2>
              </div>
            </div>
            <p class="dl-card-lead">
              专为湖南长沙麻将规则训练的新一代神经网络博弈分析工具，聚焦攻守平衡、复杂番型评估与残局海底捞推理。
            </p>
          </div>

          <ul class="dl-feature-list is-blue">
            <li>
              <span class="dl-feat-dot" aria-hidden="true"></span>
              <div>
                <strong>CSMJ-Zero v2 纯零先验强化学习</strong>
                <span>零人工启发式偏见，通过海量四家不完全信息自博弈涌现进攻与防守直觉。</span>
              </div>
            </li>
            <li>
              <span class="dl-feat-dot" aria-hidden="true"></span>
              <div>
                <strong>毫秒级听牌与算番建议</strong>
                <span>实时给出平胡 258 将、七对、碰碰胡、将一色向听数与 Top-3 动作期望优势。</span>
              </div>
            </li>
            <li>
              <span class="dl-feat-dot" aria-hidden="true"></span>
              <div>
                <strong>完整支持长沙特色规则体系</strong>
                <span>精准覆盖起手胡（大四喜 / 板板胡 / 缺一色 / 六六顺）、海底捞、扎鸟期望与碰杠策略。</span>
              </div>
            </li>
            <li>
              <span class="dl-feat-dot" aria-hidden="true"></span>
              <div>
                <strong>三家风险态势与危险张评估</strong>
                <span>动态跟踪牌河舍牌与副露节奏，标记高危弃牌与疑似听牌对手辅助复盘研究。</span>
              </div>
            </li>
          </ul>

          <div class="dl-csmj-cta-wrap">
            <a
              class="dl-btn dl-btn-csmj"
              href="${CONFIG.telegramGroupUrl}"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>加入 TG 交流群领取长沙麻将内测安装包与体验卡密</span>
              <span aria-hidden="true">↗</span>
            </a>
            <p class="dl-csmj-note">
              内测版本暂不开放公开匿名下载，进群即可获取最新内测包、体验卡密并参与三期网页挑战公测。
            </p>
          </div>
        </div>
      </article>

      <div class="disclaimer-box">
        <strong>使用与研习说明：</strong>
        PKM-AI 桌面系列定位于不完全信息棋牌博弈 AI 算法研习、牌局复盘分析与本地人机对练工具，所有推理均在本地完成，不涉及任何资金交易或博彩功能；日常交流与领取卡密请前往
        <a href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--felt-hi);font-weight:650;">TG 交流群</a>；私人开发与商业合作联系 Telegram
        <a href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--felt-hi);font-weight:650;">${CONFIG.telegramHandle}</a>。
      </div>
    </div>
  `;

  // Interactive 2P / 3P screenshot switcher
  const imgEl = container.querySelector("#dlPdkShotImg");
  const badgeEl = container.querySelector("#dlPdkShotBadge");
  const captionEl = container.querySelector("#dlPdkShotCaption");
  const tabs = container.querySelectorAll(".dl-shot-tab");

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.shot;
      if (!PDK_PREVIEWS[mode] || mode === activePdkShot) return;
      activePdkShot = mode;
      const meta = PDK_PREVIEWS[mode];
      tabs.forEach((b) => {
        const isAct = b.dataset.shot === mode;
        b.classList.toggle("active", isAct);
        b.setAttribute("aria-selected", String(isAct));
      });
      imgEl.src = meta.src;
      imgEl.alt = meta.alt;
      badgeEl.textContent = meta.badge;
      captionEl.textContent = meta.caption;
    });
  });

  // Smooth scroll to PDK card when clicking Step 2
  const step2Link = container.querySelector('a[href="#pdk-client-card"]');
  if (step2Link) {
    step2Link.addEventListener("click", (e) => {
      e.preventDefault();
      container.querySelector("#pdk-client-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // Copy SHA-256 button
  const copyBtn = container.querySelector("#dlCopySha");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pdk.sha256);
        copyBtn.textContent = "已复制 ✓";
        if (typeof showToast === "function") showToast("已复制 SHA-256 校验值");
        setTimeout(() => {
          copyBtn.textContent = "复制 SHA-256";
        }, 1800);
      } catch {
        if (typeof showToast === "function") showToast("请手动选中复制校验值", true);
      }
    });
  }

  return () => {};
}
