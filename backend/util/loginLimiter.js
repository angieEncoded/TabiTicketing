// Slows down password guessing. Counts failed logins per IP address and per email,
// and locks either out for a while once it has too many failures.
// Kept in memory, which is fine for a single server; restarting the server clears it.

const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;

const failures = new Map(); // key -> { count, firstAt }

const keysFor = (ip, email) => [`ip:${ip}`, `email:${String(email || '').toLowerCase()}`];

const isExpired = (entry, now) => now - entry.firstAt > WINDOW_MS;

// Returns how many seconds until the lockout ends, or 0 when not locked out
const lockedOutFor = (ip, email) => {
    const now = Date.now();
    let wait = 0;
    for (const key of keysFor(ip, email)) {
        const entry = failures.get(key);
        if (!entry) continue;
        if (isExpired(entry, now)) {
            failures.delete(key);
        } else if (entry.count >= MAX_FAILURES) {
            wait = Math.max(wait, Math.ceil((entry.firstAt + WINDOW_MS - now) / 1000));
        }
    }
    return wait;
};

const recordFailure = (ip, email) => {
    const now = Date.now();
    for (const key of keysFor(ip, email)) {
        const entry = failures.get(key);
        if (!entry || isExpired(entry, now)) {
            failures.set(key, { count: 1, firstAt: now });
        } else {
            entry.count += 1;
        }
    }
};

// A successful login clears the email's count (but not the IP's, so one known
// account can't be used to reset the counter while guessing at others)
const recordSuccess = (ip, email) => {
    failures.delete(keysFor(ip, email)[1]);
};

module.exports = { lockedOutFor, recordFailure, recordSuccess };
