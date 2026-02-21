const { FREE_PROJECT_LIMIT, FREE_TASK_LIMIT } = require('../config/constants');

/**
 * Middleware: hanya akses untuk user Pro aktif.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const requirePro = (req, res, next) => {
    if (req.user.subscriptionTier !== 'pro' || req.user.subscriptionStatus !== 'active') {
        return res.status(403).json({
            success: false,
            message: 'This feature requires a Pro subscription.',
            upgrade: true,
        });
    }
    next();
};

/**
 * Middleware: cek apakah user Free sudah mencapai batas project.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const checkProjectLimit = async (req, res, next) => {
    try {
        if (req.user.subscriptionTier === 'pro') return next();

        const projectRepository = require('../repositories/project.repository');
        const count = await projectRepository.countByOwner(req.user.id);

        if (count >= FREE_PROJECT_LIMIT) {
            return res.status(403).json({
                success: false,
                message: `Free plan is limited to ${FREE_PROJECT_LIMIT} projects. Upgrade to Pro for unlimited projects.`,
                upgrade: true,
            });
        }
        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Middleware: cek apakah user Free sudah mencapai batas task per project.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const checkTaskLimit = async (req, res, next) => {
    try {
        if (req.user.subscriptionTier === 'pro') return next();

        const taskRepository = require('../repositories/task.repository');
        const { projectId } = req.params;
        const count = await taskRepository.countByProject(projectId);

        if (count >= FREE_TASK_LIMIT) {
            return res.status(403).json({
                success: false,
                message: `Free plan is limited to ${FREE_TASK_LIMIT} tasks per project. Upgrade to Pro for unlimited tasks.`,
                upgrade: true,
            });
        }
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = { requirePro, checkProjectLimit, checkTaskLimit };
