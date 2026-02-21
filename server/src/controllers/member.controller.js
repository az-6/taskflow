const memberService = require('../services/member.service');

const handleError = (res, err) =>
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' });

const getMembers = async (req, res) => {
    try {
        const data = await memberService.getMembers(req.params.projectId, req.user.id);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const inviteMember = async (req, res) => {
    try {
        const { email, role } = req.body;
        const data = await memberService.inviteMember(req.params.projectId, req.user.id, email, role);
        res.status(201).json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const updateMemberRole = async (req, res) => {
    try {
        const { role } = req.body;
        const data = await memberService.updateMemberRole(req.params.projectId, req.user.id, req.params.memberId, role);
        res.json({ success: true, data });
    } catch (err) { handleError(res, err); }
};

const removeMember = async (req, res) => {
    try {
        await memberService.removeMember(req.params.projectId, req.user.id, req.params.memberId);
        res.json({ success: true, message: 'Member removed from project' });
    } catch (err) { handleError(res, err); }
};

module.exports = { getMembers, inviteMember, updateMemberRole, removeMember };
