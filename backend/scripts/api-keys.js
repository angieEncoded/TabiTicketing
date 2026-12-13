// Manage API keys. Run from the backend folder:
//
//     node scripts/api-keys.js create          make a new key (shown once - copy it then)
//     node scripts/api-keys.js list            show all keys (never the key itself)
//     node scripts/api-keys.js revoke <prefix> stop a key working immediately
//
// Start the server once before running this, so the database has the api_keys table.

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
const { v4: uuidv4 } = require('uuid');
const db = require('../util/database');
const User = require('../models/User');
const ApiKey = require('../models/ApiKey');
const { generateApiKey } = require('../util/apiKeys');
const { ask, close } = require('./prompt');

ApiKey.belongsTo(User);

// A service account for Claude. It has no password, so it can never log in to the website;
// it can only act through an API key.
const CLAUDE_EMAIL = 'claude@tabiticketing.local';

const findOrCreateClaudeUser = async () => {
    const existing = await User.findOne({ where: { work_email: CLAUDE_EMAIL } });
    if (existing) {
        return existing;
    }
    console.log(`Creating the Claude service user (${CLAUDE_EMAIL}). It has no password and cannot log in to the website.`);
    return User.create({
        uuid: uuidv4(),
        first_name: 'Claude',
        last_name: '',
        work_email: CLAUDE_EMAIL,
        job_title: 'AI assistant (API access only)',
        status: 'Active',
        role: 'SUPPORT',
        is_technician: false,
        added_by: 'api-keys script',
        updated_by: 'api-keys script',
    });
};

const create = async () => {
    const email = (await ask(`Which user will the key act as? Work email, or press Enter for the Claude service user: `)).toLowerCase();
    const user = email ? await User.findOne({ where: { work_email: email } }) : await findOrCreateClaudeUser();
    if (!user) {
        console.log('No user has that email.');
        return;
    }

    const name = await ask('A name for the key, so you can recognize it later (e.g. "Claude - dev PC"): ');
    if (!name) {
        console.log('A name is required.');
        return;
    }

    const scopesAnswer = await ask('Which parts of the API may it use? Comma separated, or * for everything [knowledge-base]: ');
    const scopes = (scopesAnswer || 'knowledge-base').split(',').map((scope) => scope.trim()).filter(Boolean).join(',');

    const daysAnswer = await ask('Expire after how many days? Leave blank for no expiry: ');
    const days = Number(daysAnswer);
    const expires_at = daysAnswer && days > 0 ? new Date(Date.now() + days * 24 * 60 * 60 * 1000) : null;

    const { key, prefix, hash } = generateApiKey();
    await ApiKey.create({
        name, key_prefix: prefix, key_hash: hash, scopes, expires_at,
        userId: user.id, added_by: 'api-keys script',
    });

    console.log('');
    console.log(`Created key ${prefix} for ${user.first_name} ${user.last_name}`.trim() + `, scopes: ${scopes}${expires_at ? `, expires ${expires_at.toDateString()}` : ''}.`);
    console.log('This is the only time the key is shown. Copy it now:');
    console.log('');
    console.log(key);
    console.log('');
};

const list = async () => {
    const keys = await ApiKey.findAll({ include: [User], order: [['createdAt', 'ASC']] });
    if (keys.length < 1) {
        console.log('There are no API keys.');
        return;
    }
    for (const apiKey of keys) {
        const status = apiKey.revoked_at ? `revoked ${apiKey.revoked_at.toDateString()}`
            : apiKey.expires_at && apiKey.expires_at < new Date() ? 'expired'
            : 'active';
        const who = apiKey.user ? `${apiKey.user.first_name} ${apiKey.user.last_name}`.trim() : `user ${apiKey.userId}`;
        console.log(`${apiKey.key_prefix}  ${status.padEnd(20)} ${apiKey.name}  (as ${who}; scopes ${apiKey.scopes}; last used ${apiKey.last_used_at ? apiKey.last_used_at.toISOString() : 'never'})`);
    }
};

const revoke = async (prefix) => {
    if (!prefix) {
        console.log('Give the key prefix to revoke, e.g.: node scripts/api-keys.js revoke 1a2b3c4d');
        return;
    }
    const [count] = await ApiKey.update({ revoked_at: new Date() }, { where: { key_prefix: prefix, revoked_at: null } });
    console.log(count ? `Revoked ${prefix}. It stops working immediately.` : `No active key with prefix ${prefix}.`);
};

const main = async () => {
    const tables = await db.getQueryInterface().showAllTables();
    if (!tables.map((table) => String(table.tableName || table)).includes('api_keys')) {
        console.log('The api_keys table does not exist yet. Start the server once (it creates the tables), then run this again.');
        return;
    }

    const [command, argument] = process.argv.slice(2);
    if (command === 'create') return create();
    if (command === 'list') return list();
    if (command === 'revoke') return revoke(argument);
    console.log('Usage: node scripts/api-keys.js create | list | revoke <prefix>');
};

main()
    .catch((error) => console.error(error.message))
    .finally(async () => {
        close();
        await db.close();
    });
