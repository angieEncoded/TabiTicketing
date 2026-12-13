const db = require('./database');

// The users table allows one account per email. A database from before that rule may already
// hold doubles, which would stop the index being added with an unhelpful message, so name them.
const checkUniqueEmails = async () => {
    const tables = await db.getQueryInterface().showAllTables();
    if (!tables.includes('users')) return; // a new install

    const [rows] = await db.query('SELECT work_email FROM users GROUP BY work_email HAVING COUNT(*) > 1', { logging: false });
    if (!rows.length) return;

    throw new Error(`More than one account uses: ${rows.map(row => row.work_email).join(', ')}. `
        + 'Each account needs its own work email, deleted accounts included. Change the extras in the users table, then start again.');
};

module.exports = checkUniqueEmails;
