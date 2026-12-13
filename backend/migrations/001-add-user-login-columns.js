// Adds the login columns to users (from the login work, December 2026).
// A fresh database already gets these from the User model; this brings older databases up to date.

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        const columns = await queryInterface.describeTable('users');

        if (!columns.password_hash) {
            await queryInterface.addColumn('users', 'password_hash', { type: Sequelize.STRING(255), allowNull: true });
        }
        if (!columns.last_login) {
            await queryInterface.addColumn('users', 'last_login', { type: Sequelize.DATE, allowNull: true });
        }
    },

    async down({ context: { queryInterface } }) {
        const columns = await queryInterface.describeTable('users');

        if (columns.last_login) {
            await queryInterface.removeColumn('users', 'last_login');
        }
        if (columns.password_hash) {
            await queryInterface.removeColumn('users', 'password_hash');
        }
    },
};
