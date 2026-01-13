'use server';

import { db } from '@/lib/db';
import { insurancePolicies } from '@/db/schema';
import { revalidatePath } from 'next/cache';
import { eq, desc } from 'drizzle-orm';
import { insuranceTypeLabels, policyStatusLabels } from '@/lib/validations/insurance';

// 获取所有保单
export async function getInsurancePolicies() {
    try {
        const policies = await db.select().from(insurancePolicies).orderBy(desc(insurancePolicies.id));

        return policies.map(policy => {
            const paidYears = policy.paidYears || 0;
            const paymentYears = policy.paymentYears || 0;
            const annualPremium = parseFloat(policy.annualPremium || '0');

            // 计算距下期缴费天数
            let daysToPayment: number | null = null;
            if (policy.nextPaymentDate) {
                const nextDate = new Date(policy.nextPaymentDate);
                const today = new Date();
                daysToPayment = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            }

            return {
                ...policy,
                // 计算字段
                remainingYears: paymentYears - paidYears,          // 剩余缴费年限
                totalPaid: annualPremium * paidYears,              // 累计已缴
                daysToPayment,                                      // 距缴费天数
                typeLabel: insuranceTypeLabels[policy.type as keyof typeof insuranceTypeLabels] || policy.type,
                statusLabel: policyStatusLabels[policy.status as keyof typeof policyStatusLabels] || policy.status,
            };
        });
    } catch (error) {
        console.error('获取保单失败:', error);
        return [];
    }
}

// 获取保单汇总
export async function getInsuranceSummary() {
    try {
        const policies = await db.select().from(insurancePolicies);

        // 保障中的保单
        const activePolicies = policies.filter(p => p.status === 'ACTIVE');

        // 年度保费（今年需缴的）
        const annualPremiumTotal = activePolicies.reduce(
            (sum, p) => sum + parseFloat(p.annualPremium || '0'), 0
        );

        // 累计已缴保费
        const totalPaid = policies.reduce((sum, p) => {
            const paidYears = p.paidYears || 0;
            const annualPremium = parseFloat(p.annualPremium || '0');
            return sum + (paidYears * annualPremium);
        }, 0);

        // 30天内需缴费
        const today = new Date();
        const pendingPayment = activePolicies.filter(p => {
            if (!p.nextPaymentDate) return false;
            const nextDate = new Date(p.nextPaymentDate);
            const days = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            return days <= 30 && days >= 0;
        }).length;

        return {
            activeCount: activePolicies.length,
            annualPremiumTotal,
            totalPaid,
            pendingPayment,
        };
    } catch (error) {
        console.error('获取保单汇总失败:', error);
        return { activeCount: 0, annualPremiumTotal: 0, totalPaid: 0, pendingPayment: 0 };
    }
}

// 创建保单
export async function createInsurancePolicy(data: {
    name: string;
    type: 'MEDICAL' | 'ACCIDENT' | 'CRITICAL' | 'LIFE' | 'ANNUITY' | 'CAR';
    source?: string;
    insured?: string;
    coverage?: string;
    annualPremium: string;
    nextPaymentDate?: string;
    paymentYears?: number;
    paidYears?: number;
    startDate?: string;
    claimContact?: string;
    remark?: string;
}) {
    try {
        const result = await db.insert(insurancePolicies).values({
            name: data.name,
            type: data.type,
            source: data.source || null,
            insured: data.insured || null,
            coverage: data.coverage || null,
            annualPremium: data.annualPremium,
            nextPaymentDate: data.nextPaymentDate || null,
            status: 'ACTIVE',
            paymentYears: data.paymentYears || null,
            paidYears: data.paidYears || 0,
            startDate: data.startDate || null,
            claimContact: data.claimContact || null,
            remark: data.remark || null,
        }).returning();

        revalidatePath('/insurance');
        return { success: true, data: result[0] };
    } catch (error) {
        console.error('创建保单失败:', error);
        return { success: false, error: '创建失败' };
    }
}

// 删除保单
export async function deleteInsurancePolicy(id: number) {
    try {
        await db.delete(insurancePolicies).where(eq(insurancePolicies.id, id));
        revalidatePath('/insurance');
        return { success: true };
    } catch (error) {
        console.error('删除保单失败:', error);
        return { success: false, error: '删除失败' };
    }
}
