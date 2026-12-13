// When a ticket was closed, for the closed ticket history. Tickets closed before this are
// left empty, and the history shows when they were last updated instead.

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        const table = require('../models/Ticket').getTableName();
        const existing = await queryInterface.describeTable(table);
        if (!existing.closed_at) {
            await queryInterface.addColumn(table, 'closed_at', { type: Sequelize.DATE, allowNull: true });
        }
    },
};
