const projectService = require('../services/project.service');

/** @param {import('express').Response} res */
const handleError = (res, err) =>
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });

const getProjects = async (req, res) => {
    try {
        const data = await projectService.getProjectsByUser(req.user.id);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const getProject = async (req, res) => {
    try {
        const data = await projectService.getProjectById(req.params.id, req.user.id);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const createProject = async (req, res) => {
    try {
        const data = await projectService.createProject(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const updateProject = async (req, res) => {
    try {
        const data = await projectService.updateProject(req.params.id, req.user.id, req.body);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const deleteProject = async (req, res) => {
    try {
        await projectService.deleteProject(req.params.id, req.user.id);
        res.json({ success: true, message: 'Project deleted successfully' });
    } catch (err) { handleError(res, err); }
};

module.exports = { getProjects, getProject, createProject, updateProject, deleteProject };
