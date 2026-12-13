// A password set by someone else has to be replaced at the next sign in.

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        const table = require('../models/User').getTableName();
        const existing = await queryInterface.describeTable(table);
        if (!existing.must_change_password) {
            await queryInterface.addColumn(table, 'must_change_password', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false });
        }
    },
};
