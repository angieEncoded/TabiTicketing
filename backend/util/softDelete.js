const { auditName } = require('./auth');

// DELETE /:id for a paranoid model: the row stays in the database with deletedAt set,
// and updated_by says who removed it. refuse(record, req) may return a reason not to.
module.exports = (Model, { refuse } = {}) => async (req, res) => {
    try {
        const record = await Model.findByPk(req.params.id);
        if (!record) {
            return res.json({ status: 404, message: "Record does not exist" });
        }

        const reason = refuse && await refuse(record, req);
        if (reason) {
            return res.json({ status: 409, message: reason });
        }

        await record.update({ updated_by: auditName(req.user) });
        await record.destroy();
        return res.json({ status: 200, message: "Successfully deleted" });

    } catch (error) {
        return res.json({ status: 500, message: error.message });
    }
};
