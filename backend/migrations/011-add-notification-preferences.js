// Each user chooses which notifications they get.

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        const table = require('../models/User').getTableName();
        const existing = await queryInterface.describeTable(table);
        if (!existing.notify_unassigned) {
            await queryInterface.addColumn(table, 'notify_unassigned', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true });
        }
        if (!existing.email_notifications) {
            await queryInterface.addColumn(table, 'email_notifications', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false });
        }
    },
};
