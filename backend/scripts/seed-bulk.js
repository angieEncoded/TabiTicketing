// A few thousand more made-up rows for testing lists, paging, searching and reports.
// Run it through the demo script:  node scripts/seed-demo.js --bulk
//
// The "random" choices come from a fixed seed, so every run builds the same data
// (only the dates move, to stay within the last six months).

const CUSTOMERS = 55;
const TICKETS = 450;
const NON_BILLABLE_CALLS = 45;

let seed = 20261213;
const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
};
const between = (low, high) => low + Math.floor(random() * (high - low + 1));
const pick = (list) => list[between(0, list.length - 1)];
const chance = (percent) => random() * 100 < percent;

const places = ['Maple', 'Iron Gate', 'Lakeside', 'North Fork', 'Copper Hill', 'Willow', 'Stonebridge', 'Red Barn', 'Silver Creek', 'Oak Hollow', 'Beacon', 'Fox Run', 'Juniper', 'Old Mill', 'Ridgeway', 'Pine Hollow', 'Larkspur', 'Granite', 'Meadow', 'Canal Street'];
const trades = [['Veterinary Clinic', 'vet'], ['Law Office', 'law'], ['Auto Repair', 'auto'], ['Realty', 'realty'], ['Pharmacy', 'rx'], ['Print Shop', 'print'], ['Family Medicine', 'health'], ['Insurance Agency', 'insure'], ['Construction', 'build'], ['Florist', 'flowers'], ['Architects', 'design'], ['Daycare', 'kids']];
const firstNames = ['Alex', 'Priya', 'Marcus', 'Elena', 'Devon', 'Nadia', 'Omar', 'Grace', 'Luis', 'Hana', 'Peter', 'Ines', 'Calvin', 'Ruth', 'Andre', 'Mei', 'Victor', 'Leah', 'Sergio', 'Tamsin'];
const lastNames = ['Nguyen', 'Brooks', 'Ferrari', 'Haddad', 'Kim', 'Olsen', 'Mensah', 'Price', 'Romero', 'Sato', 'Walsh', 'Zielinski', 'Dubois', 'Ibrahim', 'Carter', 'Moreno', 'Varga', 'Ellis'];
const jobTitles = ['Owner', 'Office Manager', 'Front Desk', 'Bookkeeper', 'Operations Lead', 'Receptionist', 'Partner'];
const towns = [['Millbrook', 'NY', '12545'], ['Port Ellis', 'NJ', '08755'], ['Cedar Ridge', 'PA', '17011'], ['Riverside', 'PA', '17868'], ['Fairview', 'NJ', '07022'], ['Ashford', 'CT', '06278']];
const streets = ['Main Street', 'Depot Road', 'Commerce Drive', 'Church Lane', 'Route 9', 'Elm Avenue'];

const hardware = [['Desktop', 'Dell', 'OptiPlex 7010'], ['Desktop', 'HP', 'Elite Mini 800'], ['Laptop', 'Lenovo', 'ThinkPad E14'], ['Laptop', 'Dell', 'Latitude 5450'], ['Printer', 'Brother', 'HL-L2350DW'], ['Printer', 'Canon', 'imageCLASS MF455dw'], ['Server', 'Dell', 'PowerEdge T160'], ['Switch', 'Netgear', 'GS324T']];
const firewalls = [['Watchguard Firebox', 'T45', '12.11.3'], ['Watchguard Firebox', 'M290', '12.10.4'], ['Dell Sonicwall', 'TZ270', '7.1.1'], ['Cisco', 'Firepower 1010', '7.4.1']];
const providers = ['Comcast Business', 'Verizon Fios', 'Spectrum', 'Optimum'];
const software = [['Microsoft', 'Microsoft 365 Business Premium'], ['Adobe', 'Acrobat Pro'], ['Intuit', 'QuickBooks Desktop'], ['ESET', 'Endpoint Security'], ['Veeam', 'Backup Essentials']];

