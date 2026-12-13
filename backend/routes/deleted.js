const express = require("express");
const router = express.Router();
const { Op } = require('sequelize');
const User = require("../models/User");
const Customer = require("../models/Customer");
const Ticket = require("../models/Ticket");
const Contact = require("../models/Contact");
const Address = require("../models/Address");
const Equipment = require("../models/Equipment");
const Firewall = require("../models/Firewall");
const License = require("../models/License");
const Picture = require("../models/Picture");
const KnowledgeArticle = require("../models/KnowledgeArticle");
const OnSiteVisit = require("../models/OnSiteVisit");
const CompanyDay = require("../models/CompanyDay");
const { auditName } = require('../util/auth');
const { SCHEDULERS } = require('../util/scheduling');

// /deleted
//
// Deleting only marks a record, so it can be listed here and brought back. People may
// restore what they deleted themselves, to undo a mistake; managers may restore anything.

const customer = { model: Customer, attributes: ['id', 'customer_name'], paranoid: false };
const words = (...parts) => parts.filter(Boolean).join(' ');
// whoever deleted a record is the last one who changed it
const mayRestore = (user, record) => SCHEDULERS.includes(user.role) || record.updated_by === auditName(user);

const KINDS = {
    ticket: { name: 'Ticket', model: Ticket, include: [customer], label: r => `#${r.id} ${r.title}` },
    contact: { name: 'Contact', model: Contact, include: [customer], label: r => words(r.first_name, r.last_name) },
    address: { name: 'Address', model: Address, include: [customer], label: r => [r.street1, r.city].filter(Boolean).join(', ') },
    equipment: { name: 'Equipment', model: Equipment, include: [customer], label: r => words(r.vendor, r.model, r.serial_number) },
    firewall: { name: 'Firewall', model: Firewall, include: [customer], label: r => words(r.vendor, r.model, r.purpose) },
    license: { name: 'License', model: License, include: [customer], label: r => words(r.vendor_name, r.product_name) },
    picture: { name: 'Picture', model: Picture, include: [customer], label: r => r.title || 'Untitled picture' },
    article: { name: 'KB article', model: KnowledgeArticle, include: [], label: r => r.title },
    visit: {
        name: 'Calendar entry', model: OnSiteVisit,
        include: [customer, { model: User, attributes: ['id', 'first_name', 'last_name'], paranoid: false }],
        label: r => [words(r.user?.first_name, r.user?.last_name), r.scheduled_date, r.reason].filter(Boolean).join(' · '),
    },
    companyDay: {
        name: 'Holiday or early out', model: CompanyDay, include: [],
        label: r => `${r.date} · ${r.name}`,
        // there is only ever one per day
        conflict: async r => await CompanyDay.findOne({ where: { date: r.date } }) && 'That day has another holiday or early out now. Delete it first.',
    },
};

// the most recently deleted of each kind
const LIMIT = 200;


router.get("/", async (req, res, next) => {
    try {
        const lists = await Promise.all(Object.entries(KINDS).map(async ([type, kind]) => {
            const records = await kind.model.findAll({
                where: { deletedAt: { [Op.ne]: null } },
                include: kind.include,
                order: [['deletedAt', 'DESC']],
                limit: LIMIT,
                paranoid: false,
            });
            return records.map(record => ({
                type,
                kind: kind.name,
                id: record.id,
                label: kind.label(record),
                customerId: record.customer?.id ?? null,
                customer: record.customer?.customer_name ?? null,
                deletedAt: record.deletedAt,
                deletedBy: record.updated_by,
                canRestore: mayRestore(req.user, record),
            }));
        }));

        const items = lists.flat().sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));
        return res.json({ status: 200, message: "Successfully fetched", items });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


router.post("/:type/:id/restore", async (req, res, next) => {

    const kind = Object.hasOwn(KINDS, req.params.type) && KINDS[req.params.type];
    if (!kind) return res.json({ status: 404, message: "Record does not exist" });

    try {
        const record = await kind.model.findByPk(req.params.id, { paranoid: false });
        if (!record || !record.deletedAt) return res.json({ status: 404, message: "That is not deleted." });
        if (!mayRestore(req.user, record)) {
            return res.json({ status: 403, message: "Only a manager can restore something someone else deleted." });
        }
        const problem = kind.conflict && await kind.conflict(record);
        if (problem) return res.json({ status: 409, message: problem });

        await record.restore();
        await record.update({ updated_by: auditName(req.user) });
        return res.json({ status: 200, message: "Successfully restored" });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }
})


module.exports = router;
