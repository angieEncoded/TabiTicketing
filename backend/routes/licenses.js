const express = require("express");
const router = express.Router();
const License = require("../models/License")
const { Op } = require('sequelize');
const logger = require('../util/logger');
const { v4: uuidv4 } = require('uuid');
const { validateNewLicense } = require("../util/validationHelpers")
const { licenseSchema } = require('../util/validationSchemas');
const updateRecord = require('../util/updateRecord');
const { stampAuditFields } = require('../util/auth');
const { customerUploadStorage, uploadLimits } = require('../util/uploads');
const multer = require('multer')
const fs = require('fs');
const path = require("path");

// Files are saved under uploads/license_files/<customer name>/ - see util/uploads.js
const storage = customerUploadStorage('license_files');

const upload = multer({
  storage: storage, limits: uploadLimits, fileFilter: (req, file, cb) => {

    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'text/plain', 'application/pdf'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true); // Accept
    } else {
      // throw error 415 not acceptable media type
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, TEXT and PDF are allowed.'), false); // Reject
    }
  }
})


// fetch all active licenses for a customer
router.get("/:customerId", async (req, res, next) => {

  try {
    // Search for licenses that belongs to a customer but not to a contact
    const { customerId } = req.params

    const customerLicense = await License.findAll({
      where: {
        [Op.and]:
          [
            { 'customerId': customerId },
            { 'contactId': null },
            { 'technicianId': null },
          ],
      }
    })


    return res.json({ status: 200, message: "Successfully fetched", customerLicense: customerLicense });



  } catch (error) {
    return res.json({ status: "500", message: error.message })
  }
})


// Add a new license
router.post('/:recordType/:id', upload.single('license_file'), stampAuditFields, validateNewLicense, async (req, res, next) => {

  if(req.file){
    const filename = req.file.filename;
  }
  

  const data = req.body;
  const { recordType, id } = req.params;

  // Need to process some of this data
  if (req.file) { data.license_file = req.file.filename }
  if (data.sold_date === '') { data.sold_date = null }
  if (data.purchase_date === '') { data.purchase_date = null }
  if (data.expires === '') { data.expires = null }
  if (data.end_of_life === '') { data.end_of_life = null }
  let results;

  try {

    if (recordType === 'customer') {
      const customerLicense = await License.create({ uuid: uuidv4(), customerId: id, ...data })
      return res.json({ status: 200, message: "Successfully saved", customerLicense: customerLicense });
    }

    return res.json({ status: 200, message: "You reached the server, but there was no command to execute" });

  } catch (error) {
    if (req.file) {
      fs.unlink(req.file.path, error => {console.log(error)});
    }
    return res.json({status:500, message: error.message })
  }

})






// the customer's id is in the address so a replacement file lands in their folder
router.put('/:recordType/:id/:recordId', upload.single('license_file'), stampAuditFields,
  updateRecord(License, licenseSchema, { dates: ['sold_date', 'purchase_date', 'expires', 'end_of_life'], file: 'license_file', owned: true }));


// Marked as deleted, not removed
router.delete('/:id', require('../util/softDelete')(License));

module.exports = router;