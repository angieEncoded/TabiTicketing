const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Server = require("../models/Server");
const Customer = require("../models/Customer");
const softDelete = require('../util/softDelete');
const { serverSchema } = require("../util/validationSchemas");

// /servers

const validate = (req, res, next) => {
    const { error, value } = serverSchema.validate(req.body);
    if (error) {
        return res.json({ status: 400, message: error.details.map(d => d.message).join(",") });
    }
    // an empty box means no date and no host
    for (const name of ['os_support_ends', 'purchase_date', 'warranty_expires', 'hostId']) {
        if (value[name] === '') value[name] = null;
    }
    req.body = value;
    next();
};

const handle = work => async (req, res) => {
    try {
        return res.json(await work(req));
    } catch (error) {
        return res.json({ status: 500, message: error.message });
    }
};

const missing = { status: 404, message: "Record does not exist" };

// Virtual machines run on a physical or cloud server at the same customer, one level deep.
// Returns why the save can't happen, or nothing.
const hostProblem = async (body, customerId, server) => {
    if (body.server_type !== 'VIRTUAL') {
        body.hostId = null;
        return null;
    }
    if (server && await Server.count({ where: { hostId: server.id } })) {
        return "Virtual machines run on this one. Move them to another host first.";
    }
    if (!body.hostId) return null; // hosted somewhere we don't record

    const host = await Server.findOne({ where: { id: body.hostId, customerId } });
    return !host || host.id === server?.id || host.server_type === 'VIRTUAL'
        ? "Choose a physical or cloud server belonging to this customer as the host."
        : null;
};


router.get("/customer/:customerId", handle(async req => {
    const servers = await Server.findAll({ where: { customerId: req.params.customerId }, order: [['name', 'ASC']] });
    return { status: 200, message: "Successfully fetched", servers };
}));


router.post("/customer/:customerId", validate, handle(async req => {
    const customer = await Customer.findByPk(req.params.customerId);
    if (!customer) return missing;

    const problem = await hostProblem(req.body, customer.id);
    if (problem) return { status: 409, message: problem };

    const server = await Server.create({ uuid: uuidv4(), ...req.body, customerId: customer.id });
    return { status: 200, message: "Successfully saved", server };
}));


router.put("/:id", validate, handle(async req => {
    const server = await Server.findByPk(req.params.id);
    if (!server) return missing;

    const problem = await hostProblem(req.body, server.customerId, server);
    if (problem) return { status: 409, message: problem };

    await server.update(req.body);
    return { status: 200, message: "Successfully updated", server };
}));


router.delete("/:id", softDelete(Server, {
    refuse: async server => await Server.count({ where: { hostId: server.id } })
        && "Virtual machines run on this one. Move or delete them first.",
}));


module.exports = router;
