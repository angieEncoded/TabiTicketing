const Sequelize = require('sequelize');
const db = require("../util/database");

// An API key lets a script or service (e.g. Claude writing Session History) call the API
// as a specific user without a password or session.
// The key itself is shown once when created and never stored: only its SHA-256 hash is kept.
//   key_prefix - the first characters of the key, so it can be found and identified in lists
//   scopes     - comma separated top level API sections the key may use (e.g. "knowledge-base"),
//                or "*" for everything the user can do
const ApiKey = db.define('api_key', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    name: {type: Sequelize.STRING, allowNull: false},
    key_prefix: {type: Sequelize.STRING(16), allowNull: false},
    key_hash: {type: Sequelize.STRING(64), allowNull: false},
    scopes: {type: Sequelize.STRING, allowNull: false},
    last_used_at: {type: Sequelize.DATE, allowNull: true},
    expires_at: {type: Sequelize.DATE, allowNull: true},
    revoked_at: {type: Sequelize.DATE, allowNull: true},
    added_by: {type: Sequelize.STRING, allowNull: false},
}, {
    // Named here rather than "unique: true" on the column: with sync({ alter: true }) that
    // adds another copy of the index on every start, until the table refuses any more
    indexes: [{ name: 'key_prefix', unique: true, fields: ['key_prefix'] }],
    defaultScope: {
        attributes: { exclude: ['key_hash'] },
    },
    scopes: {
        withHash: {},
    },
})

module.exports = ApiKey;
