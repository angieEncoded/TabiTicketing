// Who gets told what, and how it reaches them: saved to their list, pushed to any open tab,
// and emailed if they haven't seen it after a few minutes (once a mail account is connected).
const { Op } = require('sequelize');
const Notification = require('../models/Notification');
const Ticket = require('../models/Ticket');
const Customer = require('../models/Customer');
const User = require('../models/User');
const mailer = require('./mailer');
const logger = require('./logger');
const { auditName, isActive } = require('./auth');

const EMAIL_AFTER_MINUTES = 5;
const EMAIL_NOT_OLDER_THAN_HOURS = 24;

// open tabs waiting to hear about something: user id -> their responses
const streams = new Map();

const addStream = (userId, res) => {
    if (!streams.has(userId)) streams.set(userId, new Set());
    streams.get(userId).add(res);
    return () => {
        streams.get(userId)?.delete(res);
        if (!streams.get(userId)?.size) streams.delete(userId);
    };
};

const push = (userId, event) => streams.get(userId)?.forEach(res => res.write(`data: ${JSON.stringify(event)}\n\n`));

// open streams would keep the server from shutting down
const closeStreams = () => streams.forEach(set => set.forEach(res => res.end()));

const create = async (userIds, { type, ticketId, message }) => {
    for (const userId of userIds) {
        const notification = await Notification.create({ type, ticketId, userId, message: message.slice(0, 500) });
        push(userId, { notification: { id: notification.id, type, ticketId, message } });
    }
};

// takes back alerts nobody has read that no longer apply
const withdraw = async where => {
    const stale = await Notification.findAll({ where: { ...where, read_at: null } });
    if (!stale.length) return;
    await Notification.destroy({ where: { id: stale.map(n => n.id) } });
    new Set(stale.map(n => n.userId)).forEach(userId => push(userId, {}));
};

const describe = ticket => `${ticket.title} (${ticket.customer?.customer_name || 'non-billable call'})`;
const load = id => Ticket.findByPk(id, { include: [Customer] });

// A failed notification must never make saving the ticket look like it failed
const safely = work => async (...args) => {
    try {
        await work(...args);
    } catch (error) {
        logger.error(`Notification failed: ${error.stack || error.message}`);
    }
};

const assigned = async (ticket, actor) => {
    // someone has it now, so nobody else needs to be told it is waiting
    await withdraw({ ticketId: ticket.id, type: ['ASSIGNED', 'UNASSIGNED'] });
    if (!ticket.userId || ticket.userId === actor.id || ticket.status === 'CLOSED') return;
    const user = await User.findByPk(ticket.userId);
    if (!user || !isActive(user)) return;
    await create([user.id], { type: 'ASSIGNED', ticketId: ticket.id, message: `${auditName(actor)} assigned you: ${describe(ticket)}` });
};

const ticketAssigned = safely(async (ticketId, actor) => assigned(await load(ticketId), actor));

const ticketOpened = safely(async (ticketId, actor) => {
    const ticket = await load(ticketId);
    if (ticket.userId) return assigned(ticket, actor);
    if (ticket.status === 'CLOSED') return;
    const technicians = await User.findAll({ where: { is_technician: true, status: 'Active', notify_unassigned: true, id: { [Op.ne]: actor.id } } });
    await create(technicians.map(t => t.id), { type: 'UNASSIGNED', ticketId: ticket.id, message: `New unassigned ticket: ${describe(ticket)}` });
});

const commentAdded = safely(async (ticketId, actor) => {
    const ticket = await load(ticketId);
    if (!ticket?.userId || ticket.userId === actor.id) return;
    const user = await User.findByPk(ticket.userId);
    if (!user || !isActive(user)) return;
    await create([user.id], { type: 'COMMENT', ticketId: ticket.id, message: `${auditName(actor)} commented on: ${describe(ticket)}` });
});

const ticketClosed = safely(async ticketId => withdraw({ ticketId, type: 'UNASSIGNED' }));

// Emails what has sat unread for a while, so someone away from their desk still hears about it
const emailUnread = safely(async () => {
    if (!mailer.available()) return;
    const now = Date.now();
    const waiting = await Notification.findAll({
        where: {
            read_at: null,
            emailed_at: null,
            createdAt: {
                [Op.lte]: new Date(now - EMAIL_AFTER_MINUTES * 60000),
                [Op.gte]: new Date(now - EMAIL_NOT_OLDER_THAN_HOURS * 3600000),
            },
        },
        include: [
            { model: User, where: { email_notifications: true, status: 'Active' } },
            { model: Ticket, where: { status: { [Op.ne]: 'CLOSED' } } },
        ],
    });
    for (const notification of waiting) {
        // marked first, so a slow or failing mail server never gets the same one twice
        await notification.update({ emailed_at: new Date() });
        try {
            await mailer.send({ to: notification.user.work_email, subject: notification.message, text: notification.message });
        } catch (error) {
            logger.error(`Could not email notification ${notification.id}: ${error.message}`);
        }
    }
});

const startEmailing = () => setInterval(emailUnread, 60000).unref();

module.exports = { addStream, push, closeStreams, ticketOpened, ticketAssigned, commentAdded, ticketClosed, emailUnread, startEmailing };
