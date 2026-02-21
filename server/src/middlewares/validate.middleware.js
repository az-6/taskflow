/**
 * Generic Zod validation middleware for req.body.
 * @param {import('zod').ZodSchema} schema
 * @returns {import('express').RequestHandler}
 */
const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const errors = result.error.issues.map((i) => ({
            field: i.path.join('.'),
            message: i.message,
        }));
        return res.status(422).json({ success: false, message: 'Validation failed', errors });
    }
    req.body = result.data;
    next();
};

module.exports = { validate };
