const User = require('../models/User');

// The user fields that are safe to hand to the frontend
const publicUser = (user) => ({
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    work_email: user.work_email,
    role: user.role,
    is_technician: user.is_technician,
    job_title: user.job_title,
});

// Name used for the added_by / updated_by audit columns
const auditName = (user) => `${user.first_name} ${user.last_name}`;

const isActive = (user) => String(user.status).toLowerCase() === 'active';

const unauthorized = (res, message = 'You need to log in.') =>
    res.status(401).json({ status: 401, message });

// Requires a logged in, active user. Puts the user on req.user.
const requireAuth = async (req, res, next) => {
    const userId = req.session && req.session.userId;
    if (!userId) {
        return unauthorized(res);
    }

    try {
        const user = await User.findByPk(userId);

        // The account was removed or deactivated since they logged in
        if (!user || !isActive(user)) {
            req.session.destroy(() => {});
            return unauthorized(res, 'Your account is no longer active.');
        }

        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};

// Use after requireAuth. Allows only the listed roles, e.g. requireRole('SYSADMIN')
const requireRole = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({ status: 403, message: 'You do not have permission to do that.' });
    }
    next();
};

// Use after requireAuth on routes that create or change records. The server, not the
// browser, decides who made a change: this overwrites any audit fields in the body.
const stampAuditFields = (req, res, next) => {
    if (req.user && req.body && typeof req.body === 'object') {
        const name = auditName(req.user);
        req.body.updated_by = name;
        if (req.method === 'POST') {
            req.body.added_by = name;
        }
    }
    next();
};

module.exports = { requireAuth, requireRole, stampAuditFields, publicUser, auditName, isActive };
