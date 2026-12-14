const Sequelize = require('sequelize');
const db = require("../util/database");

// One entry in one of the drop-down lists people can manage. Most records keep the name itself,
// so changing those lists never changes anything already saved. Tickets keep the `code`, so a
// renamed status or type shows its new name everywhere.
const PickList = db.define('pick_list_item', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    list: {type: Sequelize.STRING(40), allowNull: false},
    name: {type: Sequelize.STRING(60), allowNull: false},
    code: {type: Sequelize.STRING(70), allowNull: true},
    added_by: {type: Sequelize.STRING, allowNull: false},
    updated_by: {type:Sequelize.STRING, allowNull: false},
    uuid: {type: Sequelize.UUID, allowNull: false},
}, {
    paranoid: true,
    indexes: [{ name: 'pick_list_items_list_name', unique: true, fields: ['list', 'name'] }],
})

module.exports = PickList;
