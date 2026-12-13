const Sequelize = require('sequelize');
const db = require("../util/database");

// Settings for the whole application, one row each
const AppSetting = db.define('app_setting', {
    name: {type: Sequelize.STRING(60), allowNull: false, primaryKey: true},
    value: {type: Sequelize.TEXT, allowNull: true},
    updated_by: {type:Sequelize.STRING, allowNull: false},
})

module.exports = AppSetting;
