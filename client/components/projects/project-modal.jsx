'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateProject, useUpdateProject } from '@/lib/use-projects'
import { useProjectStore } from '@/store/use-project-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { X } from 'lucide-react'

const COLORS = [
    '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
    '#f97316', '#eab308', '#22c55e', '#06b6d4',
]

const schema = z.object({
    name: z.string().min(1, 'Project name is required').max(100),
    description: z.string().max(500).optional(),
    color: z.string().default('#6366f1'),
})

export function ProjectModal({ onClose, editingProject }) {
    const createProject = useCreateProject()
    const updateProject = useUpdateProject(editingProject?.id)
    const isEditing = !!editingProject

    const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            name: editingProject?.name || '',
            description: editingProject?.description || '',
            color: editingProject?.color || '#6366f1',
        },
    })

    const selectedColor = watch('color')

    const onSubmit = (values) => {
        const mutation = isEditing ? updateProject : createProject
        mutation.mutate(values, { onSuccess: onClose })
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-2xl">
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-lg font-bold">
                        {isEditing ? 'Edit Project' : 'Create Project'}
                    </h2>
                    <button onClick={onClose} className="rounded-lg p-1 hover:bg-accent">
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Project Name *</label>
                        <Input placeholder="My awesome project" {...register('name')} />
                        {errors.name && (
                            <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">Description</label>
                        <textarea
                            {...register('description')}
                            placeholder="What is this project about?"
                            rows={3}
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">Color</label>
                        <div className="flex gap-2 flex-wrap">
                            {COLORS.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setValue('color', color)}
                                    className="h-7 w-7 rounded-full transition hover:scale-110 focus:outline-none"
                                    style={{
                                        backgroundColor: color,
                                        ring: selectedColor === color ? `2px solid ${color}` : 'none',
                                        outline: selectedColor === color ? `2px solid ${color}` : 'none',
                                        outlineOffset: '2px',
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={createProject.isPending || updateProject.isPending}
                        >
                            {createProject.isPending || updateProject.isPending
                                ? 'Saving...'
                                : isEditing
                                ? 'Save Changes'
                                : 'Create Project'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
