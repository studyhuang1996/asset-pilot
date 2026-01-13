'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    Wallet,
    ArrowLeftRight,
    TrendingUp,
    Settings,
    ChevronLeft,
    ChevronRight,
    Shield
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const navItems = [
    { href: '/', label: '仪表盘', icon: LayoutDashboard },
    { href: '/accounts', label: '账户管理', icon: Wallet },
    { href: '/funds', label: '基金持仓', icon: TrendingUp },
    { href: '/insurance', label: '保险管理', icon: Shield },
    { href: '/transactions', label: '交易记录', icon: ArrowLeftRight },
    { href: '/holdings', label: '股票持仓', icon: TrendingUp },
    { href: '/settings', label: '设置', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside
            className={cn(
                'fixed left-0 top-0 z-40 h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white transition-all duration-300',
                collapsed ? 'w-16' : 'w-64'
            )}
        >
            {/* Logo */}
            <div className="flex h-16 items-center justify-between border-b border-slate-700 px-4">
                {!collapsed && (
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        AssetPilot
                    </h1>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCollapsed(!collapsed)}
                    className="text-slate-400 hover:text-white hover:bg-slate-700"
                >
                    {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </Button>
            </div>

            {/* Navigation */}
            <nav className="mt-6 px-2">
                <ul className="space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={cn(
                                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                                        isActive
                                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                            : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                                    )}
                                >
                                    <Icon size={20} />
                                    {!collapsed && <span>{item.label}</span>}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* Footer */}
            {!collapsed && (
                <div className="absolute bottom-4 left-4 right-4">
                    <div className="rounded-lg bg-slate-700/50 p-3">
                        <p className="text-xs text-slate-400">MVP Version</p>
                        <p className="text-sm text-slate-300">v0.1.0</p>
                    </div>
                </div>
            )}
        </aside>
    );
}
