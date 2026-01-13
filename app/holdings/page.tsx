import { getHoldingsWithAssets, getAssetSymbols } from '@/actions/holdings';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import { TrendingUp, TrendingDown, Package } from 'lucide-react';

export default async function HoldingsPage() {
    const holdingsWithDetails = await getHoldingsWithAssets();

    const formatCurrency = (value: string | number) => {
        const num = typeof value === 'string' ? parseFloat(value) : value;
        return new Intl.NumberFormat('zh-CN', {
            style: 'currency',
            currency: 'CNY',
            minimumFractionDigits: 2,
        }).format(num);
    };

    // 计算总市值和总盈亏
    const totalMarketValue = holdingsWithDetails.reduce((sum, h) => sum + h.marketValue, 0);
    const totalCostValue = holdingsWithDetails.reduce((sum, h) => sum + h.costValue, 0);
    const totalPnl = totalMarketValue - totalCostValue;
    const totalPnlPercent = totalCostValue > 0 ? (totalPnl / totalCostValue) * 100 : 0;

    const getTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            STOCK: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            FUND: 'bg-green-500/20 text-green-400 border-green-500/30',
            BOND: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        };
        return colors[type] || 'bg-slate-500/20 text-slate-400';
    };

    return (
        <div className="space-y-6">
            {/* 页面标题 */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">持仓管理</h1>
                <p className="text-slate-400 mt-1">查看您的投资持仓</p>
            </div>

            {/* 持仓汇总 */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">总市值</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(totalMarketValue)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">总成本</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-300">{formatCurrency(totalCostValue)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">总盈亏</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl)}
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">收益率</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold flex items-center gap-2 ${totalPnlPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {totalPnlPercent >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                            {totalPnlPercent >= 0 ? '+' : ''}{totalPnlPercent.toFixed(2)}%
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* 持仓列表 */}
            <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                    <CardTitle>持仓明细</CardTitle>
                    <CardDescription className="text-slate-400">
                        共 {holdingsWithDetails.length} 只持仓
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {holdingsWithDetails.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                            <Package className="h-12 w-12 mb-4" />
                            <p>暂无持仓数据</p>
                            <p className="text-sm mt-1">添加买入交易后将自动显示持仓</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="border-slate-700 hover:bg-slate-700/50">
                                    <TableHead className="text-slate-400">代码/名称</TableHead>
                                    <TableHead className="text-slate-400">类型</TableHead>
                                    <TableHead className="text-slate-400 text-right">持仓数量</TableHead>
                                    <TableHead className="text-slate-400 text-right">现价</TableHead>
                                    <TableHead className="text-slate-400 text-right">成本价</TableHead>
                                    <TableHead className="text-slate-400 text-right">市值</TableHead>
                                    <TableHead className="text-slate-400 text-right">盈亏</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {holdingsWithDetails.map((holding) => (
                                    <TableRow key={holding.id} className="border-slate-700 hover:bg-slate-700/30">
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{holding.asset?.name || holding.assetCode}</div>
                                                <div className="text-sm text-slate-500">{holding.assetCode}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={getTypeColor(holding.asset?.type || '')}>
                                                {holding.asset?.type === 'STOCK' ? '股票' :
                                                    holding.asset?.type === 'FUND' ? '基金' :
                                                        holding.asset?.type === 'BOND' ? '债券' : '-'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-mono">
                                            {parseFloat(holding.totalShares).toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right font-mono">
                                            {formatCurrency(holding.currentPrice)}
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-slate-400">
                                            {formatCurrency(holding.avgCost || 0)}
                                        </TableCell>
                                        <TableCell className="text-right font-mono">
                                            {formatCurrency(holding.marketValue)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className={`font-mono ${holding.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                <div>{holding.pnl >= 0 ? '+' : ''}{formatCurrency(holding.pnl)}</div>
                                                <div className="text-sm">
                                                    {holding.pnlPercent >= 0 ? '+' : ''}{holding.pnlPercent.toFixed(2)}%
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
