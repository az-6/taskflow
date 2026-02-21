const { z } = require('zod');

const createTaskSchema = z.object({
    title: z.string().min(1, 'Task title is required').max(200, 'Title must be 200 characters or less'),
    description: z.string().max(2000, 'Description must be 2000 characters or less').optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
    priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
    dueDate: z.string().datetime({ offset: true }).optional().nullable(),
    assigneeId: z.string().uuid('Invalid assignee ID').optional().nullable(),
});

const updateTaskSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().max(2000).optional(),
    status: z.enum(['todo', 'in_progress', 'done']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    dueDate: z.string().datetime({ offset: true }).optional().nullable(),
    assigneeId: z.string().uuid().optional().nullable(),
    order: z.number().int().min(0).optional(),
    reminderSent: z.boolean().optional(),
});

module.exports = { createTaskSchema, updateTaskSchema };
