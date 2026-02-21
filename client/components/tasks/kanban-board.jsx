'use client'

import { useState } from 'react'
import { useTasks, useUpdateTask, useDeleteTask } from '@/lib/use-tasks'
import { usePaymentStatus } from '@/lib/use-payment'
import { useTaskStore } from '@/store/use-task-store'
import { useProjectStore } from '@/store/use-project-store'
import { UpgradeBanner } from '@/components/shared/upgrade-banner'
import { TaskModal } from '@/components/tasks/task-modal'
import { Button } from '@/components/ui/button'
import {
    Plus, Kanban, List, Calendar, CheckCircle,
    Circle, Clock, Edit2, Trash2, GripVertical
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    useDraggable,
    useDroppable,
} from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'

const COLUMNS = [
    { id: 'todo', label: 'To Do', icon: Circle, color: 'bg-slate-100 dark:bg-slate-800' },
    { id: 'in_progress', label: 'In Progress', icon: Clock, color: 'bg-blue-50 dark:bg-blue-950/30' },
    { id: 'done', label: 'Done', icon: CheckCircle, color: 'bg-emerald-50 dark:bg-emerald-950/30' },
]

const PRIORITY_BADGE = {
    low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    medium: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
    high: 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400',
}

const FREE_TASK_LIMIT = 10

