// Three levels, read from what is already on the account:
//   managers and System Administrators can do everything
//   anyone marked as a technician can do the work
//   everyone else can only look
const MANAGERS = ['MGMT', 'SYSADMIN'];
const isTechnician = user => ['1', 'true'].includes(String(user.is_technician));
const canEdit = user => MANAGERS.includes(user.role) || isTechnician(user);

module.exports = { canEdit };
