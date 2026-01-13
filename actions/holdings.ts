'use server';

import { db } from '@/lib/db';
import { holdings, assetSymbols } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';

// 获取所有持仓
export async function getHoldings() {
    try {
        const result = await db.select()
            .from(holdings)
            .orderBy(desc(holdings.id));
        return result;
    } catch (error) {
        console.error('获取持仓失败:', error);
        return [];
    }
}

// 获取所有资产标的
export async function getAssetSymbols() {
    try {
        const result = await db.select()
            .from(assetSymbols)
            .orderBy(assetSymbols.code);
        return result;
    } catch (error) {
        console.error('获取资产标的失败:', error);
        return [];
    }
}

// 获取持仓带资产信息
export async function getHoldingsWithAssets() {
    try {
        const allHoldings = await db.select().from(holdings);
        const allSymbols = await db.select().from(assetSymbols);

        return allHoldings.map(holding => {
            const asset = allSymbols.find(s => s.code === holding.assetCode);
            const currentPrice = parseFloat(asset?.currentPrice || '0');
            const avgCost = parseFloat(holding.avgCost || '0');
            const shares = parseFloat(holding.totalShares);
            const marketValue = currentPrice * shares;
            const costValue = avgCost * shares;
            const pnl = marketValue - costValue;
            const pnlPercent = costValue > 0 ? (pnl / costValue) * 100 : 0;

            return {
                ...holding,
                asset,
                currentPrice,
                marketValue,
                costValue,
                pnl,
                pnlPercent,
            };
        });
    } catch (error) {
        console.error('获取持仓详情失败:', error);
        return [];
    }
}
