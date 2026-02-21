const { z } = require('zod');

const inviteMemberSchema = z.object({
    email: z.string().email('Invalid email address'),
    role: z.enum(['member', 'viewer'], { message: 'Role must be member or viewer' }).optional().default('member'),
});

const updateMemberRoleSchema = z.object({
    role: z.enum(['member', 'viewer'], { message: 'Role must be member or viewer' }),
});

module.exports = { inviteMemberSchema, updateMemberRoleSchema };
