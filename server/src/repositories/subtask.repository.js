const prisma = require('../config/db');

/** @param {string} taskId */
const findByTask = (taskId) =>
    prisma.subtask.findMany({ where: { taskId }, orderBy: { order: 'asc' } });

/** @param {string} id */
const findById = (id) => prisma.subtask.findUnique({ where: { id } });

/** @param {object} data */
const create = (data) => prisma.subtask.create({ data });

/**
 * @param {string} id
 * @param {object} data
 */
const update = (id, data) => prisma.subtask.update({ where: { id }, data });

/** @param {string} id */
const remove = (id) => prisma.subtask.delete({ where: { id } });

module.exports = { findByTask, findById, create, update, remove };
