// What a form starts with when it is editing a saved record: boxes can't hold null,
// and date boxes want just the date.
const formDefaults = (record, fields, dates = []) => record && Object.fromEntries(fields.map(field =>
  [field, dates.includes(field) ? String(record[field] ?? '').slice(0, 10) : record[field] ?? '']));

export default formDefaults;
