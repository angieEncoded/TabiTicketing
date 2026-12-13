// The calendar. on_site_visits already held a date; a schedule entry also needs times, a
// type (on site, remote or time off) and a last day for time off that runs several days.
// Each user can also choose what their new entries start as.

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        const add = async (model, columns) => {
            const table = require(`../models/${model}`).getTableName();
            const existing = await queryInterface.describeTable(table);
            for (const [name, definition] of Object.entries(columns)) {
                if (!existing[name]) {
                    await queryInterface.addColumn(table, name, definition);
                }
            }
        };

        await add('OnSiteVisit', {
            type: { type: Sequelize.STRING, allowNull: false, defaultValue: 'ONSITE' },
            end_date: { type: Sequelize.DATEONLY, allowNull: true },
            start_time: { type: Sequelize.STRING(5), allowNull: true },
            end_time: { type: Sequelize.STRING(5), allowNull: true },
        });
        await add('User', {
            default_visit_type: { type: Sequelize.STRING, allowNull: false, defaultValue: 'ONSITE' },
        });
    },
};
