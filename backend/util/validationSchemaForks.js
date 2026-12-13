const Joi = require("joi");
const { ticketSchema, customerSchema, addressSchema, knowledgeArticleSchema, firewallSchema } = require("./validationSchemas");

// Create a partial schema where all keys are optional
module.exports.ticketPutSchema = ticketSchema.fork(Object.keys(ticketSchema.describe().keys), (schema) => schema.optional());
module.exports.customerPutSchema = customerSchema.fork(Object.keys(customerSchema.describe().keys), (schema) => schema.optional());
module.exports.addressPutSchema = addressSchema.fork(Object.keys(addressSchema.describe().keys), (schema) => schema.optional());
module.exports.firewallPutSchema = firewallSchema.fork(Object.keys(firewallSchema.describe().keys), (schema) => schema.optional());
module.exports.knowledgeArticlePutSchema = knowledgeArticleSchema.fork(Object.keys(knowledgeArticleSchema.describe().keys), (schema) => schema.optional());




