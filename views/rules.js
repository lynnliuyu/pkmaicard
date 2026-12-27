import { CONFIG } from "../config.js";
import { GAMES, getDefaultModel } from "../core/registry.js";

const PDK_RULES = [
  {
    num: "01",
    title: "48 张牌组 · 16 张底牌",
    body: "去除黑桃 A 与 3 张 2（仅保留黑桃 2），共 48 张牌。双方各发 16 张手牌，其余 16 张暗置为底牌，每局结束后完整公开。",
  },
  {
    num: "02",
    title: "有牌必管 · 报单必大",
    body: "能压过上家时必须出牌，不可主动过牌；当对手仅剩 1 张牌（报单）时，领出或跟出单张必须出手中最大的单张。",
  },
  {
    num: "03",
    title: "全牌型 · 支持甩尾",
    body: "支持单张、对子、顺子、连对、三带二、飞机、四带三与炸弹；最后一手牌可甩尾出完（如三带一、少翼飞机、四带二等）。",
  },
  {
    num: "04",
    title: "三 A 炸 · 炸弹即时 +10",
    body: "三张 A 视为最大炸弹；炸弹压制成功且对方要不起时，即时结算 +10 分；若被更大炸弹反压，则按最终压制方结算。",
  },
  {
    num: "05",
    title: "全关 / 反关 ×2 · 剩 1 保本",
    body: "输方一张未出计全关双倍；先手仅出 1 手被对手跑完计反关双倍；输方仅剩 1 张牌时保本不扣基础牌分。",
  },
  {
    num: "06",
    title: "18 局完整赛制 · 支持复盘",
    body: "18 局为完整一场，首局随机决定先手，第 2 局起由上局胜者先出。每局结束可点击右侧战绩条目逐步回放。",
  },
];

const PDK3P_RULES = [
  {
    num: "01",
    title: "48 张零盲牌 · 三人各 16 张",
    body: "去除 3 张 2 与 1 张 A（保留黑桃 2 与三张 A），48 张全部分发给三名玩家，无暗底牌，结合记牌可精确追踪全桌外牌。",
  },
  {
    num: "02",
    title: "三方轮转 · 有牌必管",
    body: "首局黑桃 3 先出，按逆时针轮转出牌；下家报单时上家出单张须顶出手中最大单牌，兼顾压制与防单协同。",
  },
  {
    num: "03",
    title: "炸弹实时结算（+20 / -10 / -10）",
    body: "炸弹压制全场后当回合生效，压制方得两家各 10 分；PDK3P-Zero v2 引擎会同步评估外牌潜炸风险与拆炸时机。",
  },
];

const CSMJ_RULES = [
  {
    num: "01",
    title: "108 张万筒条 · 258 作将",
    body: "不含风箭花牌，共 108 张。平胡须以 2、5、8 任意一对作将；清一色、碰碰胡、七对、将一色等大胡不受 258 将限制。",
  },
  {
    num: "02",
    title: "长沙特色起手胡",
    body: "发牌后即刻判定大四喜、板板胡、缺一色、六六顺等特色起手番型，CSMJ-Zero v2 在起手与中盘策略间动态平衡收益。",
  },
  {
    num: "03",
    title: "海底捞 · 扎鸟与碰杠策略",
    body: "完整覆盖杠后开花、海底捞月、1/5/9 扎鸟番数期望以及吃碰杠防守选择，桌面端实时展示危险张与向听数。",
  },
];

