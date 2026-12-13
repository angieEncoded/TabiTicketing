const Sequelize = require('sequelize');
const db = require("../util/database");

const OnSiteVisit = db.define('on_site_visit', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    reason: {type: Sequelize.STRING, allowNull: false},
    scheduled_date: {type: Sequelize.DATEONLY, allowNull: true},
    type: {type: Sequelize.STRING, allowNull: false, defaultValue: 'ONSITE'}, // ONSITE, REMOTE or OFF
    end_date: {type: Sequelize.DATEONLY, allowNull: true}, // only for entries lasting several days
    start_time: {type: Sequelize.STRING(5), allowNull: true}, // "09:30"; no times means all day
    end_time: {type: Sequelize.STRING(5), allowNull: true},
    notes: {type: Sequelize.TEXT, allowNull: true},
    added_by: {type: Sequelize.STRING, allowNull: false},
    updated_by: {type:Sequelize.STRING, allowNull: false},
    uuid: {type: Sequelize.UUID, allowNull: false},
}, {paranoid: true})

module.exports = OnSiteVisit;