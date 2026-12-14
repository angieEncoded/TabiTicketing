const User = require('../models/User');
const ApiKey = require('../models/ApiKey');
const logger = require('./logger');
const { canEdit } = require('./access');
const { parseApiKey, apiKeyMatches, scopeAllows } = require('./apiKeys');

// The user fields that are safe to hand to the frontend
const publicUser = (user) => ({
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    work_email: user.work_email,
    role: user.role,
    is_technician: user.is_technician,
    job_title: user.job_title,
    theme: user.theme || 'LIGHT',
    default_visit_type: user.default_visit_type || 'ONSITE',
    notify_unassigned: Boolean(user.notify_unassigned),
    email_notifications: Boolean(user.email_notifications),
    must_change_password: Boolean(user.must_change_password),
    can_edit: canEdit(user),
});

// Name used for the added_by / updated_by audit columns
const auditName = (user) => `${user.first_name || ''} ${user.last_name || ''}`.trim();

const isActive = (user) => String(user.status).toLowerCase() === 'active';

const unauthorized = (res, message = 'You need to log in.') =>
    res.status(401).json({ status: 401, message });

// The top level API section a request is for, e.g. /api/knowledge-base/2 -> "knowledge-base"
const apiSection = (req) => (req.originalUrl.split('?')[0].replace(/^\/api\//, '').split('/')[0] || '');

// Only record key usage once a minute, rather than writing to the database on every call
const LAST_USED_RESOLUTION_MS = 60 * 1000;

// Authenticates "Authorization: Bearer tabi_..." requests. Resolves to a user, or sends a response and resolves null.
const authenticateApiKey = async (req, res, key) => {
    const prefix = parseApiKey(key);
    const apiKey = prefix && await ApiKey.scope('withHash').findOne({ where: { key_prefix: prefix } });

    if (!apiKey || !apiKeyMatches(key, apiKey.key_hash)) {
        logger.warn(`Rejected API key ${prefix || '(malformed)'} from ${req.ip}`);
        unauthorized(res, 'Invalid API key.');
        return null;
    }

    if (apiKey.revoked_at || (apiKey.expires_at && apiKey.expires_at < new Date())) {
        unauthorized(res, 'This API key has been revoked or has expired.');
        return null;
    }

    if (!scopeAllows(apiKey.scopes, apiSection(req))) {
        res.status(403).json({ status: 403, message: 'This API key is not allowed to use this part of the API.' });
        return null;
    }

    const user = await User.findByPk(apiKey.userId);
    if (!user || !isActive(user)) {
        unauthorized(res, 'The account for this API key is not active.');
        return null;
    }

    if (!apiKey.last_used_at || Date.now() - apiKey.last_used_at.getTime() > LAST_USED_RESOLUTION_MS) {
        await ApiKey.update({ last_used_at: new Date() }, { where: { id: apiKey.id } });
    }

    req.apiKey = apiKey;
    return user;
};

// Requires a logged in, active user, either through a session cookie or an API key.
// Puts the user on req.user.
const requireAuth = async (req, res, next) => {
    try {
        const authorization = req.get('authorization') || '';

        if (authorization.toLowerCase().startsWith('bearer ')) {
            const user = await authenticateApiKey(req, res, authorization.slice(7).trim());
            if (!user) {
                return; // a response has already been sent
            }
            req.user = user;
            return next();
        }

        const userId = req.session && req.session.userId;
        if (!userId) {
            return unauthorized(res);
        }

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

// Accounts that can only look are refused anything that would change data. Signing in and
// their own password and preferences are under /auth, which this doesn't cover.
// A key for a service account (one that has no password, so can't sign in) is limited by
// the sections its key was given instead.
const requireEditAccess = async (req, res, next) => {
    try {
        if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || canEdit(req.user)) return next();
        if (req.apiKey && !(await User.scope('withPassword').findByPk(req.user.id)).password_hash) return next();
        return res.status(403).json({ status: 403, message: 'Your account can view records but not change them.' });
    } catch (error) {
        next(error);
    }
};

// Use after requireAuth on routes that create or change records. The server, not the
// browser, decides who made a change: this overwrites any audit fields in the body.
// On anything but a create, added_by is removed so an update can't rewrite the original author.
// Multipart (file upload) bodies are only parsed inside their routes, so those routes
// call this again after multer has run.
const stampAuditFields = (req, res, next) => {
    if (req.user && req.body && typeof req.body === 'object') {
        const name = auditName(req.user);
        req.body.updated_by = name;
        if (req.method === 'POST') {
            req.body.added_by = name;
        } else {
            delete req.body.added_by;
        }
    }
    next();
};

module.exports = { requireAuth, requireEditAccess, requireRole, stampAuditFields, publicUser, auditName, isActive };
