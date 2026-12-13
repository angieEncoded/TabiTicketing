// Made-up servers for two of the demo customers, with virtual machines on their hosts.
// Serial numbers are obviously fake, and addresses are private ones.
// Used by seed-demo.js, which also removes them.

const { QueryTypes } = require('sequelize');
const db = require('../util/database');

const network = host => ({
    internal_ip_address: `192.168.10.${host}`, subnet_mask: '255.255.255.0', gateway: '192.168.10.1',
    primary_dns: '192.168.10.11', secondary_dns: '192.168.10.1',
});
const login = 'Password manager: customer folder';

// dates are given as days from today, so the warnings stay realistic whenever this is run
const inDays = days => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

// customer: [server, ...], each with the machines that run on it
const servers = {
    'Harbor Point Dental': [
        {
            name: 'HPD-HOST1', server_type: 'PHYSICAL', roles: 'Hypervisor', os: 'Windows Server 2022', ...network(10),
            management_address: 'https://192.168.10.9', vendor: 'Dell', model: 'PowerEdge T160', serial_number: 'DEMO-SRV-001',
            service_tag: 'DEMO001', purchase_date: inDays(-1035), warranty_expires: inDays(60),
            backup_software: 'Image backup agent', backup_destination: 'NAS in the server closet, copied offsite', backup_schedule: 'Nightly',
            machines: [
                { name: 'HPD-DC1', roles: 'Domain controller, DNS, DHCP', os: 'Windows Server 2022', domain: 'harborpoint.local', ...network(11) },
                { name: 'HPD-IMAGING', roles: 'Application, SQL, File', os: 'Windows Server 2016', domain: 'harborpoint.local', ...network(12) },
            ],
        },
    ],
    'Summit Peak Accounting': [
        {
            name: 'SPA-HOST1', server_type: 'PHYSICAL', roles: 'Hypervisor', os: 'Windows Server 2019', ...network(10),
            management_address: 'https://192.168.10.9', vendor: 'HP', model: 'ProLiant ML30', serial_number: 'DEMO-SRV-002',
            purchase_date: inDays(-700), warranty_expires: inDays(395),
            backup_software: 'Image backup agent', backup_destination: 'Cloud', backup_schedule: 'Every 4 hours',
            machines: [
                { name: 'SPA-DC1', roles: 'Domain controller, DNS', os: 'Windows Server 2019', domain: 'summitpeak.local', ...network(11) },
                { name: 'SPA-TAX', roles: 'Application, Remote desktop', os: 'Windows Server 2022', domain: 'summitpeak.local', ...network(13), management_address: 'https://remote.summitpeakcpa.example' },
            ],
        },
        {
            name: 'SPA-OLDFILE', server_type: 'PHYSICAL', status: 'Retired', roles: 'File', os: 'Windows Server 2012 R2',
            notes: 'Kept powered off until the partners agree to have it wiped.',
        },
    ],
};

const hasDemoServers = async (mark) => {
    const [{ n }] = await db.query('SELECT COUNT(*) n FROM servers WHERE added_by = ?', { replacements: [mark], type: QueryTypes.SELECT });
    return Number(n) > 0;
};

const addServers = async ({ insert, lexical, transaction, mark }) => {
    let added = 0;
    const add = async ({ machines = [], notes, ...server }, customerId, hostId = null) => {
        const id = await insert('servers', {
            status: 'Active', credentials_location: login, ...server,
            ...(notes && { notes: lexical([['p', notes]]).content }),
            customerId, hostId,
        }, transaction);
        added++;
        for (const machine of machines) await add({ server_type: 'VIRTUAL', ...machine }, customerId, id);
    };

    for (const [customer_name, list] of Object.entries(servers)) {
        const [customer] = await db.query('SELECT id FROM customers WHERE added_by = ? AND customer_name = ? AND deletedAt IS NULL LIMIT 1',
            { replacements: [mark, customer_name], type: QueryTypes.SELECT, transaction });
        if (!customer) continue; // that demo customer isn't here
        for (const server of list) await add(server, customer.id);
    }
    // servers used to be listed as demo equipment; don't show them twice
    await db.query("DELETE FROM equipment WHERE added_by = ? AND equipment_type = 'Server'", { replacements: [mark], transaction });
    return `${added} servers, including their virtual machines`;
};

module.exports = { addServers, hasDemoServers };
