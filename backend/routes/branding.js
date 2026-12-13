const express = require("express");
const router = express.Router();
const appSettings = require('../util/appSettings');
const { fileUrl } = require('../util/branding');
const { safeUploadPath } = require('../util/uploads');

// /branding
// Open without logging in, so only the company's name, logo and tab icon are here.

router.get("/", async (req, res) => {
    try {
        const saved = await appSettings.all();
        return res.json({ status: 200, message: 'ok', companyName: saved.company_name ?? '', logoUrl: fileUrl(saved.company_logo), iconUrl: fileUrl(saved.company_icon) });
    } catch (error) {
        return res.json({ status: 500, message: error.message });
    }
});

// only the two files in use, never just anything by name
router.get("/files/:name", async (req, res, next) => {
    try {
        const saved = await appSettings.all();
        const name = req.params.name;
        if (name !== saved.company_logo && name !== saved.company_icon) {
            return res.status(404).json({ status: 404, message: "Not found" });
        }
        return res.sendFile(safeUploadPath('company', name), error => error && next(error));
    } catch (error) {
        return next(error);
    }
});

module.exports = router;
