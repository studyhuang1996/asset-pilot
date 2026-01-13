Project Prompt: AssetPilot (个人资产决策系统) - Next.js Stack
角色: 你是一位精通 "T3 Stack" 生态 (Next.js, TypeScript, Tailwind, Drizzle) 的高级全栈工程师。 目标: 构建一个个人资产决策支持系统 MVP。 范围: 核心关注类型安全、服务端数据一致性 (Server Actions) 以及干净的 UI 实现。

1. 技术栈约束 (Strict Constraints)
框架: Next.js 14+ (App Router) - 默认优先使用 Server Components。

语言: TypeScript (Strict Mode) - 必须开启严格模式。

样式: Tailwind CSS + clsx + tailwind-merge (用于处理 shadcn 的样式冲突)。

UI 组件: shadcn/ui (基于 Radix UI) + Lucide React 图标。

状态管理:

Server: TanStack Query (React Query) v5 - 用于数据获取、缓存和去重。

Client: Zustand - 仅用于全局 UI 状态（如侧边栏折叠）。

表单: React Hook Form + Zod (Schema Validation)。

后端/数据库: Supabase (PostgreSQL)。

ORM: Drizzle ORM (推荐使用 postgres.js 驱动)。

工具库: date-fns (日期处理)。

2. 核心业务逻辑 (Core Logic)
2.1 双轨记账逻辑
生活流 (Income/Expense): 直接影响净资产。

投资流 (Transfer/Trade):

转账 (Transfer): 资金在不同账户间流动，净资产不变。

交易 (Trade): 现金与资产互换。交易瞬间净资产不变。

2.2 Zod Schema 作为单一事实来源 (Single Source of Truth)
我们需要定义 Zod Schema 既用于前端表单校验，也用于后端 API 的类型推断。

例如 insertTransactionSchema: 必须校验 amount 为正数，如果 type 是 BUY，则 shares 字段必填。

2.3 每日盈亏 (Server Action)
利用 Supabase 或 Vercel Cron 触发 Route Handler。

公式: 今日盈亏 = (今日期末总资产 - 昨日期末总资产) - (今日净资金流入 - 今日净资金流出)

3. 数据库设计 (Drizzle ORM)
请使用 Drizzle ORM 语法实现以下 Schema。不要写原始 SQL。

TypeScript

// db/schema.ts

import { pgTable, serial, text, decimal, timestamp, date, pgEnum } from 'drizzle-orm/pg-core';

// 枚举定义
export const accountTypeEnum = pgEnum('account_type', ['CASH', 'STOCK', 'ALIPAY', 'WECHAT', 'LIABILITY']);
export const assetTypeEnum = pgEnum('asset_type', ['STOCK', 'FUND', 'BOND']);
export const transTypeEnum = pgEnum('trans_type', ['EXPENSE', 'INCOME', 'TRANSFER', 'BUY', 'SELL']);

// 1. 账户表
export const accounts = pgTable('accounts', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  type: accountTypeEnum('type').notNull(),
  // 使用 decimal 保证金额精度，避免 JS 浮点数问题
  balance: decimal('balance', { precision: 18, scale: 4 }).default('0').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  // userId: text('user_id') // MVP 阶段可选，后期用于 Supabase Auth RLS
});

// 2. 资产标的表
export const assetSymbols = pgTable('asset_symbols', {
  code: text('code').primaryKey(), // 例如 "AAPL", "00700.HK"
  name: text('name').notNull(),
  type: assetTypeEnum('type').notNull(),
  currentPrice: decimal('current_price', { precision: 18, scale: 4 }),
  lastUpdatedAt: timestamp('last_updated_at'),
});

// 3. 交易流水表 (核心账本)
export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  transTime: timestamp('trans_time').notNull(),
  type: transTypeEnum('type').notNull(),
  
  sourceAccountId: serial('source_account_id').references(() => accounts.id), // 流出方
  targetAccountId: serial('target_account_id').references(() => accounts.id), // 流入方
  amount: decimal('amount', { precision: 18, scale: 4 }).notNull(), // 涉及现金金额

  // 投资相关字段
  assetCode: text('asset_code').references(() => assetSymbols.code),
  shares: decimal('shares', { precision: 18, scale: 6 }),
  price: decimal('price', { precision: 18, scale: 4 }),
  fee: decimal('fee', { precision: 18, scale: 4 }).default('0'),
  
  remark: text('remark'),
});

