const taskService = require('../services/task.service');

const handleError = (res, err) =>
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });

const getTasks = async (req, res) => {
    try {
        const data = await taskService.getTasksByProject(req.params.projectId, req.user.id);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const createTask = async (req, res) => {
    try {
        const data = await taskService.createTask(req.params.projectId, req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const updateTask = async (req, res) => {
    try {
        const data = await taskService.updateTask(req.params.id, req.user.id, req.body);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const deleteTask = async (req, res) => {
    try {
        await taskService.deleteTask(req.params.id, req.user.id);
        res.json({ success: true, message: 'Task deleted successfully' });
    } catch (err) { handleError(res, err); }
};

const reorderTask = async (req, res) => {
    try {
        const { order } = req.body;
        if (typeof order !== 'number') {
            return res.status(422).json({ success: false, message: 'order must be a number' });
        }
        const data = await taskService.reorderTask(req.params.id, req.user.id, order);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, reorderTask };
