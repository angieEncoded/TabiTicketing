const express = require("express");
const router = express.Router();
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const db = require("../util/database");
const OnSiteVisit = require("../models/OnSiteVisit");
const User = require("../models/User");
const Customer = require("../models/Customer");
const Contact = require("../models/Contact");
const Ticket = require("../models/Ticket");
const OnCallWeek = require("../models/OnCallWeek");
const CompanyDay = require("../models/CompanyDay");
const softDelete = require('../util/softDelete');
const { SCHEDULERS, maySchedule } = require('../util/scheduling');
const { isActive } = require('../util/auth');
const { validateVisit, validateOnCall, validateRotation, validateCompanyDay } = require("../util/validationHelpers");

// /schedule
//
// Dates and times are stored as typed ("2026-12-14", "09:30"), with no time zone: a visit
// at 9:30 is at 9:30 wherever it is read.

const NOT_ALLOWED = "Only managers can change someone else's schedule.";
const MANAGERS_ONLY = "Only managers can change the on-call rotation and company days.";
const isScheduler = user => SCHEDULERS.includes(user.role);

const person = { model: User, attributes: ['id', 'first_name', 'last_name'] };
const withDetails = [
    person,
    { model: Customer, attributes: ['id', 'customer_name'] },
    { model: Contact, attributes: ['id', 'first_name', 'last_name'] },
    { model: Ticket, attributes: ['id', 'title'] },
];
const inOrder = [['scheduled_date', 'ASC'], ['start_time', 'ASC'], ['id', 'ASC']];
const isDay = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !isNaN(new Date(value));


