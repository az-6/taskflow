const crypto = require('crypto');
const midtransClient = require('midtrans-client');
const paymentRepository = require('../repositories/payment.repository');
const prisma = require('../config/db');
const { PRO_PRICE, PRO_DURATION_DAYS } = require('../config/constants');

/** Midtrans Snap instance */
const snap = new midtransClient.Snap({
    isProduction: process.env.NODE_ENV === 'production',
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

/**
 * Create a Midtrans Snap payment for Pro subscription.
 * @param {object} user - req.user from Better Auth session
 */
const createPayment = async (user) => {
    if (user.subscriptionTier === 'pro' && user.subscriptionStatus === 'active') {
        throw { status: 400, message: 'You already have an active Pro subscription.' };
    }

    // Midtrans order_id max 50 chars. Format: PRO-{8charUID}-{timestamp} = 26 chars
    const shortId = user.id.replace(/-/g, '').substring(0, 8);
    const orderId = `PRO-${shortId}-${Date.now()}`;

    const transaction = await snap.createTransaction({
        transaction_details: {
            order_id: orderId,
            gross_amount: PRO_PRICE,
        },
        customer_details: {
            first_name: user.name,
            email: user.email,
        },
        item_details: [
            {
                id: 'PRO_LIFETIME',
                price: PRO_PRICE,
                quantity: 1,
                name: 'Pro Subscription (Lifetime)',
            },
        ],
    });

    await paymentRepository.create({
        userId: user.id,
        orderId,
        amount: PRO_PRICE,
        snapToken: transaction.token,
    });

    return { snapToken: transaction.token, orderId };
};

/**
 * Handle Midtrans payment notification webhook.
 * Verifies signature and upgrades user on success.
 * @param {object} notification - Midtrans notification body
 */
const handleNotification = async (notification) => {
    const { order_id, status_code, gross_amount, signature_key, transaction_status, fraud_status } = notification;

    // Verify Midtrans signature
    const expectedSignature = crypto
        .createHash('sha512')
        .update(`${order_id}${status_code}${gross_amount}${process.env.MIDTRANS_SERVER_KEY}`)
        .digest('hex');

    if (expectedSignature !== signature_key) {
        throw { status: 400, message: 'Invalid payment notification signature' };
    }

    const payment = await paymentRepository.findByOrderId(order_id);
    if (!payment) throw { status: 404, message: 'Order not found' };

    let newStatus = payment.status;
    let paidAt = null;

    if (
        transaction_status === 'settlement' ||
        (transaction_status === 'capture' && fraud_status === 'accept')
    ) {
        newStatus = 'success';
        paidAt = new Date();
    } else if (['cancel', 'deny', 'expire'].includes(transaction_status)) {
        newStatus = transaction_status === 'expire' ? 'expired' : 'failed';
    }

    await paymentRepository.update(payment.id, { status: newStatus, midtransOrderId: order_id, paidAt });

    // Upgrade user to Pro on success
    if (newStatus === 'success') {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + PRO_DURATION_DAYS);

        await prisma.user.update({
            where: { id: payment.userId },
            data: {
                subscriptionTier: 'pro',
                subscriptionStatus: 'active',
                subscriptionStartDate: new Date(),
                subscriptionExpiryDate: expiryDate,
            },
        });
    }

    return { status: newStatus };
};

/**
 * Get subscription status and payment history for current user.
 * @param {string} userId
 */
const getPaymentStatus = async (userId) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            subscriptionTier: true,
            subscriptionStatus: true,
            subscriptionStartDate: true,
            subscriptionExpiryDate: true,
        },
    });

    const payments = await paymentRepository.findAllByUser(userId);

    return { subscription: user, payments };
};

module.exports = { createPayment, handleNotification, getPaymentStatus };
