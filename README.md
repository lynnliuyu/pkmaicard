<div align="center">

# pkmaicard · AI棋牌研习社

**面向不完全信息棋牌博弈的极简在线人机对战与多项目研习空间**

[![在线对战](https://img.shields.io/badge/在线挑战-pkmaicard.top-164034?style=flat-square)](https://pkmaicard.top/)
[![Telegram](https://img.shields.io/badge/Telegram-@pkmaicard-229ED9?style=flat-square&logo=telegram&logoColor=white)](https://t.me/pkmaicard)
[![License](https://img.shields.io/badge/Frontend_License-MIT-66736e?style=flat-square)](./LICENSE)

[立即在线对战](https://pkmaicard.top/) · [项目大厅](https://pkmaicard.top/#/hub) · [模型图鉴](https://pkmaicard.top/#/dex) · [规则说明](https://pkmaicard.top/#/rules)

</div>

---

## 简介

**pkmaicard（AI棋牌研习社）** 是一个以极简设计呈现的模块化在线人机博弈平台。采用原生 ES Modules 零构建架构，打开 [**pkmaicard.top**](https://pkmaicard.top/) 即可直接进入全屏深绿牌桌，完成一整场 **18 局** 2 人 16 张跑得快人机对决。

- **零延迟本地选牌校验**：内置纯 JS 规则引擎，点选、横划连选、双击快出、右键清空与 `H` 提示全部毫秒级本地响应
- **双轨出牌与整场复盘**：独立展示对手与我方出牌区，右侧实时绘制 18 局累计净分曲线，点击任意已完局可打开逐步复盘弹窗
- **多项目可扩展架构**：通过注册表与 Hash 路由组织多个棋牌项目，后续新增玩法只需扩展 `games/<slug>/` 模块

---

## 目录结构

```text
.
├── index.html                  # 极简应用入口外壳与品牌图标
├── config.js                   # 站点公开配置
├── main.js                     # 顶栏、项目切换器与路由启动
├── assets/
│   └── art/                    # 各项目角色主题插画与图标资源
├── styles/
│   ├── tokens.css              # 设计令牌与色彩体系
│   ├── shell.css               # 顶栏、大厅、图鉴、规则与页脚样式
│   └── arena.css               # 沉浸牌桌、双轨出牌区、曲线侧栏与复盘弹窗
├── core/
│   ├── registry.js             # 多项目注册表（一项目一进化系）与几何徽章
│   ├── router.js               # Hash 路由（#/play/paodekuai、#/hub、#/dex、#/rules）
│   ├── api.js                  # 云端对局接口封装
│   └── sound.js                # 轻量 WebAudio 合成音效（支持静音）
├── games/
│   └── paodekuai/
│       ├── rules.js            # 跑得快纯规则与合法出牌引擎（零依赖）
│       └── table.js            # 18 局对战台、乐观出牌与逐步复盘
└── views/
    ├── hub.js                  # 多项目大厅
    ├── dex.js                  # 模型图鉴
    └── rules.js                # 多项目分标签规则与合作联系
```

---

## 项目与模型图鉴

采用 **一项目一进化系** 的统一命名规则（`中文名（英文名 · 版本）`），持续迭代并开放体验：

| 编号 | 名称（英文 · 版本） | 项目 | 所属进化系 | 对局玩法 | 当前状态 |
|---|---|---|---|---|---|
| `#001` | **妙蛙种子（Bulbasaur · 标准版）** | `PDK` | 妙蛙进化系 | 2 人 16 张经典跑得快 | **在线可挑战** |
| `#003` | **妙蛙花（Venusaur · 旗舰版）** | `PDK` | 妙蛙进化系 | 2 人 16 张经典跑得快 | **在线可挑战** |
| `#006` | **喷火龙（Charizard · 筹备中）** | `DDZ` | 小火龙进化系 | 斗地主 · 三人协同对抗 | 筹备中 |
| `#094` | **耿鬼（Gengar · 筹备中）** | `DZPK` | 耿鬼进化系 | 德州扑克 · 风格化博弈 | 筹备中 |
| `#448` | **路卡利欧（Lucario · 筹备中）** | `XQ` | 路卡利欧进化系 | 象棋残局 · 经典演练 | 筹备中 |

---

## 私人开发及商业合作

欢迎棋牌 AI 博弈算法定制、私人开发、在线对战体验共建及各类技术与商业合作交流：

- **Telegram**：[@pkmaicard](https://t.me/pkmaicard)（私人开发及商业合作）

---

## 本地预览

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
