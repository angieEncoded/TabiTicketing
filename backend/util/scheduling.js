// Who may change whose schedule. Managers may change anyone's; everyone else only their own.
const SCHEDULERS = ['MGMT', 'SYSADMIN'];
const maySchedule = (user, userId) => SCHEDULERS.includes(user.role) || Number(userId) === user.id;

module.exports = { SCHEDULERS, maySchedule };
