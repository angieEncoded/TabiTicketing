const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const Customer = require('../models/Customer');

// Where uploaded files are kept. Set UPLOADS_DIR to keep them somewhere else
// (e.g. a separate disk on the server); defaults to backend/uploads.
const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR || path.join(__dirname, '..', 'uploads'));

// Largest file a user may upload, in megabytes. Set UPLOAD_MAX_MB in .env to change it
// (e.g. for high resolution photos of sites and equipment). Defaults to 25.
const DEFAULT_UPLOAD_MAX_MB = 25;
const parseUploadMaxMb = (value) => {
    if (value === undefined || String(value).trim() === '') return DEFAULT_UPLOAD_MAX_MB;
    const mb = Number(value);
    if (!Number.isFinite(mb) || mb <= 0) {
        console.warn(`UPLOAD_MAX_MB="${value}" is not a positive number; using ${DEFAULT_UPLOAD_MAX_MB}.`);
        return DEFAULT_UPLOAD_MAX_MB;
    }
    return mb;
};
// used unless a limit has been set under Settings in the app
const UPLOAD_MAX_MB = parseUploadMaxMb(process.env.UPLOAD_MAX_MB);
let maxMb = UPLOAD_MAX_MB;

// Passed to multer: one file per request, no bigger than the limit
// multer reads this object on each upload, so changing it takes effect at once
const uploadLimits = { fileSize: Math.floor(UPLOAD_MAX_MB * 1024 * 1024), files: 1 };
const setUploadMaxMb = value => {
    maxMb = Number(value) > 0 ? Number(value) : UPLOAD_MAX_MB;
    uploadLimits.fileSize = Math.floor(maxMb * 1024 * 1024);
};
const getUploadMaxMb = () => maxMb;
const getDefaultUploadMaxMb = () => UPLOAD_MAX_MB;

class UploadPathError extends Error {
    constructor(message) {
        super(message);
        this.status = 400;
    }
}

// Joins the parts under the uploads folder, refusing anything that would land outside it
// (e.g. a customer named "../../etc").
const safeUploadPath = (...parts) => {
    const target = path.resolve(UPLOADS_DIR, ...parts);
    if (!target.startsWith(UPLOADS_DIR + path.sep)) {
        throw new UploadPathError('Invalid upload location.');
    }
    return target;
};

// Keeps the readable part of an uploaded file's name but drops any folders
// and characters that could cause trouble on disk or in a URL
const cleanFilename = (originalName) => {
    const base = path.basename(String(originalName || 'file').replace(/\\/g, '/'));
    const cleaned = base.replace(/[^A-Za-z0-9._ -]/g, '_').replace(/^\.+/, '').slice(-100);
    return cleaned || 'file';
};

// Multer storage that saves files to uploads/<subfolder>/<customer name>/<uuid>_<name>.
// The customer comes from the URL (/:recordType/:id) and their name from the database,
// so the browser can't choose where files are written.
const customerUploadStorage = (subfolder) => multer.diskStorage({
    destination: async (req, file, cb) => {
        try {
            if (req.params.recordType !== 'customer') {
                throw new UploadPathError('Files can only be attached to customers.');
            }
            const customer = await Customer.findByPk(req.params.id);
            if (!customer) {
                throw new UploadPathError('Customer does not exist.');
            }
            const dir = safeUploadPath(subfolder, customer.customer_name);
            fs.mkdirSync(dir, { recursive: true });
            cb(null, dir);
        } catch (error) {
            cb(error);
        }
    },
    filename: (req, file, cb) => {
        cb(null, `${uuidv4()}_${cleanFilename(file.originalname)}`);
    },
});

module.exports = { UPLOADS_DIR, uploadLimits, setUploadMaxMb, getUploadMaxMb, getDefaultUploadMaxMb, safeUploadPath, cleanFilename, customerUploadStorage };
