# AlphaView Pro - 项目计划

## 1. 项目描述
AlphaView Pro 是一个面向个人投资者、基金投资者、ETF 投资者和量化研究者的专业看盘工具。支持实时行情推送、K线技术分析、AI智能复盘、多维预警系统，以及会员体系（基础版 / Pro版）。

## 2. 页面结构
- `/` - 主看盘页面 Dashboard（四区布局：导航栏 + 左侧自选 + 中间 K线图 + 右侧 AI面板 + 底部信息区）
- `/auth` - 登录 / 注册页面（Supabase Auth 邮箱认证）
- `/pro` - Pro 会员升级页面（功能对比 + 定价方案）
- `/a-share` - A股看盘终端（指数卡、行业板块、概念板块、资金流向、涨跌家数、涨幅榜/跌幅榜/成交额/换手率）
- `/etf` - ETF看盘终端（宽基ETF、行业ETF、跨境ETF、债券ETF、商品ETF、货币ETF、折溢价走势）
- `/fund` - 基金看盘终端（净值曲线/回撤曲线、基金排行、基金持仓、基金经理、费率、风险等级、复盘功能）
- `/gold` - 黄金看盘终端（COMEX/伦敦金/沪金、影响因子、贵金属板块、期货/ETF/股票/宏观/避险情绪）
- `/us-stock` - 美股看盘终端（道琼斯/标普/纳斯达克、科技七巨头、AI概念、芯片股、中概股）
- `/index-market` - 指数市场看盘终端（中国指数/全球指数/风格指数/行业指数、涨跌贡献/权重股/相关ETF）

## 3. 核心功能
- [x] 全局导航栏（Logo、搜索、市场切换、快捷按钮、Pro入口、登录入口）
- [x] 左侧自选栏（分组 Tab、标的列表、小型走势线）
- [x] 中间主看盘区域（标的信息栏、周期切换、指标切换、K线图、成交量、MACD、RSI）
- [x] 右侧 AI 分析面板（AI摘要、趋势评分、技术信号、风险提示、预警规则）
- [x] 底部信息区（行情快讯、指标解释、资金观察 Tab）
- [x] 交互组件（搜索下拉、设置菜单、预警弹窗、全屏切换）
- [x] Supabase 数据库集成（自选列表、预警规则持久化）
- [x] 实时行情引擎（Supabase Realtime + Edge Function 布朗运动模拟）
- [x] 用户认证系统（Supabase Auth 邮箱登录/注册）
- [x] Pro 会员页面（功能对比 + 升级流程）
- [x] 原创 CSS Logo mark
- [x] 6大市场看盘终端（A股/ETF/基金/黄金/美股/指数）
- [x] 加自选功能（所有页面均可一键添加标的自选）
- [x] 预警通知管理器（全局弹窗管理所有预警规则）
- [x] 图表设置弹窗（K线周期/指标/样式自定义）
- [x] 指标偏好设置（技术指标参数定制）
- [x] 键盘快捷键（? 唤起快捷键提示面板）
- [x] 数据刷新（手动刷新 + 实时推送）
- [x] 全局 Toast 通知系统
- [x] React ErrorBoundary 错误边界

## 4. 数据模型
- Supabase 数据库（user_watchlist / user_alerts / user_preferences / market_prices / market_analysis）
- 实时行情：Supabase Realtime WebSocket 推送
- 行情模拟：market-tick Edge Function（Box-Muller 正态分布随机 + 均值回归）

## 5. 后端/第三方集成
- Supabase Auth（邮箱密码认证）
- Supabase Database（自选列表、预警规则、行情数据）
- Supabase Edge Functions（market-tick 价格引擎）
- Supabase Realtime（WebSocket 行情推送）

## 6. 开发阶段

### Phase 1: 完整看盘终端（已完成 ✅）
- 四区布局 + K线图 + 技术指标 + AI面板 + 交互功能

### Phase 2: 数据库 + 实时行情（已完成 ✅）
- Supabase 表设计 + RLS
- Realtime 行情推送
- market-tick 价格引擎

### Phase 3: 用户系统 + 会员体系（已完成 ✅）
- 登录/注册页面
- Pro 会员升级页面
- 导航栏入口串联

### Phase 4: 多市场终端（已完成 ✅）
- 6大市场独立看盘页面
- 跨页面加自选功能
- 预警通知全局管理

### Phase 5: 质量强化（当前阶段 🔄）
- [x] Dashboard预警弹窗连接真实addAlert
- [x] 黄金页底部面板点击跳转修复
- [x] 全局ErrorBoundary错误边界
- [ ] 子页面图表设置接入（低优）