// 4. 持仓汇总表 (聚合状态)
export const holdings = pgTable('holdings', {
  id: serial('id').primaryKey(),
  accountId: serial('account_id').references(() => accounts.id).notNull(),
  assetCode: text('asset_code').references(() => assetSymbols.code).notNull(),
  totalShares: decimal('total_shares', { precision: 18, scale: 6 }).notNull(),
  avgCost: decimal('avg_cost', { precision: 18, scale: 4 }),
});

// 5. 每日快照表 (用于画图)
export const dailySnapshots = pgTable('daily_snapshots', {
  id: serial('id').primaryKey(),
  date: date('date').notNull().unique(),
  totalAsset: decimal('total_asset', { precision: 18, scale: 2 }),
  netWorth: decimal('net_worth', { precision: 18, scale: 2 }),
  dayPnl: decimal('day_pnl', { precision: 18, scale: 2 }), // 当日纯投资盈亏
  dayReturnRate: decimal('day_return_rate', { precision: 10, scale: 4 }),
});

// 6. 策略配置表
export const strategyConfigs = pgTable('strategy_configs', {
  id: serial('id').primaryKey(),
  assetClass: text('asset_class').notNull(), // 'EQUITY', 'BOND'
  targetRatio: decimal('target_ratio', { precision: 5, scale: 2 }).notNull(), // 目标占比 0.50
  tolerance: decimal('tolerance', { precision: 5, scale: 2 }).notNull(), // 容忍度 0.05
});
4. 详细开发要求 (Implementation Requirements)
4.1 Server Actions (actions/transaction.ts)
不要创建 REST API，全部使用 Next.js Server Actions 处理数据突变 (Mutations)。

函数: createTransaction(data: z.infer<typeof insertTransactionSchema>)

事务性: 必须使用 db.transaction(async (tx) => { ... }) 确保数据原子性。

如果是 TRANSFER: 同时更新来源账户和目标账户余额。

如果是 BUY: 扣减现金账户 -> 检查/创建 holdings 记录 -> 增加持仓份额。

4.2 数据获取 (hooks/useAssets.ts)
使用 @tanstack/react-query 的 useQuery 来封装数据获取逻辑。

查询函数应直接调用 Drizzle 的查询方法 (Server Components) 或 Server Actions。

4.3 UI 组件规范 (shadcn/ui)
表单: 所有输入框必须使用 shadcn/ui 的 Input/Select，并包裹在 react-hook-form 的 FormField 中。

可视化:

KPI 卡片: 使用 Card 组件展示总资产。

图表: 使用 Recharts (它与 Tailwind 兼容性最好) 绘制净值曲线。

4.4 Supabase 配置
分别提供 lib/supabase/server.ts (用于 Server Components/Actions) 和 lib/supabase/client.ts (用于 Client Components)。

5. AI 逐步实施计划 (Step-by-Step Plan)
请严格按照以下顺序生成代码：

Phase 1: 基础设施 (Foundation):

安装依赖: drizzle-orm, postgres, zod, react-hook-form, @tanstack/react-query, lucide-react, clsx, tailwind-merge。

配置 drizzle.config.ts 和 lib/db.ts (数据库连接池)。

运行 drizzle-kit push 在 Supabase 中创建表结构。

Phase 2: 核心账本 (Ledger Core):

在 lib/validations/transaction.ts 中定义 Zod Schema。

实现 actions/accounts.ts (增删改查)。

实现 actions/transactions.ts (核心的转账、买卖逻辑，包含事务处理)。

Phase 3: 前端实现 (Frontend Ledger):

创建 components/transaction-dialog.tsx，集成 shadcn Dialog + React Hook Form。

构建资产列表页，展示账户余额和最新流水。

Phase 4: 投资逻辑 (Investment Logic):

实现 actions/market.ts (更新资产价格)。

实现逻辑：当价格更新时，自动重算 Holdings 的 marketValue。

Phase 5: 分析与决策 (Analytics & Strategy):

创建 Route Handler app/api/cron/daily-snapshot/route.ts 处理每日结算。

实现策略再平衡算法 (对比当前持仓占比 vs 目标占比)。

构建 Dashboard 页面，展示图表和调仓建议。