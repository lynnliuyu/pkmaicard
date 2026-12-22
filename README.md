<div align="center">

# pkmaicard · AI棋牌研习社

**面向不完全信息棋牌博弈的极简在线人机对战与算法研习空间**

[![在线对战](https://img.shields.io/badge/在线挑战-pkmaicard.top-164034?style=flat-square)](https://pkmaicard.top/)
[![Telegram](https://img.shields.io/badge/Telegram-@pkmaicard-229ED9?style=flat-square&logo=telegram&logoColor=white)](https://t.me/pkmaicard)
[![License](https://img.shields.io/badge/Frontend_License-MIT-66736e?style=flat-square)](./LICENSE)

[立即在线对战](https://pkmaicard.top/) · [模型图鉴](#模型图鉴) · [规则速览](#2-人-16-张跑得快规则) · [私人开发及商业合作](#私人开发及商业合作)

</div>

---

## 简介

**pkmaicard（AI棋牌研习社）** 是一个围绕棋牌博弈算法学习与人机实战体验打造的轻量化展示与挑战平台。  
打开官网 [**pkmaicard.top**](https://pkmaicard.top/) 即可直接进入全屏极简牌桌，与当前在线模型完成一整场 **18 局**人机对决，并实时追踪每一局的胜负、全关、保本、炸弹分与整场走势。

- **开箱即战**：打开网页自动发牌开局，支持鼠标点选 / 按住横划连选、实时牌型校验、合法牌循环提示与键盘快捷键
- **完整赛制**：18 局整场记分面板、未见牌统计、单局结束后公开对手余牌与 16 张底牌
- **纯静前端**：本仓库仅公开网页前端源码（HTML / CSS / JS，无构建依赖），对局推理独立运行于云端服务

---

## 模型图鉴

每一代不同玩法与风格的棋牌模型均以独立宝可梦代号入档，持续迭代并开放体验：

| 编号 | 代号 | 中文名 | 对局玩法 | 当前状态 |
|---|---|---|---|---|
| `#006` | **Charizard** | 喷火龙 | 2 人 16 张经典跑得快 | **在线可挑战** |
| `#150` | **Mewtwo** | 超梦 | 多人不完全信息棋牌 | 规划中 |
| `#448` | **Lucario** | 路卡利欧 | 经典棋类与残局研究 | 规划中 |
| `#094` | **Gengar** | 耿鬼 | 风格化对手策略探索 | 规划中 |

---

## 2 人 16 张跑得快规则

| 规则项 | 说明 |
|---|---|
| **牌组与发牌** | 48 张牌（去除黑桃 A 与 3 张 2，仅留黑桃 2），双方各发 16 张，余 16 张暗置底牌 |
| **出牌约束** | 有牌必管；对手报单（仅剩 1 张）时，领出或跟出单张必须出手中最大单张 |
| **支持牌型** | 单张、对子、顺子、连对、三带二、飞机、四带三、炸弹（含三 A 炸）；最后一手可甩尾 |
| **计分机制** | 炸弹压制成功即时 +10 分；全关 / 反关双倍计分；输方仅剩 1 张牌保本不扣基础牌分 |
| **整场赛制** | 18 局为完整一场，首局随机先手，第 2 局起由上局胜者先出 |

---

## 私人开发及商业合作

欢迎棋牌 AI 算法定制、私人开发、模型评测接入及各类技术与商业合作交流：

- **Telegram**：[@pkmaicard](https://t.me/pkmaicard)（私人开发及商业合作）

---

## 本地预览前端

```bash
git clone https://github.com/lynnliuyu/pkmaicard.git
cd pkmaicard
python3 -m http.server 8080
```

---

## 免责声明

1. 本项目仅用于 **AI 博弈算法学习、研究展示与人机对战体验**，不涉及任何真钱交易、充值或赌博功能。
2. 本项目为非官方爱好者研习项目，与 Nintendo / Game Freak / Creatures Inc. / The Pokémon Company 无任何关联或背书关系。
3. 本仓库公开的静态前端源码遵循 [MIT License](./LICENSE)。
