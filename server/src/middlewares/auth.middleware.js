const { auth } = require("../config/auth");
const { fromNodeHeaders } = require("better-auth/node");

const authMiddleware = async (req, res, next) => {
    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers)
        });

        if (!session) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Attach user info to headers or req object for controllers to use
        // Note: In Express, we can modify req object.
        // The controller currently expects req.headers['user-id'].
        req.headers['user-id'] = session.user.id;

        next();
    } catch (error) {
        console.error("Auth Middleware Error:", error);
        return res.status(401).json({ message: "Unauthorized" });
    }
};

module.exports = { authMiddleware };