const isFriday = day => isDay(day) && new Date(`${day}T00:00:00Z`).getUTCDay() === 5;
const daysBefore = (day, count) => {
    const date = new Date(`${day}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - count);
    return date.toISOString().slice(0, 10);
};
const isTechnician = user => ['1', 'true'].includes(String(user.is_technician));
const nameOnly = u => ({ id: u.id, first_name: u.first_name, last_name: u.last_name });


// Everything between two days, plus the people who get a row on the board
router.get("/", async (req, res, next) => {

    const { from, to } = req.query;
    if (!isDay(from) || !isDay(to) || from > to) {
        return res.json({ status: 400, message: "Give a from and to date." });
    }

    try {
        const entries = await OnSiteVisit.findAll({
            where: {
                scheduled_date: { [Op.lte]: to },
                [Op.or]: [{ end_date: { [Op.gte]: from } }, { end_date: null, scheduled_date: { [Op.gte]: from } }],
            },
            include: withDetails,
            order: inOrder,
        });

        // the on-call weeks touching these days: one can start up to six days earlier
        const onCall = await OnCallWeek.findAll({
            where: { start_date: { [Op.between]: [daysBefore(from, 6), to] } },
            include: [person],
            order: [['start_date', 'ASC']],
        });
        const onCallThrough = await OnCallWeek.max('start_date'); // the last week anyone has been given
        const companyDays = await CompanyDay.findAll({ where: { date: { [Op.between]: [from, to] } }, order: [['date', 'ASC']] });

        // every active technician, the person asking, and anyone else with something on
        const busy = entries.map(entry => entry.userId);
        const users = await User.findAll({ order: [['first_name', 'ASC'], ['last_name', 'ASC']] });
        const people = users
            .filter(u => busy.includes(u.id) || (isActive(u) && (u.id === req.user.id || isTechnician(u))))
            .map(nameOnly);
        const technicians = users.filter(u => isActive(u) && isTechnician(u)).map(nameOnly);

        // who can be picked for a new entry
        const schedulable = isScheduler(req.user)
            ? users.filter(isActive).map(nameOnly)
            : [nameOnly(req.user)];

        return res.json({
            status: 200, message: "Successfully fetched",
            entries, people, schedulable, technicians, onCall, onCallThrough, companyDays,
            me: req.user.id,
            canScheduleOthers: isScheduler(req.user),
            defaultType: req.user.default_visit_type || 'ONSITE',
        });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


// Who is on call for the week starting on a Friday. An empty userId clears it.
router.post("/oncall", validateOnCall, async (req, res, next) => {
    const { start_date, userId, added_by, updated_by } = req.body;
    if (!isScheduler(req.user)) return res.json({ status: 403, message: MANAGERS_ONLY });
    if (!isFriday(start_date)) return res.json({ status: 400, message: "On-call weeks start on a Friday." });

    try {
        if (userId && !await User.findByPk(userId)) return res.json({ status: 400, message: "That person does not exist." });

        const week = await OnCallWeek.findOne({ where: { start_date } });
        if (!userId) {
            if (week) {
                await week.update({ updated_by });
                await week.destroy();
            }
        } else if (week) {
            await week.update({ userId, updated_by });
        } else {
            await OnCallWeek.create({ uuid: uuidv4(), start_date, userId, added_by, updated_by });
        }
        return res.json({ status: 200, message: "Successfully saved" });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


// A repeating rotation: the people take a week each, in the order given, for so many
// weeks. It replaces everything from the starting Friday on, swaps included. Single weeks
// are changed afterwards with the route above.
router.post("/oncall/rotation", validateRotation, async (req, res, next) => {
    const { start_date, userIds, weeks, added_by, updated_by } = req.body;
    if (!isScheduler(req.user)) return res.json({ status: 403, message: MANAGERS_ONLY });
    if (!isFriday(start_date)) return res.json({ status: 400, message: "On-call weeks start on a Friday." });

    try {
        const people = [...new Set(userIds)];
        if (await User.count({ where: { id: people } }) !== people.length) {
            return res.json({ status: 400, message: "Someone in the rotation does not exist." });
        }

        const rows = Array.from({ length: weeks }, (_, week) => ({
            uuid: uuidv4(), start_date: daysBefore(start_date, -7 * week), userId: userIds[week % userIds.length], added_by, updated_by,
        }));
        const fromThen = { start_date: { [Op.gte]: start_date } };

        await db.transaction(async (transaction) => {
            await OnCallWeek.update({ updated_by }, { where: fromThen, transaction });
            await OnCallWeek.destroy({ where: fromThen, transaction });
            await OnCallWeek.bulkCreate(rows, { transaction });
        });
        return res.json({ status: 200, message: "Successfully saved" });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


// Holidays and early outs from a given day on
router.get("/days", async (req, res, next) => {
    const { from } = req.query;
    if (!isDay(from)) return res.json({ status: 400, message: "Give a from date." });
    try {
        const companyDays = await CompanyDay.findAll({ where: { date: { [Op.gte]: from } }, order: [['date', 'ASC']] });
        return res.json({ status: 200, message: "Successfully fetched", companyDays });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


router.post("/days", validateCompanyDay, async (req, res, next) => {
    if (!isScheduler(req.user)) return res.json({ status: 403, message: MANAGERS_ONLY });

    const data = { ...req.body, leave_time: req.body.type === 'EARLY_OUT' ? req.body.leave_time || null : null };
    if (!isDay(data.date)) return res.json({ status: 400, message: "That is not a date." });
    if (data.type === 'EARLY_OUT' && !data.leave_time) return res.json({ status: 400, message: "Give the time everyone leaves." });

    try {
        if (await CompanyDay.findOne({ where: { date: data.date } })) {
            return res.json({ status: 409, message: "That day already has a holiday or early out. Delete it first." });
        }
        const companyDay = await CompanyDay.create({ uuid: uuidv4(), ...data });
        return res.json({ status: 200, message: "Successfully saved", companyDay });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


router.delete("/days/:id", softDelete(CompanyDay, {
    refuse: (day, req) => !isScheduler(req.user) && MANAGERS_ONLY,
}));


// Past visits: where people have been, up to and including a day. Time off isn't a visit.
router.get("/history", async (req, res, next) => {
    const { to } = req.query;
    if (!isDay(to)) return res.json({ status: 400, message: "Give a to date." });
    try {
        const entries = await OnSiteVisit.findAll({
            where: { scheduled_date: { [Op.lte]: to }, type: { [Op.ne]: 'OFF' } },
            include: withDetails,
            order: [['scheduled_date', 'DESC'], ['start_time', 'DESC'], ['id', 'DESC']],
        });
        const schedulable = isScheduler(req.user)
            ? (await User.findAll({ order: [['first_name', 'ASC'], ['last_name', 'ASC']] })).filter(isActive).map(nameOnly)
            : [nameOnly(req.user)];

        return res.json({
            status: 200, message: "Successfully fetched",
            entries, schedulable, me: req.user.id, canScheduleOthers: isScheduler(req.user),
        });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


// The visits booked for one ticket
router.get("/ticket/:ticketId", async (req, res, next) => {
    try {
        const entries = await OnSiteVisit.findAll({ where: { ticketId: req.params.ticketId }, include: withDetails, order: inOrder });
        return res.json({ status: 200, message: "Successfully fetched", entries });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


// What the person asking wants their new entries to start as
router.put("/preference", async (req, res, next) => {
    const { defaultType } = req.body || {};
    if (!['ONSITE', 'REMOTE'].includes(defaultType)) {
        return res.json({ status: 400, message: "Choose on site or remote." });
    }
    try {
        await User.update({ default_visit_type: defaultType }, { where: { id: req.user.id } });
        return res.json({ status: 200, message: "Successfully updated" });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


// Checks the rules that depend on more than one field, and tidies what gets saved
const prepare = async (body) => {
    const data = { ...body };
    for (const field of ['end_date', 'start_time', 'end_time', 'customerId', 'contactId', 'ticketId']) {
        data[field] = data[field] || null;
    }
    data.reason = data.reason || '';

    if (Boolean(data.start_time) !== Boolean(data.end_time)) return { problem: "Give both a start and an end time, or make it all day." };
    if (data.start_time && data.end_time <= data.start_time) return { problem: "The end time must be after the start time." };
    if (data.end_date && data.end_date < data.scheduled_date) return { problem: "The last day can't be before the first." };
    if (data.end_date && data.start_time) return { problem: "Only all day entries can run over several days." };
    if (data.end_date === data.scheduled_date) data.end_date = null;

    if (data.type === 'OFF') {
        data.customerId = data.contactId = data.ticketId = null;
    }

    // a visit for a ticket is for that ticket's customer
    if (data.ticketId) {
        const ticket = await Ticket.findByPk(data.ticketId);
        if (!ticket) return { problem: "That ticket does not exist." };
        data.customerId = ticket.customerId;
    }
    if (data.type === 'ONSITE' && !data.customerId) return { problem: "Choose which customer is being visited." };
    if (!data.customerId) data.contactId = null;
    if (data.contactId) {
        const contact = await Contact.findByPk(data.contactId);
        if (!contact || contact.customerId !== Number(data.customerId)) return { problem: "That contact belongs to someone else." };
    }

    if (!await User.findByPk(data.userId)) return { problem: "That person does not exist." };
    return { data };
};


router.post("/", validateVisit, async (req, res, next) => {
    try {
        if (!maySchedule(req.user, req.body.userId)) {
            return res.json({ status: 403, message: NOT_ALLOWED });
        }
        const { data, problem } = await prepare(req.body);
        if (problem) return res.json({ status: 400, message: problem });

        const entry = await OnSiteVisit.create({ uuid: uuidv4(), ...data });
        return res.json({ status: 200, message: "Successfully saved", entry });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


router.put("/:id", validateVisit, async (req, res, next) => {
    try {
        const entry = await OnSiteVisit.findByPk(req.params.id);
        if (!entry) return res.json({ status: 404, message: "Record does not exist" });

        // both whose it is now and whose it would become
        if (!maySchedule(req.user, entry.userId) || !maySchedule(req.user, req.body.userId)) {
            return res.json({ status: 403, message: NOT_ALLOWED });
        }
        const { data, problem } = await prepare(req.body);
        if (problem) return res.json({ status: 400, message: problem });

        await entry.update(data);
        return res.json({ status: 200, message: "Successfully updated", entry });
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


// Marked as deleted, not removed
router.delete("/:id", softDelete(OnSiteVisit, {
    refuse: (entry, req) => !maySchedule(req.user, entry.userId) && NOT_ALLOWED,
}));


module.exports = router;
