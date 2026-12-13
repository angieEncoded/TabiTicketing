// Fills the database with made-up demo data (customers, contacts, addresses, equipment,
// tickets with comments and time entries, knowledge base articles, vendors and three technicians),
// so you can try the app without entering everything by hand. Run from the backend folder:
//
//     node scripts/seed-demo.js            add the demo data
//     node scripts/seed-demo.js --bulk     add it plus a few thousand more rows for testing
//     node scripts/seed-demo.js --vendors  add only the demo vendors, if the rest is already there
//     node scripts/seed-demo.js --servers  the same, for the demo servers
//     node scripts/seed-demo.js --remove   remove it all again
//
// Removing leaves your own records alone, except ones you added to a demo customer, ticket
// or vendor, which go with it.
//
// Start the server once before running this, so the tables exist.
// All demo rows are marked added_by "Demo data"; the technicians use @demo.invalid emails
// and have no password, so nobody can log in as them.

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
const { randomUUID } = require('crypto');
const { QueryTypes } = require('sequelize');
const db = require('../util/database');
const { ask, close } = require('./prompt');
const { addBulkData } = require('./seed-bulk');
const { addVendors, hasDemoVendors } = require('./seed-vendors');
const { addServers, hasDemoServers } = require('./seed-servers');

const MARK = 'Demo data';
const DEMO_EMAIL = '%@demo.invalid';
const IN_DEV = process.env.INDEV === 'true';

// ---------------------------------------------------------------- helpers

const daysAgo = (days, hour = 10, minute = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour, minute, 0, 0);
    return d;
};

// Inserts one row and returns its new id. Every demo row gets a uuid, the demo marker and timestamps.
const insert = async (table, row, transaction, when = new Date()) => {
    const full = { uuid: randomUUID(), added_by: MARK, updated_by: MARK, createdAt: when, updatedAt: when, ...row };
    const columns = Object.keys(full);
    const sql = `INSERT INTO \`${table}\` (${columns.map((c) => `\`${c}\``).join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
    const [id] = await db.query(sql, { replacements: Object.values(full), type: QueryTypes.INSERT, transaction });
    return id;
};

// Builds the Lexical editor JSON the knowledge base stores, from a simple outline:
// ['h2', 'Heading'], ['p', 'Paragraph'], ['ul', ['item', 'item']]
const lexical = (blocks) => {
    const text = (t) => ({ detail: 0, format: 0, mode: 'normal', style: '', text: t, type: 'text', version: 1 });
    const base = { direction: null, format: '', indent: 0, version: 1 };
    const children = blocks.map(([kind, value]) => {
        if (kind === 'h2') return { ...base, type: 'heading', tag: 'h2', children: [text(value)] };
        if (kind === 'ul') {
            return {
                ...base, type: 'list', listType: 'bullet', start: 1, tag: 'ul',
                children: value.map((item, i) => ({ ...base, type: 'listitem', value: i + 1, children: [text(item)] })),
            };
        }
        return { ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: [text(value)] };
    });
    const plain = blocks.map(([kind, value]) => (kind === 'ul' ? value.join('\n') : value)).join('\n\n');
    return { content: JSON.stringify({ root: { ...base, type: 'root', children } }), content_text: plain };
};

// ---------------------------------------------------------------- the demo data

const technicians = [
    { first_name: 'Robin', last_name: 'Alvarez', job_title: 'Senior Technician', work_email: 'robin.alvarez@demo.invalid' },
    { first_name: 'Sam', last_name: 'Okafor', job_title: 'Field Technician', work_email: 'sam.okafor@demo.invalid' },
    { first_name: 'Jordan', last_name: 'Lee', job_title: 'Help Desk Technician', work_email: 'jordan.lee@demo.invalid' },
];

