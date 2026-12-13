// Fields edited with the rich text editor are stored as JSON, which is much bigger than
// the words in it. TEXT stops at 64KB, so give them MEDIUMTEXT (16MB).

const columns = {
    ticket: ['agenda', 'technical_details', 'customer_solution', 'notes'],
    ticket_comment: ['comment'],
    customer: ['notes'],
    contact: ['notes'],
    equipment: ['notes'],
    firewall: ['notes'],
    license: ['notes'],
    picture: ['notes'],
    user: ['notes'],
};

// Table names follow the model names, so look them up rather than guess the plurals
const modelFiles = {
    ticket: 'Ticket', ticket_comment: 'TicketComment', customer: 'Customer', contact: 'Contact',
    equipment: 'Equipment', firewall: 'Firewall', license: 'License', picture: 'Picture', user: 'User',
};

module.exports = {
    async up({ context: { queryInterface, Sequelize } }) {
        for (const [model, names] of Object.entries(columns)) {
            const table = require(`../models/${modelFiles[model]}`).getTableName();
            const existing = await queryInterface.describeTable(table);
            for (const name of names) {
                if (existing[name] && existing[name].type !== 'MEDIUMTEXT') {
                    await queryInterface.changeColumn(table, name, { type: Sequelize.TEXT('medium'), allowNull: true });
                }
            }
        }
    },
};
