const Sequelize = require('sequelize');
const db = require("../util/database");

// A day that is different for the whole company
const CompanyDay = db.define('company_day', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    date: {type: Sequelize.DATEONLY, allowNull: false},
    type: {type: Sequelize.STRING, allowNull: false}, // HOLIDAY or EARLY_OUT
    name: {type: Sequelize.STRING, allowNull: false},
    leave_time: {type: Sequelize.STRING(5), allowNull: true}, // "15:00", only for an early out
    added_by: {type: Sequelize.STRING, allowNull: false},
    updated_by: {type: Sequelize.STRING, allowNull: false},
    uuid: {type: Sequelize.UUID, allowNull: false},
}, {paranoid: true})

module.exports = CompanyDay;
