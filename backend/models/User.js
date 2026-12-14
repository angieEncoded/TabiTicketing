const Sequelize = require('sequelize');
const db = require("../util/database");

const User = db.define('user', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    salutation: {type: Sequelize.STRING, allowNull: true},
    first_name: {type: Sequelize.STRING, allowNull: false},
    middle_name: {type: Sequelize.STRING, allowNull: true},
    last_name: {type: Sequelize.STRING, allowNull: false},
    work_phone: {type: Sequelize.STRING, allowNull: true},
    extension: {type: Sequelize.STRING, allowNull: true},
    cell_phone: {type: Sequelize.STRING, allowNull: true},
    job_title: {type: Sequelize.TEXT, allowNull: true},
    work_email: {type: Sequelize.STRING, allowNull: false},
    personal_email: {type: Sequelize.STRING, allowNull: true},
    status: {type: Sequelize.STRING, allowNull: false},
    role:  {type: Sequelize.STRING, allowNull: false},
    is_technician:  {type: Sequelize.STRING, allowNull: false},
    notes: {type: Sequelize.TEXT('medium'), allowNull: true},
    theme: {type: Sequelize.STRING, allowNull: false, defaultValue: 'LIGHT'}, // LIGHT, DARK or AUTO
    notify_unassigned: {type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true},
    email_notifications: {type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false},
    default_visit_type: {type: Sequelize.STRING, allowNull: false, defaultValue: 'ONSITE'},
    password_hash: {type: Sequelize.STRING(255), allowNull: true},
    last_login: {type: Sequelize.DATE, allowNull: true},
    must_change_password: {type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false}, // set when someone else chose the password
    added_by: {type: Sequelize.STRING, allowNull: false},
    updated_by: {type:Sequelize.STRING, allowNull: false},
    uuid: {type: Sequelize.UUID, allowNull: false},
}, {
    paranoid: true,
    // One account per sign in email, deleted accounts included. Declared here, not as
    // `unique: true` on the column, so that syncing doesn't add another copy every start.
    indexes: [{ name: 'users_work_email_unique', unique: true, fields: ['work_email'] }],
    // Never send password hashes anywhere by default, including when users are
    // included in other queries (tickets, comments, etc).
    // Use User.scope('withPassword') only where a login is being checked.
    defaultScope: {
        attributes: { exclude: ['password_hash'] },
    },
    scopes: {
        // Selecting this scope replaces the default one, which brings password_hash back
        withPassword: {},
    },
})

module.exports = User;