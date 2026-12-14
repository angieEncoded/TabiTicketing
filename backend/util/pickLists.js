// The lists people can manage. `defaults` is what a new install starts with, and
// `locked` entries can't be renamed or removed because the app treats them specially.
// A list with `codes` is one where records store a short code instead of the name; there
// `locked` holds codes, and `last` names the ones that always sort to the bottom.
const LISTS = {
    equipment_type: { title: 'Equipment types', defaults: ['Desktop', 'Laptop', 'Router', 'Switch', 'Printer'] },
    equipment_vendor: { title: 'Equipment makes', defaults: ['Lenovo', 'Dell', 'HP', 'Sonicwall', 'Cisco', 'Watchguard', 'Other - See Notes'] },
    software_vendor: { title: 'Software vendors (licenses)', defaults: ['Microsoft', 'Revo', 'Google', 'Microsystems', 'Municipal Software', 'Spatial Data SDL', 'Edmunds GovTech'] },
    address_type: { title: 'Address types', defaults: ['Billing', 'Shipping', 'Other'], locked: ['Billing'] },
    // `hint` is shown wherever an entry can be added
    picture_location: {
        title: 'Picture locations',
        hint: "Name places by job role, not by person: \"Clerk's Office\" still makes sense after Dana leaves.",
        defaults: ['Server Room', 'Datacenter', "Clerk's Office"],
    },
    ticket_status: {
        title: 'Ticket statuses',
        hint: 'A ticket counts as open until it is Closed.',
        codes: true,
        defaults: [
            { code: 'OPEN', name: 'Open' },
            { code: 'INPROGRESS', name: 'In Progress' },
            { code: 'WAITINGONCUST', name: 'Waiting on Customer' },
            { code: 'CLOSED', name: 'Closed' },
            { code: 'NONBILLABLE', name: 'Non-billable Call' },
        ],
        locked: ['OPEN', 'CLOSED', 'NONBILLABLE'],
        last: ['CLOSED', 'NONBILLABLE'],
    },
    ticket_type: {
        title: 'Ticket types',
        codes: true,
        defaults: [{ code: 'REMOTE', name: 'Remote' }, { code: 'BUILD', name: 'Build' }, { code: 'ONSITE', name: 'On Site' }, { code: 'HYBRID', name: 'Hybrid' }],
    },
    salutation: { title: 'Salutations', defaults: ['Mr.', 'Ms.', 'Mrs.', 'Mx.', 'Dr.', 'Prof.', 'Rev.', 'Hon.', 'Capt.', 'Col.', 'Lt.', 'Sgt.'] },
};

const isLocked = (list, item) => {
    const key = String((LISTS[list]?.codes ? item.code : item.name) ?? '').toLowerCase();
    return Boolean(LISTS[list]?.locked?.some(locked => locked.toLowerCase() === key));
};

module.exports = { LISTS, isLocked };
