import { z } from 'zod';

// 交易类型枚举
export const transTypeSchema = z.enum(['EXPENSE', 'INCOME', 'TRANSFER', 'BUY', 'SELL']);
export type TransType = z.infer<typeof transTypeSchema>;

// 交易类型中文映射
export const transTypeLabels: Record<TransType, string> = {
    EXPENSE: '支出',
    INCOME: '收入',
    TRANSFER: '转账',
    BUY: '买入',
    SELL: '卖出',
};

// 交易类型颜色
export const transTypeColors: Record<TransType, string> = {
    EXPENSE: 'text-red-500',
    INCOME: 'text-green-500',
    TRANSFER: 'text-blue-500',
    BUY: 'text-orange-500',
    SELL: 'text-purple-500',
};

// 简化版交易 Schema（用于表单）
export const simpleTransactionSchema = z.object({
    transTime: z.date(),
    type: transTypeSchema,
    sourceAccountId: z.number().optional().nullable(),
    targetAccountId: z.number().optional().nullable(),
    amount: z.string().min(1, '请输入金额'),
    assetCode: z.string().optional().nullable(),
    shares: z.string().optional().nullable(),
    price: z.string().optional().nullable(),
    fee: z.string().optional().nullable(),
    remark: z.string().optional(),
});

// 类型导出
export type SimpleTransaction = z.infer<typeof simpleTransactionSchema>;