// [title, agenda, what the technician noted along the way, what the customer is told]
const jobs = [
    ['Email not syncing on a phone', 'Mail stopped updating on the phone yesterday.', ['Account password had changed. Phone still held the old one.', 'Removed and re-added the account.'], 'We updated the saved password on your phone and confirmed mail is arriving again.'],
    ['Printer prints blank pages', 'Every job comes out blank.', ['Ran a cleaning cycle with no change.', 'Replaced the toner and printed a test page.'], 'We replaced the empty toner cartridge and tested printing.'],
    ['Computer is very slow to start', 'Takes several minutes to reach the desktop.', ['Too many programs starting at sign-in.', 'Disk health checked out fine.'], 'We turned off programs that were starting unnecessarily, so your computer now starts much faster.'],
    ['Shared drive missing', 'The S: drive disappeared after a restart.', ['Mapping script was failing on a renamed server.'], 'We corrected the setting that connects your computer to the shared drive.'],
    ['Cannot connect to the VPN from home', 'VPN times out while connecting.', ['Client software was two versions behind.', 'Updated and tested from a hotspot.'], 'We updated the remote access software and checked that you can connect from outside the office.'],
    ['Set up a computer for a new employee', 'New hire starts Monday.', ['Installed updates and standard programs.', 'Created the account and mailbox.'], 'We prepared a computer, email account and shared folder access for your new employee.'],
    ['Wi-Fi drops in the back office', 'Connection cuts out several times a day.', ['Channel was crowded by neighbouring networks.', 'Moved the access point.'], 'We adjusted and repositioned the wireless equipment to give a steadier signal.'],
    ['Backup reporting failures', 'Last night\'s backup did not finish.', ['Backup drive was full.', 'Rotated in a new drive and ran a full backup.'], 'We made room on your backup drive and confirmed a complete backup.'],
    ['Suspicious pop-ups in the browser', 'Ads appearing on every page.', ['Found an unwanted browser extension.', 'Removed it and ran a full scan.'], 'We removed unwanted software from your browser and scanned the computer.'],
    ['Phone system has no dial tone', 'Desk phones show registering.', ['Switch port was down after a power blip.'], 'We restored power and network to your phone equipment and tested calls.'],
    ['Monitor flickering', 'Right screen flickers on and off.', ['Swapped the cable, which fixed it.'], 'We replaced a faulty display cable.'],
    ['Software licence expired', 'Program says the trial has ended.', ['Renewal had gone to an old email address.', 'Applied the new key.'], 'We renewed your software licence and updated the contact address for future reminders.'],
];
const chatter = ['Left a voicemail, will try again this afternoon.', 'Customer confirmed the problem is still happening.', 'Remoted in while they were at lunch.', 'Waiting on a part, expected Thursday.', 'Checked the event log, nothing unusual.', 'Spoke to the office manager and agreed a time.', 'Rebooted and retested.', 'Documented the settings for next time.'];
const calls = ['Sales call about a new copier', 'Wrong number', 'Former client asking about old invoices', 'Vendor confirming a delivery', 'Home user asking for personal help', 'Recruiter calling', 'Question about our services', 'Robocall about extended warranty', 'Neighbouring business asking about Wi-Fi'];