// Fictional businesses. Phone numbers use the 555-01xx range set aside for fiction,
// and web/email addresses use the reserved .example domain.
const customers = [
    {
        customer_name: 'Bluebird Bakery', domain: 'bluebirdbakery.example', phone: '555-0101',
        isp: 'Fiber, 500 Mbps', office_suite: 'Microsoft 365 Business Basic', hours: 'Tue-Sun 6am-3pm',
        address: ['14 Orchard Lane', 'Millbrook', 'NY', '12545'],
        contacts: [['Maria', 'Delgado', 'Owner'], ['Theo', 'Grant', 'Shift Manager']],
        equipment: [['Desktop', 'Dell', 'OptiPlex 7010'], ['Printer', 'Brother', 'HL-L2350DW'], ['Router', 'Ubiquiti', 'UniFi Express']],
    },
    {
        customer_name: 'Harbor Point Dental', domain: 'harborpointdental.example', phone: '555-0102',
        isp: 'Cable, 300 Mbps', office_suite: 'Microsoft 365 Business Premium', hours: 'Mon-Fri 8am-5pm',
        address: ['220 Wharf Street, Suite 3', 'Port Ellis', 'NJ', '08755'],
        contacts: [['Dr. Anita', 'Shah', 'Practice Owner'], ['Kevin', 'Morales', 'Office Manager'], ['Lily', 'Chen', 'Front Desk']],
        equipment: [['Desktop', 'HP', 'Elite Mini 800'], ['Desktop', 'HP', 'Elite Mini 800'], ['Switch', 'Netgear', 'GS324T']],
    },
    {
        customer_name: 'Cedar Ridge Public Library', domain: 'cedarridgelibrary.example', phone: '555-0103',
        isp: 'Fiber, 1 Gbps', office_suite: 'Google Workspace for Nonprofits', hours: 'Mon-Sat 9am-8pm',
        address: ['5 Library Plaza', 'Cedar Ridge', 'PA', '17011'],
        contacts: [['Helen', 'Novak', 'Library Director'], ['Marcus', 'Bell', 'Systems Volunteer']],
        equipment: [['Laptop', 'Lenovo', 'ThinkPad E14'], ['Laptop', 'Lenovo', 'ThinkPad E14'], ['Printer', 'Canon', 'imageCLASS MF455dw']],
    },
    {
        customer_name: 'Summit Peak Accounting', domain: 'summitpeakcpa.example', phone: '555-0104',
        isp: 'Fiber, 1 Gbps with LTE backup', office_suite: 'Microsoft 365 Business Premium', hours: 'Mon-Fri 8am-6pm (Jan-Apr: Sat 9am-1pm)',
        address: ['800 Market Street, Floor 4', 'Riverside', 'PA', '17868'],
        contacts: [['Diane', 'Foster', 'Managing Partner'], ['Raj', 'Patel', 'Staff Accountant']],
        equipment: [['Router', 'Watchguard', 'Firebox T45'], ['Laptop', 'Dell', 'Latitude 5450']],
    },
    {
        customer_name: 'Greenway Landscaping', domain: 'greenwaylandscaping.example', phone: '555-0105',
        isp: 'Cable, 200 Mbps', office_suite: 'Microsoft 365 Business Basic', hours: 'Mon-Sat 7am-5pm',
        address: ['42 Quarry Road', 'Millbrook', 'NY', '12545'],
        contacts: [['Tom', 'Becker', 'Owner'], ['Ava', 'Ruiz', 'Office Coordinator']],
        equipment: [['Desktop', 'Lenovo', 'ThinkCentre M70q'], ['Laptop', 'Microsoft', 'Surface Laptop 6']],
    },
];

// [customer index, contact index, technician index, days ago opened, status, priority, type, title, agenda, comments, time entries in minutes]
const tickets = [
    [0, 0, 0, 2, 'OPEN', 'HIGH', 'REMOTE', 'Card reader not connecting to register', 'Square reader shows offline since this morning. Register PC restarted once, no change.', ['Called Maria, walking her through re-pairing the reader.'], []],
    [0, 1, 1, 9, 'CLOSED', 'NORMAL', 'ONSITE', 'New receipt printer setup', 'Install the new receipt printer at the front counter and test with the POS.', ['Printer installed and test receipts printed fine.', 'Theo confirmed it works during the morning rush.'], [45, 20]],
    [1, 1, 0, 1, 'INPROGRESS', 'CRITICAL', 'REMOTE', 'Imaging software cannot reach the server', 'X-ray imaging on operatory 2 fails to save images to the server share.', ['Server share is reachable from other rooms. Checking the workstation\'s mapped drive and credentials.'], [35]],
    [1, 2, 2, 6, 'WAITINGONCUST', 'NORMAL', 'REMOTE', 'Front desk scanner sends blank pages', 'Insurance cards scan as blank pages since the Windows update.', ['Reinstalled the scanner driver. Waiting for Lily to test with a real card.'], [25]],
    [1, 1, 1, 20, 'CLOSED', 'LOW', 'REMOTE', 'Add new hygienist to email', 'New hire starts Monday: needs a mailbox and access to the shared calendar.', ['Mailbox created, calendar shared, welcome email sent to Kevin with sign-in steps.'], [15]],
    [2, 0, 2, 4, 'OPEN', 'NORMAL', 'BUILD', 'Prepare two laptops for the teen lab', 'Set up two loaner laptops with the standard patron image and kiosk browser.', [], []],
    [2, 1, 1, 13, 'CLOSED', 'NORMAL', 'ONSITE', 'Wi-Fi drops in the reading room', 'Patrons report Wi-Fi disconnects near the back windows.', ['Moved the access point 10 feet and changed the channel. Signal is solid now.'], [60, 30]],
    [3, 0, 0, 3, 'INPROGRESS', 'HIGH', 'REMOTE', 'Tax software update before filing season', 'Update the tax software on the server and all workstations before Monday.', ['Server updated. Workstations scheduled for tonight after hours.'], [50]],
    [3, 1, 2, 11, 'CLOSED', 'NORMAL', 'REMOTE', 'Raj locked out after password change', 'Account locked after too many sign-in attempts from an old phone.', ['Unlocked the account and removed the old phone from his mail setup.'], [10]],
    [3, 0, 0, 27, 'CLOSED', 'CRITICAL', 'ONSITE', 'Firewall replaced after power surge', 'Firewall would not boot after the storm. Office offline.', ['Swapped in the spare Firebox and restored the configuration from backup.', 'Recommended a UPS for the network closet; Diane approved.'], [90, 40]],
    [4, 0, 1, 5, 'OPEN', 'LOW', 'REMOTE', 'Set up shared calendar for crews', 'Tom wants a calendar the crew leads can see on their phones.', [], []],
    [4, 1, 2, 16, 'CLOSED', 'NORMAL', 'REMOTE', 'Invoices print with cut-off margins', 'Invoices from the accounting app cut off the right edge.', ['Changed the default paper size from A4 to Letter. Fixed.'], [20]],
];

