const taskRepository = require('../repositories/task.repository');
const projectRepository = require('../repositories/project.repository');

/**
 * Assert user has access to a project.
 * @param {string} projectId
 * @param {string} userId
 */
const assertProjectAccess = async (projectId, userId) => {
    const project = await projectRepository.findAccessible(projectId, userId);
    if (!project) throw { status: 403, message: 'Access denied to this project' };
};

/**
 * Assert user has access to a task (via its project).
 * @param {string} taskId
 * @param {string} userId
 * @returns {import('@prisma/client').Task}
 */
const assertTaskAccess = async (taskId, userId) => {
    const task = await taskRepository.findById(taskId);
    if (!task) throw { status: 404, message: 'Task not found' };
    await assertProjectAccess(task.projectId, userId);
    return task;
};

/**
 * @param {string} projectId
 * @param {string} userId
 */
const getTasksByProject = async (projectId, userId) => {
    await assertProjectAccess(projectId, userId);
    return taskRepository.findByProject(projectId);
};

/**
 * @param {string} projectId
 * @param {string} userId
 * @param {object} data
 */
const createTask = async (projectId, userId, data) => {
    await assertProjectAccess(projectId, userId);
    const count = await taskRepository.countByProject(projectId);
    const dueDate = data.dueDate ? new Date(data.dueDate) : undefined;
    return taskRepository.create({ ...data, dueDate, projectId, order: count });
};

/**
 * @param {string} taskId
 * @param {string} userId
 * @param {object} data
 */
const updateTask = async (taskId, userId, data) => {
    await assertTaskAccess(taskId, userId);
    const dueDate = data.dueDate !== undefined ? (data.dueDate ? new Date(data.dueDate) : null) : undefined;
    // Reset reminderSent if due date changes
    const reminderSent = data.dueDate !== undefined ? false : undefined;
    return taskRepository.update(taskId, { ...data, dueDate, reminderSent });
};

/**
 * @param {string} taskId
 * @param {string} userId
 */
const deleteTask = async (taskId, userId) => {
    await assertTaskAccess(taskId, userId);
    return taskRepository.remove(taskId);
};

/**
 * Update task order (drag & drop).
 * @param {string} taskId
 * @param {string} userId
 * @param {number} newOrder
 */
const reorderTask = async (taskId, userId, newOrder) => {
    await assertTaskAccess(taskId, userId);
    return taskRepository.update(taskId, { order: newOrder });
};

module.exports = { getTasksByProject, createTask, updateTask, deleteTask, reorderTask };
