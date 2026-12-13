const express = require("express");
const router = express.Router();
const User = require("../models/User")
const Ticket = require("../models/Ticket");
const OnSiteVisit = require("../models/OnSiteVisit");
const OnCallWeek = require("../models/OnCallWeek");
const logger = require('../util/logger');
const { v4: uuidv4 } = require('uuid');
const { validateNewUser } = require("../util/validationHelpers")
const { userPutSchema } = require("../util/validationSchemas");
const { requireRole, publicUser, auditName } = require("../util/auth");
const { hashPassword, checkPasswordStrength } = require("../util/passwords");
const { endSessions } = require("../util/sessions");
const { Op } = require('sequelize');

// /users
//
// System Administrators and managers look after accounts. A manager can't create a System
// Administrator or change one, since that would be a way to take the account over.
// Accounts are never deleted, only deactivated, so their name stays on past work.

const manage = requireRole('SYSADMIN', 'MGMT');
const ADMIN_ONLY = "Only a System Administrator can do that to a System Administrator account.";
const outOfReach = (actor, role) => role === 'SYSADMIN' && actor.role !== 'SYSADMIN';
const cleanEmail = email => String(email).trim().toLowerCase();
const emailTaken = async (email, exceptId) => User.findOne({ where: { work_email: cleanEmail(email), ...(exceptId && { id: { [Op.ne]: exceptId } }) }, paranoid: false });

const handle = work => async (req, res) => {
    try {
        return res.json(await work(req));
    } catch (error) {
        logger.error(`${req.method} ${req.originalUrl}: ${error.stack || error.message}`);
        // two saves at once can both pass the check above; the database still refuses the second
        if (error.name === 'SequelizeUniqueConstraintError') return res.json({ status: 409, message: "Someone already has that work email." });
        return res.json({ status: 500, message: error.message });
    }
};

// the account being changed, or the reason it can't be
const target = async (req, { notSelf } = {}) => {
    const user = await User.findByPk(req.params.id);
    if (!user) return { refusal: { status: 404, message: "Record does not exist" } };
    if (outOfReach(req.user, user.role)) return { refusal: { status: 403, message: ADMIN_ONLY } };
    if (notSelf && user.id === req.user.id) return { refusal: { status: 409, message: notSelf } };
    return { user };
};


// fetch all active users who are also technicians
router.get("/technicians", handle(async () => {
    const technicians = await User.findAll({
        where: { [Op.and]: [{ 'status': "Active" }, { 'is_technician': true }] },
        attributes: ['id', 'first_name', 'last_name', 'job_title', 'work_email', 'work_phone', 'extension', 'cell_phone', 'role', 'status', 'is_technician'],
    });
    return { status: 200, message: "Successfully fetched", technicians };
}));


router.get("/", manage, handle(async () => {
    const users = await User.findAll({
        attributes: ['id', 'first_name', 'last_name', 'work_email', 'role', 'status', 'is_technician', 'job_title', 'last_login'],
        order: [['first_name', 'ASC'], ['last_name', 'ASC']],
    });
    return { status: 200, message: "Successfully fetched", users };
}));


router.get("/:id", manage, handle(async req => {
    const user = await User.findByPk(req.params.id);
    return user ? { status: 200, message: "Successfully fetched", user } : { status: 404, message: "Record does not exist" };
}));


// what would be left hanging if this account were deactivated
router.get("/:id/assigned", manage, handle(async req => {
    const userId = req.params.id;
    const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, as the calendar stores days
    const weekAgo = new Date(Date.now() - 6 * 86400000).toLocaleDateString('en-CA');
    const [tickets, visits, onCall] = await Promise.all([
        Ticket.findAll({ where: { userId, status: { [Op.ne]: 'CLOSED' } }, attributes: ['id', 'title'], order: [['id', 'ASC']] }),
        OnSiteVisit.findAll({
            where: { userId, [Op.or]: [{ scheduled_date: { [Op.gte]: today } }, { end_date: { [Op.gte]: today } }] },
            attributes: ['id', 'scheduled_date', 'reason'], order: [['scheduled_date', 'ASC']],
        }),
        OnCallWeek.findAll({ where: { userId, start_date: { [Op.gte]: weekAgo } }, attributes: ['id', 'start_date'], order: [['start_date', 'ASC']] }),
    ]);
    return { status: 200, message: "Successfully fetched", tickets, visits, onCall };
}));


// Add a new user
router.post('/', manage, validateNewUser, handle(async req => {

    // The password is hashed here and never saved or returned as entered
    const { password, ...data } = req.body;

    if (outOfReach(req.user, data.role)) return { status: 403, message: ADMIN_ONLY };
    const strengthError = checkPasswordStrength(password);
    if (strengthError) return { status: 400, message: strengthError };
    if (await emailTaken(data.work_email)) return { status: 409, message: "Someone already has that work email." };

    const user = await User.create({
        uuid: uuidv4(),
        ...data,
        work_email: cleanEmail(data.work_email),
        password_hash: await hashPassword(password),
        must_change_password: true, // whoever set it up shouldn't go on knowing it
    });
    return { status: 200, message: "Successfully saved", user: publicUser(user) };
}));


router.put('/:id', manage, handle(async req => {
    const { error, value } = userPutSchema.validate(req.body);
    if (error) return { status: 400, message: error.details.map(d => d.message).join(",") };

    const { user, refusal } = await target(req);
    if (refusal) return refusal;
    if (outOfReach(req.user, value.role)) return { status: 403, message: ADMIN_ONLY };
    // so there is always someone left who can manage accounts
    if (user.id === req.user.id && value.role !== user.role) return { status: 409, message: "You can't change your own role." };
    if (await emailTaken(value.work_email, user.id)) return { status: 409, message: "Someone already has that work email." };

    await user.update({ ...value, work_email: cleanEmail(value.work_email) });
    return { status: 200, message: "Successfully updated", user };
}));


// A temporary password, which they replace at their next sign in
router.put('/:id/password', manage, handle(async req => {
    const { user, refusal } = await target(req, { notSelf: "Use Change Password in the menu for your own." });
    if (refusal) return refusal;
    const password = req.body?.password;
    const strengthError = checkPasswordStrength(password);
    if (strengthError) return { status: 400, message: strengthError };

    await user.update({ password_hash: await hashPassword(password), must_change_password: true, updated_by: auditName(req.user) });
    await endSessions(user.id);
    logger.info(`User ${req.user.id} reset the password of user ${user.id}`);
    return { status: 200, message: "Password reset" };
}));


const setStatus = (status, notSelf) => handle(async req => {
    const { user, refusal } = await target(req, { notSelf });
    if (refusal) return refusal;

    await user.update({ status, updated_by: auditName(req.user) });
    if (status === 'Inactive') await endSessions(user.id);
    logger.info(`User ${req.user.id} set user ${user.id} to ${status}`);
    return { status: 200, message: "Successfully updated" };
});

router.post('/:id/deactivate', manage, setStatus('Inactive', "You can't deactivate your own account."));
router.post('/:id/reactivate', manage, setStatus('Active'));


module.exports = router;
