'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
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
import { Label } from '@/components/ui/label';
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
import { insertAccountSchema, accountTypeLabels } from '@/lib/validations/account';
import { createAccount } from '@/actions/accounts';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface AccountDialogProps {
    children: React.ReactNode;
}

export function AccountDialog({ children }: AccountDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const form = useForm({
        resolver: zodResolver(insertAccountSchema),
        defaultValues: {
            name: '',
            type: 'CASH' as const,
            balance: '0',
        },
    });

    async function onSubmit(data: z.infer<typeof insertAccountSchema>) {
        setLoading(true);
        try {
            const result = await createAccount(data);
            if (result.success) {
                setOpen(false);
                form.reset();
                router.refresh();
            }
        } catch (error) {
            console.error('创建账户失败:', error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="bg-slate-800 border-slate-700 text-white sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>新增账户</DialogTitle>
                    <DialogDescription className="text-slate-400">
                        创建一个新的资金账户来追踪您的资产
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>账户名称</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="例如：工商银行储蓄卡"
                                            className="bg-slate-900 border-slate-600"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>账户类型</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="bg-slate-900 border-slate-600">
                                                <SelectValue placeholder="选择账户类型" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="bg-slate-800 border-slate-700">
                                            {Object.entries(accountTypeLabels).map(([value, label]) => (
                                                <SelectItem key={value} value={value} className="text-white hover:bg-slate-700">
                                                    {label}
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
                            name="balance"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>初始余额</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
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
                            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                创建
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
