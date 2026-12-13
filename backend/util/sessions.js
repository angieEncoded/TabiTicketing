const db = require('./database');

// Signs someone out everywhere. The session store keeps the user id inside a JSON string,
// so match it up to the comma or brace after it (5 must not match 50).
const endSessions = async userId => {
    const id = Number(userId);
    await db.query('DELETE FROM sessions WHERE data LIKE ? OR data LIKE ?', { replacements: [`%"userId":${id},%`, `%"userId":${id}}%`] });
};

module.exports = { endSessions };
