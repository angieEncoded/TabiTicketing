const Sequelize = require('sequelize');
const db = require("../util/database");

// Who is on call for one week, from the Friday it starts until the next Friday
const OnCallWeek = db.define('on_call_week', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    start_date: {type: Sequelize.DATEONLY, allowNull: false}, // always a Friday
    added_by: {type: Sequelize.STRING, allowNull: false},
    updated_by: {type: Sequelize.STRING, allowNull: false},
    uuid: {type: Sequelize.UUID, allowNull: false},
}, {paranoid: true})

module.exports = OnCallWeek;