const articles = [
    {
        title: 'Resetting a user\'s Microsoft 365 password', category: 'How-To', tags: 'microsoft 365, passwords, accounts',
        summary: 'Steps for resetting a password and getting the user signed back in.',
        blocks: [
            ['h2', 'Before you start'],
            ['p', 'Confirm who you are talking to. Call back on the number in their contact record rather than one they give you.'],
            ['h2', 'Steps'],
            ['ul', ['Open the Microsoft 365 admin center and go to Users, then Active users.', 'Select the user and choose Reset password.', 'Let the system create a password and require a change at next sign-in.', 'Give the temporary password to the user over the phone, never by email.']],
            ['h2', 'Afterwards'],
            ['p', 'Add a comment to the ticket noting that the password was reset and how the user was verified.'],
        ],
    },
    {
        title: 'New workstation checklist', category: 'Checklists', tags: 'onboarding, workstations, build',
        summary: 'Everything a new computer needs before it goes to a customer.',
        blocks: [
            ['h2', 'Checklist'],
            ['ul', ['Install all Windows updates and reboot until none remain.', 'Install the customer\'s standard apps and the remote support agent.', 'Turn on BitLocker and save the recovery key in the customer\'s record.', 'Record the serial number and service tag in Equipment.', 'Sign in as the user and check email, printers and shared drives.']],
            ['p', 'Attach a photo of the asset tag to the customer\'s pictures for easy reference.'],
        ],
    },
    {
        title: 'Printer shows offline', category: 'Troubleshooting', tags: 'printers, network',
        summary: 'Quick checks for the most common printer problem.',
        blocks: [
            ['h2', 'Quick checks'],
            ['ul', ['Is the printer on and showing an IP address on its screen?', 'Can you ping that address from the workstation?', 'Does the printer port on the workstation still point at the same address?']],
            ['h2', 'Usual fix'],
            ['p', 'Most offline printers have picked up a new IP address. Give the printer a reserved address on the router, then update the port on each workstation.'],
        ],
    },
];

// ---------------------------------------------------------------- add / remove

const requiredTables = ['users', 'customers', 'contacts', 'addresses', 'equipment', 'tickets', 'ticket_comments', 'ticket_times', 'knowledge_articles', 'firewalls', 'licenses', 'pictures', 'on_site_visits', 'on_call_weeks', 'company_days', 'vendors', 'vendor_contacts', 'customer_vendors', 'servers'];

const checkTables = async () => {
    const existing = (await db.query('SHOW TABLES', { type: QueryTypes.SELECT })).map((row) => Object.values(row)[0].toLowerCase());
    const missing = requiredTables.filter((t) => !existing.includes(t));
    if (missing.length) {
        console.log(`These tables don't exist yet: ${missing.join(', ')}. Start the server once (it creates them), then run this again.`);
        return false;
    }
    return true;
};

const countDemo = async () => {
    const [{ n }] = await db.query('SELECT COUNT(*) n FROM customers WHERE added_by = ?', { replacements: [MARK], type: QueryTypes.SELECT });
    return Number(n);
};

