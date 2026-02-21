const { z } = require('zod');

const createSubtaskSchema = z.object({
    title: z.string().min(1, 'Subtask title is required').max(200, 'Title must be 200 characters or less'),
});

const updateSubtaskSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    isCompleted: z.boolean().optional(),
    order: z.number().int().min(0).optional(),
});

module.exports = { createSubtaskSchema, updateSubtaskSchema };
