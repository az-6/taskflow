const prisma = require('../config/db');

/** @param {string} userId */
const findAllByUser = (userId) =>
    prisma.project.findMany({
        where: {
            OR: [
                { ownerId: userId },
                { members: { some: { userId } } },
            ],
            isArchived: false,
        },
        include: {
            members: {
                include: {
                    user: { select: { id: true, name: true, email: true, image: true } },
                },
            },
            _count: { select: { tasks: true } },
        },
        orderBy: { createdAt: 'desc' },
    });

/** @param {string} id */
const findById = (id) =>
    prisma.project.findUnique({
        where: { id },
        include: {
            members: {
                include: {
                    user: { select: { id: true, name: true, email: true, image: true } },
                },
            },
            _count: { select: { tasks: true } },
        },
    });

/** @param {object} data */
const create = (data) => prisma.project.create({ data });

/**
 * @param {string} id
 * @param {object} data
 */
const update = (id, data) => prisma.project.update({ where: { id }, data });

/** @param {string} id */
const remove = (id) => prisma.project.delete({ where: { id } });

/** @param {string} ownerId */
const countByOwner = (ownerId) =>
    prisma.project.count({ where: { ownerId, isArchived: false } });

/**
 * Check if user has access (owner or member).
 * @param {string} id
 * @param {string} userId
 */
const findAccessible = (id, userId) =>
    prisma.project.findFirst({
        where: {
            id,
            OR: [
                { ownerId: userId },
                { members: { some: { userId } } },
            ],
        },
    });

module.exports = { findAllByUser, findById, create, update, remove, countByOwner, findAccessible };
