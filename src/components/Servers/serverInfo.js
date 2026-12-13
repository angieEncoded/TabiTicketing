import { allTags } from '../Vendors/tags'

export const serverTypes = [
  { value: 'PHYSICAL', label: 'Physical' },
  { value: 'VIRTUAL', label: 'Virtual machine' },
  { value: 'CLOUD', label: 'Cloud' },
];

const commonRoles = ['Domain controller', 'File', 'SQL', 'Remote desktop', 'Print', 'DNS', 'DHCP', 'Application', 'Backup', 'Hypervisor'];

// Microsoft's end of extended support dates. A date entered on the server wins over these.
const windowsServerEnds = {
  2008: '2020-01-14', 2012: '2023-10-10', 2016: '2027-01-12', 2019: '2029-01-09', 2022: '2031-10-14', 2025: '2034-11-14',
};

export const supportEnds = server =>
  server.os_support_ends || windowsServerEnds[/server\s*(\d{4})/i.exec(server.os ?? '')?.[1]] || null;

const asDate = day => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
};

export const showDay = day => day ? asDate(day).toLocaleDateString('en-US', { dateStyle: 'medium' }) : '';

// What needs attention, worst first. Warranties warn 90 days ahead, operating systems 180.
export const warningsFor = (server, today = new Date()) => {
  if (server.status === 'Retired') return [];
  const now = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const check = (day, ahead, gone, soon) => {
    if (!day) return null;
    const left = Math.round((asDate(day) - now) / 86400000);
    if (left < 0) return { level: 'danger', text: gone };
    return left <= ahead ? { level: 'warning', text: `${soon} ${showDay(day)}` } : null;
  };

  return [
    check(supportEnds(server), 180, 'OS out of support', 'OS support ends'),
    server.server_type === 'PHYSICAL' && check(server.warranty_expires, 90, 'Warranty expired', 'Warranty ends'),
  ].filter(Boolean).sort((a, b) => (a.level === 'danger' ? -1 : 1) - (b.level === 'danger' ? -1 : 1));
};

// Each server with the virtual machines that run on it. One whose host isn't in the list stands alone.
export const arrange = servers => {
  const here = new Set(servers.map(server => server.id));
  return servers
    .filter(server => !here.has(server.hostId))
    .map(server => ({ server, machines: servers.filter(machine => machine.hostId === server.id) }));
};

// The form, for a new server or for the one given. `servers` is everything at this customer.
export const serverFields = (server, servers) => {
  const physical = values => values.server_type === 'PHYSICAL';
  const hosts = servers.filter(other => other.server_type !== 'VIRTUAL' && other.id !== server?.id);

  return [
    { name: 'name', label: 'Server name', required: true },
    { name: 'server_type', label: 'Type', type: 'select', required: true, options: serverTypes },
    { name: 'hostId', label: 'Runs on', type: 'select', showIf: values => values.server_type === 'VIRTUAL',
      options: hosts.map(host => ({ value: host.id, label: host.name })), hint: 'Add the host first. Leave it if the host is not one you record.' },
    { name: 'status', label: 'Status', type: 'select', required: true, options: ['Active', 'Retired'].map(value => ({ value, label: value })) },
    { name: 'roles', label: 'Roles', wide: true, suggestions: [...new Set([...commonRoles, ...allTags(servers.map(s => ({ services: s.roles })))])] },
    { name: 'os', label: 'Operating system', hint: 'For example Windows Server 2022.' },
    { name: 'os_support_ends', label: 'OS support ends', type: 'date', hint: 'Only needed for systems other than Windows Server.' },
    { name: 'domain', label: 'Domain' },

    { heading: 'Network' },
    { name: 'internal_ip_address', label: 'IP address' },
    { name: 'management_address', label: 'Management address', hint: 'iDRAC, iLO or a web console.' },
    { name: 'subnet_mask', label: 'Subnet mask' },
    { name: 'gateway', label: 'Gateway' },
    { name: 'primary_dns', label: 'Primary DNS' },
    { name: 'secondary_dns', label: 'Secondary DNS' },
    { name: 'external_ip_address', label: 'External IP address' },
    { name: 'credentials_location', label: 'Where the login is kept', hint: 'The name of the entry in your password manager. Never the password.' },

    { heading: 'Hardware', showIf: physical },
    { name: 'vendor', label: 'Make', showIf: physical },
    { name: 'model', label: 'Model', showIf: physical },
    { name: 'serial_number', label: 'Serial number', showIf: physical },
    { name: 'service_tag', label: 'Service tag', showIf: physical },
    { name: 'purchase_date', label: 'Purchased', type: 'date', showIf: physical },
    { name: 'warranty_expires', label: 'Warranty expires', type: 'date', showIf: physical },

    { heading: 'Backup' },
    { name: 'backup_software', label: 'Backed up by' },
    { name: 'backup_destination', label: 'Backed up to' },
    { name: 'backup_schedule', label: 'How often' },
    { name: 'notes', label: 'Notes', type: 'richtext', hint: "Please don't put logins or passwords here." },
  ];
};
