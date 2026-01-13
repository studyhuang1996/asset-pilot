import { pgTable, serial, text, decimal, timestamp, date, pgEnum, integer } from 'drizzle-orm/pg-core';

// ============================================
// 枚举定义 (Enums)
// ============================================

/** 账户类型：现金、股票账户、支付宝、微信、负债、银行 */
export const accountTypeEnum = pgEnum('account_type', ['CASH', 'STOCK', 'ALIPAY', 'WECHAT', 'LIABILITY', 'BANK']);

/** 资产类型：股票、基金、债券 */
export const assetTypeEnum = pgEnum('asset_type', ['STOCK', 'FUND', 'BOND']);

/** 交易类型：支出、收入、转账、买入、卖出 */
export const transTypeEnum = pgEnum('trans_type', ['EXPENSE', 'INCOME', 'TRANSFER', 'BUY', 'SELL']);

/** 分组类型：基金、理财、现金、黄金 */
export const groupTypeEnum = pgEnum('group_type', ['FUND', 'FINANCIAL', 'CASH', 'GOLD']);

/** 保障类型：医疗、意外、重疾、寿险、年金、车险 */
export const insuranceTypeEnum = pgEnum('insurance_type', ['MEDICAL', 'ACCIDENT', 'CRITICAL', 'LIFE', 'ANNUITY', 'CAR']);

/** 保单状态：保障中、已退保、待续费 */
export const policyStatusEnum = pgEnum('policy_status', ['ACTIVE', 'CANCELLED', 'PENDING']);

// ============================================
// 核心表定义 (Core Tables)
// ============================================

/**
 * 1. 账户表 (Accounts)
 * 记录用户的各类资金账户
 */
export const accounts = pgTable('accounts', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    type: accountTypeEnum('type').notNull(),
    // 使用 decimal 保证金额精度，避免 JS 浮点数问题
    balance: decimal('balance', { precision: 18, scale: 4 }).default('0').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    // userId: text('user_id') // MVP 阶段可选，后期用于 Supabase Auth RLS
});

/**
 * 2. 账户分组表 (Account Groups)
 * 记录账户下的分组（基金/理财/现金/黄金）
 */
export const accountGroups = pgTable('account_groups', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),                    // 分组名称
    accountId: integer('account_id').references(() => accounts.id).notNull(),
    groupType: groupTypeEnum('group_type').notNull(), // 分组类型
    balance: decimal('balance', { precision: 18, scale: 4 }).default('0'),
    createdAt: timestamp('created_at').defaultNow(),
});

/**
 * 3. 资产标的表 (Asset Symbols)
 * 记录可交易的资产信息
 */
export const assetSymbols = pgTable('asset_symbols', {
    code: text('code').primaryKey(), // 例如 "005125", "00700.HK"
    name: text('name').notNull(),
    type: assetTypeEnum('type').notNull(),
    currentPrice: decimal('current_price', { precision: 18, scale: 4 }),
    lastUpdatedAt: timestamp('last_updated_at'),
    suggestion: text('suggestion'),      // 操作建议：核心加仓/坚定持有/建议补仓
    sector: text('sector'),              // 板块分类：防守-红利/进攻-美股
    statusTag: text('status_tag'),       // 状态标签：1-核心主力/2-潜力卫星
});

/**
 * 4. 交易流水表 (Transactions)
 * 核心账本：记录所有资金流动
 */
export const transactions = pgTable('transactions', {
    id: serial('id').primaryKey(),
    transTime: timestamp('trans_time').notNull(),
    type: transTypeEnum('type').notNull(),

    // 账户关联 (使用 integer 替代 serial 作为外键)
    sourceAccountId: integer('source_account_id').references(() => accounts.id), // 流出方
    targetAccountId: integer('target_account_id').references(() => accounts.id), // 流入方
    amount: decimal('amount', { precision: 18, scale: 4 }).notNull(), // 涉及现金金额

    // 投资相关字段
    assetCode: text('asset_code').references(() => assetSymbols.code),
    shares: decimal('shares', { precision: 18, scale: 6 }),
    price: decimal('price', { precision: 18, scale: 4 }),
    fee: decimal('fee', { precision: 18, scale: 4 }).default('0'),

    remark: text('remark'),
});

/**
 * 5. 持仓汇总表 (Holdings) - 股票持仓
 * 聚合状态：记录每个账户的股票持仓
 */