const addBulkData = async ({ insert, lexical, daysAgo, transaction, techIds }) => {

    // formatted text, the way the editor saves it
    const rich = (intro, points) => lexical([['p', intro], ['ul', points]]).content;

    const accounts = [];
    for (let i = 0; i < CUSTOMERS; i++) {
        const [trade, short] = trades[i % trades.length];
        const place = places[(i + Math.floor(i / places.length) * 3) % places.length];
        const name = `${place} ${trade}`;
        const domain = `${place.replace(/ /g, '')}${short}${i}.example`.toLowerCase();
        const phone = `555-01${String(between(10, 99))}`;
        const opened = daysAgo(between(190, 700));
        const customerId = await insert('customers', {
            customer_name: name, primary_phone: phone, status: 'ACTIVE',
            website: `https://www.${domain}`, email: `info@${domain}`, email_domain: domain,
            isp: pick(['Fiber, 1 Gbps', 'Fiber, 500 Mbps', 'Cable, 300 Mbps', 'DSL, 50 Mbps']),
            office_suite: pick(['Microsoft 365 Business Basic', 'Microsoft 365 Business Premium', 'Google Workspace']),
            hours: pick(['Mon-Fri 8am-5pm', 'Mon-Sat 9am-6pm', 'Tue-Sun 7am-3pm']),
            notes: 'Demo customer (bulk).',
        }, transaction, opened);

        const [city, state, zip] = pick(towns);
        await insert('addresses', { type: 'BILLING', street1: `${between(1, 990)} ${pick(streets)}`, city, state, zip, country: 'US', customerId }, transaction, opened);
        if (chance(30)) {
            await insert('addresses', { type: 'SHIPPING', street1: `${between(1, 990)} ${pick(streets)}`, city, state, zip, country: 'US', customerId }, transaction, opened);
        }

        const contactIds = [];
        for (let n = between(1, 5); n > 0; n--) {
            const first_name = pick(firstNames);
            const last_name = pick(lastNames);
            contactIds.push(await insert('contacts', {
                first_name, last_name, job_title: pick(jobTitles), email: `${first_name}.${last_name}@${domain}`.toLowerCase(),
                work_phone: phone, cell_phone: `555-01${String(between(10, 99))}`, status: 'ACTIVE', customerId,
            }, transaction, opened));
        }

        for (let n = between(2, 8); n > 0; n--) {
            const [equipment_type, vendor, model] = pick(hardware);
            await insert('equipment', {
                equipment_type, vendor, model, serial_number: `DEMO-${customerId}-${n}`,
                internal_ip_address: `192.168.10.${20 + n}`, customerId,
                purchase_date: daysAgo(between(200, 1500)).toISOString().slice(0, 10),
                warranty_expires: daysAgo(-between(-200, 900)).toISOString().slice(0, 10),
            }, transaction, opened);
        }

        if (chance(70)) {
            const [vendor, model, firmware_version] = pick(firewalls);
            await insert('firewalls', {
                purpose: 'Primary - Perimeter', status: 'Active', vendor, model, firmware_version, serial_number: `DEMO-FW-${customerId}`,
                isp: pick(providers), isp_ip_type: 'Static IP', external_ip_address: `203.0.113.${between(2, 250)}`,
                webui_address: 'https://192.168.10.1:8080', internal_ip_address: '192.168.10.1', primary_subnet: '192.168.10.0/24',
                sold_date: null, purchase_date: null, warranty_expires: null, end_of_life: null, install_date: null, customerId,
            }, transaction, opened);
        }
        for (let n = between(0, 2); n > 0; n--) {
            const [vendor_name, product_name] = pick(software);
            await insert('licenses', { product_name, vendor_name, license_key: `DEMO-${customerId}-${between(1000, 9999)}`, expires: daysAgo(-between(-60, 500)), customerId }, transaction, opened);
        }

        accounts.push({ customerId, contactIds });
    }

    // one ticket with its tasks and comments
    const addTicket = async ({ age, status, title, agenda, solution, notesAlong, customerId, contactId, commentCount, nonBillable, running }) => {
        const opened = daysAgo(age, between(8, 15), between(0, 59));
        const userId = pick(techIds);

        const tasks = [];
        const finished = status === 'CLOSED' ? between(1, 3) : between(0, 2);
        for (let n = 0; n < finished; n++) {
            const start = daysAgo(Math.max(age - n, 1), between(8, 16), between(0, 59));
            tasks.push({ task_name: n === 0 ? 'Initial work' : 'Follow up', start_time: start, minutes: between(5, 95) });
        }
        const ticketId = await insert('tickets', {
            title, agenda, status, priority: pick(['LOW', 'NORMAL', 'NORMAL', 'NORMAL', 'HIGH', 'CRITICAL']),
            ticket_type: pick(['REMOTE', 'REMOTE', 'ONSITE', 'BUILD', 'HYBRID']),
            ticket_time: tasks.reduce((sum, t) => sum + t.minutes, 0),
            customer_solution: solution, non_billable: nonBillable ? 1 : 0,
            technical_details: customerId && chance(40) ? rich('What was found:', notesAlong) : null,
            customerId, contactId, userId,
        }, transaction, opened);

        for (const t of tasks) {
            const end_time = new Date(t.start_time.getTime() + t.minutes * 60000);
            await insert('ticket_times', { task_name: t.task_name, start_time: t.start_time, end_time, status: 'CLOSED', ticketId, userId }, transaction, t.start_time);
        }
        if (running) {
            const start = new Date(Date.now() - between(10, 90) * 60000);
            await insert('ticket_times', { task_name: 'Working on it now', start_time: start, status: 'OPEN', ticketId, userId }, transaction, start);
        }

        for (let n = 0; n < commentCount; n++) {
            let comment = n < notesAlong.length ? notesAlong[n] : pick(chatter);
            if (chance(15)) comment = rich('Update:', [pick(chatter), pick(chatter), pick(chatter)]);
            if (chance(3)) comment = Array.from({ length: 30 }, () => pick(chatter)).join(' ');
            // spread from the day it was opened towards today
            const daysAfter = Math.floor((age - 1) * (n / Math.max(commentCount, 1)));
            await insert('ticket_comments', { comment, ticketId, userId: pick(techIds) }, transaction, daysAgo(Math.max(age - daysAfter, 1), 9 + (n % 8), between(0, 59)));
        }
    };

    for (let i = 0; i < TICKETS; i++) {
        const { customerId, contactIds } = pick(accounts);
        const [title, agenda, notesAlong, solution] = pick(jobs);
        const stillOpen = i % 8 === 0; // about one in eight
        const status = stillOpen ? pick(['OPEN', 'INPROGRESS', 'WAITINGONCUST']) : 'CLOSED';
        await addTicket({
            age: stillOpen ? between(1, 30) : between(1, 180),
            status, title, agenda, notesAlong, customerId,
            contactId: chance(90) ? pick(contactIds) : null,
            // a few closed ones without a solution, so the report has something to warn about
            solution: status === 'CLOSED' && !chance(5) ? solution : null,
            commentCount: i % 60 === 0 ? between(12, 25) : between(0, 5),
            nonBillable: chance(8),
            running: stillOpen && i % 64 === 0,
        });
    }

    for (let i = 0; i < NON_BILLABLE_CALLS; i++) {
        const title = pick(calls);
        await addTicket({
            age: between(1, 180), status: i % 15 === 0 ? 'NONBILLABLE' : 'CLOSED', title, agenda: null,
            notesAlong: ['Took a message.'], solution: null, customerId: null, contactId: null,
            commentCount: between(0, 2), nonBillable: false, running: false,
        });
    }

    for (const week of demoOnCall(techIds)) {
        await insert('on_call_weeks', week, transaction);
    }
    for (const day of demoCompanyDays()) {
        await insert('company_days', day, transaction);
    }

    for (const visit of demoSchedule(techIds, accounts.map(a => a.customerId))) {
        await insert('on_site_visits', visit, transaction);
    }

    return `${CUSTOMERS} more customers, ${TICKETS} more tickets and ${NON_BILLABLE_CALLS} non-billable calls`;
};

