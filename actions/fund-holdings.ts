'use server';

import { db } from '@/lib/db';
import { fundHoldings, accounts } from '@/db/schema';
import { revalidatePath } from 'next/cache';
import { eq, desc } from 'drizzle-orm';

// 获取所有基金持仓（带账户信息）
export async function getFundHoldings() {
    try {
        const allHoldings = await db.select().from(fundHoldings).orderBy(desc(fundHoldings.amount));
        const allAccounts = await db.select().from(accounts);

        return allHoldings.map(holding => ({
            ...holding,
            account: allAccounts.find(a => a.id === holding.accountId),
            // 计算盈亏百分比
            pnlPercent: holding.cost && parseFloat(holding.cost) > 0
                ? (parseFloat(holding.pnl || '0') / parseFloat(holding.cost) * 100).toFixed(2)
                : null,
        }));
    } catch (error) {
        console.error('获取基金持仓失败:', error);
        return [];
    }
}

// 获取持仓汇总
export async function getFundHoldingSummary() {
    try {
        const allHoldings = await db.select().from(fundHoldings);

        const totalAmount = allHoldings.reduce((sum, h) => sum + parseFloat(h.amount || '0'), 0);
        const totalCost = allHoldings.reduce((sum, h) => sum + parseFloat(h.cost || '0'), 0);
        const totalPnl = allHoldings.reduce((sum, h) => sum + parseFloat(h.pnl || '0'), 0);

        return {
            count: allHoldings.length,
            totalAmount,
            totalCost,
            totalPnl,
            pnlPercent: totalCost > 0 ? (totalPnl / totalCost * 100).toFixed(2) : '0',
        };
    } catch (error) {
        console.error('获取基金持仓汇总失败:', error);
        return { count: 0, totalAmount: 0, totalCost: 0, totalPnl: 0, pnlPercent: '0' };
    }
}

// 创建基金持仓
export async function createFundHolding(data: {
    accountId: number;
    fundCode: string;
    fundName: string;
    amount: string;
    cost?: string;
    suggestion?: string;
    sector?: string;
    statusTag?: string;
}) {
    try {
        const cost = data.cost || data.amount; // 成本默认等于金额
        const pnl = (parseFloat(data.amount) - parseFloat(cost)).toString();

        const result = await db.insert(fundHoldings).values({
            accountId: data.accountId,
            fundCode: data.fundCode,
            fundName: data.fundName,
            amount: data.amount,
            cost: cost,
            pnl: pnl,
            suggestion: data.suggestion || null,
            sector: data.sector || null,
            statusTag: data.statusTag || null,
        }).returning();

        revalidatePath('/funds');
        revalidatePath('/');
        return { success: true, data: result[0] };
    } catch (error) {
        console.error('创建基金持仓失败:', error);
        return { success: false, error: '创建失败' };
    }
}

// 删除基金持仓
export async function deleteFundHolding(id: number) {
    try {
        await db.delete(fundHoldings).where(eq(fundHoldings.id, id));
        revalidatePath('/funds');
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('删除基金持仓失败:', error);
        return { success: false, error: '删除失败' };
    }
}
