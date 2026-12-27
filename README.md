<div align="center">

<img src="./assets/art/pkm-ai-pdk-icon.png" alt="pkmaicard logo" width="84" height="84" />

# pkmaicard · AI棋牌研习社

**不完全信息棋牌博弈 AI 研习 · 在线人机挑战 · 牌局复盘分析与本地对练工具**

*Imperfect-Information Card & Mahjong Game AI Research — Web Challenge Arena & Local Replay Analysis Desktop Suite*

[![在线挑战](https://img.shields.io/badge/在线挑战-pkmaicard.top-164034?style=flat-square)](https://pkmaicard.top/)
[![客户端下载](https://img.shields.io/badge/桌面客户端-Releases_v1.1.13-0f7653?style=flat-square&logo=github)](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13)
[![TG 交流群](https://img.shields.io/badge/TG_交流群-立即加入-229ED9?style=flat-square&logo=telegram&logoColor=white)](https://t.me/+KNSvbGetYqNiYmVl)
[![Telegram 商务](https://img.shields.io/badge/商务联系-@pkmaicard-1a73e8?style=flat-square&logo=telegram&logoColor=white)](https://t.me/pkmaicard)
[![License](https://img.shields.io/badge/Frontend_License-MIT-66736e?style=flat-square)](./LICENSE)

[立即在线对战](https://pkmaicard.top/) · [客户端下载](https://pkmaicard.top/#/download) · [项目大厅](https://pkmaicard.top/#/hub) · [模型图鉴](https://pkmaicard.top/#/dex) · [加入 TG 交流群](https://t.me/+KNSvbGetYqNiYmVl) · [商务联系 `@pkmaicard`](https://t.me/pkmaicard)

</div>

---

## 桌面端界面实拍 · Visual Showcase

### PKM-AI-PDK（2人 & 3人跑得快 AI 桌面复盘工具 · `v1.1.13`）

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/showcase/pdk-2p-ui.png" alt="PKM-AI-PDK 2人单挑界面" />
      <br />
      <sub><strong>2人单挑 · <code>PDK2P-Zero v3-Cal</code></strong>（16 张盲底牌概率矩阵 + 预期净分实时对比）</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/showcase/pdk-3p-ui.png" alt="PKM-AI-PDK 3人牌桌界面" />
      <br />
      <sub><strong>3人牌桌 · <code>PDK3P-Zero v2</code></strong>（48 张零盲精确记牌带 + 报单防单与潜炸预警）</sub>
    </td>
  </tr>
</table>

### PKM-AI-CSMJ（长沙麻将 AI 桌面复盘工具 · 内测版）

<div align="center">
  <img src="./assets/showcase/csmj-ui.png" alt="PKM-AI-CSMJ 长沙麻将桌面分析界面" width="76%" />
  <br />
  <sub><strong>长沙麻将 · <code>CSMJ-Zero v2</code></strong>（纯零先验强化学习 · 毫秒级 258 将听牌向听分析、起手胡/海底捞/扎鸟策略与三家危险张评估）</sub>
</div>

---

## 产品与网页挑战状态总览

采用「**一项目一进化系**」统一编号体系，覆盖网页端零安装人机挑战与 Windows 本地桌面复盘分析工具：

| 项目 | 进化系编号 | 核心博弈引擎 | 网页在线挑战 | 桌面端获取方式 |
|---|---|---|---|---|
| **2人跑得快（16 张）** | `#001 妙蛙种子` / `#003 妙蛙花` | `PDK2P-Zero v3-Cal` | **已上线** · [立即挑战](https://pkmaicard.top/#/play/paodekuai) | [GitHub Releases (`v1.1.13`)](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13) / [国内高速镜像](https://svc.pkmaicard.top/releases/PKM-AI-PDK-Setup-latest.exe) |
| **3人跑得快（48 张零盲）** | `#002 妙蛙草（Ivysaur）` | `PDK3P-Zero v2` | **已上线** · [立即挑战](https://pkmaicard.top/#/play/paodekuai-3p) | **已实装于 `PKM-AI-PDK v1.1.13`** · [前往下载](https://pkmaicard.top/#/download) |
| **长沙麻将（108 张）** | `#009 水箭龟（Blastoise）` | `CSMJ-Zero v2` | **已上线** · [立即挑战](https://pkmaicard.top/#/play/changsha-mahjong) | **内测中** · [加入 TG 交流群领取内测安装包与体验卡密](https://t.me/+KNSvbGetYqNiYmVl) |
| **斗地主 / 德州扑克 / 象棋** | `#006` / `#094` / `#448` | 规划研发中 | 筹备中 · [查看图鉴](https://pkmaicard.top/#/dex) | 持续演进中 |

---

## 核心技术亮点

- **纯神经网络零先验自博弈**：核心模型均基于大规模强化学习自博弈演进上亿局，不依赖人工规则硬编码，涌现残局牌权控制、拆炸权衡、报单防单与麻将攻守平衡直觉。
- **超轻量 `11.1 MB` INT8 毫秒推理**：经过量化压缩与算子融合，普通轻薄本 CPU 即可实现 **3–24 ms** 级本地离线策略推演与 Top-3 候选胜率拆解。
- **残局精算与价值校准**：`PDK2P-Zero v3-Cal` 在 16 张盲底牌不完全信息场景下融合概率分布估计与残局价值校准；`CSMJ-Zero v2` 完整建模长沙麻将起手胡、258 将、海底捞、扎鸟番型期望与危险张风险。
- **原生 ES Modules 零构建网页牌桌**：前端纯原生 JS 模块化架构，0 ms 本地合法出牌校验、双轨出牌区、18 局累计净分曲线与逐手复盘回放。

---

## 立即开始 · 3 步快速体验

1. **在线挑战 AI**：打开 [**pkmaicard.top**](https://pkmaicard.top/)，无需登录即可直接与旗舰引擎 `PDK2P-Zero v3-Cal` 完成完整 18 局人机对决并逐手复盘。
2. **下载桌面复盘工具**：前往 [**客户端下载页**](https://pkmaicard.top/#/download) 或 [**GitHub Releases (`pdk-v1.1.13`)**](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13) 获取 `PKM-AI-PDK-Setup-1.1.13.exe`（Windows x64）：
   - GitHub 直链：`PKM-AI-PDK-Setup-1.1.13.exe`（见 [Releases](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13)）
   - 国内高速镜像：[PKM-AI-PDK-Setup-latest.exe](https://svc.pkmaicard.top/releases/PKM-AI-PDK-Setup-latest.exe)
   - SHA-256：`94261d93addfec02143839ecc09c9237b3487ed81a77968ef7fae93fd00a6d8b`
3. **加入 [Telegram 交流群](https://t.me/+KNSvbGetYqNiYmVl)**：
   - 免费领取 **桌面端体验卡密**
   - 获取 **长沙麻将 `PKM-AI-CSMJ` 内测安装包** 与抢先公测资格
   - 牌局复盘与博弈算法交流（**专属棋牌 AI 定制开发与商务合作**请联系个人号 [`@pkmaicard`](https://t.me/pkmaicard)）

---

## English Summary

**pkmaicard** is an imperfect-information game AI research showcase, minimalist web human-vs-AI arena ([pkmaicard.top](https://pkmaicard.top/)), and local desktop replay-analysis suite built for card and mahjong strategy study:

- **2-Player Paodekuai (`PDK2P-Zero v3-Cal`)**: Live in-browser 18-round arena with 0 ms local move validation, cumulative score sparkline, step-by-step replay, and calibrated endgame policy.
- **3-Player Paodekuai (`PDK3P-Zero v2`)**: Live in-browser 3-player arena with zero-blind 48-card tracking & multi-player Nash-style strategy engine, also shipped inside **PKM-AI-PDK `v1.1.13`** (Windows x64, `11.1 MB` INT8 millisecond local inference).
- **Changsha Mahjong (`CSMJ-Zero v2`)**: Live in-browser 4-player arena powered by pure-Rust `csmj_rs` and zero-prior RL (`CSMJ-Zero v2`), supporting 258-pair validation, opening hands (*Qishou Hu*), *Haidi Lao*, *Zhaniao* EV, and discard-danger analysis. Desktop client in closed beta via Telegram.
- **Download & Community**: Grab the Windows x64 client from [GitHub Releases](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13), join the [**Telegram Group**](https://t.me/+KNSvbGetYqNiYmVl) for free trial keys and Changsha Mahjong beta builds, or contact [**`@pkmaicard`**](https://t.me/pkmaicard) for custom game-AI collaboration.

---

## 本地前端预览

```bash
git clone https://github.com/lynnliuyu/pkmaicard.git
cd pkmaicard
python3 -m http.server 8080
```

---

## 合规与免责声明

1. 本项目与桌面端工具仅定位于 **不完全信息棋牌博弈 AI 算法研习、牌局复盘分析与本地人机对练**，不涉及任何资金交易、充值或博彩功能。
2. 本仓库仅公开静态前端展示与网页对战外壳源码（遵循 [MIT License](./LICENSE)），核心训练代码与模型权重未公开。
3. 本项目为非官方爱好者研习项目，与 Nintendo / Game Freak / Creatures Inc. / The Pokémon Company 无任何关联或背书关系。
