'use server';

import { db } from '@/lib/db';
import { fundHoldings, accounts } from '@/db/schema';
import { revalidatePath } from 'next/cache';
import { eq, and } from 'drizzle-orm';

// CSV 解析函数
function parseCSV(csvContent: string): Record<string, string>[] {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const rows: Record<string, string>[] = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        if (values.length !== headers.length) continue;

        const row: Record<string, string> = {};
        headers.forEach((header, index) => {
            row[header] = values[index];
        });
        rows.push(row);
    }

    return rows;
}

// 基金持仓 CSV 字段映射
const fundFieldMap: Record<string, string> = {
    '基金名称': 'fundName',
    '基金代码': 'fundCode',
    '当前持有金额(元)': 'amount',
    '我的操作建议': 'suggestion',
    '板块分类': 'sector',
    '状态标签': 'statusTag',
};

// 导入基金持仓
export async function importFundHoldings(csvContent: string, accountId: number) {
    try {
        const rows = parseCSV(csvContent);
        if (rows.length === 0) {
            return { success: false, error: 'CSV 文件为空或格式不正确' };
        }

        // 验证账户存在
        const account = await db.select().from(accounts).where(
            eq(accounts.id, accountId)
        ).limit(1);

        if (!account || account.length === 0) {
            return { success: false, error: '账户不存在' };
        }

        let imported = 0;
        let updated = 0;

        for (const row of rows) {
            // 映射字段
            const data: Record<string, string> = {};
            for (const [cnKey, enKey] of Object.entries(fundFieldMap)) {
                if (row[cnKey]) {
                    data[enKey] = row[cnKey];
                }
            }

            if (!data.fundCode || !data.fundName) {
                continue; // 跳过无效行
            }

            // 检查是否已存在
            const existing = await db.select().from(fundHoldings).where(
                and(
                    eq(fundHoldings.accountId, accountId),
                    eq(fundHoldings.fundCode, data.fundCode)
                )
            ).limit(1);

            const amount = data.amount || '0';
            // 暂时成本等于金额（后续可支持导入成本）
            const cost = amount;
            const pnl = '0';

            if (existing.length === 0) {
                await db.insert(fundHoldings).values({
                    accountId: accountId,
                    fundCode: data.fundCode,
                    fundName: data.fundName,
                    amount: amount,
                    cost: cost,
                    pnl: pnl,
                    suggestion: data.suggestion || null,
                    sector: data.sector || null,
                    statusTag: data.statusTag || null,
                });
                imported++;
            } else {
                await db.update(fundHoldings)
                    .set({
                        fundName: data.fundName,
                        amount: amount,
                        suggestion: data.suggestion || null,
                        sector: data.sector || null,
                        statusTag: data.statusTag || null,
                        updatedAt: new Date(),
                    })
                    .where(eq(fundHoldings.id, existing[0].id));
                updated++;
            }
        }

        revalidatePath('/funds');
        revalidatePath('/');

        return {
            success: true,
            data: {
                imported,
                updated,
                total: rows.length,
            },
        };
    } catch (error) {
        console.error('导入基金持仓失败:', error);
        return { success: false, error: '导入失败，请检查 CSV 格式' };
    }
}