const addDemoData = async (bulk) => {
    let extra = '';
    await db.transaction(async (transaction) => {
        const techIds = [];
        for (const tech of technicians) {
            // one account per email, so use the one that is already there
            const [existing] = await db.query('SELECT id FROM users WHERE work_email = ?', { replacements: [tech.work_email], type: QueryTypes.SELECT, transaction });
            if (existing) {
                techIds.push(existing.id);
                continue;
            }
            techIds.push(await insert('users', { ...tech, status: 'Active', role: 'SUPPORT', is_technician: '1', notes: 'Demo technician. Has no password, so it cannot log in.' }, transaction));
        }

        const custIds = [];
        const contactIds = [];
        for (const [i, c] of customers.entries()) {
            const opened = daysAgo(60 - i * 5);
            const customerId = await insert('customers', {
                customer_name: c.customer_name, primary_phone: c.phone, status: 'ACTIVE',
                website: `https://www.${c.domain}`, email: `info@${c.domain}`, email_domain: c.domain,
                isp: c.isp, office_suite: c.office_suite, hours: c.hours,
                notes: 'Demo customer. Remove all demo data with: node scripts/seed-demo.js --remove',
            }, transaction, opened);
            custIds.push(customerId);

            const [street1, city, state, zip] = c.address;
            await insert('addresses', { type: 'BILLING', street1, city, state, zip, country: 'US', customerId }, transaction, opened);

            const ids = [];
            for (const [first_name, last_name, job_title] of c.contacts) {
                const local = `${first_name.replace(/^Dr\. /, '')}.${last_name}`.toLowerCase();
                ids.push(await insert('contacts', {
                    first_name, last_name, job_title, email: `${local}@${c.domain}`,
                    work_phone: c.phone, status: 'ACTIVE', customerId,
                }, transaction, opened));
            }
            contactIds.push(ids);

            for (const [n, [equipment_type, vendor, model]] of c.equipment.entries()) {
                await insert('equipment', {
                    equipment_type, vendor, model, serial_number: `DEMO-${customerId}-${n + 1}`,
                    internal_ip_address: `192.168.10.${20 + n}`, customerId,
                    purchase_date: daysAgo(400 + n * 30).toISOString().slice(0, 10),
                    warranty_expires: daysAgo(-700 + n * 30).toISOString().slice(0, 10),
                }, transaction, opened);
            }
        }

        for (const [cust, contact, tech, days, status, priority, ticket_type, title, agenda, comments, times] of tickets) {
            const opened = daysAgo(days, 9, 15);
            const userId = techIds[tech];
            const ticketId = await insert('tickets', {
                title, agenda, status, priority, ticket_type, ticket_time: times.reduce((a, b) => a + b, 0),
                customer_solution: status === 'CLOSED' ? comments[comments.length - 1] : null,
                customerId: custIds[cust], contactId: contactIds[cust][contact], userId,
            }, transaction, opened);

            for (const [n, comment] of comments.entries()) {
                await insert('ticket_comments', { comment, ticketId, userId }, transaction, daysAgo(Math.max(days - n, 0), 11 + n, 30));
            }
            for (const [n, minutes] of times.entries()) {
                const start = daysAgo(Math.max(days - n, 0), 13, 0);
                const end = new Date(start.getTime() + minutes * 60000);
                await insert('ticket_times', { task_name: n === 0 ? 'Initial work' : 'Follow up', start_time: start, end_time: end, status: 'CLOSED', ticketId, userId }, transaction, start);
            }
        }

        for (const [n, article] of articles.entries()) {
            const { blocks, ...fields } = article;
            await insert('knowledge_articles', { ...fields, ...lexical(blocks), userId: techIds[n % techIds.length] }, transaction, daysAgo(40 - n * 7));
        }

        await addVendors({ insert, lexical, transaction, mark: MARK });
        await addServers({ insert, lexical, transaction, mark: MARK });

        if (bulk) {
            extra = await addBulkData({ insert, lexical, daysAgo, transaction, techIds });
        }
    });

    console.log(`Added ${customers.length} customers with contacts, addresses and equipment, ${tickets.length} tickets, ${articles.length} knowledge base articles, ${technicians.length} technicians some vendors and some servers.`);
    if (extra) console.log(`Also added ${extra}.`);
};