// Visits, remote days and time off for this week and next, for the calendar
function demoSchedule(techIds, customerIds) {
    const monday = new Date();
    monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
    const day = offset => {
        const d = new Date(monday);
        d.setDate(d.getDate() + offset);
        return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    };
    const slots = [['09:00', '12:00'], ['13:00', '15:00'], ['10:00', '11:30'], [null, null]];
    const reasons = ['Network check', 'Printer setup', 'New workstation install', 'Server maintenance', 'Wi-Fi survey'];
    const visits = [];
    let n = 0;
    for (const week of [0, 7]) {
        for (const [person, userId] of techIds.entries()) {
            for (let weekday = 0; weekday < 5; weekday++) {
                n++;
                if ((person + weekday + week) % 3 === 1) continue; // in the office
                const [start_time, end_time] = slots[n % slots.length];
                const type = n % 7 === 0 ? 'REMOTE' : n % 11 === 0 ? 'OFF' : 'ONSITE';
                visits.push({
                    userId, type, scheduled_date: day(week + weekday),
                    start_time: type === 'OFF' ? null : start_time, end_time: type === 'OFF' ? null : end_time,
                    customerId: type === 'ONSITE' ? customerIds[(n * 7) % customerIds.length] : null,
                    reason: type === 'ONSITE' ? reasons[n % reasons.length] : type === 'OFF' ? 'Vacation' : 'Working from home',
                });
            }
        }
    }
    return visits;
}

// The technicians take turns: last week and the seven after it
function demoOnCall(techIds) {
    const friday = new Date();
    friday.setDate(friday.getDate() - (friday.getDay() + 2) % 7 - 7);
    return Array.from({ length: 9 }, (_, week) => {
        const d = new Date(friday);
        d.setDate(d.getDate() + week * 7);
        return { start_date: dayString(d), userId: techIds[week % techIds.length] };
    });
}

// The holidays and early outs still to come around the new year
function demoCompanyDays() {
    const year = new Date().getFullYear();
    return [
        { date: `${year}-12-24`, type: 'EARLY_OUT', name: 'Christmas Eve', leave_time: '12:00' },
        { date: `${year}-12-25`, type: 'HOLIDAY', name: 'Christmas Day', leave_time: null },
        { date: `${year}-12-31`, type: 'EARLY_OUT', name: "New Year's Eve", leave_time: '15:00' },
        { date: `${year + 1}-01-01`, type: 'HOLIDAY', name: "New Year's Day", leave_time: null },
    ];
}

function dayString(d) {
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

module.exports = { addBulkData, demoSchedule, demoOnCall, demoCompanyDays };
