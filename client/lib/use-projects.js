import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import { toast } from 'sonner'

// ── Query Keys ──────────────────────────────────────
export const projectKeys = {
    all: ['projects'],
    detail: (id) => ['project', id],
    members: (id) => ['project-members', id],
}

// ── Hooks ─────────────────────────────────────────

/** Fetch all projects */
export const useProjects = () =>
    useQuery({
        queryKey: projectKeys.all,
        queryFn: async () => {
            const { data } = await api.get('/projects')
            return data.data
        },
    })

/** Fetch single project */
export const useProject = (id) =>
    useQuery({
        queryKey: projectKeys.detail(id),
        queryFn: async () => {
            const { data } = await api.get(`/projects/${id}`)
            return data.data
        },
        enabled: !!id,
    })

/** Create project */
export const useCreateProject = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (payload) => api.post('/projects', payload).then((r) => r.data.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: projectKeys.all })
            toast.success('Project created successfully!')
        },
        onError: (err) => {
            const msg = err.response?.data?.message || 'Failed to create project'
            toast.error(msg)
        },
    })
}

/** Update project */
export const useUpdateProject = (id) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (payload) => api.patch(`/projects/${id}`, payload).then((r) => r.data.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: projectKeys.all })
            qc.invalidateQueries({ queryKey: projectKeys.detail(id) })
            toast.success('Project updated!')
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to update project'),
    })
}

/** Delete project */
export const useDeleteProject = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id) => api.delete(`/projects/${id}`),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: projectKeys.all })
            toast.success('Project deleted')
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete project'),
    })
}

// ── Members ────────────────────────────────────────

/** Fetch project members */
export const useProjectMembers = (projectId) =>
    useQuery({
        queryKey: projectKeys.members(projectId),
        queryFn: async () => {
            const { data } = await api.get(`/projects/${projectId}/members`)
            return data.data
        },
        enabled: !!projectId,
    })

/** Invite member */
export const useInviteMember = (projectId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (payload) => api.post(`/projects/${projectId}/members`, payload).then((r) => r.data.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: projectKeys.members(projectId) })
            toast.success('Member invited successfully!')
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to invite member'),
    })
}

/** Remove member */
export const useRemoveMember = (projectId) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (memberId) => api.delete(`/projects/${projectId}/members/${memberId}`),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: projectKeys.members(projectId) })
            toast.success('Member removed')
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Failed to remove member'),
    })
}
