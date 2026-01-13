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
import { insertGroupSchema, groupTypeLabels, type GroupType } from '@/lib/validations/group';
import { createGroup } from '@/actions/groups';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { Account } from '@/db/schema';

interface GroupDialogProps {
    children: React.ReactNode;
    accounts: Account[];
}

export function GroupDialog({ children, accounts }: GroupDialogProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const form = useForm({
        resolver: zodResolver(insertGroupSchema),
        defaultValues: {
            name: '',
            accountId: 0,
            groupType: 'FUND' as const,
            balance: '0',
        },
    });

    async function onSubmit(data: z.infer<typeof insertGroupSchema>) {
        setLoading(true);
        try {
            const result = await createGroup(data);
            if (result.success) {
                setOpen(false);
                form.reset();
                router.refresh();
            }
        } catch (error) {
            console.error('创建分组失败:', error);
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
                    <DialogTitle>新增分组</DialogTitle>
                    <DialogDescription className="text-slate-400">
                        在账户下创建新的分组
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="accountId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>所属账户</FormLabel>
                                    <Select
                                        onValueChange={(v) => field.onChange(parseInt(v))}
                                        value={field.value?.toString()}
                                    >
                                        <FormControl>
                                            <SelectTrigger className="bg-slate-900 border-slate-600">
                                                <SelectValue placeholder="选择账户" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="bg-slate-800 border-slate-700">
                                            {accounts.map((account) => (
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
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>分组名称</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="例如：基金、黄金、余额宝"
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
                            name="groupType"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>分组类型</FormLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        value={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger className="bg-slate-900 border-slate-600">
                                                <SelectValue placeholder="选择类型" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="bg-slate-800 border-slate-700">
                                            {(Object.keys(groupTypeLabels) as GroupType[]).map((type) => (
                                                <SelectItem
                                                    key={type}
                                                    value={type}
                                                    className="text-white hover:bg-slate-700"
                                                >
                                                    {groupTypeLabels[type]}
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
                                            className="bg-slate-900 border-slate-600 font-mono"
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
                                className="bg-blue-600 hover:bg-blue-700"
                            >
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
