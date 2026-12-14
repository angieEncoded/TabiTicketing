const express = require("express");
const router = express.Router();
const User = require("../models/User");
const logger = require('../util/logger');
const { hashPassword, verifyPassword, getDummyHash, checkPasswordStrength } = require("../util/passwords");
const { requireAuth, publicUser, isActive } = require("../util/auth");
const { lockedOutFor, recordFailure, recordSuccess } = require("../util/loginLimiter");

// /api/auth

const GENERIC_LOGIN_ERROR = "Incorrect email or password.";

// Log in with work email and password
router.post("/login", async (req, res, next) => {

    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const ip = req.ip;

    if (!email || !password) {
        return res.status(400).json({ status: 400, message: "Email and password are required." });
    }

    const wait = lockedOutFor(ip, email);
    if (wait > 0) {
        return res.status(429).json({ status: 429, message: `Too many failed logins. Try again in ${Math.ceil(wait / 60)} minute(s).` });
    }

    try {
        const user = await User.scope('withPassword').findOne({ where: { work_email: email } });

        // Always run a hash check so response time doesn't reveal whether the email exists
        const passwordOk = await verifyPassword(password, user && user.password_hash ? user.password_hash : await getDummyHash());

        if (!user || !user.password_hash || !passwordOk || !isActive(user)) {
            recordFailure(ip, email);
            logger.warn(`Failed login for ${email} from ${ip}`);
            return res.status(401).json({ status: 401, message: GENERIC_LOGIN_ERROR });
        }

        recordSuccess(ip, email);

        // Session cookies are HTTPS-only outside dev. If the app doesn't see HTTPS here, the browser
        // never gets the cookie and the user appears to be logged straight back out.
        if (process.env.INDEV !== 'true' && !req.secure) {
            logger.warn(`Login for user ${user.id} arrived over plain http, so the session cookie will not be set. Check TRUST_PROXY and that the proxy sends X-Forwarded-Proto: https.`);
        }

        // New session id on login, so a session id set before login can't be reused
        req.session.regenerate(async (error) => {
            if (error) {
                return next(error);
            }

            req.session.userId = user.id;
            await User.update({ last_login: new Date() }, { where: { id: user.id } });
            logger.info(`User ${user.id} logged in from ${ip}`);

            req.session.save((saveError) => {
                if (saveError) {
                    return next(saveError);
                }
                return res.json({ status: 200, message: "Logged in", user: publicUser(user) });
            });
        });

    } catch (error) {
        next(error);
    }
})


// Log out and end the session on the server
router.post("/logout", (req, res, next) => {
    req.session.destroy((error) => {
        if (error) {
            return next(error);
        }
        res.clearCookie('tabi.sid');
        return res.json({ status: 200, message: "Logged out" });
    });
})


// Who is logged in? The frontend calls this on load to restore a session.
router.get("/me", requireAuth, (req, res) => {
    return res.json({ status: 200, message: "Logged in", user: publicUser(req.user) });
})


// Change your own preferences
const PREFERENCES = {
    theme: ['LIGHT', 'DARK', 'AUTO'],
    default_visit_type: ['ONSITE', 'REMOTE'],
    notify_unassigned: [true, false],
    email_notifications: [true, false],
};

router.put("/preferences", requireAuth, async (req, res, next) => {

    const changes = req.body || {};
    const names = Object.keys(changes);
    if (!names.length || !names.every(name => Object.hasOwn(PREFERENCES, name) && PREFERENCES[name].includes(changes[name]))) {
        return res.status(400).json({ status: 400, message: "That is not a preference that can be set." });
    }

    try {
        await User.update(changes, { where: { id: req.user.id } });
        const user = await User.findByPk(req.user.id);
        return res.json({ status: 200, message: "Preferences saved", user: publicUser(user) });
    } catch (error) {
        next(error);
    }
})


// Change your own password
router.put("/password", requireAuth, async (req, res, next) => {

    const { current_password, new_password } = req.body;

    const strengthError = checkPasswordStrength(new_password);
    if (strengthError) {
        return res.status(400).json({ status: 400, message: strengthError });
    }

    try {
        const user = await User.scope('withPassword').findByPk(req.user.id);
        if (!(await verifyPassword(current_password, user.password_hash))) {
            return res.status(400).json({ status: 400, message: "Your current password is incorrect." });
        }

        if (new_password === current_password) {
            return res.status(400).json({ status: 400, message: "The new password has to be different." });
        }

        await User.update({ password_hash: await hashPassword(new_password), must_change_password: false }, { where: { id: user.id } });
        logger.info(`User ${user.id} changed their password`);
        return res.json({ status: 200, message: "Password changed" });

    } catch (error) {
        next(error);
    }
})


module.exports = router;
