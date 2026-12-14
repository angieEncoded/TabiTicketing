// The drop-down lists used to be written into the forms. Start the database off with the same entries.

const { randomUUID } = require('crypto');

module.exports = {
    async up() {
        const PickList = require('../models/PickList');
        const { LISTS } = require('../util/pickLists');
        for (const [list, { defaults }] of Object.entries(LISTS)) {
            if (await PickList.count({ where: { list }, paranoid: false })) continue;
            await PickList.bulkCreate(defaults.map(entry => ({ list, ...(typeof entry === 'string' ? { name: entry } : entry), uuid: randomUUID(), added_by: 'setup', updated_by: 'setup' })));
        }
    },
};
