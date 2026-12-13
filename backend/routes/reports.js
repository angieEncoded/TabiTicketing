const express = require("express");
const router = express.Router();
const { Op } = require('sequelize');
const Customer = require('../models/Customer');
const Ticket = require('../models/Ticket');
const TicketTime = require('../models/TicketTime');


// Billable hours for one customer: GET /reports/tickets/:customerId?from=<ISO date>&to=<ISO date>
//
// A finished task counts in the period it was started in (from <= start < to), so work that
// runs across two months is billed once. The browser works out from and to, because only it
// knows where the user's days begin and end.
//
// This goes to the customer, so only send what they may see: never technical details,
// notes or comments.
router.get("/tickets/:customerId", async (req, res, next) => {

    const from = new Date(req.query.from);
    const to = new Date(req.query.to);

    if (isNaN(from) || isNaN(to) || from >= to) {
        return res.json({ status: 400, message: "Choose a start date that is not after the end date." });
    }

    try {

        const customer = await Customer.findByPk(req.params.customerId);
        if (!customer) {
            return res.json({ status: 400, message: "That customer does not exist" });
        }

        const theirTicket = {
            model: Ticket,
            required: true,
            where: { customerId: customer.id },
            attributes: ['id', 'title', 'customer_solution', 'non_billable'],
        };

        const finished = await TicketTime.findAll({
            where: { status: 'CLOSED', start_time: { [Op.gte]: from, [Op.lt]: to } },
            include: [theirTicket],
            order: [['start_time', 'ASC']],
        });

        // one line per ticket, in the order the work started
        const lines = new Map();
        for (const task of finished) {
            const { id, title, customer_solution, non_billable } = task.ticket;
            if (!lines.has(id)) {
                lines.set(id, { id, title, customer_solution, non_billable, first_worked: task.start_time, minutes: 0 });
            }
            // rounded per task, the same way the ticket's own total is added up
            lines.get(id).minutes += Math.round((task.end_time - task.start_time) / 60000);
        }

        // clocks still running: not billed yet, and worth a warning
        const running = await TicketTime.findAll({
            where: { status: 'OPEN', start_time: { [Op.lt]: to } },
            include: [theirTicket],
        });

        return res.json({
            status: 200,
            message: "Successfully fetched",
            customer: { id: customer.id, customer_name: customer.customer_name },
            tickets: [...lines.values()],
            running: running.map(task => ({ id: task.id, ticketId: task.ticket.id, title: task.ticket.title, task_name: task.task_name })),
        });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


module.exports = router;
