const prisma = require('../config/db');

/** @param {string} projectId */
const findByProject = (projectId) =>
    prisma.task.findMany({
        where: { projectId },
        include: {
            assignee: { select: { id: true, name: true, email: true, image: true } },
            subtasks: { orderBy: { order: 'asc' } },
            _count: { select: { subtasks: true } },
        },
        orderBy: { order: 'asc' },
    });

/** @param {string} id */
const findById = (id) =>
    prisma.task.findUnique({
        where: { id },
        include: {
            assignee: { select: { id: true, name: true, email: true, image: true } },
            subtasks: { orderBy: { order: 'asc' } },
            project: { select: { id: true, name: true, ownerId: true } },
        },
    });

/** @param {object} data */
const create = (data) =>
    prisma.task.create({
        data,
        include: {
            assignee: { select: { id: true, name: true, email: true, image: true } },
            subtasks: true,
        },
    });

/**
 * @param {string} id
 * @param {object} data
 */
const update = (id, data) =>
    prisma.task.update({
        where: { id },
        data,
        include: {
            assignee: { select: { id: true, name: true, email: true, image: true } },
            subtasks: { orderBy: { order: 'asc' } },
        },
    });

/** @param {string} id */
const remove = (id) => prisma.task.delete({ where: { id } });

/** @param {string} projectId */
const countByProject = (projectId) => prisma.task.count({ where: { projectId } });

/**
 * Find tasks with due date in a given range that haven't had reminders sent.
 * @param {Date} from
 * @param {Date} to
 */
const findDueSoon = (from, to) =>
    prisma.task.findMany({
        where: {
            dueDate: { gte: from, lte: to },
            reminderSent: false,
            status: { not: 'done' },
            assigneeId: { not: null },
        },
        include: {
            assignee: { select: { id: true, name: true, email: true } },
            project: { select: { id: true, name: true } },
        },
    });

/**
 * Mark reminder as sent for given task IDs.
 * @param {string[]} ids
 */
const markReminderSent = (ids) =>
    prisma.task.updateMany({
        where: { id: { in: ids } },
        data: { reminderSent: true },
    });

module.exports = { findByProject, findById, create, update, remove, countByProject, findDueSoon, markReminderSent };
