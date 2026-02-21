'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    FolderKanban,
    Settings,
    LogOut,
    ChevronRight,
    Menu,
    X,
    Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { authClient } from '@/lib/auth-client'
import { ProBadge } from '@/components/shared/pro-badge'
import { useUIStore } from '@/store/use-ui-store'
import { usePaymentStatus } from '@/lib/use-payment'
import { useRouter } from 'next/navigation'

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/projects', label: 'Projects', icon: FolderKanban },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export function DashboardSidebar({ user }) {
    const pathname = usePathname()
    const router = useRouter()
    const { sidebarOpen, toggleSidebar, closeSidebar } = useUIStore()
    const { data: paymentData } = usePaymentStatus()
    const isPro = paymentData?.subscription?.subscriptionTier === 'pro'

    const handleLogout = async () => {
        await authClient.signOut()
        router.push('/login')
    }

    const NavLink = ({ item }) => {
        const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href)
        return (
            <Link
                href={item.href}
                onClick={closeSidebar}
                className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                    isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
            >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
                {isActive && <ChevronRight className="ml-auto h-3 w-3" />}
            </Link>
        )
    }

    const SidebarContent = () => (
        <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex items-center gap-2.5 border-b px-4 py-5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                    <FolderKanban className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="text-base font-bold tracking-tight">TaskFlow</span>
            </div>

            {/* Nav */}
            <nav className="flex-1 space-y-1 px-3 py-4">
                {navItems.map((item) => (
                    <NavLink key={item.href} item={item} />
                ))}
            </nav>

            {/* Upgrade CTA (Free users only) */}
            {!isPro && (
                <div className="mx-3 mb-3 rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-purple-50 p-4 dark:border-violet-800/30 dark:from-violet-950/40 dark:to-purple-950/40">
                    <Zap className="mb-2 h-5 w-5 text-violet-500" />
                    <p className="text-xs font-semibold text-violet-900 dark:text-violet-200">
                        Upgrade to Pro
                    </p>
                    <p className="mt-0.5 text-[11px] text-violet-600 dark:text-violet-400">
                        Unlimited projects & tasks
                    </p>
                    <Link
                        href="/pricing"
                        className="mt-2.5 flex w-full items-center justify-center rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-700"
                    >
                        View Plans
                    </Link>
                </div>
            )}

            {/* User info */}
            <div className="border-t px-3 py-3">
                <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                            {user?.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                                {user?.name}
                                {isPro && <ProBadge />}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="shrink-0 rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                        title="Logout"
                    >
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    )

    return (
        <>
            {/* Mobile toggle */}
            <button
                onClick={toggleSidebar}
                className="fixed left-4 top-4 z-50 flex h-9 w-9 items-center justify-center rounded-lg border bg-background shadow-sm lg:hidden"
            >
                {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={closeSidebar}
                />
            )}

            {/* Mobile sidebar */}
            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-40 w-64 border-r bg-background shadow-xl transition-transform duration-300 lg:hidden',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                )}
            >
                <SidebarContent />
            </aside>

            {/* Desktop sidebar */}
            <aside className="hidden w-64 shrink-0 border-r bg-background lg:flex lg:flex-col">
                <SidebarContent />
            </aside>
        </>
    )
}
