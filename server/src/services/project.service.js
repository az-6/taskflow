const projectRepository = require('../repositories/project.repository');

/**
 * Assert that user has access to a project.
 * @param {string} projectId
 * @param {string} userId
 */
const assertAccess = async (projectId, userId) => {
    const project = await projectRepository.findAccessible(projectId, userId);
    if (!project) throw { status: 403, message: 'Access denied to this project' };
    return project;
};

/**
 * Get all projects accessible by user (owned + member of).
 * @param {string} userId
 */
const getProjectsByUser = async (userId) => {
    return projectRepository.findAllByUser(userId);
};

/**
 * Get project by ID, verifying user has access.
 * @param {string} id
 * @param {string} userId
 */
const getProjectById = async (id, userId) => {
    await assertAccess(id, userId);
    return projectRepository.findById(id);
};

/**
 * Create a new project.
 * @param {string} ownerId
 * @param {object} data
 */
const createProject = async (ownerId, data) => {
    return projectRepository.create({ ...data, ownerId });
};

/**
 * Update a project (owner only).
 * @param {string} id
 * @param {string} userId
 * @param {object} data
 */
const updateProject = async (id, userId, data) => {
    const project = await projectRepository.findById(id);
    if (!project) throw { status: 404, message: 'Project not found' };
    if (project.ownerId !== userId) throw { status: 403, message: 'Only the project owner can update this project' };
    return projectRepository.update(id, data);
};

/**
 * Delete a project (owner only).
 * @param {string} id
 * @param {string} userId
 */
const deleteProject = async (id, userId) => {
    const project = await projectRepository.findById(id);
    if (!project) throw { status: 404, message: 'Project not found' };
    if (project.ownerId !== userId) throw { status: 403, message: 'Only the project owner can delete this project' };
    return projectRepository.remove(id);
};

module.exports = { getProjectsByUser, getProjectById, createProject, updateProject, deleteProject };