const removeDemoData = async () => {
    await db.transaction(async (transaction) => {
        const del = (sql, replacements) => db.query(sql, { replacements, transaction });
        const demoCustomers = 'SELECT id FROM customers WHERE added_by = ?';
        const demoTickets = `SELECT id FROM tickets WHERE added_by = ? OR customerId IN (${demoCustomers})`;
        const demoUsers = 'SELECT id FROM users WHERE added_by = ? AND work_email LIKE ?';
        // Children first, so the foreign keys are satisfied
        const demoVendors = 'SELECT id FROM vendors WHERE added_by = ?';
        await del(`DELETE FROM customer_vendors WHERE added_by = ? OR customerId IN (${demoCustomers}) OR vendorId IN (${demoVendors})`, [MARK, MARK, MARK]);
        await del(`DELETE FROM vendor_contacts WHERE added_by = ? OR vendorId IN (${demoVendors})`, [MARK, MARK]);
        await del('DELETE FROM vendors WHERE added_by = ?', [MARK]);
        await del(`DELETE FROM on_site_visits WHERE added_by = ? OR customerId IN (${demoCustomers}) OR ticketId IN (${demoTickets}) OR userId IN (${demoUsers})`,
            [MARK, MARK, MARK, MARK, MARK, DEMO_EMAIL]);
        await del(`DELETE FROM on_call_weeks WHERE added_by = ? OR userId IN (${demoUsers})`, [MARK, MARK, DEMO_EMAIL]);
        await del('DELETE FROM company_days WHERE added_by = ?', [MARK]);
        await del(`DELETE FROM ticket_comments WHERE added_by = ? OR ticketId IN (${demoTickets})`, [MARK, MARK, MARK]);
        await del(`DELETE FROM ticket_times WHERE added_by = ? OR ticketId IN (${demoTickets})`, [MARK, MARK, MARK]);
        // virtual machines first, as they point at their hosts
        await del(`DELETE FROM servers WHERE hostId IS NOT NULL AND (added_by = ? OR customerId IN (${demoCustomers}))`, [MARK, MARK]);
        await del(`DELETE FROM servers WHERE added_by = ? OR customerId IN (${demoCustomers})`, [MARK, MARK]);
        for (const table of ['equipment', 'firewalls', 'licenses', 'pictures']) {
            await del(`DELETE FROM ${table} WHERE added_by = ? OR customerId IN (${demoCustomers})`, [MARK, MARK]);
        }
        await del(`DELETE FROM tickets WHERE added_by = ? OR customerId IN (${demoCustomers})`, [MARK, MARK]);
        // your own tickets that were handed to a demo technician become unassigned
        await del(`UPDATE tickets SET userId = NULL WHERE userId IN (${demoUsers})`, [MARK, DEMO_EMAIL]);
        await del('DELETE FROM knowledge_articles WHERE added_by = ?', [MARK]);
        for (const table of ['addresses', 'contacts']) {
            await del(`DELETE FROM ${table} WHERE added_by = ? OR customerId IN (${demoCustomers})`, [MARK, MARK]);
        }
        await del('DELETE FROM customers WHERE added_by = ?', [MARK]);
        await del('DELETE FROM users WHERE added_by = ? AND work_email LIKE ?', [MARK, DEMO_EMAIL]);
    });
    console.log('Demo data removed.');
};

const main = async () => {
    if (!(await checkTables())) return;
    const removing = process.argv.includes('--remove');

    if (removing) {
        await removeDemoData();
        return;
    }

    if (process.argv.includes('--vendors')) {
        if (await hasDemoVendors(MARK)) {
            console.log('The demo vendors are already here.');
            return;
        }
        const added = await db.transaction(transaction => addVendors({ insert, lexical, transaction, mark: MARK }));
        console.log(`Added ${added}.`);
        return;
    }

    if (process.argv.includes('--servers')) {
        if (await hasDemoServers(MARK)) {
            console.log('The demo servers are already here.');
            return;
        }
        const added = await db.transaction(transaction => addServers({ insert, lexical, transaction, mark: MARK }));
        console.log(`Added ${added}.`);
        return;
    }

    if (await countDemo()) {
        console.log('The demo data is already here. To start fresh, run: node scripts/seed-demo.js --remove');
        return;
    }

    if (!IN_DEV) {
        const answer = await ask('INDEV is not "true", so this looks like a live server. Add made-up demo data anyway? (y/n): ');
        if (answer.toLowerCase() !== 'y') {
            console.log('Nothing changed.');
            return;
        }
    }

    await addDemoData(process.argv.includes('--bulk'));
    console.log('Log in and open Customers or Tickets to look around. Remove it later with: node scripts/seed-demo.js --remove');
};

main()
    .catch((error) => {
        console.error('Something went wrong, and nothing was changed:', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        close();
        await db.close();
    });
