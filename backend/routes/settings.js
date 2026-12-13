const express = require("express");
const router = express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const Joi = require('joi');
const { v4: uuidv4 } = require('uuid');
const appSettings = require('../util/appSettings');
const { fileUrl } = require('../util/branding');
const { requireRole, auditName } = require('../util/auth');
const { safeUploadPath, uploadLimits, getUploadMaxMb, getDefaultUploadMaxMb } = require('../util/uploads');

// /settings
// Anyone signed in may read them; only managers and System Administrators change them.
const manage = requireRole('SYSADMIN', 'MGMT');

const PICTURE_TYPES = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif' };
// the two pictures a company can set, and what each may be
const IMAGES = {
    logo: { setting: 'company_logo', types: PICTURE_TYPES, allowed: 'JPEG, PNG, and GIF' },
    icon: { setting: 'company_icon', types: { ...PICTURE_TYPES, 'image/x-icon': '.ico', 'image/vnd.microsoft.icon': '.ico' }, allowed: 'ICO, PNG, JPEG, and GIF' },
};

const uploader = (kind, { types, allowed }) => multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            const dir = safeUploadPath('company');
            fs.mkdirSync(dir, { recursive: true });
            cb(null, dir);
        },
        // a new name each time, so browsers don't keep showing the old one
        filename: (req, file, cb) => cb(null, `${kind}_${uuidv4()}${types[file.mimetype]}`),
    }),
    limits: uploadLimits,
    fileFilter: (req, file, cb) => types[file.mimetype]
        ? cb(null, true)
        : cb(new Error(`Invalid file type. Only ${allowed} are allowed.`), false),
}).single(kind);

const current = async () => {
    const saved = await appSettings.all();
    return {
        status: 200,
        message: 'ok',
        companyName: saved.company_name ?? '',
        logoUrl: fileUrl(saved.company_logo),
        iconUrl: fileUrl(saved.company_icon),
        uploadMaxMb: getUploadMaxMb(),
        defaultUploadMaxMb: getDefaultUploadMaxMb(),
    };
};

const handle = work => async (req, res) => {
    try {
        return res.json(await work(req));
    } catch (error) {
        return res.json({ status: 500, message: error.message });
    }
};

const removeFile = async setting => {
    const old = (await appSettings.all())[setting];
    if (old) fs.rmSync(safeUploadPath('company', path.basename(old)), { force: true });
};


router.get("/", handle(current));


router.put("/", manage, handle(async req => {
    const { error, value } = Joi.object({
        companyName: Joi.string().trim().max(100).allow(''),
        // blank goes back to the server's own setting
        uploadMaxMb: Joi.number().integer().min(1).max(500).allow('', null),
        added_by: Joi.string(),
        updated_by: Joi.string(),
    }).validate(req.body);
    if (error) return { status: 400, message: error.details.map(d => d.message).join(",") };

    const by = auditName(req.user);
    if (value.companyName !== undefined) await appSettings.save('company_name', value.companyName, by);
    if (value.uploadMaxMb !== undefined) await appSettings.save('upload_max_mb', value.uploadMaxMb, by);
    await appSettings.apply();
    return { ...await current(), message: "Successfully saved" };
}));


for (const [kind, image] of Object.entries(IMAGES)) {
    router.post(`/${kind}`, manage, uploader(kind, image), handle(async req => {
        if (!req.file) return { status: 400, message: "Choose a picture first." };
        await removeFile(image.setting);
        await appSettings.save(image.setting, req.file.filename, auditName(req.user));
        return { ...await current(), message: "Successfully saved" };
    }));

    router.delete(`/${kind}`, manage, handle(async req => {
        await removeFile(image.setting);
        await appSettings.save(image.setting, null, auditName(req.user));
        return { ...await current(), message: "Successfully deleted" };
    }));
}


module.exports = router;
