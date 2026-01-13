import { getTransactions } from '@/actions/transactions';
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
import { Plus, ArrowUpRight, ArrowDownRight, ArrowLeftRight, TrendingUp, TrendingDown } from 'lucide-react';
import { transTypeLabels, transTypeColors } from '@/lib/validations/transaction';
import { TransactionDialog } from '@/components/transaction-dialog';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export default async function TransactionsPage() {
    const [transactions, accounts] = await Promise.all([
        getTransactions(),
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

    const getAccountName = (id: number | null) => {
        if (!id) return '-';
        const account = accounts.find(a => a.id === id);
        return account?.name || '-';
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'INCOME':
                return <ArrowUpRight className="h-4 w-4 text-green-500" />;
            case 'EXPENSE':
                return <ArrowDownRight className="h-4 w-4 text-red-500" />;
            case 'TRANSFER':
                return <ArrowLeftRight className="h-4 w-4 text-blue-500" />;
            case 'BUY':
                return <TrendingUp className="h-4 w-4 text-orange-500" />;
            case 'SELL':
                return <TrendingDown className="h-4 w-4 text-purple-500" />;
            default:
                return null;
        }
    };

    const getTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            INCOME: 'bg-green-500/20 text-green-400 border-green-500/30',
            EXPENSE: 'bg-red-500/20 text-red-400 border-red-500/30',
            TRANSFER: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            BUY: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
            SELL: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        };
        return colors[type] || 'bg-slate-500/20 text-slate-400';
    };

    return (
        <div className="space-y-6">
            {/* 页面标题 */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">交易记录</h1>
                    <p className="text-slate-400 mt-1">查看和管理您的所有交易</p>
                </div>
                <TransactionDialog accounts={accounts}>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="mr-2 h-4 w-4" />
                        新增交易
                    </Button>
                </TransactionDialog>
            </div>

            {/* 交易列表 */}
            <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                    <CardTitle>交易流水</CardTitle>
                    <CardDescription className="text-slate-400">
                        共 {transactions.length} 笔交易
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="border-slate-700 hover:bg-slate-700/50">
                                <TableHead className="text-slate-400">时间</TableHead>
                                <TableHead className="text-slate-400">类型</TableHead>
                                <TableHead className="text-slate-400">来源账户</TableHead>
                                <TableHead className="text-slate-400">目标账户</TableHead>
                                <TableHead className="text-slate-400 text-right">金额</TableHead>
                                <TableHead className="text-slate-400">备注</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.map((transaction) => (
                                <TableRow key={transaction.id} className="border-slate-700 hover:bg-slate-700/30">
                                    <TableCell className="text-slate-300">
                                        {format(new Date(transaction.transTime), 'yyyy-MM-dd HH:mm', { locale: zhCN })}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {getTypeIcon(transaction.type)}
                                            <Badge className={getTypeColor(transaction.type)}>
                                                {transTypeLabels[transaction.type as keyof typeof transTypeLabels]}
                                            </Badge>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-slate-300">
                                        {getAccountName(transaction.sourceAccountId)}
                                    </TableCell>
                                    <TableCell className="text-slate-300">
                                        {getAccountName(transaction.targetAccountId)}
                                    </TableCell>
                                    <TableCell className={`text-right font-mono ${transaction.type === 'EXPENSE' || transaction.type === 'BUY'
                                            ? 'text-red-400'
                                            : transaction.type === 'INCOME' || transaction.type === 'SELL'
                                                ? 'text-green-400'
                                                : 'text-blue-400'
                                        }`}>
                                        {transaction.type === 'EXPENSE' || transaction.type === 'BUY' ? '-' :
                                            transaction.type === 'INCOME' || transaction.type === 'SELL' ? '+' : ''}
                                        {formatCurrency(transaction.amount)}
                                    </TableCell>
                                    <TableCell className="text-slate-400 max-w-[200px] truncate">
                                        {transaction.remark || '-'}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {transactions.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-slate-500 py-8">
                                        暂无交易记录
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
