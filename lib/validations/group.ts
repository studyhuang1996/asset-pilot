import { z } from 'zod';

// 分组类型枚举
export const groupTypeSchema = z.enum(['FUND', 'FINANCIAL', 'CASH', 'GOLD']);
export type GroupType = z.infer<typeof groupTypeSchema>;

// 分组类型中文映射
export const groupTypeLabels: Record<GroupType, string> = {
    FUND: '基金',
    FINANCIAL: '理财',
    CASH: '现金',
    GOLD: '黄金',
};

// 分组类型颜色
export const groupTypeColors: Record<GroupType, string> = {
    FUND: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    FINANCIAL: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    CASH: 'bg-green-500/20 text-green-400 border-green-500/30',
    GOLD: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};

// 创建分组 Schema
export const insertGroupSchema = z.object({
    name: z.string().min(1, '分组名称不能为空').max(50, '分组名称不能超过50个字符'),
    accountId: z.number().min(1, '请选择账户'),
    groupType: groupTypeSchema,
    balance: z.string().default('0'),
});

// 更新分组 Schema
export const updateGroupSchema = insertGroupSchema.partial().extend({
    id: z.number(),
});

// 类型导出
export type InsertGroup = z.infer<typeof insertGroupSchema>;
export type UpdateGroup = z.infer<typeof updateGroupSchema>;
