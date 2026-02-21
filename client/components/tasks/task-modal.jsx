'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateTask, useUpdateTask } from '@/lib/use-tasks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { X, Calendar, Flag, User } from 'lucide-react'
import { useProjectMembers } from '@/lib/use-projects'

const schema = z.object({
    title: z.string().min(1, 'Task title is required').max(200),
    description: z.string().max(2000).optional(),
    status: z.enum(['todo', 'in_progress', 'done']).default('todo'),
    priority: z.enum(['low', 'medium', 'high']).default('medium'),
    dueDate: z.string().optional(),
    assigneeId: z.string().optional(),
})

const PRIORITY_COLORS = {
    low: 'text-slate-500',
    medium: 'text-amber-500',
    high: 'text-red-500',
}

export function TaskModal({ onClose, projectId, editingTask }) {
    const isEditing = !!editingTask
    const createTask = useCreateTask(projectId)
    const updateTask = useUpdateTask(projectId)
    const { data: members = [] } = useProjectMembers(projectId)

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            title: editingTask?.title || '',
            description: editingTask?.description || '',
            status: editingTask?.status || 'todo',
            priority: editingTask?.priority || 'medium',
            dueDate: editingTask?.dueDate
                ? new Date(editingTask.dueDate).toISOString().split('T')[0]
                : '',
            assigneeId: editingTask?.assigneeId || '',
        },
    })

    const onSubmit = (values) => {
        const payload = {
            ...values,
            dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
            assigneeId: values.assigneeId || null,
        }
        if (isEditing) {
            updateTask.mutate({ id: editingTask.id, ...payload }, { onSuccess: onClose })
        } else {
            createTask.mutate(payload, { onSuccess: onClose })
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl border bg-background p-6 shadow-2xl">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-lg font-bold">
                        {isEditing ? 'Edit Task' : 'Create Task'}
                    </h2>
                    <button onClick={onClose} className="rounded-lg p-1 hover:bg-accent">
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Task Title *</label>
                        <Input placeholder="What needs to be done?" {...register('title')} />
                        {errors.title && (
                            <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">Description</label>
                        <textarea
                            {...register('description')}
                            placeholder="Add more details..."
                            rows={3}
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-sm font-medium">Status</label>
                            <select
                                {...register('status')}
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="todo">To Do</option>
                                <option value="in_progress">In Progress</option>
                                <option value="done">Done</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 flex items-center gap-1 text-sm font-medium">
                                <Flag className="h-3.5 w-3.5" /> Priority
                            </label>
                            <select
                                {...register('priority')}
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 flex items-center gap-1 text-sm font-medium">
                                <Calendar className="h-3.5 w-3.5" /> Due Date
                            </label>
                            <Input type="date" {...register('dueDate')} />
                        </div>

                        <div>
                            <label className="mb-1 flex items-center gap-1 text-sm font-medium">
                                <User className="h-3.5 w-3.5" /> Assignee
                            </label>
                            <select
                                {...register('assigneeId')}
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="">Unassigned</option>
                                {members.map((m) => (
                                    <option key={m.userId} value={m.userId}>
                                        {m.user.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={createTask.isPending || updateTask.isPending}
                        >
                            {createTask.isPending || updateTask.isPending
                                ? 'Saving...'
                                : isEditing ? 'Save Changes' : 'Create Task'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
