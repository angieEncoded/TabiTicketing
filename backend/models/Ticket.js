const Sequelize = require('sequelize');
const db = require("../util/database");

const Ticket = db.define('ticket', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    title: {type: Sequelize.STRING, allowNull: false},
    agenda: {type: Sequelize.TEXT('medium'), allowNull: true},
    status: {type: Sequelize.STRING, allowNull: true},
    priority: {type: Sequelize.STRING, allowNull: true},
    technical_details: {type: Sequelize.TEXT('medium'), allowNull: true},
    customer_solution: {type: Sequelize.TEXT('medium'), allowNull: true},
    ticket_time: {type: Sequelize.INTEGER, allowNull: true, defaultValue:0},
    ticket_type: {type: Sequelize.STRING, allowNull: false, defaultValue: 'REMOTE'},
    notes: {type: Sequelize.TEXT('medium'), allowNull: true},
    tags: {type: Sequelize.TEXT, allowNull: true},
    non_billable: {type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false},
    closed_at: {type: Sequelize.DATE, allowNull: true},
    added_by: {type: Sequelize.STRING, allowNull: false},
    updated_by: {type:Sequelize.STRING, allowNull: false},
    uuid: {type: Sequelize.UUID, allowNull: false},
}, {paranoid: true})

module.exports = Ticket;