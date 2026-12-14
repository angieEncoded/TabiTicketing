const Joi = require("joi");

module.exports.customerSchema = Joi.object({
    customer_name: Joi.string().required(),
    primary_phone: Joi.string().required(),
    secondary_phone: Joi.string().allow('').allow(null),
    fax: Joi.string().allow('').allow(null),
    website: Joi.string().allow(''),
    email: Joi.string().allow(''),
    notes: Joi.string().allow(''),
    status: Joi.string().required(),
    email_domain: Joi.string().allow(''),
    email_host: Joi.string().allow(''),
    isp: Joi.string().allow(''),
    dns: Joi.string().allow(''),
    hours: Joi.string().allow(''),
    office_suite: Joi.string().allow(''),
    server_domain: Joi.string().allow(''),
    phone_system: Joi.string().allow(''),
    data_backup: Joi.string().allow(''),
    vpn_endpoint: Joi.string().allow(''),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
});


module.exports.firewallSchema = Joi.object({
    purpose: Joi.string().required(),
    status: Joi.string().required(),
    vendor: Joi.string().required(),
    model: Joi.string().required(),
    serial_number: Joi.string().allow(''),
    firmware_version: Joi.string().allow(''),

    isp: Joi.string().allow(''), 
    webui_address: Joi.string().allow(''),
    isp_ip_type: Joi.string().allow(''),
    external_ip_address: Joi.string().allow(''),
    subnet_mask: Joi.string().allow(''),
    gateway: Joi.string().allow(''),
    primary_dns: Joi.string().allow(''),
    secondary_dns: Joi.string().allow(''),
    tertiary_dns: Joi.string().allow(''),
    internal_ip_address: Joi.string().allow(''),
    primary_subnet: Joi.string().allow(''),
    secondary_subnet: Joi.string().allow(''),
    dmz: Joi.string().allow(''),
    wifi: Joi.string().allow(''),

    notes: Joi.string().allow(''),
    sold_date: Joi.date().allow(''),
    purchase_date: Joi.date().allow(''),
    warranty_expires: Joi.date().allow(''),
    end_of_life: Joi.date().allow(''),
    install_date: Joi.date().allow(''),

    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})


module.exports.visitSchema = Joi.object({
    userId: Joi.number().integer().required(),
    type: Joi.string().valid('ONSITE', 'REMOTE', 'OFF').required(),
    scheduled_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
    end_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).allow('', null),
    start_time: Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).allow('', null),
    end_time: Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).allow('', null),
    customerId: Joi.number().integer().allow('', null),
    contactId: Joi.number().integer().allow('', null),
    ticketId: Joi.number().integer().allow('', null),
    reason: Joi.string().max(255).allow('', null),
    notes: Joi.string().max(60000).allow('', null), // formatted text, stored as JSON
    added_by: Joi.string(),
    updated_by: Joi.string().required(),
})

