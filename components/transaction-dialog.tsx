'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { simpleTransactionSchema, transTypeLabels, type SimpleTransaction, type TransType } from '@/lib/validations/transaction';
import { createTransaction } from '@/actions/transactions';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { Account } from '@/db/schema';

interface TransactionDialogProps {
    children: React.ReactNode;
    accounts: Account[];
}

export function TransactionDialog({ children, accounts }: TransactionDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [activeType, setActiveType] = useState<TransType>('EXPENSE');
    const router = useRouter();

    const form = useForm<SimpleTransaction>({
        resolver: zodResolver(simpleTransactionSchema),
        defaultValues: {
            transTime: new Date(),
            type: 'EXPENSE',
            sourceAccountId: null,
            targetAccountId: null,
            amount: '',
            remark: '',
        },
    });

    const handleTypeChange = (type: TransType) => {
        setActiveType(type);
        form.setValue('type', type);
        // 重置账户选择
        form.setValue('sourceAccountId', null);
        form.setValue('targetAccountId', null);
    };

    async function onSubmit(data: SimpleTransaction) {
        setLoading(true);
        try {
            const result = await createTransaction({
                ...data,
                transTime: new Date(),
                type: activeType,
            });
            if (result.success) {
                setOpen(false);
                form.reset();
                router.refresh();
            }
        } catch (error) {
            console.error('创建交易失败:', error);
        } finally {
            setLoading(false);
        }
    }

    const cashAccounts = accounts.filter(a => a.type !== 'LIABILITY');

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="bg-slate-800 border-slate-700 text-white sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>新增交易</DialogTitle>
                    <DialogDescription className="text-slate-400">
                        记录一笔新的交易
                    </DialogDescription>
                </DialogHeader>

                <Tabs value={activeType} onValueChange={(v) => handleTypeChange(v as TransType)}>
                    <TabsList className="grid w-full grid-cols-3 bg-slate-900">
                        <TabsTrigger value="EXPENSE" className="data-[state=active]:bg-red-600">
                            支出
                        </TabsTrigger>
                        <TabsTrigger value="INCOME" className="data-[state=active]:bg-green-600">
                            收入
                        </TabsTrigger>
                        <TabsTrigger value="TRANSFER" className="data-[state=active]:bg-blue-600">
                            转账
                        </TabsTrigger>
                    </TabsList>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                            {/* 支出 */}
                            <TabsContent value="EXPENSE" className="space-y-4 mt-0">
                                <FormField
                                    control={form.control}
                                    name="sourceAccountId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>付款账户</FormLabel>
                                            <Select
                                                onValueChange={(v) => field.onChange(parseInt(v))}
                                                value={field.value?.toString()}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="bg-slate-900 border-slate-600">
                                                        <SelectValue placeholder="选择付款账户" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="bg-slate-800 border-slate-700">
                                                    {cashAccounts.map((account) => (
                                                        <SelectItem
                                                            key={account.id}
                                                            value={account.id.toString()}
                                                            className="text-white hover:bg-slate-700"
                                                        >
                                                            {account.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TabsContent>

                            {/* 收入 */}
                            <TabsContent value="INCOME" className="space-y-4 mt-0">
                                <FormField
                                    control={form.control}
                                    name="targetAccountId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>收款账户</FormLabel>
                                            <Select
                                                onValueChange={(v) => field.onChange(parseInt(v))}
                                                value={field.value?.toString()}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="bg-slate-900 border-slate-600">
                                                        <SelectValue placeholder="选择收款账户" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="bg-slate-800 border-slate-700">
                                                    {cashAccounts.map((account) => (
                                                        <SelectItem
                                                            key={account.id}
                                                            value={account.id.toString()}
                                                            className="text-white hover:bg-slate-700"
                                                        >
                                                            {account.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TabsContent>

                            {/* 转账 */}
                            <TabsContent value="TRANSFER" className="space-y-4 mt-0">
                                <FormField
                                    control={form.control}
                                    name="sourceAccountId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>转出账户</FormLabel>
                                            <Select
                                                onValueChange={(v) => field.onChange(parseInt(v))}
                                                value={field.value?.toString()}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="bg-slate-900 border-slate-600">
                                                        <SelectValue placeholder="选择转出账户" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="bg-slate-800 border-slate-700">
                                                    {cashAccounts.map((account) => (
                                                        <SelectItem
                                                            key={account.id}
                                                            value={account.id.toString()}
                                                            className="text-white hover:bg-slate-700"
                                                        >
                                                            {account.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="targetAccountId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>转入账户</FormLabel>
                                            <Select
                                                onValueChange={(v) => field.onChange(parseInt(v))}
                                                value={field.value?.toString()}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="bg-slate-900 border-slate-600">
                                                        <SelectValue placeholder="选择转入账户" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="bg-slate-800 border-slate-700">
                                                    {cashAccounts.map((account) => (
                                                        <SelectItem
                                                            key={account.id}
                                                            value={account.id.toString()}
                                                            className="text-white hover:bg-slate-700"
                                                        >
                                                            {account.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TabsContent>

                            {/* 通用字段 */}
                            <FormField
                                control={form.control}
                                name="amount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>金额</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                placeholder="0.00"
                                                className="bg-slate-900 border-slate-600 text-lg font-mono"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="remark"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>备注</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="添加备注（可选）"
                                                className="bg-slate-900 border-slate-600"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setOpen(false)}
                                    className="border-slate-600 text-slate-300 hover:bg-slate-700"
                                >
                                    取消
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className={
                                        activeType === 'EXPENSE' ? 'bg-red-600 hover:bg-red-700' :
                                            activeType === 'INCOME' ? 'bg-green-600 hover:bg-green-700' :
                                                'bg-blue-600 hover:bg-blue-700'
                                    }
                                >
                                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    保存
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
