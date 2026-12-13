const Sequelize = require('sequelize');
const db = require("../util/database");

// A person who works at a vendor
const VendorContact = db.define('vendor_contact', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true },
    name: { type: Sequelize.STRING, allowNull: false },
    job_title: { type: Sequelize.STRING, allowNull: true },
    work_phone: { type: Sequelize.STRING, allowNull: true },
    extension: { type: Sequelize.STRING, allowNull: true },
    cell_phone: { type: Sequelize.STRING, allowNull: true },
    email: { type: Sequelize.STRING, allowNull: true },
    added_by: { type: Sequelize.STRING, allowNull: false },
    updated_by: { type: Sequelize.STRING, allowNull: false },
    uuid: { type: Sequelize.UUID, allowNull: false },
}, { paranoid: true })

module.exports = VendorContact;
