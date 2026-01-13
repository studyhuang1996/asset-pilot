# AssetPilot - 个人资产决策系统

> 🎯 基于 Next.js 14 + Drizzle ORM + Supabase 的现代化个人资产管理 MVP

---

## 📋 项目概述

AssetPilot 是一个个人资产决策支持系统，采用 **T3 Stack** 技术栈构建，核心关注类型安全、服务端数据一致性和干净的 UI 实现。

### 技术栈一览

| 层级        | 模块         | 技术选型                 |
| ----------- | ------------ | ------------------------ |
| 基础框架    | Framework    | Next.js 14+ (App Router) |
| 语言        | Language     | TypeScript (Strict)      |
| UI 系统     | Component    | shadcn/ui + Tailwind     |
| 数据流      | Server State | TanStack Query           |
| 表单        | Validation   | React Hook Form + Zod    |
| 后端/数据库 | BaaS         | Supabase (PostgreSQL)    |
| ORM         | Database     | Drizzle ORM              |

---

## 🏗️ 项目结构

```
my-app/
├── app/                    # Next.js App Router 页面
│   ├── page.tsx           # Dashboard 仪表盘
│   ├── accounts/          # 账户管理页
│   ├── holdings/          # 持仓管理页
│   ├── transactions/      # 交易记录页
│   └── settings/          # 设置页
├── actions/               # Server Actions
│   ├── accounts.ts        # 账户 CRUD
│   ├── transactions.ts    # 交易处理
│   ├── holdings.ts        # 持仓查询
│   └── snapshots.ts       # 每日快照
├── components/            # React 组件
│   ├── ui/               # shadcn/ui 基础组件
│   ├── charts/           # 图表组件
│   ├── account-dialog.tsx
│   ├── transaction-dialog.tsx
│   └── sidebar.tsx
├── db/
│   └── schema.ts         # Drizzle Schema 定义
├── lib/
│   ├── db.ts             # 数据库连接
│   └── validations/      # Zod 校验 Schema
└── docs/                 # 项目文档
```

---

## ✅ 已实现功能

### Phase 1: 基础设施 ✅

- [x] Next.js 14 App Router 架构
- [x] TypeScript 严格模式配置
- [x] Drizzle ORM 配置 (`drizzle.config.ts`)
- [x] Supabase 数据库连接 (`lib/db.ts`)
- [x] 数据库 Schema 完整定义 (6 张核心表)

### Phase 2: 核心账本 ✅

- [x] **账户管理** (`actions/accounts.ts`)
  - 创建/查询/更新/删除账户
  - 计算净资产 (`getNetWorth`)
  - 按类型汇总 (`getAccountsSummary`)

- [x] **交易管理** (`actions/transactions.ts`)
  - 支持 5 种交易类型：收入、支出、转账、买入、卖出
  - 事务性处理确保数据一致性 (`db.transaction`)
  - 自动更新账户余额

- [x] **Zod Schema 校验**
  - 账户校验 (`lib/validations/account.ts`)
  - 交易校验 (`lib/validations/transaction.ts`)

### Phase 3: 前端实现 ✅

- [x] **Dashboard 仪表盘** (`app/page.tsx`)
  - 净资产 KPI 卡片
  - 累计收入/支出统计
  - 账户数量展示
  - 净值走势图表 (Recharts)

- [x] **账户管理页** (`app/accounts/page.tsx`)
  - 总资产/总负债/净资产汇总
  - 账户列表表格
  - 新增账户弹窗 (`account-dialog.tsx`)

- [x] **交易记录页** (`app/transactions/page.tsx`)
  - 交易流水列表
  - 支持新增收入/支出/转账
  - 交易弹窗 (`transaction-dialog.tsx`)

- [x] **持仓管理页** (`app/holdings/page.tsx`)
  - 总市值/总成本/总盈亏/收益率
  - 持仓明细表格

### Phase 4: 投资逻辑 ⏳ 部分实现

- [x] 持仓表结构 (`holdings`)
- [x] 资产标的表结构 (`assetSymbols`)
- [x] 持仓带资产信息查询 (`getHoldingsWithAssets`)
- [ ] ⚠️ 买入交易自动更新持仓
- [ ] ⚠️ 卖出交易自动更新持仓
- [ ] ⚠️ 资产价格更新 API

