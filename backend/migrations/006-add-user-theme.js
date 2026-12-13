// Each user can choose how the app looks: LIGHT, DARK or AUTO (match the computer).

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        const table = require('../models/User').getTableName();
        const existing = await queryInterface.describeTable(table);
        if (!existing.theme) {
            await queryInterface.addColumn(table, 'theme', { type: Sequelize.STRING, allowNull: false, defaultValue: 'LIGHT' });
        }
    },
};
