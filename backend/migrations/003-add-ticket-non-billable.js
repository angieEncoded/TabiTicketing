// A customer's ticket can be marked non-billable (warranty work, fixing our own mistake),
// which keeps its time out of the billable hours report.

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        const table = require('../models/Ticket').getTableName();
        const existing = await queryInterface.describeTable(table);
        if (!existing.non_billable) {
            await queryInterface.addColumn(table, 'non_billable', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false });
        }
    },
};