export const holdings = pgTable('holdings', {
    id: serial('id').primaryKey(),
    accountId: integer('account_id').references(() => accounts.id).notNull(),
    groupId: integer('group_id').references(() => accountGroups.id),  // 关联分组
    assetCode: text('asset_code').references(() => assetSymbols.code).notNull(),
    totalShares: decimal('total_shares', { precision: 18, scale: 6 }).notNull(),
    avgCost: decimal('avg_cost', { precision: 18, scale: 4 }),
    currentValue: decimal('current_value', { precision: 18, scale: 4 }),  // 当前市值
});

/**
 * 6. 基金持仓表 (Fund Holdings)
 * 记录用户在各账户下的基金持仓明细
 */
export const fundHoldings = pgTable('fund_holdings', {
    id: serial('id').primaryKey(),
    accountId: integer('account_id').references(() => accounts.id).notNull(),  // 归属账户
    fundCode: text('fund_code').notNull(),           // 基金代码
    fundName: text('fund_name').notNull(),           // 基金名称
    amount: decimal('amount', { precision: 18, scale: 4 }).notNull(),  // 当前持仓金额
    cost: decimal('cost', { precision: 18, scale: 4 }),                // 成本金额
    pnl: decimal('pnl', { precision: 18, scale: 4 }),                  // 盈亏金额
    suggestion: text('suggestion'),      // 操作建议
    sector: text('sector'),              // 板块分类
    statusTag: text('status_tag'),       // 状态标签
    updatedAt: timestamp('updated_at').defaultNow(),
});

/**
 * 7. 每日快照表 (Daily Snapshots)
 * 用于资产趋势图表绘制
 */
export const dailySnapshots = pgTable('daily_snapshots', {
    id: serial('id').primaryKey(),
    date: date('date').notNull().unique(),
    totalAsset: decimal('total_asset', { precision: 18, scale: 2 }),
    netWorth: decimal('net_worth', { precision: 18, scale: 2 }),
    dayPnl: decimal('day_pnl', { precision: 18, scale: 2 }), // 当日纯投资盈亏
    dayReturnRate: decimal('day_return_rate', { precision: 10, scale: 4 }),
});

/**
 * 8. 策略配置表 (Strategy Configs)
 * 资产配置再平衡策略
 */
export const strategyConfigs = pgTable('strategy_configs', {
    id: serial('id').primaryKey(),
    assetClass: text('asset_class').notNull(), // 'EQUITY', 'BOND'
    targetRatio: decimal('target_ratio', { precision: 5, scale: 2 }).notNull(), // 目标占比 0.50
    tolerance: decimal('tolerance', { precision: 5, scale: 2 }).notNull(), // 容忍度 0.05
});

/**
 * 9. 保险保单表 (Insurance Policies)
 * 管理家庭保险保单信息
 */
export const insurancePolicies = pgTable('insurance_policies', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),                        // 产品名称
    type: insuranceTypeEnum('type').notNull(),           // 保障类型
    source: text('source'),                              // 来源渠道
    insured: text('insured'),                            // 被保人
    coverage: decimal('coverage', { precision: 18, scale: 2 }),        // 保额
    annualPremium: decimal('annual_premium', { precision: 18, scale: 2 }).notNull(),  // 年缴保费
    nextPaymentDate: date('next_payment_date'),          // 下期缴费日
    status: policyStatusEnum('status').default('ACTIVE').notNull(),   // 保单状态
    paymentYears: integer('payment_years'),              // 缴纳年限
    paidYears: integer('paid_years').default(0),         // 已缴年限
    startDate: date('start_date'),                       // 投保日期
    claimContact: text('claim_contact'),                 // 索赔联系方式
    remark: text('remark'),                              // 备注
    createdAt: timestamp('created_at').defaultNow(),
});

// ============================================
// 类型导出 (Type Exports)
// ============================================

export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;

export type AccountGroup = typeof accountGroups.$inferSelect;
export type NewAccountGroup = typeof accountGroups.$inferInsert;

export type AssetSymbol = typeof assetSymbols.$inferSelect;
export type NewAssetSymbol = typeof assetSymbols.$inferInsert;

export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;

export type Holding = typeof holdings.$inferSelect;
export type NewHolding = typeof holdings.$inferInsert;

export type FundHolding = typeof fundHoldings.$inferSelect;
export type NewFundHolding = typeof fundHoldings.$inferInsert;

export type DailySnapshot = typeof dailySnapshots.$inferSelect;
export type NewDailySnapshot = typeof dailySnapshots.$inferInsert;

export type StrategyConfig = typeof strategyConfigs.$inferSelect;
export type NewStrategyConfig = typeof strategyConfigs.$inferInsert;

export type InsurancePolicy = typeof insurancePolicies.$inferSelect;
export type NewInsurancePolicy = typeof insurancePolicies.$inferInsert;
