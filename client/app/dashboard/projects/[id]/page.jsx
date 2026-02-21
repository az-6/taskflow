'use client'

import { use } from 'react'
import { useProject } from '@/lib/use-projects'
import { usePaymentStatus } from '@/lib/use-payment'
import { useTasks } from '@/lib/use-tasks'
import { KanbanBoard } from '@/components/tasks/kanban-board'
import { MembersPanel } from '@/components/projects/members-panel'
import { ArrowLeft, Users } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export default function ProjectDetailPage({ params }) {
    const { id } = use(params)
    const { data: project, isLoading } = useProject(id)
    const { data: paymentData } = usePaymentStatus()
    const { data: tasks = [] } = useTasks(id)
    const isPro = paymentData?.subscription?.subscriptionTier === 'pro'
    const [showMembers, setShowMembers] = useState(false)

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        )
    }

    if (!project) {
        return (
            <div className="flex h-64 flex-col items-center justify-center gap-3 text-center">
                <p className="font-medium text-muted-foreground">Project not found</p>
                <Link href="/dashboard/projects" className="text-sm text-primary hover:underline">
                    ← Back to Projects
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <Link
                        href="/dashboard/projects"
                        className="mb-2 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" /> Projects
                    </Link>
                    <div className="flex items-center gap-3">
                        <span
                            className="h-4 w-4 rounded-full"
                            style={{ backgroundColor: project.color }}
                        />
                        <h1 className="text-2xl font-bold">{project.name}</h1>
                    </div>
                    {project.description && (
                        <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
                    )}
                </div>

                <button
                    onClick={() => setShowMembers(!showMembers)}
                    className={cn(
                        'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition hover:bg-accent',
                        showMembers && 'bg-accent'
                    )}
                >
                    <Users className="h-4 w-4" />
                    Members ({(project.members?.length || 0) + 1})
                </button>
            </div>

            {/* Members panel */}
            {showMembers && (
                <MembersPanel projectId={id} project={project} />
            )}

            {/* Kanban / List board */}
            <KanbanBoard
                projectId={id}
                isPro={isPro}
                taskCount={tasks.length}
            />
        </div>
    )
}
