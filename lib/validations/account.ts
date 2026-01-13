import { z } from 'zod';

// 账户类型枚举（需与 db/schema.ts 保持一致）
export const accountTypeSchema = z.enum(['CASH', 'STOCK', 'ALIPAY', 'WECHAT', 'LIABILITY', 'BANK']);
export type AccountType = z.infer<typeof accountTypeSchema>;

// 账户类型中文映射
export const accountTypeLabels: Record<AccountType, string> = {
    CASH: '现金',
    STOCK: '股票账户',
    ALIPAY: '支付宝',
    WECHAT: '微信',
    LIABILITY: '负债',
    BANK: '银行',
};

// 创建账户 Schema（不使用 optional，确保类型一致）
export const insertAccountSchema = z.object({
    name: z.string().min(1, '账户名称不能为空').max(50, '账户名称不能超过50个字符'),
    type: accountTypeSchema,
    balance: z.string().default('0'),
});

// 更新账户 Schema
export const updateAccountSchema = insertAccountSchema.partial().extend({
    id: z.number(),
});

// 类型导出
export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type UpdateAccount = z.infer<typeof updateAccountSchema>;
