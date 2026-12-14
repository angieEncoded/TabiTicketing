const Sequelize = require('sequelize');
const db = require("../util/database");

// Something a person should know about. Kept until read, and after, as a short history.
const Notification = db.define('notification', {
    id: { type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true },
    type: { type: Sequelize.STRING(30), allowNull: false }, // ASSIGNED, COMMENT or UNASSIGNED
    message: { type: Sequelize.STRING(500), allowNull: false },
    read_at: { type: Sequelize.DATE, allowNull: true },
    emailed_at: { type: Sequelize.DATE, allowNull: true },
}, { indexes: [{ name: 'notifications_user_read', fields: ['userId', 'read_at'] }] });

module.exports = Notification;
