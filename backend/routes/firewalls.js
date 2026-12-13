const express = require("express");
const router = express.Router();
const Firewall = require("../models/Firewall")
const { Op } = require('sequelize');
const logger = require('../util/logger');
const { v4: uuidv4 } = require('uuid');
const { validateNewFirewall, validateFirewallPut } = require("../util/validationHelpers")

// /equipment/*

// fetch all active firewalls for a customer
router.get("/:customerId", async (req, res, next) => {

    try {
        // Search for equipment that belongs to a customer but not to a contact
        const { customerId } = req.params
        const firewall = await  Firewall.findAll({
            where: {
                [Op.and]:
                    [
                        { 'customerId': customerId },
                        { 'contactId': null },
                        { 'technicianId': null }
                    ],
            }
        })


        return res.json({status: 200, message: "Successfully fetched", firewall: firewall });

    } catch (error) {
        return res.json({ status: "500", message: error.message })
    }

})


// Add new firewall
router.post('/:recordType/:id', validateNewFirewall, async (req, res, next) => {

    const data = req.body;
    const { recordType, id } = req.params;
    let results;

    // Need to process some of this data
    if (data.sold_date === '') { data.sold_date = null }
    if (data.purchase_date === '') { data.purchase_date = null }
    if (data.warranty_expires === '') { data.warranty_expires = null }
    if (data.end_of_life === '') { data.end_of_life = null }
    if (data.install_date === '') { data.install_date = null }


    try {

        if (recordType === 'customer') {
            const customerFirewall = await Firewall.create({ uuid: uuidv4(), customerId: id, ...data })
            return res.json({status: 200, message: "Successfully saved", customerFirewall: customerFirewall });
        }

        return res.json({status: 200, message: "You reached the server, but there was no command to execute" });

    } catch (error) {
         return res.json({ status: "500", message: error.message })
    }

})




// Change one or more details of a firewall. The schema allows only its own fields,
// so it can't be moved to another customer this way.
router.put('/:id', validateFirewallPut, async (req, res, next) => {

    const data = req.body;
    const { id } = req.params;

    // a cleared date box arrives as an empty string
    for (const field of ['sold_date', 'purchase_date', 'warranty_expires', 'end_of_life', 'install_date']) {
        if (data[field] === '') { data[field] = null }
    }

    try {
        const firewall = await Firewall.findByPk(id);
        if (!firewall) {
            return res.json({ status: 404, message: "Record does not exist" });
        }

        await firewall.update(data);
        return res.json({ status: 200, message: "Successfully updated", firewall });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Marked as deleted, not removed
router.delete('/:id', require('../util/softDelete')(Firewall));

module.exports = router;