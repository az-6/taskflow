import { create } from 'zustand'

/**
 * @typedef {'kanban' | 'list'} ViewMode
 */

/**
 * @typedef {object} ProjectStore
 * @property {string | null} activeProjectId
 * @property {ViewMode} viewMode
 * @property {boolean} projectModalOpen
 * @property {object | null} editingProject
 * @property {(id: string) => void} setActiveProject
 * @property {(mode: ViewMode) => void} setViewMode
 * @property {() => void} openProjectModal
 * @property {(project?: object) => void} openEditProjectModal
 * @property {() => void} closeProjectModal
 */

/** @type {import('zustand').StoreApi<ProjectStore>} */
export const useProjectStore = create((set) => ({
    activeProjectId: null,
    viewMode: 'kanban',
    projectModalOpen: false,
    editingProject: null,

    setActiveProject: (id) => set({ activeProjectId: id }),
    setViewMode: (mode) => set({ viewMode: mode }),
    openProjectModal: () => set({ projectModalOpen: true, editingProject: null }),
    openEditProjectModal: (project) => set({ projectModalOpen: true, editingProject: project }),
    closeProjectModal: () => set({ projectModalOpen: false, editingProject: null }),
}))
