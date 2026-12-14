const fs = require('fs');

// PUT for a customer's record. It takes the same fields, under the same rules, as adding one.
// `dates`: fields where an empty box means no date. `file`: the name of an optional replacement
// upload. `owned`: the customer in the address (:id) must be the record's own, because
// that is whose folder the upload went into; the record is then :recordId.
module.exports = (Model, schema, { dates = [], file, owned = false } = {}) => async (req, res) => {
    const refuse = (status, message) => {
        if (req.file) fs.unlink(req.file.path, () => {});
        return res.json({ status, message });
    };

    const data = { ...req.body };
    // only an uploaded file may set this, never a value typed into the request
    if (file) data[file] = req.file;
    const { error } = schema.fork(['added_by'], field => field.optional()).validate(data);
    if (error) return refuse(400, error.details.map(d => d.message).join(","));

    if (file) {
        if (req.file) data[file] = req.file.filename;
        else delete data[file];
    }
    delete data.added_by;
    for (const field of dates) {
        if (data[field] === '') data[field] = null;
    }

    try {
        const record = await Model.findByPk(owned ? req.params.recordId : req.params.id);
        if (!record || (owned && String(record.customerId) !== req.params.id)) return refuse(404, "Record does not exist");
        await record.update(data);
        return res.json({ status: 200, message: "Successfully updated", record });
    } catch (error) {
        return refuse(500, error.message);
    }
};
