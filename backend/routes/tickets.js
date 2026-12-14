const express = require("express");
const PickList = require('../models/PickList');
const router = express.Router();
const Ticket = require("../models/Ticket")
const Technician = require("../models/User");
const Contact = require("../models/Contact");
const Customer = require("../models/Customer");
const logger = require('../util/logger');
const { v4: uuidv4 } = require('uuid');
const { validateNewCustomer,
    validateExistingCustomer,
    validateNewTicket,
    validateStartTicketTask,
    validateTicketComment,
    validateTicketPut,
    validateQuickTicket
} = require("../util/validationHelpers")
const db = require("../util/database");
const { Op, where } = require('sequelize');
const TicketComment = require("../models/TicketComment");
const TicketTime = require("../models/TicketTime");
const TicketHistory = require("../models/TicketHistory");
const User = require("../models/User");
const Project = require("../models/Project");
const notify = require('../util/notify');

// The person posting a comment or starting a task is whoever is logged in,
// never a user id sent by the browser
const setUserFromSession = (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        req.body.userId = req.user.id;
    }
    next();
};

// /tickets

// Fetch all open tickets
// Stops a task's clock and adds its minutes to the ticket. Only a running task can be
// stopped, so the same time is never added twice. Says whether it stopped anything.
const stopTask = async (task, transaction) => {
    const end_time = new Date();
    const [stopped] = await TicketTime.update({ end_time, status: 'CLOSED' }, { where: { id: task.id, status: 'OPEN' }, transaction });
    if (!stopped) return false;

    const minutes = Math.round((end_time - task.start_time) / 60000);
    await Ticket.increment('ticket_time', { by: minutes, where: { id: task.ticketId }, transaction });
    return true;
};


