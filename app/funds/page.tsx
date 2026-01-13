import { getFundHoldings, getFundHoldingSummary } from '@/actions/fund-holdings';
import { getAccounts } from '@/actions/accounts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import { Plus, TrendingUp, TrendingDown, Upload, Wallet } from 'lucide-react';
import { ImportDialog } from '@/components/import-dialog';

export default async function FundsPage() {
    const [holdings, summary, accounts] = await Promise.all([
        getFundHoldings(),
        getFundHoldingSummary(),
        getAccounts(),
    ]);

    const formatCurrency = (value: string | number) => {
        const num = typeof value === 'string' ? parseFloat(value) : value;
        return new Intl.NumberFormat('zh-CN', {
            style: 'currency',
            currency: 'CNY',
            minimumFractionDigits: 2,
        }).format(num);
    };

    return (
        <div className="space-y-6">
            {/* 页面标题 */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">基金持仓</h1>
                    <p className="text-slate-400 mt-1">管理各账户下的基金持仓明细</p>
                </div>
                <div className="flex gap-2">
                    {accounts.length > 0 && (
                        <ImportDialog accountId={accounts[0].id} accounts={accounts}>
                            <Button className="bg-blue-600 hover:bg-blue-700">
                                <Upload className="mr-2 h-4 w-4" />
                                导入 CSV
                            </Button>
                        </ImportDialog>
                    )}
                </div>
            </div>

            {/* 汇总卡片 */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">持仓数量</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.count}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">持仓总额</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summary.totalAmount)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">总成本</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-300">{formatCurrency(summary.totalCost)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">总盈亏</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold flex items-center gap-2 ${summary.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {summary.totalPnl >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                            {formatCurrency(summary.totalPnl)}
                            <span className="text-sm">({summary.pnlPercent}%)</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* 持仓列表 */}
            <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                    <CardTitle>持仓明细</CardTitle>
                    <CardDescription className="text-slate-400">
                        共 {holdings.length} 只基金
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {holdings.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                            <Wallet className="h-12 w-12 mb-4" />
                            <p>暂无基金持仓</p>
                            <p className="text-sm mt-1">点击"导入 CSV"按钮导入持仓数据</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="border-slate-700 hover:bg-slate-700/50">
                                    <TableHead className="text-slate-400">账户</TableHead>
                                    <TableHead className="text-slate-400">代码</TableHead>
                                    <TableHead className="text-slate-400">名称</TableHead>
                                    <TableHead className="text-slate-400 text-right">金额</TableHead>
                                    <TableHead className="text-slate-400 text-right">成本</TableHead>
                                    <TableHead className="text-slate-400 text-right">盈亏</TableHead>
                                    <TableHead className="text-slate-400">建议</TableHead>
                                    <TableHead className="text-slate-400">板块</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {holdings.map((holding) => {
                                    const pnlValue = parseFloat(holding.pnl || '0');
                                    const isProfit = pnlValue >= 0;

                                    return (
                                        <TableRow key={holding.id} className="border-slate-700 hover:bg-slate-700/30">
                                            <TableCell>
                                                <Badge variant="outline" className="border-slate-600 text-slate-300">
                                                    {holding.account?.name || '-'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="font-mono text-slate-400">
                                                {holding.fundCode}
                                            </TableCell>
                                            <TableCell className="font-medium">{holding.fundName}</TableCell>
                                            <TableCell className="text-right font-mono">
                                                {formatCurrency(holding.amount)}
                                            </TableCell>
                                            <TableCell className="text-right font-mono text-slate-400">
                                                {formatCurrency(holding.cost || '0')}
                                            </TableCell>
                                            <TableCell className={`text-right font-mono ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
                                                {isProfit ? '+' : ''}{formatCurrency(pnlValue)}
                                                {holding.pnlPercent && (
                                                    <span className="text-xs ml-1">({isProfit ? '+' : ''}{holding.pnlPercent}%)</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {holding.suggestion && (
                                                    <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                                                        {holding.suggestion}
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {holding.sector && (
                                                    <Badge variant="outline" className="border-slate-600 text-slate-400">
                                                        {holding.sector}
                                                    </Badge>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
