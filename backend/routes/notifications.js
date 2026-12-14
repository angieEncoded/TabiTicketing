const express = require("express");
const router = express.Router();
const Notification = require('../models/Notification');
const Ticket = require('../models/Ticket');
const User = require('../models/User');
const mailer = require('../util/mailer');
const { addStream, push } = require('../util/notify');
const { isActive } = require('../util/auth');

// /notifications
// Everyone sees and marks only their own.
const HEARTBEAT_MS = 25000;

const handle = work => async (req, res) => {
    try {
        return res.json(await work(req));
    } catch (error) {
        return res.json({ status: 500, message: error.message });
    }
};

// alerts for a deleted ticket drop out, and come back if it is restored
const withTicket = { model: Ticket, attributes: [], required: true };

router.get("/", handle(async req => {
    const where = { userId: req.user.id };
    const notifications = await Notification.findAll({ where, include: [withTicket], order: [['id', 'DESC']], limit: 20 });
    const unread = await Notification.count({ where: { ...where, read_at: null }, include: [withTicket] });
    return { status: 200, message: 'ok', notifications, unread, emailAvailable: mailer.available() };
}));


const stillSignedIn = req => new Promise(resolve => req.sessionStore.get(req.sessionID, async (error, session) => {
    try {
        const user = !error && session?.userId === req.user.id && await User.findByPk(req.user.id);
        resolve(Boolean(user) && isActive(user) && !user.must_change_password);
    } catch {
        resolve(false);
    }
}));

// Held open by the browser; a line is sent down it whenever something happens
router.get("/stream", (req, res) => {
    if (req.apiKey) return res.status(400).json({ status: 400, message: "The live stream is for signed in browsers." });

    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no', // or nginx on the NAS holds everything back
    });
    res.write('retry: 5000\n\n');
    const remove = addStream(req.user.id, res);

    // Keeps the connection from being dropped as idle. It does not extend the sign in.
    const heartbeat = setInterval(async () => {
        if (await stillSignedIn(req)) res.write(': still here\n\n');
        else res.end();
    }, HEARTBEAT_MS);

    res.on('close', () => {
        clearInterval(heartbeat);
        remove();
    });
});


// marks some of your own read, and lets your other tabs know
const markRead = async (req, where) => {
    const [changed] = await Notification.update({ read_at: new Date() }, { where: { ...where, userId: req.user.id, read_at: null } });
    if (changed) push(req.user.id, {});
    return { status: 200, message: 'ok' };
};

router.put("/read", handle(req => markRead(req, {})));
router.put("/ticket/:ticketId/read", handle(req => markRead(req, { ticketId: req.params.ticketId })));
router.put("/:id/read", handle(req => markRead(req, { id: req.params.id })));


module.exports = router;
