const subtaskRepository = require('../repositories/subtask.repository');
const taskRepository = require('../repositories/task.repository');
const projectRepository = require('../repositories/project.repository');

/**
 * Assert user has access to the task's project.
 * @param {string} taskId
 * @param {string} userId
 */
const assertAccess = async (taskId, userId) => {
    const task = await taskRepository.findById(taskId);
    if (!task) throw { status: 404, message: 'Task not found' };
    const project = await projectRepository.findAccessible(task.projectId, userId);
    if (!project) throw { status: 403, message: 'Access denied' };
    return task;
};

/**
 * @param {string} taskId
 * @param {string} userId
 * @param {object} data
 */
const createSubtask = async (taskId, userId, data) => {
    await assertAccess(taskId, userId);
    const existing = await subtaskRepository.findByTask(taskId);
    return subtaskRepository.create({ taskId, ...data, order: existing.length });
};

/**
 * @param {string} subtaskId
 * @param {string} userId
 * @param {object} data
 */
const updateSubtask = async (subtaskId, userId, data) => {
    const subtask = await subtaskRepository.findById(subtaskId);
    if (!subtask) throw { status: 404, message: 'Subtask not found' };
    await assertAccess(subtask.taskId, userId);
    return subtaskRepository.update(subtaskId, data);
};

/**
 * @param {string} subtaskId
 * @param {string} userId
 */
const deleteSubtask = async (subtaskId, userId) => {
    const subtask = await subtaskRepository.findById(subtaskId);
    if (!subtask) throw { status: 404, message: 'Subtask not found' };
    await assertAccess(subtask.taskId, userId);
    return subtaskRepository.remove(subtaskId);
};

module.exports = { createSubtask, updateSubtask, deleteSubtask };
