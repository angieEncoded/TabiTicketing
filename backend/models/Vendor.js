const Sequelize = require('sequelize');
const db = require("../util/database");

// A third party the team calls to help a customer: a copier company, a software maker, etc.
const Vendor = db.define('vendor', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true },
    name: { type: Sequelize.STRING, allowNull: false },
    services: { type: Sequelize.STRING, allowNull: true }, // what they support
    support_phone: { type: Sequelize.STRING, allowNull: true },
    support_email: { type: Sequelize.STRING, allowNull: true },
    website: { type: Sequelize.STRING, allowNull: true },
    notes: { type: Sequelize.TEXT('medium'), allowNull: true },
    added_by: { type: Sequelize.STRING, allowNull: false },
    updated_by: { type: Sequelize.STRING, allowNull: false },
    uuid: { type: Sequelize.UUID, allowNull: false },
}, { paranoid: true })

module.exports = Vendor;
