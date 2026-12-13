export const vendorFields = [
  { name: 'name', label: 'Vendor name', required: true },
  { name: 'services', label: 'What they support', hint: 'Copiers, phones, a particular program. Put commas between them.' },
  { name: 'support_phone', label: 'Support phone', type: 'tel' },
  { name: 'support_email', label: 'Support email', type: 'email' },
  { name: 'website', label: 'Website or support portal', wide: true },
  { name: 'notes', label: 'Notes', type: 'richtext' },
];

// the hint belongs under the notes box, whichever form it is in
vendorFields.find(field => field.name === 'notes').hint = "Please don't put logins or passwords here.";

export const personFields = [
  { name: 'name', label: 'Name', required: true },
  { name: 'job_title', label: 'Role' },
  { name: 'work_phone', label: 'Work phone', type: 'tel' },
  { name: 'extension', label: 'Extension' },
  { name: 'cell_phone', label: 'Cell phone', type: 'tel' },
  { name: 'email', label: 'Email', type: 'email' },
];

export const linkFields = [
  { name: 'account_number', label: 'Account or contract number' },
  { name: 'notes', label: 'Notes for this customer' },
];

// only ever a web address, whatever was typed in the box
export const webAddress = value => /^https?:\/\//i.test(value) ? value : `https://${value}`;
