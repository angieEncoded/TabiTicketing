const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const Customer = require('../models/Customer');

// Where uploaded files are kept. Set UPLOADS_DIR to keep them somewhere else
// (e.g. a separate disk on the server); defaults to backend/uploads.
const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR || path.join(__dirname, '..', 'uploads'));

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

module.exports = { UPLOADS_DIR, safeUploadPath, cleanFilename, customerUploadStorage };
