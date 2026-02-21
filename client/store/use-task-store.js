import { create } from 'zustand'

export const useTaskStore = create((set) => ({
    taskModalOpen: false,
    editingTask: null,
    selectedProjectId: null,
    filterStatus: 'all',    // 'all' | 'todo' | 'in_progress' | 'done'
    filterPriority: 'all',  // 'all' | 'low' | 'medium' | 'high'

    openTaskModal: (projectId) => set({ taskModalOpen: true, editingTask: null, selectedProjectId: projectId }),
    openEditTaskModal: (task) => set({ taskModalOpen: true, editingTask: task, selectedProjectId: task.projectId }),
    closeTaskModal: () => set({ taskModalOpen: false, editingTask: null }),
    setFilterStatus: (status) => set({ filterStatus: status }),
    setFilterPriority: (priority) => set({ filterPriority: priority }),
    resetFilters: () => set({ filterStatus: 'all', filterPriority: 'all' }),
}))
