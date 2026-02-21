const express = require('express');
const router = express.Router();

const { requireAuth } = require('../middlewares/auth.middleware');
const { checkProjectLimit, checkTaskLimit } = require('../middlewares/subscription.middleware');
const { validate } = require('../middlewares/validate.middleware');

const { createProjectSchema, updateProjectSchema } = require('../validations/project.schema');
const { createTaskSchema, updateTaskSchema } = require('../validations/task.schema');
const { createSubtaskSchema, updateSubtaskSchema } = require('../validations/subtask.schema');
const { inviteMemberSchema, updateMemberRoleSchema } = require('../validations/member.schema');

const projectController = require('../controllers/project.controller');
const taskController = require('../controllers/task.controller');
const subtaskController = require('../controllers/subtask.controller');
const memberController = require('../controllers/member.controller');

// All project routes require authentication
router.use(requireAuth);

// ── Projects ─────────────────────────────────
router.get('/', projectController.getProjects);
router.post('/', checkProjectLimit, validate(createProjectSchema), projectController.createProject);
router.get('/:id', projectController.getProject);
router.patch('/:id', validate(updateProjectSchema), projectController.updateProject);
router.delete('/:id', projectController.deleteProject);

// ── Members (nested under project) ───────────
router.get('/:projectId/members', memberController.getMembers);
router.post('/:projectId/members', validate(inviteMemberSchema), memberController.inviteMember);
router.patch('/:projectId/members/:memberId', validate(updateMemberRoleSchema), memberController.updateMemberRole);
router.delete('/:projectId/members/:memberId', memberController.removeMember);

// ── Tasks (nested under project) ──────────────
router.get('/:projectId/tasks', taskController.getTasks);
router.post('/:projectId/tasks', checkTaskLimit, validate(createTaskSchema), taskController.createTask);

module.exports = router;
