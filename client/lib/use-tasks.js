import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import { toast } from 'sonner'

export const taskKeys = {
    byProject: (projectId) => ['tasks', projectId],
    detail: (id) => ['task', id],
}

/** Fetch all tasks for a project */
export const useTasks = (projectId) =>
    useQuery({
        queryKey: taskKeys.byProject(projectId),
        queryFn: async () => {
            const { data } = await api.get(`/projects/${projectId}/tasks`)
            return data.data
        },
        enabled: !!projectId,
    })

/** Create task */
export const useCreateTask = (projectId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (payload) => api.post(`/projects/${projectId}/tasks`, payload).then((r) => r.data.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: taskKeys.byProject(projectId) })
            toast.success('Task created!')
        },
        onError: (err) => {
            const msg = err.response?.data?.message || 'Failed to create task'
            toast.error(msg)
        },
    })
}

/** Update task */
export const useUpdateTask = (projectId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({ id, ...payload }) => api.patch(`/tasks/${id}`, payload).then((r) => r.data.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: taskKeys.byProject(projectId) })
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to update task'),
    })
}

/** Delete task */
export const useDeleteTask = (projectId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id) => api.delete(`/tasks/${id}`),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: taskKeys.byProject(projectId) })
            toast.success('Task deleted')
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete task'),
    })
}

/** Reorder task */
export const useReorderTask = (projectId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({ id, order }) => api.patch(`/tasks/${id}/reorder`, { order }).then((r) => r.data.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: taskKeys.byProject(projectId) })
        },
    })
}

// ── Subtasks ──────────────────────────────────────

/** Create subtask */
export const useCreateSubtask = (projectId, taskId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (payload) => api.post(`/tasks/${taskId}/subtasks`, payload).then((r) => r.data.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: taskKeys.byProject(projectId) })
            toast.success('Subtask added!')
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to add subtask'),
    })
}

/** Update subtask */
export const useUpdateSubtask = (projectId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({ id, ...payload }) => api.patch(`/tasks/subtasks/${id}`, payload).then((r) => r.data.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: taskKeys.byProject(projectId) })
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to update subtask'),
    })
}

/** Delete subtask */
export const useDeleteSubtask = (projectId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id) => api.delete(`/tasks/subtasks/${id}`),
        onSuccess: () => qc.invalidateQueries({ queryKey: taskKeys.byProject(projectId) }),
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete subtask'),
    })
}
