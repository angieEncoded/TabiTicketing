const Sequelize = require('sequelize');
const db = require("../util/database");

// One customer's use of one vendor. A customer has many vendors and a vendor serves many
// customers; what belongs to the pair, like the account number, lives here.
const CustomerVendor = db.define('customer_vendor', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true },
    account_number: { type: Sequelize.STRING, allowNull: true },
    notes: { type: Sequelize.STRING(1000), allowNull: true },
    added_by: { type: Sequelize.STRING, allowNull: false },
    updated_by: { type: Sequelize.STRING, allowNull: false },
    uuid: { type: Sequelize.UUID, allowNull: false },
}, { paranoid: true })

module.exports = CustomerVendor;
