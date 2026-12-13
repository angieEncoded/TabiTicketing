import regexPatterns from '../../util/regexPatterns';

// TODO - enter these into the database and query from there, these are just examples
export const purposes = [
    { name: 'Primary - Perimeter' },
    { name: 'Secondary - Internal' },
    { name: 'Failover - Perimeter' },
    { name: 'Failover - Internal' },
    { name: 'Other - see notes' },
];

export const vendors = [
    { name: 'Watchguard Firebox' },
    { name: 'Watchguard Cloud' },
    { name: 'Dell Sonicwall' },
    { name: 'Cisco' },
    { name: 'Other - See Notes' },
];

export const ipTypes = [
    { name: 'ISP DHCP Reservation' },
    { name: 'Static IP' },
    { name: 'DHCP - Dynamic Addressing' },
    { name: 'Other - See Notes' },
];

export const statuses = [
    { name: 'Active', abbreviation: 'Active' },
    { name: 'Powered-down Spare', abbreviation: 'Spare' },
    { name: 'Decommissioned', abbreviation: 'Decom' },
];

const required = { required: true, pattern: regexPatterns.alphaNumeric };
const optional = { required: false, pattern: regexPatterns.alphaNumeric };
const date = { required: false, pattern: regexPatterns.date };

const text = (name, label, rules = optional) => ({ name, label, rules });
const day = (name, label) => ({ name, label, rules: date, type: 'date' });

// Every editable field, in the groups shown on the Firewalls tab
export const firewallGroups = [
    {
        title: 'Device',
        fields: [
            { ...text('purpose', 'Purpose', required), options: purposes },
            { ...text('status', 'Status', required), options: statuses },
            { ...text('vendor', 'Vendor', required), options: vendors },
            text('model', 'Model', required),
            text('serial_number', 'Serial Number'),
            text('firmware_version', 'Firmware'),
        ],
    },
    {
        title: 'Internet',
        fields: [
            text('isp', 'ISP'),
            { ...text('webui_address', 'WebUI Address', { required: false, pattern: regexPatterns.website }), copyable: true },
            { ...text('isp_ip_type', 'IP Type'), options: ipTypes },
            { ...text('external_ip_address', 'External IP'), copyable: true },
            text('subnet_mask', 'Subnet Mask'),
            text('gateway', 'Gateway'),
            text('primary_dns', 'Primary DNS'),
            text('secondary_dns', 'Secondary DNS'),
            text('tertiary_dns', 'Tertiary DNS'),
        ],
    },
    {
        title: 'Inside the network',
        fields: [
            { ...text('internal_ip_address', 'Internal IP'), copyable: true },
            text('primary_subnet', 'Primary Subnet'),
            text('secondary_subnet', 'Secondary Subnet'),
            text('dmz', 'DMZ Subnet'),
            text('wifi', 'Wi-Fi Subnet'),
        ],
    },
    {
        title: 'Dates and notes',
        fields: [
            day('sold_date', 'Sold'),
            day('purchase_date', 'Purchased'),
            day('install_date', 'Installed'),
            day('warranty_expires', 'Warranty Expires'),
            day('end_of_life', 'End of Life'),
            { name: 'notes', label: 'Notes', type: 'richtext' },
        ],
    },
];
