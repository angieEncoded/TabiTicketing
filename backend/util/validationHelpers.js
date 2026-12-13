const { customerSchema, 
    addressSchema,
    visitSchema, onCallSchema, rotationSchema, companyDaySchema,
    quickTicketSchema, 
    equipmentSchema, 
    contactSchema, 
    licenseSchema, 
    pictureSchema, 
    technicianSchema, 
    firewallSchema,
    userSchema, 
    ticketSchema, 
    startTicketTaskSchema,
    ticketCommentSchema,
    knowledgeArticleSchema
} = require("./validationSchemas");


const {
    ticketPutSchema,
    customerPutSchema,
    addressPutSchema,
    knowledgeArticlePutSchema,
    firewallPutSchema
} = require("../util/validationSchemaForks");

const fs = require("fs");

module.exports.validateNewCustomer = (req, res, next) => {
    const { error } = customerSchema.validate(req.body);
    if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateNewAddress = (req, res, next) => {
    const { error } = addressSchema.validate(req.body);
    if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateQuickTicket = (req, res, next) => {
    const { error } = quickTicketSchema.validate(req.body);
    if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateAddressPut = (req, res, next) => {
    const { error } = addressPutSchema.validate(req.body);
    if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateExistingCustomer = (req, res, next) => {
    const { error } = customerSchema.validate(req.body);
    if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateNewEquipment = (req, res, next) => {
    const { error } = equipmentSchema.validate(req.body);
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateFirewallPut = (req, res, next) => {
    const { error } = firewallPutSchema.validate(req.body);
    if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateVisit = (req, res, next) => {
    const { error } = visitSchema.validate(req.body);
    if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateNewFirewall = (req, res, next) => {
    const { error } = firewallSchema.validate(req.body);
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}


module.exports.validateNewContact = (req, res, next) => {
    const { error } = contactSchema.validate(req.body);
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateNewLicense = (req, res, next) => {

    const data = {
        ...req.body,
        license_file: req.file
    };

    const { error } = licenseSchema.validate(data);

    if (error) {
        if(req.file){
            fs.unlink(req.file.path, error => {
                console.log(error)
            });
        }
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateNewPicture = (req, res, next) => {

    const data = {
        ...req.body,
        picture_file: req.file
    };

    const { error } = pictureSchema.validate(data);

    if (error) {
        if(req.file){
            fs.unlink(req.file.path, error => {
                console.log(error)
            });
        }
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}


module.exports.validateNewUser = (req, res, next) => {
    const { error } = userSchema.validate(req.body);
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}


module.exports.validateNewTicket = (req, res, next) => {
    const { error } = ticketSchema.validate(req.body);
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateTicketPut = (req, res, next) => {
    const { error } = ticketPutSchema.validate(req.body, { stripUnknown: true });
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateCustomerPut = (req, res, next) => {
    const { error } = customerPutSchema.validate(req.body, { stripUnknown: true });
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}



module.exports.validateStartTicketTask = (req, res, next) => {
    const { error } = startTicketTaskSchema.validate(req.body);
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateTicketComment = (req, res, next) => {
    const { error } = ticketCommentSchema.validate(req.body);
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateNewKnowledgeArticle = (req, res, next) => {
    const { error } = knowledgeArticleSchema.validate(req.body);
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateKnowledgeArticlePut = (req, res, next) => {
    const { error } = knowledgeArticlePutSchema.validate(req.body, { stripUnknown: true });
        if (error) {
        const message = error.details.map((element) => element.message).join(",");
        return res.json({status: 400, message: message })
    } else {
        next();
    }
}

module.exports.validateOnCall = (req, res, next) => {
    const { error } = onCallSchema.validate(req.body);
    if (error) {
        return res.json({ status: 400, message: error.details.map(d => d.message).join(",") })
    }
    next();
}

module.exports.validateCompanyDay = (req, res, next) => {
    const { error } = companyDaySchema.validate(req.body);
    if (error) {
        return res.json({ status: 400, message: error.details.map(d => d.message).join(",") })
    }
    next();
}

module.exports.validateRotation = (req, res, next) => {
    const { error } = rotationSchema.validate(req.body);
    if (error) {
        return res.json({ status: 400, message: error.details.map(d => d.message).join(",") })
    }
    next();
}
