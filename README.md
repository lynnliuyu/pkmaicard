<div align="center">

<img src="./assets/art/pkm-ai-pdk-icon.png" alt="pkmaicard logo" width="84" height="84" />

# pkmaicard · 轻量级棋牌 AI 桌面客户端

**支持微乐跑得快（2人 / 3人）与 JJ麻将（长沙麻将）｜零先验自博弈神经网络引擎｜纯本地视觉识别不修改内存**

*Lightweight Card & Mahjong AI Desktop Clients — Weile Paodekuai (2P / 3P) & JJ Mahjong (Changsha Mahjong)*

[![官网介绍页](https://img.shields.io/badge/官网介绍与下载-pkmaicard.top-164034?style=flat-square)](https://pkmaicard.top/)
[![客户端下载](https://img.shields.io/badge/PKM--AI--PDK-Releases_v1.1.13-0f7653?style=flat-square&logo=github)](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13)
[![TG 交流群](https://img.shields.io/badge/TG_交流群-领激活码与内测包-229ED9?style=flat-square&logo=telegram&logoColor=white)](https://t.me/+KNSvbGetYqNiYmVl)
[![QQ 交流群](https://img.shields.io/badge/QQ_交流群-1132562007-12B7F5?style=flat-square)](https://pkmaicard.top/#testers)
[![License](https://img.shields.io/badge/Site_License-MIT-66736e?style=flat-square)](./LICENSE)

[官网介绍页](https://pkmaicard.top/) · [微乐跑得快客户端下载 (v1.1.13)](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13) · [国内高速镜像](https://svc.pkmaicard.top/releases/PKM-AI-PDK-Setup-latest.exe) · [加入 TG 交流群](https://t.me/+KNSvbGetYqNiYmVl) · **QQ 群：`1132562007`**

</div>

> **🧪 寻找测试员：[进 TG 交流群](https://t.me/+KNSvbGetYqNiYmVl) 或 QQ 交流群 `1132562007` 领取激活码，完成 3 轮测试后免费送天数！**
> 群内可领 **微乐跑得快（2人 / 3人）测试激活码** 与 **JJ麻将 / 长沙麻将内测客户端**。

---

## 桌面客户端界面实拍 · Visual Showcase

### 1. `PKM-AI-PDK`（微乐跑得快 AI · 支持 2人 & 3人 · 最新版 `v1.1.13`）

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/showcase/pdk-2p-ui.png" alt="PKM-AI-PDK 2人单挑界面" />
      <br />
      <sub><strong>2人单挑界面 · <code>PDK2P-Zero v3-Cal</code></strong>（16 张盲底牌概率矩阵 + 预期净分实时对比）</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/showcase/pdk-3p-ui.png" alt="PKM-AI-PDK 3人牌桌界面" />
      <br />
      <sub><strong>3人牌桌界面 · <code>PDK3P-Zero v2</code></strong>（48 张零盲精确记牌带 + 报单防单与潜炸预警）</sub>
    </td>
  </tr>
</table>

- **核心能力**：双旗舰零先验引擎（2人 `PDK2P-Zero v3-Cal` + 3人 `PDK3P-Zero v2`）、新一代 `v6` 视觉识别、48 张精确记牌矩阵、5 档动态拟人思考节奏。
- **支持平台**：Windows 10 / 11 (x64)
- **下载地址**：
  - GitHub Releases（`v1.1.13`）：[`PKM-AI-PDK-Setup-1.1.13.exe`](https://github.com/lynnliuyu/pkmaicard/releases/download/pdk-v1.1.13/PKM-AI-PDK-Setup-1.1.13.exe)（[Release Notes](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13)）
  - 国内高速镜像：[`PKM-AI-PDK-Setup-latest.exe`](https://svc.pkmaicard.top/releases/PKM-AI-PDK-Setup-latest.exe)
  - SHA-256：`94261d93addfec02143839ecc09c9237b3487ed81a77968ef7fae93fd00a6d8b`

---

### 2. `PKM-AI-CSMJ`（JJ麻将 / 长沙麻将 AI · 内测版）

<div align="center">
  <img src="./assets/showcase/csmj-ui.png" alt="PKM-AI-CSMJ 长沙麻将桌面界面" width="76%" />
  <br />
  <sub><strong>JJ麻将 / 长沙麻将 · <code>CSMJ-Zero v2</code></strong>（零先验强化学习 · 毫秒级 258 将与大胡算番/听牌建议、起手胡/海底捞/扎鸟与四家牌河危险张提示）</sub>
</div>

- **核心能力**：`CSMJ-Zero v2` 零先验强化学习、毫秒级 258 将与大胡算番/听牌建议、完整覆盖起手胡/海底捞/扎鸟、四家牌河危险张提示。
- **获取方式**：内测阶段暂不公开裸包，请 [**加入 TG 交流群**](https://t.me/+KNSvbGetYqNiYmVl) 或 **QQ 交流群 `1132562007`** 领取 **JJ麻将 / 长沙麻将内测客户端与测试激活码**。

---

## 核心技术特性

| 指标 | 说明 |
|---|---|
| **`11.1 MB` INT8 轻量模型** | 经过量化压缩与算子融合，无需独显，普通轻薄本即装即用 |
| **`3–28 ms` 纯 CPU 毫秒推理** | 全本地离线推演，实时输出 Top-3 候选策略与胜率拆解 |
| **`2P / 3P / 麻将` 三套自研引擎** | `PDK2P-Zero v3-Cal`、`PDK3P-Zero v2`、`CSMJ-Zero v2` 零先验自博弈强化学习 |
| **纯屏幕视觉识别** | 新一代 `v6` 视觉管线，仅读取屏幕图像进行分析，不注入进程、不修改内存 |

---

## 招募测试员 · 3 步快速参与

1. **下载客户端（或进群领麻将内测包）**：前往 [官网介绍页](https://pkmaicard.top/) 或 [GitHub Releases (`v1.1.13`)](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13) 下载微乐跑得快桌面端；JJ麻将 / 长沙麻将内测包请在群内领取。
2. **进群领免费测试激活码**：加入 [**TG 交流群**](https://t.me/+KNSvbGetYqNiYmVl) 或 **QQ 交流群 `1132562007`**，领取微乐跑得快（2人/3人）或长沙麻将专属测试激活码。
3. **完成 3 轮测试并反馈，免费赠送使用天数**：体验牌局并提交简短反馈，完成 3 轮测试后免费赠送使用天数。

---

## English Summary

**pkmaicard** provides lightweight Windows x64 AI desktop clients for **Weile Paodekuai (2P / 3P)** and **JJ Mahjong (Changsha Mahjong)**, powered by zero-prior self-play neural engines (`11.1 MB` INT8, `3–28 ms` CPU inference) and pure screen vision without any memory modification.

- **Official Website**: [https://pkmaicard.top/](https://pkmaicard.top/)
- **PKM-AI-PDK (`v1.1.13`)**: [GitHub Releases](https://github.com/lynnliuyu/pkmaicard/releases/tag/pdk-v1.1.13) · [Direct Mirror](https://svc.pkmaicard.top/releases/PKM-AI-PDK-Setup-latest.exe)
- **PKM-AI-CSMJ (Closed Beta) & Testers Wanted**: Join the [**Telegram Group**](https://t.me/+KNSvbGetYqNiYmVl) or **QQ Group `1132562007`** to claim test activation codes (complete 3 test rounds for free usage days) and get the Changsha Mahjong beta client.

---

## 本地静态预览

```bash
git clone https://github.com/lynnliuyu/pkmaicard.git
cd pkmaicard
python3 -m http.server 8080
```

---

## 合规与免责声明

1. **仅供棋牌 AI 博弈算法技术学习与研究使用，纯屏幕视觉识别不修改内存，严禁用于任何非法或违规用途；文中涉及的微乐跑得快、JJ麻将等名称归原权利人所有，如有侵权请进 [TG 交流群](https://t.me/+KNSvbGetYqNiYmVl)、QQ 交流群 `1132562007` 或联系 [`@pkmaicard`](https://t.me/pkmaicard)，核实后第一时间删除处理。**
2. 本仓库仅公开官网静态前端源码（遵循 [MIT License](./LICENSE)），核心训练代码与模型权重未公开。
