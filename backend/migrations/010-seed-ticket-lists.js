// Ticket statuses and types became managed lists. Their entries carry the code tickets already
// store, in a column the list table may not have yet.

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        const table = require('../models/PickList').getTableName();
        const existing = await queryInterface.describeTable(table);
        if (!existing.code) {
            await queryInterface.addColumn(table, 'code', { type: Sequelize.STRING(70), allowNull: true });
        }
        await require('./008-seed-pick-lists').up();
    },
};