module.exports.onCallSchema = Joi.object({
    start_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
    userId: Joi.number().integer().required().allow('', null),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

module.exports.rotationSchema = Joi.object({
    start_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
    userIds: Joi.array().items(Joi.number().integer()).min(1).max(52).required(),
    weeks: Joi.number().integer().min(1).max(104).required(),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

module.exports.companyDaySchema = Joi.object({
    date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
    type: Joi.string().valid('HOLIDAY', 'EARLY_OUT').required(),
    name: Joi.string().trim().max(255).required(),
    leave_time: Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).allow('', null),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

module.exports.addressSchema = Joi.object({
    type: Joi.string().required(),
    street1: Joi.string().required(),
    street2: Joi.string().allow(''),
    city: Joi.string().required(),
    county: Joi.string().allow(''),
    state: Joi.string().required(),
    zip: Joi.string().required(),
    country: Joi.string().required(),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

module.exports.equipmentSchema = Joi.object({
    equipment_type: Joi.string().required(),
    vendor: Joi.string().required(),
    model: Joi.string().required(),
    os_type: Joi.string().allow(''),
    os_version: Joi.string().allow(''),
    purchase_date: Joi.date().allow(''),
    sold_date: Joi.date().allow(''),
    install_date: Joi.date().allow(''),
    end_of_life: Joi.date().allow(''),
    warranty_expires: Joi.date().allow(''),
    internal_ip_address: Joi.string().allow(''),
    external_ip_address: Joi.string().allow(''),
    subnet_mask: Joi.string().allow(''),
    gateway: Joi.string().allow(''),
    primary_dns: Joi.string().allow(''),
    secondary_dns: Joi.string().allow(''),
    tertiary_dns: Joi.string().allow(''),
    serial_number: Joi.string().required(),
    service_tag: Joi.string().allow(''),
    notes: Joi.string().allow(''),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

module.exports.contactSchema = Joi.object({
    salutation: Joi.string().allow(''),
    first_name: Joi.string().required(),
    middle_name: Joi.string().allow(''),
    last_name: Joi.string().required(),
    work_phone: Joi.string().allow('').allow(null),
    extension: Joi.string().allow(''),
    cell_phone: Joi.string().allow('').allow(null),
    fax: Joi.string().allow(''),
    job_title: Joi.string().required(),
    email: Joi.string().allow(''),
    notes: Joi.string().allow(''),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})


module.exports.licenseSchema = Joi.object({
    product_name: Joi.string().required(),
    vendor_name: Joi.string().required(),
    sold_date: Joi.date().allow(''),
    purchase_date: Joi.date().allow(''),
    expires: Joi.date().allow(''),
    license_key: Joi.string().allow(''),
    email_of_record: Joi.string().allow(''),
    end_of_life: Joi.date().allow(''),
    notes: Joi.string().allow(''),
    customer_name: Joi.string().required(),
    license_file: Joi.object({
        mimetype: Joi.string().valid('image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain').required(),
        size: Joi.number().required(), // the upload limit is enforced by multer
    }).unknown(true), // Allow other multer properties
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

// editing a picture that is already saved
module.exports.pictureDetailsSchema = Joi.object({
    title: Joi.string().trim().max(255).required(),
    location: Joi.string().trim().max(255).allow('').required(),
    notes: Joi.string().allow('').required(),
    added_by: Joi.string(),
    updated_by: Joi.string().required(),
})

module.exports.pictureSchema = Joi.object({
    title: Joi.string().max(255).required(),
    location: Joi.string().max(255).allow(''),
    notes: Joi.string().allow(''),
    customer_name: Joi.string().required(),
    picture_file: Joi.object({
        mimetype: Joi.string().valid('image/jpeg', 'image/png', 'image/gif').required(),
        size: Joi.number().required(), // the upload limit is enforced by multer
    }).unknown(true), // Allow other multer properties
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

// An account's details, whether it is being added or edited
const userText = () => Joi.string().allow('', null);
const userDetails = {
    salutation: userText(),
    first_name: Joi.string().trim().required(),
    middle_name: userText(),
    last_name: Joi.string().trim().required(),
    work_phone: userText(),
    extension: userText(),
    cell_phone: userText(),
    job_title: userText(),
    work_email: Joi.string().trim().required(),
    personal_email: userText(),
    role: Joi.string().valid('SUPPORT', 'OFFICE', 'MGMT', 'SYSADMIN').required(),
    is_technician: Joi.boolean().required(),
    notes: userText(),
    updated_by: Joi.string().required(),
};

module.exports.userSchema = Joi.object({
    ...userDetails,
    status: Joi.string().valid('Active', 'Inactive').required(),
    password: Joi.string().min(12).max(256).required(),
    added_by: Joi.string().required(),
})

// status and password have their own routes
module.exports.userPutSchema = Joi.object(userDetails)

module.exports.ticketSchema = Joi.object({
    title: Joi.string().required(),
    non_billable: Joi.boolean(),
    agenda: Joi.string().allow(''),
    status: Joi.string().required(),
    priority: Joi.string().required(),
    ticket_type: Joi.string().required(),
    technical_details: Joi.string().allow(''),
    customer_solution: Joi.string().allow(''),
    notes: Joi.string().allow(''),
    contactId: Joi.string().allow(''),
    userId: Joi.string().required(),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

module.exports.startTicketTaskSchema = Joi.object({
    task_name: Joi.string().required(),
    contactId: Joi.number().allow(null),
    customerId: Joi.number().allow(null),
    userId: Joi.number().required(),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

// A quick ticket belongs to a customer, unless it is a non-billable call
module.exports.quickTicketSchema = Joi.object({
    title: Joi.string().trim().max(255).required(),
    nonBillable: Joi.boolean().required(),
    customerId: Joi.when('nonBillable', { is: true, then: Joi.valid(null), otherwise: Joi.number().required() }),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

module.exports.knowledgeArticleSchema = Joi.object({
    title: Joi.string().max(255).required(),
    category: Joi.string().max(255).allow('').allow(null),
    tags: Joi.string().max(255).allow('').allow(null),
    summary: Joi.string().allow('').allow(null),
    content: Joi.string().allow('').allow(null),
    content_text: Joi.string().allow('').allow(null),
    userId: Joi.number().allow(null),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

module.exports.ticketCommentSchema = Joi.object({
    comment: Joi.string().required(),
    userId: Joi.number().required(),
    added_by: Joi.string().required(),
    updated_by: Joi.string().required(),
})

// Vendors, the people who work there, and which customers use them
const optionalText = (max = 255) => Joi.string().trim().max(max).allow('', null);
const stamps = { added_by: Joi.string(), updated_by: Joi.string().required() };

module.exports.vendorSchema = Joi.object({
    name: Joi.string().trim().max(255).required(),
    services: optionalText(),
    support_phone: optionalText(),
    support_email: optionalText(),
    website: optionalText(),
    notes: Joi.string().max(500000).allow('', null),
    ...stamps,
})

module.exports.vendorContactSchema = Joi.object({
    name: Joi.string().trim().max(255).required(),
    job_title: optionalText(),
    work_phone: optionalText(),
    extension: optionalText(),
    cell_phone: optionalText(),
    email: optionalText(),
    ...stamps,
})

module.exports.customerVendorSchema = Joi.object({
    customerId: Joi.number().integer(),
    account_number: optionalText(),
    notes: optionalText(1000),
    ...stamps,
})

const optionalDay = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).allow('', null);

module.exports.serverSchema = Joi.object({
    name: Joi.string().trim().max(255).required(),
    server_type: Joi.string().valid('PHYSICAL', 'VIRTUAL', 'CLOUD').required(),
    status: Joi.string().valid('Active', 'Retired').required(),
    hostId: Joi.number().integer().allow('', null),
    ...Object.fromEntries(['roles', 'os', 'domain', 'internal_ip_address', 'subnet_mask', 'gateway', 'primary_dns', 'secondary_dns',
        'external_ip_address', 'credentials_location', 'vendor', 'model', 'serial_number', 'service_tag',
        'backup_software', 'backup_destination', 'backup_schedule'].map(name => [name, optionalText()])),
    management_address: optionalText(500),
    os_support_ends: optionalDay,
    purchase_date: optionalDay,
    warranty_expires: optionalDay,
    notes: Joi.string().max(500000).allow('', null),
    ...stamps,
})
