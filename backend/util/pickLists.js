// The lists people can manage. `defaults` is what a new install starts with, and
// `locked` entries can't be renamed or removed because the app treats them specially.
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
    salutation: { title: 'Salutations', defaults: ['Mr.', 'Ms.', 'Mrs.', 'Mx.', 'Dr.', 'Prof.', 'Rev.', 'Hon.', 'Capt.', 'Col.', 'Lt.', 'Sgt.'] },
};

const isLocked = (list, name) => Boolean(LISTS[list]?.locked?.some(locked => locked.toLowerCase() === String(name).toLowerCase()));

module.exports = { LISTS, isLocked };
