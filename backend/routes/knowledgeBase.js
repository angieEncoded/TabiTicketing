const express = require("express");
const router = express.Router();
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const KnowledgeArticle = require("../models/KnowledgeArticle");
const User = require("../models/User");
const { auditName } = require('../util/auth');
const {
    validateNewKnowledgeArticle,
    validateKnowledgeArticlePut
} = require("../util/validationHelpers");

// /knowledge-base

// Only expose the author's name, not their whole user record
const authorInclude = { model: User, attributes: ['id', 'first_name', 'last_name'], required: false };

// Fields a client is allowed to write. Anything else in the body is ignored.
// userId is not here: it is always the logged in user, set below.
const writableFields = ['title', 'category', 'tags', 'summary', 'content', 'content_text', 'updated_by'];

const pickWritable = (body) => {
    const data = {};
    for (const field of writableFields) {
        if (body[field] !== undefined) {
            data[field] = body[field];
        }
    }
    return data;
}

// Escape the LIKE wildcards so a search for "100%" matches literally
const escapeLike = (value) => value.replace(/[\\%_]/g, (char) => `\\${char}`);


// Fetch all articles, optionally filtered by ?search= and/or ?category=
// The article body is left out to keep the list light; fetch a single article for that.
router.get("/", async (req, res, next) => {

    const search = (req.query.search || '').trim();
    const category = (req.query.category || '').trim();

    const where = {};

    if (search) {
        const term = `%${escapeLike(search)}%`;
        where[Op.or] = ['title', 'category', 'tags', 'summary', 'content_text']
            .map((field) => ({ [field]: { [Op.like]: term } }));
    }

    if (category) {
        where.category = category;
    }

    try {
        const articles = await KnowledgeArticle.findAll({
            where,
            attributes: { exclude: ['content', 'content_text'] },
            include: [authorInclude],
            order: [['updatedAt', 'DESC']],
        });

        // An empty knowledge base is a valid state, not an error
        return res.json({ status: 200, message: "Successfully fetched", articles });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Fetch the distinct list of categories in use, for filters and suggestions
router.get("/categories", async (req, res, next) => {

    try {
        const rows = await KnowledgeArticle.findAll({
            attributes: ['category'],
            where: { category: { [Op.and]: [{ [Op.ne]: null }, { [Op.ne]: '' }] } },
            group: ['category'],
            order: [['category', 'ASC']],
            raw: true,
        });

        return res.json({ status: 200, message: "Successfully fetched", categories: rows.map((row) => row.category) });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Fetch a single article, including its body
router.get("/:id", async (req, res, next) => {

    const { id } = req.params;

    try {
        const article = await KnowledgeArticle.findOne({
            where: { id: id },
            include: [authorInclude],
        });

        if (article) {
            return res.json({ status: 200, message: "Successfully fetched", article });
        } else {
            return res.json({ status: 400, message: "Article does not exist" });
        }

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Add a new article
router.post("/", validateNewKnowledgeArticle, async (req, res, next) => {

    const data = pickWritable(req.body);

    try {
        const article = await KnowledgeArticle.create({
            ...data,
            uuid: uuidv4(),
            userId: req.user.id,
            added_by: req.body.added_by,
        });

        return res.json({ status: 200, message: "Successfully saved", article });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Update an existing article
router.put("/:id", validateKnowledgeArticlePut, async (req, res, next) => {

    const { id } = req.params;
    // The article's user is whoever edited it last; added_by keeps the original author
    const data = { ...pickWritable(req.body), userId: req.user.id };

    try {
        const [updatedCount] = await KnowledgeArticle.update(data, { where: { id: id } });

        if (updatedCount < 1) {
            return res.json({ status: 400, message: "Article does not exist" });
        }

        const article = await KnowledgeArticle.findByPk(id, { include: [authorInclude] });
        return res.json({ status: 200, message: "Successfully updated", article });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


// Delete an article. The model is paranoid, so this is a soft delete and the row can be restored.
router.delete("/:id", async (req, res, next) => {

    const { id } = req.params;

    try {
        // who removed it, for the recently deleted list
        await KnowledgeArticle.update({ updated_by: auditName(req.user) }, { where: { id: id } });
        const deletedCount = await KnowledgeArticle.destroy({ where: { id: id } });

        if (deletedCount < 1) {
            return res.json({ status: 400, message: "Article does not exist" });
        }

        return res.json({ status: 200, message: "Successfully deleted" });

    } catch (error) {
        return res.json({ status: 500, message: error.message })
    }

})


module.exports = router;
