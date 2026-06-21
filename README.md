# 🚀 AlphaView Pro

<div align="center">

**专业多市场看盘终端 | Professional Multi-Market Trading Terminal**

[![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite)](https://vite.dev)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-2.57-3FCF8E?logo=supabase)](https://supabase.com)
[![License](https://img.shields.io/badge/License-Private-red)](./LICENSE)

</div>

---

## 📖 项目简介

AlphaView Pro 是一款面向个人投资者、基金/ETF 投资者和量化研究者的**专业看盘工具**。支持实时行情推送、多维 K 线技术分析、AI 智能复盘、全市场覆盖（A 股 / ETF / 基金 / 黄金 / 美股 / 指数），以及会员体系（基础版 / Pro 版）。

### ✨ 核心亮点

- 🔴 **6 大市场终端** — A 股、ETF、基金、黄金、美股、指数市场一站覆盖
- 📊 **专业 K 线图表** — 多周期、多指标（MACD / RSI / 成交量）、自定义参数
- ⚡ **实时行情推送** — Supabase Realtime WebSocket，毫秒级价格更新
- 🤖 **AI 智能分析** — 趋势评分、技术信号、风险提示、预警规则
- 🔔 **多维预警系统** — 全局弹窗管理所有预警规则，支持自定义触发条件
- 👤 **用户系统** — Supabase Auth 邮箱认证，自选列表云端持久化
- 💎 **Pro 会员体系** — 功能对比 + 定价方案 + 升级流程
- 🎨 **原创 CSS Logo** — 品牌化设计，终端风格暗色主题

---

## 🛠 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | React | 19.1 |
| 语言 | TypeScript | 5.8 |
| 构建工具 | Vite | 8.0 |
| UI 样式 | Tailwind CSS | 3.4 |
| 路由 | React Router | 7.6 |
| 图表 | Recharts | 3.2 |
| 拖拽 | @dnd-kit | 6.3 |
| 图标 | Lucide React | 0.539 |
| 国际化 | i18next | 25.4 |
| 后端服务 | Supabase (Auth + DB + Realtime + Edge Functions) | 2.57 |
| 支付 | Stripe | 4.0 |
| 代码规范 | ESLint 9 + TypeScript ESLint | — |

---

## 📁 项目结构

```
alphaview/
├── public/                        # 静态资源
├── src/
│   ├── components/
│   │   ├── base/                  # 通用基础组件
│   │   │   ├── ErrorBoundary.tsx  # 全局错误边界
│   │   │   ├── SortableCardWrapper.tsx
│   │   │   └── SortableHeader.tsx
│   │   ├── feature/               # 功能组件
│   │   └── terminal/              # 看盘终端核心组件
│   │       ├── TopNav.tsx         # 全局导航栏（搜索/市场切换/Pro入口）
│   │       ├── WatchlistSidebar.tsx # 左侧自选栏（分组/标的列表/走势线）
│   │       ├── ChartArea.tsx      # 中间主看盘（K线图/成交量/MACD/RSI）
│   │       ├── RightPanel.tsx     # 右侧 AI 面板（分析/评分/信号/预警）
│   │       ├── BottomPanel.tsx    # 底部信息区（快讯/解释/资金观察）
│   │       ├── ChartSettingsModal.tsx       # 图表设置弹窗
│   │       ├── IndicatorPreferencesModal.tsx # 指标偏好设置
│   │       ├── NotificationManagerModal.tsx  # 预警通知管理器
│   │       └── KeyboardShortcutsModal.tsx    # 键盘快捷键面板
│   ├── hooks/                     # 自定义 Hooks
│   │   ├── useAuth.ts             # 用户认证
│   │   ├── useMarketPrices.ts     # 实时行情
│   │   ├── useMarketAnalysis.ts   # 市场分析
│   │   ├── useWatchlist.ts        # 自选列表
│   │   └── useTheme.ts            # 主题管理
│   ├── lib/
│   │   └── supabase.ts            # Supabase 客户端
│   ├── mocks/
│   │   └── terminalData.ts        # 终端模拟数据
│   ├── pages/                     # 页面路由
│   │   ├── dashboard/             # 🏠 主页看盘（四区布局）
│   │   ├── auth/                  # 🔐 登录/注册
│   │   ├── pro/                   # 💎 Pro 会员升级
│   │   ├── a-share/               # 🇨🇳 A 股终端
│   │   ├── etf/                   # 📊 ETF 终端
│   │   ├── fund/                  # 💰 基金终端
│   │   ├── gold/                  # 🥇 黄金终端
│   │   ├── us-stock/              # 🇺🇸 美股终端
│   │   └── index-market/          # 🌍 指数市场终端
│   ├── router/                    # 路由配置
│   ├── App.tsx                    # 根组件
│   ├── main.tsx                   # 入口文件
│   └── index.css                  # 全局样式
├── supabase/
│   └── functions/
│       └── market-tick/           # Edge Function — 布朗运动价格引擎
├── eslint-rules/                  # 自定义 ESLint 规则
├── .gitignore
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── project_plan.md                # 项目计划文档
└── README.md
```

---

## 🚀 快速开始

### 前提条件

- Node.js >= 18
- npm / pnpm / yarn（推荐 pnpm）

### 安装与运行

```bash
# 1. 克隆仓库
git clone https://github.com/panxing318/AlphaView.git
cd AlphaView

# 2. 安装依赖
npm install

# 3. 配置环境变量
# 复制 .env.example 为 .env 并填入 Supabase 配置
cp .env.example .env

# 4. 启动开发服务器
npm run dev
```

访问 `http://localhost:3000` 即可打开看盘终端。

### 环境变量

```env
VITE_PUBLIC_SUPABASE_URL=<your-supabase-url>
VITE_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
```

### 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 (localhost:3000) |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产构建 |
| `npm run lint` | ESLint 代码检查 |
| `npm run type-check` | TypeScript 类型检查 |

---

## 🧩 核心功能

### 🏠 主看盘页面（Dashboard）

四区弹性布局：
1. **顶部导航栏** — Logo、全局搜索、市场切换、快捷按钮、Pro 入口、用户认证
2. **左侧自选栏** — 分组 Tab、标的列表、小型走势线、拖拽排序
3. **中间 K 线图区** — 标的信息栏、周期切换（1m/5m/15m/30m/1H/4H/日/周/月）、多指标叠加（MA/MACD/RSI/BOLL/成交量）、十字光标
4. **右侧 AI 面板** — AI 摘要、趋势评分（0-100）、技术信号列表、风险提示、预警规则
5. **底部信息区** — 行情快讯、指标解释、资金观察（Tab 切换）

### 📊 六大市场终端

| 终端 | 路由 | 核心数据 |
|------|------|----------|
| **A 股** | `/a-share` | 指数卡、行业/概念板块、资金流向、涨跌家数、涨幅榜/跌幅榜/成交额/换手率 |
| **ETF** | `/etf` | 宽基/行业/跨境/债券/商品/货币 ETF、折溢价走势 |
| **基金** | `/fund` | 净值/回撤曲线、基金排行、持仓、基金经理、费率、风险等级 |
| **黄金** | `/gold` | COMEX/伦敦金/沪金、影响因子、贵金属板块、期货/ETF/宏观/避险情绪 |
| **美股** | `/us-stock` | 道琼斯/标普/纳斯达克、科技七巨头、AI 概念、芯片股、中概股 |
| **指数市场** | `/index-market` | 中国/全球/风格/行业指数、涨跌贡献、权重股、相关 ETF |

### ⚡ 实时行情引擎

- **价格模拟**：Supabase Edge Function `market-tick`，基于 Box-Muller 正态分布 + 均值回归
- **实时推送**：Supabase Realtime WebSocket，毫秒级数据刷新
- **手动刷新**：支持一键拉取最新行情

### 🔔 预警系统

- 全局预警通知管理器（弹窗形式）
- 支持自定义条件（价格突破 / 涨跌幅 / 成交量 / 技术指标）
- 预警规则 Supabase 云端持久化
- 实时触发 + 桌面通知

### 💎 Pro 会员体系

- 基础版 vs Pro 版功能对比表
- 多档定价方案
- Stripe 支付集成
- 升级流程完整串联

### ⌨️ 键盘快捷键

按 `?` 唤起快捷键提示面板，支持高频操作的键盘快捷键。

### 🌍 国际化

基于 i18next 的完整 i18n 框架，支持多语言切换（可扩展）。

---

## 🗄 数据模型（Supabase）

| 表名 | 说明 | 核心字段 |
|------|------|----------|
| `user_watchlist` | 用户自选列表 | user_id, symbol, group_name, sort_order |
| `user_alerts` | 用户预警规则 | user_id, symbol, condition_type, threshold, enabled |
| `user_preferences` | 用户偏好设置 | user_id, theme, chart_settings, indicator_params |
| `market_prices` | 实时行情数据 | symbol, price, change, change_percent, volume, timestamp |
| `market_analysis` | AI 分析结果 | symbol, trend_score, signals, risk_level, summary |

---

## 🎨 设计风格

- **暗色终端主题** — 深色背景 + 霓虹色系数据高亮
- **原创 CSS Logo** — AlphaView 品牌标识
- **响应式布局** — 适配桌面 / 平板宽屏
- **平滑动画过渡** — 数据变化时图表流畅过渡

---

## 📋 开发路线图

- [x] Phase 1: 完整看盘终端（四区布局 + K 线 + AI 面板）
- [x] Phase 2: 数据库 + 实时行情（Supabase Realtime + Edge Function）
- [x] Phase 3: 用户系统 + 会员体系（Auth + Pro 页面 + Stripe）
- [x] Phase 4: 多市场终端（6 大市场独立页面）
- [x] Phase 5: 质量强化（ErrorBoundary + 预警连接 + Bug 修复）
- [ ] Phase 6: 子页面图表设置接入
- [ ] Phase 7: 实盘数据源对接（替换模拟数据）
- [ ] Phase 8: 移动端适配

---

## 📄 许可

Private Repository — All Rights Reserved.

---

<div align="center">
  <sub>Built with ❤️ for traders & investors</sub>
</div>
