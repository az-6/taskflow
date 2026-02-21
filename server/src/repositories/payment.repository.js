const prisma = require('../config/db');

/** @param {object} data */
const create = (data) => prisma.payment.create({ data });

/** @param {string} orderId */
const findByOrderId = (orderId) => prisma.payment.findUnique({ where: { orderId } });

/**
 * @param {string} id
 * @param {object} data
 */
const update = (id, data) => prisma.payment.update({ where: { id }, data });

/** @param {string} userId - Latest successful payment */
const findSuccessByUser = (userId) =>
    prisma.payment.findFirst({
        where: { userId, status: 'success' },
        orderBy: { paidAt: 'desc' },
    });

/** @param {string} userId */
const findAllByUser = (userId) =>
    prisma.payment.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
    });

module.exports = { create, findByOrderId, update, findSuccessByUser, findAllByUser };
