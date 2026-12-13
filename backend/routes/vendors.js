const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Vendor = require("../models/Vendor");
const VendorContact = require("../models/VendorContact");
const CustomerVendor = require("../models/CustomerVendor");
const Customer = require("../models/Customer");
const softDelete = require('../util/softDelete');
const { vendorSchema, vendorContactSchema, customerVendorSchema } = require("../util/validationSchemas");

// /vendors
//
// Deleting a vendor leaves its people and customer links in place. They are out of sight
// with it, and come back if it is restored.

const validate = schema => (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    if (error) {
        return res.json({ status: 400, message: error.details.map(d => d.message).join(",") });
    }
    req.body = value; // with stray spaces trimmed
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
const byName = (...path) => [...path, 'name', 'ASC'];
const customerName = { model: Customer, attributes: ['id', 'customer_name'] };


router.get("/", handle(async () => {
    const vendors = await Vendor.findAll({
        include: [VendorContact, { model: CustomerVendor, include: [customerName] }],
        order: [byName(), byName(VendorContact)],
    });
    return { status: 200, message: "Successfully fetched", vendors };
}));


// the vendors one customer uses, with what is needed to call them
router.get("/customer/:customerId", handle(async req => {
    const links = await CustomerVendor.findAll({
        where: { customerId: req.params.customerId },
        include: [{ model: Vendor, required: true, include: [VendorContact] }],
        order: [byName(Vendor), byName(Vendor, VendorContact)],
    });
    return { status: 200, message: "Successfully fetched", links };
}));


router.get("/:id", handle(async req => {
    const vendor = await Vendor.findByPk(req.params.id, {
        include: [VendorContact, { model: CustomerVendor, include: [customerName] }],
        order: [byName(VendorContact), [CustomerVendor, Customer, 'customer_name', 'ASC']],
    });
    return vendor ? { status: 200, message: "Successfully fetched", vendor } : missing;
}));


router.post("/", validate(vendorSchema), handle(async req => {
    const vendor = await Vendor.create({ uuid: uuidv4(), ...req.body });
    return { status: 200, message: "Successfully saved", vendor };
}));


router.put("/:id", validate(vendorSchema), handle(async req => {
    const vendor = await Vendor.findByPk(req.params.id);
    if (!vendor) return missing;
    await vendor.update(req.body);
    return { status: 200, message: "Successfully updated", vendor };
}));


router.delete("/:id", softDelete(Vendor));


// people
router.post("/:id/contacts", validate(vendorContactSchema), handle(async req => {
    const vendor = await Vendor.findByPk(req.params.id);
    if (!vendor) return missing;
    const contact = await VendorContact.create({ uuid: uuidv4(), ...req.body, vendorId: vendor.id });
    return { status: 200, message: "Successfully saved", contact };
}));


router.put("/contacts/:id", validate(vendorContactSchema), handle(async req => {
    const contact = await VendorContact.findByPk(req.params.id);
    if (!contact) return missing;
    await contact.update(req.body);
    return { status: 200, message: "Successfully updated", contact };
}));


router.delete("/contacts/:id", softDelete(VendorContact));


// which customers use them
router.post("/:id/customers", validate(customerVendorSchema), handle(async req => {
    const vendor = await Vendor.findByPk(req.params.id);
    const customer = req.body.customerId && await Customer.findByPk(req.body.customerId);
    if (!vendor || !customer) return missing;

    if (await CustomerVendor.findOne({ where: { vendorId: vendor.id, customerId: customer.id } })) {
        return { status: 409, message: `${customer.customer_name} is already linked to ${vendor.name}.` };
    }
    const link = await CustomerVendor.create({ uuid: uuidv4(), ...req.body, vendorId: vendor.id, customerId: customer.id });
    return { status: 200, message: "Successfully saved", link };
}));


router.put("/links/:id", validate(customerVendorSchema), handle(async req => {
    const link = await CustomerVendor.findByPk(req.params.id);
    if (!link) return missing;
    // the pair itself doesn't change; unlink and link again for that
    const { account_number, notes, updated_by } = req.body;
    await link.update({ account_number, notes, updated_by });
    return { status: 200, message: "Successfully updated", link };
}));


router.delete("/links/:id", softDelete(CustomerVendor));


module.exports = router;
