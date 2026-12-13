const Sequelize = require('sequelize');
const db = require("../util/database");

// A knowledge base article.
// content      - the serialized Lexical editor state (JSON string) used to render the article
// content_text - a plain text copy of the content, kept so articles can be searched
const KnowledgeArticle = db.define('knowledge_article', {
    id: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    title: {type: Sequelize.STRING, allowNull: false},
    category: {type: Sequelize.STRING, allowNull: true},
    tags: {type: Sequelize.STRING, allowNull: true},
    summary: {type: Sequelize.TEXT, allowNull: true},
    content: {type: Sequelize.TEXT('long'), allowNull: true},
    content_text: {type: Sequelize.TEXT('long'), allowNull: true},
    added_by: {type: Sequelize.STRING, allowNull: false},
    updated_by: {type:Sequelize.STRING, allowNull: false},
    uuid: {type: Sequelize.UUID, allowNull: false},
}, {paranoid: true})

module.exports = KnowledgeArticle;