### Phase 5: 分析与决策 ❌ 未实现

- [x] 每日快照表结构 (`dailySnapshots`)
- [x] 快照查询 (`getDailySnapshots`)
- [ ] ❌ 每日结算 Cron Job
- [ ] ❌ 策略再平衡算法
- [ ] ❌ 调仓建议功能

---

## ⚠️ 待补充功能

### 高优先级 (P0)

| 功能                  | 描述                              | 工作量 |
| --------------------- | --------------------------------- | ------ |
| 持仓自动更新          | 买入/卖出交易自动更新 holdings 表 | 2h     |
| 资产标的管理          | 新增资产标的 CRUD 和弹窗组件      | 3h     |
| 交易编辑/删除         | 支持修改和删除交易记录            | 2h     |
| 账户编辑/删除按钮实现 | 账户列表中的编辑/删除按钮功能实现 | 1h     |

### 中优先级 (P1)

| 功能              | 描述                              | 工作量 |
| ----------------- | --------------------------------- | ------ |
| 每日快照 Cron     | 自动生成每日资产快照              | 3h     |
| 资产价格更新      | 接入行情 API 自动更新资产价格     | 4h     |
| 买入/卖出交易表单 | `transaction-dialog` 支持投资交易 | 2h     |
| 数据导入/导出     | CSV 导入导出交易记录              | 3h     |

### 低优先级 (P2)

| 功能              | 描述                       | 工作量 |
| ----------------- | -------------------------- | ------ |
| 用户认证          | Supabase Auth 集成         | 4h     |
| 策略配置          | 资产配置目标比例设置       | 3h     |
| 调仓建议          | 根据目标策略计算再平衡建议 | 5h     |
| 多货币支持        | 支持美元、港币等多币种     | 4h     |
| 移动端适配        | 响应式布局优化             | 3h     |
| 深色/浅色主题切换 | 主题切换功能               | 2h     |

---

## 🗄️ 数据库模型

```mermaid
erDiagram
    ACCOUNTS ||--o{ TRANSACTIONS : "source/target"
    ACCOUNTS ||--o{ HOLDINGS : has
    ASSET_SYMBOLS ||--o{ TRANSACTIONS : references
    ASSET_SYMBOLS ||--o{ HOLDINGS : references

    ACCOUNTS {
        int id PK
        string name
        enum type "CASH|STOCK|ALIPAY|WECHAT|LIABILITY"
        decimal balance
        timestamp created_at
    }

    TRANSACTIONS {
        int id PK
        timestamp trans_time
        enum type "EXPENSE|INCOME|TRANSFER|BUY|SELL"
        int source_account_id FK
        int target_account_id FK
        decimal amount
        string asset_code FK
        decimal shares
        decimal price
        decimal fee
        string remark
    }

    HOLDINGS {
        int id PK
        int account_id FK
        string asset_code FK
        decimal total_shares
        decimal avg_cost
    }

    ASSET_SYMBOLS {
        string code PK
        string name
        enum type "STOCK|FUND|BOND"
        decimal current_price
        timestamp last_updated_at
    }

    DAILY_SNAPSHOTS {
        int id PK
        date date UK
        decimal total_asset
        decimal net_worth
        decimal day_pnl
        decimal day_return_rate
    }

    STRATEGY_CONFIGS {
        int id PK
        string asset_class
        decimal target_ratio
        decimal tolerance
    }
```

---

## 🚀 快速开始

```bash
# 安装依赖
pnpm install

# 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local 填入 Supabase 连接信息

# 推送 Schema 到数据库
pnpm run db:push

# 启动开发服务器
pnpm dev
```

---

## 📝 开发建议

1. **优先实现持仓自动更新逻辑** - 这是当前最大的功能缺口
2. **添加交易编辑/删除功能** - 提高用户体验
3. **考虑添加交易分类标签** - 便于后续统计分析
4. **设计资产价格更新策略** - 定时任务 vs 用户触发
5. **添加单元测试** - 保证 Server Actions 的正确性

---

## 🔗 相关文档

- [技术栈详解](./技术栈.md)
- [环境配置指南](./env-setup.md)
- [原始需求 PRD](./pr.md)
