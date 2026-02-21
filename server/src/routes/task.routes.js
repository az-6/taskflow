const express = require('express');
const router = express.Router();

const { requireAuth } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { updateTaskSchema } = require('../validations/task.schema');
const { createSubtaskSchema, updateSubtaskSchema } = require('../validations/subtask.schema');

const taskController = require('../controllers/task.controller');
const subtaskController = require('../controllers/subtask.controller');

// All routes require authentication
router.use(requireAuth);

// ── Tasks ───────────────────────────────
router.patch('/:id', validate(updateTaskSchema), taskController.updateTask);
router.delete('/:id', taskController.deleteTask);
router.patch('/:id/reorder', taskController.reorderTask);

// ── Subtasks (nested under task) ─────────
router.post('/:taskId/subtasks', validate(createSubtaskSchema), subtaskController.createSubtask);
router.patch('/subtasks/:id', validate(updateSubtaskSchema), subtaskController.updateSubtask);
router.delete('/subtasks/:id', subtaskController.deleteSubtask);

module.exports = router;
