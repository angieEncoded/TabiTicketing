const Sequelize = require('sequelize');
const db = require("../util/database");

const text = () => ({ type: Sequelize.STRING, allowNull: true });
const day = () => ({ type: Sequelize.DATEONLY, allowNull: true });

// A customer's server. A virtual machine points at the server it runs on with hostId.
const Server = db.define('server', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    name: {type: Sequelize.STRING, allowNull: false},
    server_type: {type: Sequelize.STRING, allowNull: false}, // PHYSICAL, VIRTUAL or CLOUD
    status: {type: Sequelize.STRING, allowNull: false, defaultValue: 'Active'}, // Active or Retired
    roles: text(), // typed freely, with commas between them
    os: text(),
    os_support_ends: day(), // only needed when the app can't tell from the name
    domain: text(),

    internal_ip_address: text(),
    subnet_mask: text(),
    gateway: text(),
    primary_dns: text(),
    secondary_dns: text(),
    external_ip_address: text(),
    management_address: {type: Sequelize.STRING(500), allowNull: true}, // iDRAC, iLO or a web console
    credentials_location: text(), // where the login is kept, never the login itself

    // hardware, for physical servers
    vendor: text(),
    model: text(),
    serial_number: text(),
    service_tag: text(),
    purchase_date: day(),
    warranty_expires: day(),

    backup_software: text(),
    backup_destination: text(),
    backup_schedule: text(),

    notes: {type: Sequelize.TEXT('medium'), allowNull: true},
    added_by: {type: Sequelize.STRING, allowNull: false},
    updated_by: {type:Sequelize.STRING, allowNull: false},
    uuid: {type: Sequelize.UUID, allowNull: false},
}, {paranoid: true})

module.exports = Server;
