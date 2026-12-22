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

export function mountRules(container, initialSlug = "paodekuai") {
  let activeSlug = GAMES.some((g) => g.slug === initialSlug) ? initialSlug : "paodekuai";

  function render() {
    const activeGame = GAMES.find((g) => g.slug === activeSlug) || GAMES[0];
    const isPdk = activeGame.slug === "paodekuai";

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
              >${g.title}${g.status === "live" ? "" : " · 筹备中"}</button>
            `
          ).join("")}
        </div>

        ${
          isPdk
            ? `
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
          `
            : `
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
              <p style="font-size:12.5px;margin-top:8px;">该玩法目前处于筹备阶段，上线后将在此同步完整规则与在线对战入口。</p>
            </div>
          `
        }

        <section class="contact-banner">
          <div>
            <h3>私人开发及商业合作 · TG ${CONFIG.telegramHandle}</h3>
            <p>
              欢迎棋牌 AI 博弈定制、私人开发、技术交流与各类商业合作，点击右侧前往 Telegram 直接联系。
            </p>
          </div>
          <a class="tg-cta-btn" href="${CONFIG.telegramUrl}" target="_blank" rel="noopener noreferrer">
            联系 ${CONFIG.telegramHandle} ↗
          </a>
        </section>

        <div class="disclaimer-box">
          <strong>免责声明：</strong>
          pkmaicard · AI棋牌研习社仅用于 AI 博弈算法学习、研究展示与人机对战体验交流，不涉及任何真钱交易、充值或赌博功能。本项目为非官方爱好者研习项目，与 Nintendo / Game Freak / Creatures Inc. / The Pokémon Company 无任何关联或背书关系。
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
