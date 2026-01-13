import { z } from 'zod';

// 保障类型枚举
export const insuranceTypeSchema = z.enum(['MEDICAL', 'ACCIDENT', 'CRITICAL', 'LIFE', 'ANNUITY', 'CAR']);
export type InsuranceType = z.infer<typeof insuranceTypeSchema>;

// 保障类型标签
export const insuranceTypeLabels: Record<InsuranceType, string> = {
    MEDICAL: '医疗',
    ACCIDENT: '意外',
    CRITICAL: '重疾',
    LIFE: '寿险',
    ANNUITY: '年金',
    CAR: '车险',
};

// 保单状态枚举
export const policyStatusSchema = z.enum(['ACTIVE', 'CANCELLED', 'PENDING']);
export type PolicyStatus = z.infer<typeof policyStatusSchema>;

// 保单状态标签
export const policyStatusLabels: Record<PolicyStatus, string> = {
    ACTIVE: '保障中',
    CANCELLED: '已退保',
    PENDING: '待续费',
};

// 保障类型颜色
export const insuranceTypeColors: Record<InsuranceType, string> = {
    MEDICAL: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    ACCIDENT: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    CRITICAL: 'bg-red-500/20 text-red-400 border-red-500/30',
    LIFE: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    ANNUITY: 'bg-green-500/20 text-green-400 border-green-500/30',
    CAR: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
};

// 保单状态颜色
export const policyStatusColors: Record<PolicyStatus, string> = {
    ACTIVE: 'bg-green-500/20 text-green-400 border-green-500/30',
    CANCELLED: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};