// Draggable Task Card
function TaskCard({ task, onEdit, onDelete, updateTask, isPro, isOverlay }) {
    const isOverdue = task.dueDate && !['done'].includes(task.status) && new Date(task.dueDate) < new Date()

    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: task.id,
        data: task,
        disabled: !isPro // Drag & drop is a Pro feature
    })

    const style = transform ? {
        transform: CSS.Translate.toString(transform),
        zIndex: isDragging ? 50 : undefined,
        opacity: isDragging ? 0.3 : 1
    } : undefined

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                "group relative rounded-lg border bg-background p-3 shadow-sm transition hover:shadow-md",
                isOverlay && "rotate-2 scale-105 shadow-xl cursor-grabbing ring-2 ring-primary border-primary",
                !isPro && "cursor-default"
            )}
        >
            <div className="flex items-start gap-2">
                {isPro && (
                    <div 
                        {...attributes} 
                        {...listeners} 
                        className="mt-0.5 cursor-grab shrink-0 text-muted-foreground/30 hover:text-muted-foreground transition active:cursor-grabbing"
                    >
                        <GripVertical className="h-4 w-4" />
                    </div>
                )}
                
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium leading-snug">{task.title}</p>
                        <div className="flex shrink-0 gap-1 opacity-0 transition group-hover:opacity-100">
                            <button onClick={() => onEdit(task)} className="rounded p-0.5 hover:bg-accent">
                                <Edit2 className="h-3 w-3 text-muted-foreground" />
                            </button>
                            <button onClick={() => onDelete(task.id)} className="rounded p-0.5 hover:bg-destructive/10">
                                <Trash2 className="h-3 w-3 text-destructive" />
                            </button>
                        </div>
                    </div>

                    {task.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-medium', PRIORITY_BADGE[task.priority])}>
                            {task.priority}
                        </span>
                        {task.dueDate && (
                            <span className={cn('flex items-center gap-1 text-[10px]', isOverdue ? 'text-red-500 font-medium' : 'text-muted-foreground')}>
                                <Calendar className="h-2.5 w-2.5" />
                                {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                        )}
                        {task.subtasks?.length > 0 && (
                            <span className="text-[10px] text-muted-foreground">
                                {task.subtasks.filter((s) => s.isCompleted).length}/{task.subtasks.length} subtasks
                            </span>
                        )}
                        {task.assignee && (
                            <span className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[9px] font-bold text-primary">
                                {task.assignee.name?.[0]?.toUpperCase()}
                            </span>
                        )}
                    </div>

                    {/* Quick status change - still available for free users */}
                    {!isDragging && !isOverlay && (
                        <div className="mt-2 flex gap-1 border-t pt-2">
                            {COLUMNS.map((col) => (
                                <button
                                    key={col.id}
                                    onClick={() => updateTask.mutate({ id: task.id, status: col.id })}
                                    className={cn(
                                        'flex-1 rounded text-[10px] py-0.5 transition',
                                        task.status === col.id
                                            ? 'bg-primary text-primary-foreground font-medium'
                                            : 'hover:bg-accent text-muted-foreground'
                                    )}
                                >
                                    {col.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

// Droppable Column
function KanbanColumn({ col, tasks, onEdit, onDelete, updateTask, isPro }) {
    const { setNodeRef, isOver } = useDroppable({
        id: col.id,
    })

    return (
        <div 
            ref={setNodeRef} 
            className={cn(
                'rounded-xl p-3 transition-colors', 
                col.color,
                isOver && 'ring-2 ring-primary ring-inset bg-muted/50'
            )}
        >
            <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <col.icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-semibold">{col.label}</span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                        {tasks.length}
                    </span>
                </div>
            </div>
            <div className="space-y-2.5 min-h-[150px]">
                {tasks.map((task) => (
                    <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        updateTask={updateTask}
                        isPro={isPro}
                    />
                ))}
                {tasks.length === 0 && (
                    <div className="flex h-16 items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">
                        Drop here
                    </div>
                )}
            </div>
        </div>
    )
}

export function KanbanBoard({ projectId, isPro, taskCount }) {
    const { data: tasks = [], isLoading } = useTasks(projectId)
    const updateTask = useUpdateTask(projectId)
    const deleteMutation = useDeleteTask(projectId)
    const { taskModalOpen, editingTask, openTaskModal, openEditTaskModal, closeTaskModal } = useTaskStore()
    const { viewMode, setViewMode } = useProjectStore()
    const atLimit = !isPro && taskCount >= FREE_TASK_LIMIT

    const [activeId, setActiveId] = useState(null)
    const activeTask = activeId ? tasks.find(t => t.id === activeId) : null

    // Sensors distinguish between clicks (for buttons) and drags
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // Requires 5px movement before drag starts
            },
        }),
        useSensor(KeyboardSensor)
    )

    const handleDelete = (id) => {
        if (!confirm('Delete this task?')) return
        deleteMutation.mutate(id)
    }

    const handleDragStart = (event) => {
        setActiveId(event.active.id)
    }

    const handleDragEnd = (event) => {
        const { active, over } = event
        setActiveId(null)
        
        if (!over) return
        
        const taskId = active.id
        const newStatus = over.id
        
        const task = tasks.find(t => t.id === taskId)
        if (task && task.status !== newStatus) {
            // Optimistic update using the mutation
            updateTask.mutate({ id: taskId, status: newStatus })
        }
    }

    if (isLoading) {
        return <div className="flex h-40 items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
    }

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                    <button
                        onClick={() => setViewMode('kanban')}
                        className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm', viewMode === 'kanban' ? 'bg-primary text-primary-foreground' : 'hover:bg-accent text-muted-foreground')}
                    >
                        <Kanban className="h-3.5 w-3.5" /> Kanban
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm', viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'hover:bg-accent text-muted-foreground')}
                    >
                        <List className="h-3.5 w-3.5" /> List
                    </button>
                </div>
                <Button
                    size="sm"
                    onClick={() => openTaskModal(projectId)}
                    disabled={atLimit}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" /> Add Task
                </Button>
            </div>

            {atLimit && (
                <UpgradeBanner message={`You've reached the ${FREE_TASK_LIMIT}-task limit for this project.`} />
            )}

            {/* Kanban view */}
            {viewMode === 'kanban' && (
                <DndContext 
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                >
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {COLUMNS.map((col) => {
                            const colTasks = tasks.filter((t) => t.status === col.id)
                            return (
                                <KanbanColumn 
                                    key={col.id} 
                                    col={col} 
                                    tasks={colTasks} 
                                    onEdit={openEditTaskModal}
                                    onDelete={handleDelete}
                                    updateTask={updateTask}
                                    isPro={isPro}
                                />
                            )
                        })}
                    </div>
                    
                    <DragOverlay>
                        {activeTask ? (
                            <TaskCard 
                                task={activeTask} 
                                onEdit={() => {}} 
                                onDelete={() => {}} 
                                updateTask={() => {}} 
                                isPro={isPro}
                                isOverlay={true}
                            />
                        ) : null}
                    </DragOverlay>
                </DndContext>
            )}

            {/* List view */}
            {viewMode === 'list' && (
                <div className="rounded-xl border overflow-hidden">
                    {tasks.length === 0 ? (
                        <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">No tasks yet</div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/50">
                                    <th className="px-4 py-2 text-left font-medium">Task</th>
                                    <th className="px-4 py-2 text-left font-medium">Status</th>
                                    <th className="px-4 py-2 text-left font-medium">Priority</th>
                                    <th className="px-4 py-2 text-left font-medium">Due</th>
                                    <th className="px-4 py-2 text-left font-medium">Assignee</th>
                                    <th className="w-16" />
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map((task) => (
                                    <tr key={task.id} className="border-b last:border-0 hover:bg-muted/30">
                                        <td className="px-4 py-3 font-medium">{task.title}</td>
                                        <td className="px-4 py-3">
                                            <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                                                {task.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', PRIORITY_BADGE[task.priority])}>
                                                {task.priority}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-muted-foreground">
                                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-muted-foreground">
                                            {task.assignee?.name || '—'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-1">
                                                <button onClick={() => openEditTaskModal(task)} className="p-1 hover:bg-accent rounded">
                                                    <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                                                </button>
                                                <button onClick={() => handleDelete(task.id)} className="p-1 hover:bg-destructive/10 rounded">
                                                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* Task modal */}
            {taskModalOpen && (
                <TaskModal
                    onClose={closeTaskModal}
                    projectId={projectId}
                    editingTask={editingTask}
                />
            )}
        </div>
    )
}