export function mountRules(container, initialSlug = "paodekuai") {
  let activeSlug = GAMES.some((g) => g.slug === initialSlug) ? initialSlug : "paodekuai";

  function renderGameRuleContent(activeGame) {
    if (activeGame.slug === "paodekuai") {
      return `
        <div class="rules-grid">
          ${PDK_RULES.map(
            (r) => `
              <article class="rule-card">
                <div class="rule-num">${r.num}</div>
                <h3>${r.title}</h3>
                <p>${r.body}</p>
              </article>
            `
          ).join("")}
        </div>

        <div class="rules-table-wrap">
          <table class="rules-table">
            <thead>
              <tr>
                <th>牌型</th>
                <th>说明</th>
                <th>备注</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>单张 / 对子</strong></td><td>任意 1 张；3–A 相同 2 张</td><td>2 仅可单出，不参与连牌</td></tr>
              <tr><td><strong>顺子</strong></td><td>5 张及以上连续单牌（3–A）</td><td>压牌须同长度且首牌更大</td></tr>
              <tr><td><strong>连对</strong></td><td>2 组及以上连续对子（3–A）</td><td>如 3344、JJQQKK</td></tr>
              <tr><td><strong>三带二</strong></td><td>三张同点 + 任意两张散牌</td><td>最后一手可 3+0 / 3+1 甩尾</td></tr>
              <tr><td><strong>飞机</strong></td><td>2 组及以上连续三张 + 翼牌</td><td>最后一手少翼可甩尾出完</td></tr>
              <tr><td><strong>四带三</strong></td><td>四张同点 + 任意三张散牌</td><td>最后一手可 4+1 / 4+2 甩尾</td></tr>
              <tr><td><strong>炸弹</strong></td><td>3–K 四张同点，或三张 A</td><td>三 A 为最大炸弹；裸四张恒为炸弹</td></tr>
            </tbody>
          </table>
        </div>
      `;
    }

    if (activeGame.slug === "paodekuai-3p" || activeGame.slug === "changsha-mahjong") {
      const list = activeGame.slug === "paodekuai-3p" ? PDK3P_RULES : CSMJ_RULES;
      const is3p = activeGame.slug === "paodekuai-3p";
      return `
        <div class="rules-grid">
          ${list
            .map(
              (r) => `
              <article class="rule-card">
                <div class="rule-num">${r.num}</div>
                <h3>${r.title}</h3>
                <p>${r.body}</p>
              </article>
            `
            )
            .join("")}
        </div>
        <div class="rules-desktop-note">
          <div>
            <strong>${activeGame.title} · ${activeGame.shortStatusLabel}</strong>
            <p>${activeGame.summary}</p>
          </div>
          <div class="rules-desktop-actions">
            ${
              is3p
                ? `<a class="card-btn card-btn-primary" href="#/download">下载桌面端体验</a>
                   <a class="card-btn card-btn-outline" href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer">进 TG 交流群领卡密 ↗</a>`
                : `<a class="card-btn card-btn-blue" href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer">进 TG 交流群领内测包 ↗</a>
                   <a class="card-btn card-btn-outline" href="#/download">查看桌面端介绍</a>`
            }
          </div>
        </div>
      `;
    }

    return `
      <div class="rules-upcoming">
        <div class="rules-upcoming-media">
          <img
            src="./${activeGame.art}"
            alt="${getDefaultModel(activeGame)?.displayName || activeGame.title}"
            width="1024"
            height="576"
            loading="lazy"
          />
        </div>
        <h3>${activeGame.title} · ${getDefaultModel(activeGame)?.displayName || ""}</h3>
        <p>${activeGame.summary}</p>
        <p style="font-size:12.5px;margin-top:8px;">该玩法目前处于规划阶段，上线后将在此同步完整规则与在线对战入口。</p>
      </div>
    `;
  }

  function render() {
    const activeGame = GAMES.find((g) => g.slug === activeSlug) || GAMES[0];

    container.innerHTML = `
      <div class="page-shell">
        <section class="page-hero">
          <span class="kicker">RULES &amp; CONTACT</span>
          <h1>规则说明</h1>
          <p>按项目切换查阅完整玩法说明，了解出牌约束、牌型比较与计分细则。</p>
        </section>

        <div class="rules-tabs" role="tablist" aria-label="游戏规则切换">
          ${GAMES.map(
            (g) => `
              <button
                class="rules-tab${g.slug === activeSlug ? " active" : ""}"
                type="button"
                role="tab"
                aria-selected="${g.slug === activeSlug}"
                data-slug="${g.slug}"
              >${g.shortTitle}${g.status === "live" ? "" : ` · ${g.shortStatusLabel || g.statusLabel}`}</button>
            `
          ).join("")}
        </div>

        ${renderGameRuleContent(activeGame)}

        <section class="contact-banner">
          <div>
            <h3>🧪 寻找测试员：进 TG 交流群领激活码</h3>
            <p>
              进 <a href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">TG 交流群</a> 领取 <strong>微乐跑得快</strong>（2人/3人）测试激活码与 <strong>JJ麻将 / 长沙麻将</strong> 内测客户端，完成 3 轮测试后免费赠送使用天数。
            </p>
          </div>
          <div class="contact-banner-actions">
            <a class="tg-cta-btn" href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer">
              加入 TG 交流群 ↗
            </a>
          </div>
        </section>

        <div class="disclaimer-box">
          <strong>免责声明：</strong>
          仅供棋牌 AI 博弈算法技术学习与研究使用，纯屏幕视觉识别不修改内存，严禁用于任何非法或违规用途；文中涉及的游戏名称与商标归原权利人所有，如有侵权请联系删除（请进 <a href="${CONFIG.telegramGroupUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--felt-hi);font-weight:650;">TG 交流群</a> 或联系 <a href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--felt-hi);font-weight:650;">${CONFIG.telegramHandle}</a>，核实后第一时间删除处理）。本项目为非官方研习项目，与 Nintendo / Game Freak / Creatures Inc. / The Pokémon Company 及各棋牌平台无关。
        </div>
      </div>
    `;

    container.querySelectorAll(".rules-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSlug = btn.dataset.slug;
        render();
      });
    });
  }

  render();
  return () => {};
}
