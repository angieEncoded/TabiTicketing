const crypto = require('crypto');

// Keys look like: tabi_<prefix>_<secret>
//   prefix - 8 random hex characters, stored in plain text to look the key up
//   secret - 32 random bytes, base64url encoded
// The keys are long and random, so a single SHA-256 is enough to store them safely
// (slow password hashing is only needed for human chosen passwords).

const KEY_PATTERN = /^tabi_([0-9a-f]{8})_([A-Za-z0-9_-]{43})$/;

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

const generateApiKey = () => {
    const prefix = crypto.randomBytes(4).toString('hex');
    const secret = crypto.randomBytes(32).toString('base64url');
    const key = `tabi_${prefix}_${secret}`;
    return { key, prefix, hash: sha256(key) };
};

// Returns the prefix if the key is well formed, otherwise null
const parseApiKey = (key) => {
    const match = KEY_PATTERN.exec(key || '');
    return match ? match[1] : null;
};

const apiKeyMatches = (key, storedHash) => {
    const actual = Buffer.from(sha256(key), 'hex');
    const expected = Buffer.from(storedHash || '', 'hex');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
};

// Scopes are a comma separated list of top level API sections, or "*"
const scopeAllows = (scopes, section) => {
    const list = String(scopes || '').split(',').map((scope) => scope.trim()).filter(Boolean);
    return list.includes('*') || list.includes(section);
};

module.exports = { generateApiKey, parseApiKey, apiKeyMatches, scopeAllows };
