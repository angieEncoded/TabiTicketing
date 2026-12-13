const AppSetting = require('../models/AppSetting');
const { setUploadMaxMb } = require('./uploads');

const all = async () => Object.fromEntries((await AppSetting.findAll()).map(row => [row.name, row.value]));

// null or '' takes a setting away, so whatever applies without it takes over
const save = async (name, value, updated_by) => {
    if (value === null || value === undefined || value === '') {
        await AppSetting.destroy({ where: { name } });
    } else {
        await AppSetting.upsert({ name, value: String(value), updated_by });
    }
};

// puts saved settings into effect, at startup and after a change
const apply = async () => {
    const settings = await all();
    setUploadMaxMb(settings.upload_max_mb);
    return settings;
};

module.exports = { all, save, apply };
