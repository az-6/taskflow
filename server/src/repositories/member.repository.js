const prisma = require('../config/db');

/** @param {string} projectId */
const findByProject = (projectId) =>
    prisma.projectMember.findMany({
        where: { projectId },
        include: {
            user: { select: { id: true, name: true, email: true, image: true } },
        },
    });

/**
 * @param {string} userId
 * @param {string} projectId
 */
const findByUserAndProject = (userId, projectId) =>
    prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId } },
    });

/** @param {object} data */
const create = (data) => prisma.projectMember.create({ data });

/**
 * @param {string} id
 * @param {object} data
 */
const update = (id, data) => prisma.projectMember.update({ where: { id }, data });

/**
 * @param {string} projectId
 * @param {string} userId
 */
const remove = (projectId, userId) =>
    prisma.projectMember.delete({
        where: { projectId_userId: { projectId, userId } },
    });

/**
 * Find user by email (used for invite flow).
 * @param {string} email
 */
const findUserByEmail = (email) =>
    prisma.user.findUnique({
        where: { email },
        select: { id: true, name: true, email: true, image: true },
    });

module.exports = { findByProject, findByUserAndProject, create, update, remove, findUserByEmail };
