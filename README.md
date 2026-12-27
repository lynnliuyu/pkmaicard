<div align="center">

<img src="./assets/art/pkm-ai-pdk-icon.png" alt="pkmaicard logo" width="84" height="84" />

# pkmaicard · AI棋牌研习社

**棋牌 AI 研究项目｜支持微乐跑得快（2人/3人）与 JJ麻将（长沙麻将）｜网页体验与桌面端**

*Imperfect-Information Card & Mahjong Game AI Research — Web Experience & Desktop Client*

[![在线体验](https://img.shields.io/badge/网页体验-pkmaicard.top-164034?style=flat-square)](https://pkmaicard.top/)
[![客户端下载](https://img.shields.io/badge/桌面端-Releases_v1.1.13-0f7653?style=flat-square&logo=github)](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13)
[![TG 交流群](https://img.shields.io/badge/TG_交流群-领激活码与内测包-229ED9?style=flat-square&logo=telegram&logoColor=white)](https://t.me/+KNSvbGetYqNiYmVl)
[![License](https://img.shields.io/badge/Frontend_License-MIT-66736e?style=flat-square)](./LICENSE)

[立即网页体验](https://pkmaicard.top/) · [桌面端下载](https://pkmaicard.top/#/download) · [项目大厅](https://pkmaicard.top/#/hub) · [模型图鉴](https://pkmaicard.top/#/dex) · [加入 TG 交流群](https://t.me/+KNSvbGetYqNiYmVl)

</div>

> **🧪 寻找测试员：[进 TG 交流群](https://t.me/+KNSvbGetYqNiYmVl)领取激活码，完成 3 轮测试后免费赠送使用天数！**
> 群内可领 **微乐跑得快**（2人跑得快 / 3人跑得快）测试激活码与 **JJ麻将 / 长沙麻将** 内测客户端。

---

## 桌面端界面实拍 · Visual Showcase

### PKM-AI-PDK（微乐跑得快 · 2人跑得快 & 3人跑得快 桌面端 · `v1.1.13`）

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/showcase/pdk-2p-ui.png" alt="PKM-AI-PDK 2人单挑界面" />
      <br />
      <sub><strong>2人跑得快 · <code>PDK2P-Zero v3-Cal</code></strong>（16 张盲底牌概率矩阵 + 预期净分实时对比）</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/showcase/pdk-3p-ui.png" alt="PKM-AI-PDK 3人牌桌界面" />
      <br />
      <sub><strong>3人跑得快 · <code>PDK3P-Zero v2</code></strong>（48 张零盲精确记牌带 + 报单防单与潜炸预警）</sub>
    </td>
  </tr>
</table>

### PKM-AI-CSMJ（JJ麻将 / 长沙麻将 AI 桌面端 · 内测版）

<div align="center">
  <img src="./assets/showcase/csmj-ui.png" alt="PKM-AI-CSMJ 长沙麻将桌面分析界面" width="76%" />
  <br />
  <sub><strong>长沙麻将（JJ麻将适配） · <code>CSMJ-Zero v2</code></strong>（纯零先验强化学习 · 毫秒级 258 将听牌向听分析、起手胡/海底捞/扎鸟策略与三家危险张评估）</sub>
</div>

---

## 产品与网页体验状态总览

采用「**一项目一进化系**」统一编号体系，聚焦 **棋牌AI** 研究，覆盖网页体验与 Windows 桌面端（支持 **微乐跑得快** 2人/3人、**JJ麻将 / 长沙麻将**）：

| 项目 | 进化系编号 | 核心博弈引擎 | 网页体验 | 桌面端获取方式 |
|---|---|---|---|---|
| **2人跑得快（16 张 · 微乐跑得快适配）** | `#001 妙蛙种子` / `#003 妙蛙花` | `PDK2P-Zero v3-Cal` | **已上线** · [立即体验](https://pkmaicard.top/#/play/paodekuai) | [GitHub Releases (`v1.1.13`)](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13) / [国内高速镜像](https://svc.pkmaicard.top/releases/PKM-AI-PDK-Setup-latest.exe) |
| **3人跑得快（48 张零盲 · 微乐跑得快适配）** | `#002 妙蛙草（Ivysaur）` | `PDK3P-Zero v2` | **已上线** · [立即体验](https://pkmaicard.top/#/play/paodekuai-3p) | **已实装于 `PKM-AI-PDK v1.1.13`** · [前往下载](https://pkmaicard.top/#/download) |
| **长沙麻将（108 张 · JJ麻将适配）** | `#009 水箭龟（Blastoise）` | `CSMJ-Zero v2` | **已上线** · [立即体验](https://pkmaicard.top/#/play/changsha-mahjong) | **内测中** · [加入 TG 交流群领内测客户端与激活码](https://t.me/+KNSvbGetYqNiYmVl) |
| **斗地主 / 德州扑克 / 象棋** | `#006` / `#094` / `#448` | 规划研发中 | 筹备中 · [查看图鉴](https://pkmaicard.top/#/dex) | 持续演进中 |

---

## 核心技术亮点

- **纯神经网络零先验自博弈**：核心模型均基于大规模强化学习自博弈演进上亿局，不依赖人工规则硬编码，涌现残局牌权控制、拆炸权衡、报单防单与麻将攻守平衡直觉。
- **超轻量 `11.1 MB` INT8 毫秒推理**：经过量化压缩与算子融合，普通轻薄本 CPU 即可实现 **3–24 ms** 级本地离线策略推演与 Top-3 候选胜率拆解。
- **残局精算与价值校准**：`PDK2P-Zero v3-Cal` 在 16 张盲底牌不完全信息场景下融合概率分布估计与残局价值校准；`CSMJ-Zero v2` 完整建模长沙麻将起手胡、258 将、海底捞、扎鸟番型期望与危险张风险。
- **纯屏幕视觉识别**：桌面端仅通过纯屏幕视觉识别读取牌面信息，不修改游戏内存。
- **原生 ES Modules 零构建网页牌桌**：前端纯原生 JS 模块化架构，0 ms 本地合法出牌校验、双轨出牌区、18 局累计净分曲线与逐手回放。

---

## 立即开始 · 3 步快速体验

1. **网页体验**：打开 [**pkmaicard.top**](https://pkmaicard.top/)，无需登录即可直接体验 2人跑得快、3人跑得快与长沙麻将。
2. **下载桌面端**：前往 [**桌面端下载页**](https://pkmaicard.top/#/download) 或 [**GitHub Releases (`pdk-v1.1.13`)**](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13) 获取 `PKM-AI-PDK-Setup-1.1.13.exe`（Windows x64，支持微乐跑得快 2人/3人）：
   - GitHub 直链：`PKM-AI-PDK-Setup-1.1.13.exe`（见 [Releases](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13)）
   - 国内高速镜像：[PKM-AI-PDK-Setup-latest.exe](https://svc.pkmaicard.top/releases/PKM-AI-PDK-Setup-latest.exe)
   - SHA-256：`94261d93addfec02143839ecc09c9237b3487ed81a77968ef7fae93fd00a6d8b`
3. **🧪 加入 [Telegram 交流群](https://t.me/+KNSvbGetYqNiYmVl) 参与测试**：
   - 领取 **微乐跑得快**（2人/3人）测试激活码，**完成 3 轮测试后免费赠送使用天数**
   - 获取 **JJ麻将 / 长沙麻将 `PKM-AI-CSMJ` 内测客户端** 与更新通知
   - 棋牌 AI 博弈算法与牌局研究交流

---

## English Summary

**pkmaicard** is an imperfect-information game AI research project supporting **Weile Paodekuai (2P / 3P)** and **JJ Mahjong / Changsha Mahjong**, with web experience ([pkmaicard.top](https://pkmaicard.top/)) and a Windows desktop client:

- **2-Player Paodekuai (`PDK2P-Zero v3-Cal`)**: Live in-browser 18-round arena with 0 ms local move validation, cumulative score sparkline, step-by-step replay, and calibrated endgame policy.
- **3-Player Paodekuai (`PDK3P-Zero v2`)**: Live in-browser 3-player arena with zero-blind 48-card tracking & multi-player Nash-style strategy engine, also shipped inside **PKM-AI-PDK `v1.1.13`** (Windows x64, `11.1 MB` INT8 millisecond local inference).
- **Changsha Mahjong (`CSMJ-Zero v2`)**: Live in-browser 4-player arena powered by pure-Rust `csmj_rs` and zero-prior RL (`CSMJ-Zero v2`), supporting 258-pair validation, opening hands (*Qishou Hu*), *Haidi Lao*, *Zhaniao* EV, and discard-danger analysis. Desktop client in closed beta via Telegram.
- **Download & Testers Wanted**: Grab the Windows x64 client from [GitHub Releases](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13), and join the [**Telegram Group**](https://t.me/+KNSvbGetYqNiYmVl) to claim a test activation code (complete 3 test rounds to get free usage days) and get the Changsha Mahjong beta client.

---

## 本地前端预览

```bash
git clone https://github.com/lynnliuyu/pkmaicard.git
cd pkmaicard
python3 -m http.server 8080
```

---

## 合规与免责声明

1. **仅供棋牌 AI 博弈算法技术学习与研究使用，纯屏幕视觉识别不修改内存，严禁用于任何非法或违规用途；文中涉及的游戏名称与商标归原权利人所有，如有侵权请联系删除（请进交流群或联系 [`@pkmaicard`](https://t.me/pkmaicard)，核实后第一时间删除处理）。**
2. 本仓库仅公开静态前端展示与网页体验外壳源码（遵循 [MIT License](./LICENSE)），核心训练代码与模型权重未公开。
3. 本项目为非官方爱好者研习项目，与 Nintendo / Game Freak / Creatures Inc. / The Pokémon Company 及各棋牌平台均无任何关联或背书关系。