router.get("/", async (req, res, next) => {

    try {

        const tickets = await Ticket.findAll({
            where: {
                'status': {
                    [Op.ne]: 'CLOSED'
                }
            },
            include: [Technician, Contact, Customer]
        });


        return res.json({ status: 200, message: "Successfully fetched", tickets });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Fetch tasks along with associated tickets and nested contacts
router.get("/tasks", async (req, res, next) => {

    try {

        const tasks = await TicketTime.findAll({
            where: { 'status': 'OPEN' },
            include: [ Technician, 
                { model: Ticket, where: { status: { [Op.ne]: 'CLOSED' } }, include: [Customer, Contact], required: false },
            ]
        });



        return res.json({ status: 200, message: "Successfully fetched", tasks });

    } catch (error) {
        return res.json({ status: "500", message: error.message })
    }


})




// Every non-billable call, open or closed. A ticket with no customer is one, so closing
// it (which replaces the NONBILLABLE status) doesn't lose track of it.
// This has to come before GET /:id.
router.get("/nonbillable", async (req, res, next) => {

    try {

        const tickets = await Ticket.findAll({
            where: { customerId: null },
            include: [{ model: User, attributes: ['id', 'first_name', 'last_name'] }],
            order: [['createdAt', 'DESC']],
        });

        return res.json({ status: 200, message: "Successfully fetched", tickets });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Every customer's closed tickets, without the long text fields. This has to come before
// GET /:id. (Closed calls from non-customers are listed with the non-billable calls.)
router.get("/closed", async (req, res, next) => {

    try {

        const tickets = await Ticket.findAll({
            where: { status: 'CLOSED', customerId: { [Op.ne]: null } },
            attributes: ['id', 'title', 'priority', 'ticket_time', 'closed_at', 'updatedAt'],
            include: [
                { model: Customer, attributes: ['id', 'customer_name'] },
                { model: Contact, attributes: ['id', 'first_name', 'last_name'] },
                { model: User, attributes: ['id', 'first_name', 'last_name'] },
            ],
        });
        const closed = ticket => ticket.closed_at ?? ticket.updatedAt;
        tickets.sort((a, b) => closed(b) - closed(a));

        return res.json({ status: 200, message: "Successfully fetched", tickets });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Every ticket a customer has had, open or closed, without the long text fields
router.get("/customer/:customerId", async (req, res, next) => {

    try {

        const tickets = await Ticket.findAll({
            where: { customerId: req.params.customerId },
            attributes: ['id', 'title', 'status', 'priority', 'ticket_time', 'createdAt', 'updatedAt'],
            include: [{ model: User, attributes: ['id', 'first_name', 'last_name'] }],
            order: [['updatedAt', 'DESC']],
        });

        return res.json({ status: 200, message: "Successfully fetched", tickets });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Fetch single ticket
router.get("/:id", async (req, res, next) => {
    const { id } = req.params;

    try {
        const ticket = await Ticket.findOne({
            where: { id: id },
            include: [
                Customer, Contact, User, Project, TicketHistory,
                { model: TicketTime, where: { status: { [Op.ne]: 'CLOSED' } }, include: [User], required: false },
                { model: TicketComment, include: [User], required: false },
            ]
        })

        if (ticket) {
            return res.json({ status: 200, message: "Successfully Fetched", ticket: ticket.dataValues })
        }
        else {
            return res.json({ status: 400, message: "Record does not exist" })
        }
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Phone tickets are Remote, unless the shop has taken that off its list of types
const phoneTicketType = async transaction => {
    const types = await PickList.findAll({ where: { list: 'ticket_type' }, order: [['id', 'ASC']], transaction });
    return types.find(type => type.code === 'REMOTE')?.code ?? types[0]?.code ?? 'REMOTE';
};

// Open a ticket and start the clock on it in one go, for phone calls.
// A non-billable call is from someone who isn't a customer, so no customer is attached.
router.post("/quick", validateQuickTicket, async (req, res, next) => {

    const { title, nonBillable, customerId, added_by, updated_by } = req.body;

    try {

        if (!nonBillable && !(await Customer.findByPk(customerId))) {
            return res.json({ status: 400, message: "That customer does not exist" });
        }

        // both or neither: never leave a ticket behind with no running task
        const ticket = await db.transaction(async (transaction) => {
            const created = await Ticket.create({
                uuid: uuidv4(),
                title: title.trim(),
                customerId: nonBillable ? null : customerId,
                userId: req.user.id,
                status: nonBillable ? 'NONBILLABLE' : 'OPEN',
                priority: 'NORMAL',
                ticket_type: await phoneTicketType(transaction),
                ticket_time: 0,
                added_by,
                updated_by,
            }, { transaction });

            await TicketTime.create({
                uuid: uuidv4(),
                task_name: title.trim(),
                start_time: new Date(),
                status: 'OPEN',
                ticketId: created.id,
                userId: req.user.id,
                added_by,
                updated_by,
            }, { transaction });

            return created;
        });

        return res.json({ status: 200, message: "Ticket opened and clock started", ticket });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Add a new ticket for a customer
router.post("/:id", validateNewTicket, async (req, res, next) => {

    const data = req.body;


    if (data.contactId === '') {
        data.contactId = null;
    }

    if (data.userId === '-1'){
        data.userId = null;
    }

    const { id } = req.params;

    try {

        const ticket = await Ticket.create({ uuid: uuidv4(), customerId: id, ticket_time: 0, ...data });
        await notify.ticketOpened(ticket.id, req.user);
        return res.json({ status: 200, message: "Successfully saved", ticket: ticket });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})

router.put("/:id", validateTicketPut, async (req, res, next) => {

    // TODO - put in logic to reject if the customer solution field is empty. 
    // It's checking on the front end for the demo but needs to be in place for real

    const data = req.body;

    if (data.contactId === '') {
        data.contactId = null;
    }

    if (data.userId === '-1') {
        data.userId = null;
    }

    const { id } = req.params;

    try {

        const before = await Ticket.findByPk(id, { attributes: ['status', 'userId'] });

        // remember when it was closed, and forget that if it is reopened
        delete data.closed_at; // only ever set here
        if (data.status) {
            if (before && (before.status === 'CLOSED') !== (data.status === 'CLOSED')) {
                data.closed_at = data.status === 'CLOSED' ? new Date() : null;
            }
        }

        let stoppedTasks = 0;
        const ticket = await db.transaction(async transaction => {
            const updated = await Ticket.update({ ...data }, { where: { id: id }, transaction });

            // a closed ticket has no clocks left running: stop them as of now
            if (data.status === 'CLOSED') {
                const running = await TicketTime.findAll({ where: { ticketId: id, status: 'OPEN' }, transaction });
                for (const task of running) {
                    if (await stopTask(task, transaction)) stoppedTasks++;
                }
            }
            return updated;
        });

        if (before && data.userId !== undefined && Number(data.userId) !== Number(before.userId)) {
            await notify.ticketAssigned(id, req.user);
        }
        if (data.status === 'CLOSED') await notify.ticketClosed(id);

        return res.json({ status: 200, message: "Successfully updated", ticket: ticket, stoppedTasks });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})

// Add a new ticket time for a ticket
router.post("/startTicketTask/:id", setUserFromSession, validateStartTicketTask, async (req, res, next) => {

    const data = req.body;
    const { id } = req.params;

    if (data.contactId === '') {
        data.contactId = null;
    }

    const now = new Date();

    try {

        // Add the ticket time
        const ticketTime = await TicketTime.create({
            uuid: uuidv4(),
            ...data,
            start_time: now,
            status: 'OPEN',
            ticketId: id,
        });

        return res.json({ status: 200, message: "Successfully saved start task.", ticketTime: ticketTime });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})

// End the ticket time for a ticket
// No body to validate: the task is identified by the URL
router.put("/endTicketTask/:id", async (req, res, next) => {

    const { id } = req.params;

    try {
        const task = await TicketTime.findByPk(id);
        if (!task) {
            return res.json({ status: 404, message: "Record does not exist" });
        }

        if (!await db.transaction(transaction => stopTask(task, transaction))) {
            return res.json({ status: 409, message: "That task has already been closed." });
        }

        return res.json({ status: 200, message: "Successfully closed task." });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})

// Post a new comment
router.post("/comment/:id", setUserFromSession, validateTicketComment, async (req, res, next) => {

    const data = req.body;
    const { id } = req.params;

    if (data.contactId === '') {
        data.contactId = null;
    }

    try {

        // Add the ticket time
        const ticketComment = await TicketComment.create({
            uuid: uuidv4(),
            ...data,
            ticketId: id,
        });
        await notify.commentAdded(id, req.user);

        return res.json({ status: 200, message: "Successfully saved your comment.", ticketComment: ticketComment });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})






// Marked as deleted, not removed. Its time and comments stay with it.
router.delete('/:id', require('../util/softDelete')(Ticket, {
    refuse: async ticket => await TicketTime.count({ where: { ticketId: ticket.id, status: 'OPEN' } }) > 0
        && 'A task on this ticket still has its clock running. Stop it before deleting the ticket.',
}));

module.exports = router;