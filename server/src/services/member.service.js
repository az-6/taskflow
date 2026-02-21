const memberRepository = require('../repositories/member.repository');
const projectRepository = require('../repositories/project.repository');

/**
 * Assert caller is the project owner.
 * @param {string} projectId
 * @param {string} userId
 */
const assertOwner = async (projectId, userId) => {
    const project = await projectRepository.findById(projectId);
    if (!project) throw { status: 404, message: 'Project not found' };
    if (project.ownerId !== userId) throw { status: 403, message: 'Only the project owner can manage members' };
    return project;
};

/**
 * Get all members of a project (accessible to any project member).
 * @param {string} projectId
 * @param {string} userId
 */
const getMembers = async (projectId, userId) => {
    const project = await projectRepository.findAccessible(projectId, userId);
    if (!project) throw { status: 403, message: 'Access denied to this project' };
    return memberRepository.findByProject(projectId);
};

/**
 * Invite a user to a project by email.
 * @param {string} projectId
 * @param {string} ownerId
 * @param {string} email
 * @param {string} role
 */
const inviteMember = async (projectId, ownerId, email, role = 'member') => {
    await assertOwner(projectId, ownerId);

    const targetUser = await memberRepository.findUserByEmail(email);
    if (!targetUser) throw { status: 404, message: 'No user found with this email address' };
    if (targetUser.id === ownerId) throw { status: 400, message: 'You cannot invite yourself' };

    const existing = await memberRepository.findByUserAndProject(targetUser.id, projectId);
    if (existing) throw { status: 409, message: 'This user is already a member of this project' };

    return memberRepository.create({ projectId, userId: targetUser.id, role });
};

/**
 * Update a member's role.
 * @param {string} projectId
 * @param {string} ownerId
 * @param {string} memberId - Target user's ID
 * @param {string} role
 */
const updateMemberRole = async (projectId, ownerId, memberId, role) => {
    await assertOwner(projectId, ownerId);
    const member = await memberRepository.findByUserAndProject(memberId, projectId);
    if (!member) throw { status: 404, message: 'Member not found in this project' };
    return memberRepository.update(member.id, { role });
};

/**
 * Remove a member from a project.
 * @param {string} projectId
 * @param {string} ownerId
 * @param {string} memberId - Target user's ID
 */
const removeMember = async (projectId, ownerId, memberId) => {
    if (ownerId === memberId) throw { status: 400, message: 'Project owner cannot be removed' };
    await assertOwner(projectId, ownerId);
    return memberRepository.remove(projectId, memberId);
};

module.exports = { getMembers, inviteMember, updateMemberRole, removeMember };
