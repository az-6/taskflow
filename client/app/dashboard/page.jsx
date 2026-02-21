'use client'

import { useProjects } from '@/lib/use-projects'
import { useTasks } from '@/lib/use-tasks'
import { usePaymentStatus } from '@/lib/use-payment'
import { CheckCircle, Clock, AlertTriangle, FolderKanban, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { ProBadge } from '@/components/shared/pro-badge'

function StatsCard({ label, value, icon: Icon, color }) {
    return (
        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${color}`}>
                <Icon className="h-5 w-5 text-white" />
            </div>
            <div>
                <p className="text-2xl font-bold tabular-nums">{value}</p>
                <p className="text-sm text-muted-foreground">{label}</p>
            </div>
        </div>
    )
}

export default function DashboardPage() {
    const { data: projects = [], isLoading: loadingProjects } = useProjects()
    const { data: paymentData } = usePaymentStatus()
    const isPro = paymentData?.subscription?.subscriptionTier === 'pro'

    // Aggregate stats across all tasks
    const allTasks = projects.flatMap((p) => []) // tasks load per project

    const totalProjects = projects.length
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (loadingProjects) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Welcome back! Here&apos;s an overview of your projects.
                    </p>
                </div>
                {isPro && <ProBadge className="text-sm px-3 py-1" />}
            </div>

            {/* Stats cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    label="Total Projects"
                    value={totalProjects}
                    icon={FolderKanban}
                    color="bg-violet-500"
                />
                <StatsCard
                    label="Active Projects"
                    value={projects.filter((p) => !p.isArchived).length}
                    icon={TrendingUp}
                    color="bg-blue-500"
                />
                <StatsCard
                    label="Total Tasks"
                    value={projects.reduce((acc, p) => acc + (p._count?.tasks || 0), 0)}
                    icon={CheckCircle}
                    color="bg-emerald-500"
                />
                <StatsCard
                    label="Subscription"
                    value={isPro ? 'Pro' : 'Free'}
                    icon={Clock}
                    color={isPro ? 'bg-amber-500' : 'bg-slate-400'}
                />
            </div>

            {/* Recent Projects */}
            <div>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Recent Projects</h2>
                    <Link
                        href="/dashboard/projects"
                        className="text-sm text-primary hover:underline"
                    >
                        View all
                    </Link>
                </div>

                {projects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
                        <FolderKanban className="mb-3 h-10 w-10 text-muted-foreground/50" />
                        <p className="font-medium text-muted-foreground">No projects yet</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Create your first project to get started.
                        </p>
                        <Link
                            href="/dashboard/projects"
                            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                        >
                            Create Project
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.slice(0, 6).map((project) => (
                            <Link
                                key={project.id}
                                href={`/dashboard/projects/${project.id}`}
                                className="group flex flex-col gap-2 rounded-xl border bg-card p-4 shadow-sm transition hover:border-primary/40 hover:shadow-md"
                            >
                                <div className="flex items-center gap-2">
                                    <span
                                        className="h-3 w-3 rounded-full"
                                        style={{ backgroundColor: project.color }}
                                    />
                                    <span className="font-medium group-hover:text-primary">
                                        {project.name}
                                    </span>
                                </div>
                                {project.description && (
                                    <p className="line-clamp-2 text-sm text-muted-foreground">
                                        {project.description}
                                    </p>
                                )}
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                    <span>{project._count?.tasks || 0} tasks</span>
                                    <span>·</span>
                                    <span>{project.members?.length || 0} members</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
