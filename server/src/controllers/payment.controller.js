const paymentService = require('../services/payment.service');

const handleError = (res, err) =>
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });

const createPayment = async (req, res) => {
    try {
        const data = await paymentService.createPayment(req.user);
        res.status(201).json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

/** Midtrans webhook — no auth required */
const handleNotification = async (req, res) => {
    try {
        const result = await paymentService.handleNotification(req.body);
        res.json({ success: true, data: result });
    } catch (err) { handleError(res, err); }
};

const getPaymentStatus = async (req, res) => {
    try {
        const data = await paymentService.getPaymentStatus(req.user.id);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

module.exports = { createPayment, handleNotification, getPaymentStatus };
