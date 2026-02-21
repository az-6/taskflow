'use client'

import { useState } from 'react'
import { useProjects, useCreateProject, useDeleteProject, useUpdateProject } from '@/lib/use-projects'
import { usePaymentStatus } from '@/lib/use-payment'
import { useProjectStore } from '@/store/use-project-store'
import { UpgradeBanner } from '@/components/shared/upgrade-banner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, FolderKanban, Trash2, Edit2, Users, ExternalLink, Archive } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { ProjectModal } from '@/components/projects/project-modal'

const FREE_PROJECT_LIMIT = 3

const COLOR_SWATCHES = [
    '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
    '#f97316', '#eab308', '#22c55e', '#06b6d4',
]

export default function ProjectsPage() {
    const { data: projects = [], isLoading } = useProjects()
    const { data: paymentData } = usePaymentStatus()
    const { openProjectModal, projectModalOpen, closeProjectModal, editingProject, openEditProjectModal } = useProjectStore()
    const deleteProject = useDeleteProject()
    const isPro = paymentData?.subscription?.subscriptionTier === 'pro'
    const atLimit = !isPro && projects.length >= FREE_PROJECT_LIMIT
    const [search, setSearch] = useState('')

    const filtered = projects.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
    )

    const handleDelete = (e, id) => {
        e.preventDefault()
        if (!confirm('Delete this project and all its tasks?')) return
        deleteProject.mutate(id)
    }

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
                    <p className="text-sm text-muted-foreground">
                        {isPro ? 'Unlimited projects' : `${projects.length} / ${FREE_PROJECT_LIMIT} projects used`}
                    </p>
                </div>
                <Button
                    onClick={openProjectModal}
                    disabled={atLimit}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    New Project
                </Button>
            </div>

            {/* Upgrade banner if at limit */}
            {atLimit && (
                <UpgradeBanner
                    message={`You've reached the ${FREE_PROJECT_LIMIT}-project limit on the Free plan.`}
                />
            )}

            {/* Search */}
            <Input
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-sm"
            />

            {/* Project grid */}
            {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
                    <FolderKanban className="mb-3 h-12 w-12 text-muted-foreground/40" />
                    <p className="font-medium text-muted-foreground">
                        {search ? 'No projects match your search' : 'No projects yet'}
                    </p>
                    {!search && (
                        <Button onClick={openProjectModal} disabled={atLimit} className="mt-4 gap-2" size="sm">
                            <Plus className="h-4 w-4" />
                            Create your first project
                        </Button>
                    )}
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((project) => (
                        <Link
                            key={project.id}
                            href={`/dashboard/projects/${project.id}`}
                            className="group relative flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md"
                        >
                            {/* Color + Name */}
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                        className="h-4 w-4 shrink-0 rounded-full"
                                        style={{ backgroundColor: project.color }}
                                    />
                                    <span className="truncate font-semibold group-hover:text-primary">
                                        {project.name}
                                    </span>
                                </div>
                                {/* Actions */}
                                <div
                                    className="flex shrink-0 gap-1 opacity-0 transition group-hover:opacity-100"
                                    onClick={(e) => e.preventDefault()}
                                >
                                    <button
                                        onClick={(e) => { e.preventDefault(); openEditProjectModal(project) }}
                                        className="rounded p-1 hover:bg-accent"
                                        title="Edit"
                                    >
                                        <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                                    </button>
                                    <button
                                        onClick={(e) => handleDelete(e, project.id)}
                                        className="rounded p-1 hover:bg-destructive/10"
                                        title="Delete"
                                    >
                                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                    </button>
                                </div>
                            </div>

                            {/* Description */}
                            {project.description && (
                                <p className="line-clamp-2 text-sm text-muted-foreground">
                                    {project.description}
                                </p>
                            )}

                            {/* Footer */}
                            <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <span>{project._count?.tasks || 0} tasks</span>
                                    <span>·</span>
                                    <span className="flex items-center gap-1">
                                        <Users className="h-3 w-3" />
                                        {(project.members?.length || 0) + 1}
                                    </span>
                                </div>
                                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Project modal */}
            {projectModalOpen && (
                <ProjectModal
                    onClose={closeProjectModal}
                    editingProject={editingProject}
                />
            )}
        </div>
    )
}
