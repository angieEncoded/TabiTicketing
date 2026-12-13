const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);

// scrypt cost settings, per the OWASP password storage recommendation (N=2^17, r=8, p=1).
// They are saved inside each hash, so these can be raised later without breaking old passwords.
const COST = 2 ** 17;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;
const KEY_LENGTH = 64;
const SALT_BYTES = 16;

// scrypt needs 128 * N * r bytes of memory; allow a little headroom over that
const maxmemFor = (N, r) => 128 * N * r * 2;

const MIN_PASSWORD_LENGTH = 12;

// Returns a self describing string: scrypt$N$r$p$salt$hash
const hashPassword = async (password) => {
    const salt = crypto.randomBytes(SALT_BYTES);
    const hash = await scrypt(password, salt, KEY_LENGTH, {
        N: COST, r: BLOCK_SIZE, p: PARALLELIZATION, maxmem: maxmemFor(COST, BLOCK_SIZE),
    });
    return ['scrypt', COST, BLOCK_SIZE, PARALLELIZATION, salt.toString('base64'), hash.toString('base64')].join('$');
};

const verifyPassword = async (password, stored) => {
    if (!stored || typeof password !== 'string') {
        return false;
    }

    const [algorithm, N, r, p, saltB64, hashB64] = stored.split('$');
    if (algorithm !== 'scrypt' || !hashB64) {
        return false;
    }

    const expected = Buffer.from(hashB64, 'base64');
    const actual = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length, {
        N: Number(N), r: Number(r), p: Number(p), maxmem: maxmemFor(Number(N), Number(r)),
    });

    return crypto.timingSafeEqual(actual, expected);
};

// Hash of a password nobody knows, so a login for an unknown email takes as long as a real one
let dummyHashPromise;
const getDummyHash = () => {
    if (!dummyHashPromise) {
        dummyHashPromise = hashPassword(crypto.randomBytes(32).toString('hex'));
    }
    return dummyHashPromise;
};

// Returns an error message, or null when the password is acceptable
const checkPasswordStrength = (password) => {
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
        return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (password.length > 256) {
        return 'Password must be 256 characters or fewer.';
    }
    return null;
};

module.exports = { hashPassword, verifyPassword, getDummyHash, checkPasswordStrength, MIN_PASSWORD_LENGTH };
