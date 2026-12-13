// Made-up vendors for the demo data, with their people and links to the demo customers.
// Phone numbers use the 555-01xx range set aside for fiction, and addresses use .example.
// Used by seed-demo.js, which also removes them.

const { QueryTypes } = require('sequelize');
const db = require('../util/database');

// people: [name, role, work phone, extension, cell phone]
// customers: [demo customer name, account number, note]
const vendors = [
    {
        name: 'Keystone Copy Systems', services: 'Copiers, Printers', phone: '1-800-555-0111', domain: 'keystonecopy.example',
        notes: ['Have the serial number from the front panel ready.', ['Toner is under contract and ships next day.', 'Ask for dispatch if a machine is completely down.']],
        people: [['Pat Rivera', 'Account rep', '555-0142', '12', '555-0143'], ['Dana Whitfield', 'Field technician', '', '', '555-0144']],
        customers: [['Bluebird Bakery', 'KCS-20417', 'Copier in the back office'], ['Harbor Point Dental', 'KCS-20583', ''], ['Cedar Ridge Public Library', 'KCS-19002', 'Two public copiers, coin boxes are not theirs'], ['Summit Peak Accounting', 'KCS-21144', 'Fourth floor']],
    },
    {
        name: 'Northline Voice', services: 'Phone system', phone: '1-800-555-0120', domain: 'northlinevoice.example',
        notes: ['Changes to extensions can be made in the portal. Porting a number takes about two weeks.', []],
        people: [['Sam Ito', 'Implementation lead', '555-0151', '204', '555-0152']],
        customers: [['Harbor Point Dental', 'NV-8841', '6 handsets'], ['Summit Peak Accounting', 'NV-9027', '14 handsets'], ['Greenway Landscaping', 'NV-9310', '']],
    },
    {
        name: 'BrightWave Fiber', services: 'Internet', phone: '1-800-555-0130', domain: 'brightwavefiber.example',
        notes: ['Check the light on the fiber box before calling.', ['Solid green: the line is fine, look inside.', 'Red or off: call it in.']],
        people: [['Alicia Moreno', 'Business support', '555-0161', '', '']],
        customers: [['Bluebird Bakery', '448-1029-55', ''], ['Cedar Ridge Public Library', '448-0071-20', 'Nonprofit rate'], ['Summit Peak Accounting', '448-2210-09', 'LTE backup on the same account']],
    },
    {
        name: 'Ledgerline Software', services: 'Accounting software', phone: '1-800-555-0140', domain: 'ledgerline.example',
        notes: ['Support is busiest January to April. Open a ticket online first and quote its number.', []],
        people: [['Chris Okonkwo', 'Support engineer', '555-0171', '3', '']],
        customers: [['Summit Peak Accounting', 'LIC-55-7781', 'Server license, 8 seats'], ['Greenway Landscaping', 'LIC-55-8102', '']],
    },
    {
        name: 'ClearView Imaging', services: 'Dental imaging software', phone: '1-800-555-0150', domain: 'clearviewimaging.example',
        notes: ['They need to remote in themselves. Never update the database without them.', []],
        people: [['Morgan Lee', 'Technical support', '555-0181', '', ''], ['Jess Harmon', 'Account manager', '555-0182', '', '555-0183']],
        customers: [['Harbor Point Dental', 'CVI-3308', 'Three operatories']],
    },
    {
        name: 'Shelfmark Systems', services: 'Library catalog', phone: '1-800-555-0160', domain: 'shelfmark.example',
        notes: ['Hosted by them. Outages show on their status page.', []],
        people: [['Ruth Abernathy', 'Customer success', '555-0191', '', '']],
        customers: [['Cedar Ridge Public Library', 'SM-0442', '']],
    },
    {
        name: 'TillPoint', services: 'Point of sale, Card readers', phone: '1-800-555-0170', domain: 'tillpoint.example',
        notes: ['Readers pair from the register menu, not from Windows.', []],
        people: [['Devon Brooks', 'Merchant support', '555-0196', '', '']],
        customers: [['Bluebird Bakery', 'TP-771204', 'Two registers'], ['Greenway Landscaping', 'TP-780015', 'Mobile readers on the trucks']],
    },
    {
        name: 'Watchtower Security', services: 'Security cameras, Door access', phone: '1-800-555-0180', domain: 'watchtowersec.example',
        notes: ['After hours calls go to a monitoring desk. Give the site code first.', []],
        people: [['Frankie Duarte', 'Installer', '', '', '555-0199']],
        customers: [['Summit Peak Accounting', 'SITE-0931', ''], ['Cedar Ridge Public Library', 'SITE-1184', '']],
    },
];

const hasDemoVendors = async (mark) => {
    const [{ n }] = await db.query('SELECT COUNT(*) n FROM vendors WHERE added_by = ?', { replacements: [mark], type: QueryTypes.SELECT });
    return Number(n) > 0;
};

const addVendors = async ({ insert, lexical, transaction, mark }) => {
    let links = 0;
    for (const { domain, phone, notes: [intro, points], people, customers, ...vendor } of vendors) {
        const vendorId = await insert('vendors', {
            ...vendor, support_phone: phone, support_email: `support@${domain}`, website: `https://support.${domain}`,
            notes: lexical([['p', intro], ...(points.length ? [['ul', points]] : [])]).content,
        }, transaction);

        for (const [name, job_title, work_phone, extension, cell_phone] of people) {
            const email = `${name.toLowerCase().replace(/ /g, '.')}@${domain}`;
            await insert('vendor_contacts', { name, job_title, work_phone, extension, cell_phone, email, vendorId }, transaction);
        }

        for (const [customer_name, account_number, note] of customers) {
            const [customer] = await db.query('SELECT id FROM customers WHERE added_by = ? AND customer_name = ? AND deletedAt IS NULL LIMIT 1',
                { replacements: [mark, customer_name], type: QueryTypes.SELECT, transaction });
            if (!customer) continue; // that demo customer isn't here
            await insert('customer_vendors', { account_number, notes: note, customerId: customer.id, vendorId }, transaction);
            links++;
        }
    }
    return `${vendors.length} vendors with their people and ${links} customer links`;
};

module.exports = { addVendors, hasDemoVendors };
