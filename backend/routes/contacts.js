const express = require("express");
const router = express.Router();
const Contact = require("../models/Contact")
const logger = require('../util/logger');
const { v4: uuidv4 } = require('uuid');
const { validateNewContact } = require("../util/validationHelpers")
const { contactSchema } = require('../util/validationSchemas');
const updateRecord = require('../util/updateRecord');

// /contacts

// Fetch all active contacts
router.get("/", async (req, res, next) => {

    try {
        const contacts = await Contact.findAll({ where:{'status':  'ACTIVE'} });
     

        return res.json({status: 200, message: "Successfully fetched", contacts: contacts});
        


    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// fetch all active contacts for a customer
router.get("/:customerId", async (req, res, next) => {

    const { customerId } = req.params
    try {
        const contacts = await Contact.findAll({ where:{'customerId':  customerId} });

        return res.json({status: 200, message: "Successfully fetched", contacts:contacts});
        
    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Add a new contact
router.post('/:recordType/:id', validateNewContact, async (req,res,next)=> {

    const data = req.body;
    const {recordType, id} = req.params;

    try {
        
        if(recordType === 'customer'){ 
            const customerContacts = await Contact.create({uuid: uuidv4(), customerId: id, ...data})
            // console.log(customerContacts);
            return res.json({status: 200, message: "Successfully saved", customerContacts: customerContacts });
        }

        return res.json({status: 200, message: "You reached the server, but there was no command to execute" });

    } catch (error) {
         return res.json({ status: 500, message: error.message })
    }

})



router.put('/:id', updateRecord(Contact, contactSchema));


// Marked as deleted, not removed
router.delete('/:id', require('../util/softDelete')(Contact));

module.exports = router;