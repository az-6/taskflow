const { auth } = require('../config/auth');
const { fromNodeHeaders } = require('better-auth/node');

/**
 * Middleware to require a valid Better Auth session.
 * Injects `req.user` and `req.session` on success.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const requireAuth = async (req, res, next) => {
    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        if (!session?.user) {
            return res.status(401).json({ success: false, message: 'Unauthorized. Please log in.' });
        }

        req.user = session.user;
        req.session = session.session;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Unauthorized. Please log in.' });
    }
};

module.exports = { requireAuth };
