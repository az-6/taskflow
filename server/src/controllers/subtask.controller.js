const subtaskService = require('../services/subtask.service');

const handleError = (res, err) =>
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });

const createSubtask = async (req, res) => {
    try {
        const data = await subtaskService.createSubtask(req.params.taskId, req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const updateSubtask = async (req, res) => {
    try {
        const data = await subtaskService.updateSubtask(req.params.id, req.user.id, req.body);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const deleteSubtask = async (req, res) => {
    try {
        await subtaskService.deleteSubtask(req.params.id, req.user.id);
        res.json({ success: true, message: 'Subtask deleted' });
    } catch (err) { handleError(res, err); }
};

module.exports = { createSubtask, updateSubtask, deleteSubtask };
