const express = require("express");
const router = express.Router();
const User = require("../models/User")
const logger = require('../util/logger');
const { v4: uuidv4 } = require('uuid');
const { validateNewUser } = require("../util/validationHelpers")
const { requireRole, publicUser } = require("../util/auth");
const { hashPassword, checkPasswordStrength } = require("../util/passwords");
const { Op } = require('sequelize');

// /users


// fetch all active users who are also technicians
router.get("/technicians", async (req, res, next) => {
    try {
        const technicians = await User.findAll({ where:{
            [Op.and]:
            [
                {'status': "Active"},
                {'is_technician': true}  
            ]
        } });

        // Handle if there are no technicians to fetch
        if(technicians.length < 1){
            return res.json({"status": "500", "message": "There are no technicians to fetch." })
        }
        return res.json({status: 200, message: "Successfully fetched", technicians});
    
    } catch (error) {
        return res.json({ "status": "500", "message": error.message })
    }

})


// Add a new user - System Administrators only
router.post('/', requireRole('SYSADMIN'), validateNewUser, async (req,res,next)=> {

    // The password is hashed here and never saved or returned as entered
    const { password, ...data } = req.body;

    const strengthError = checkPasswordStrength(password);
    if (strengthError) {
        return res.json({ status: 400, message: strengthError });
    }

    try {
        const user = await User.create({
            uuid: uuidv4(),
            ...data,
            work_email: String(data.work_email).trim().toLowerCase(),
            password_hash: await hashPassword(password),
        })
        return res.json({status: 200, message: "Successfully saved", user: publicUser(user) });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


module.exports = router;