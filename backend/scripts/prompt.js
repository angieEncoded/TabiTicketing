// Small command line prompt helpers shared by the admin scripts.
// Lines are read through a buffered iterator, so answers piped in all at once
// (e.g. from another script) are not lost between questions.
const readline = require('readline');
const { checkPasswordStrength } = require('../util/passwords');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: Boolean(process.stdin.isTTY) });

// While muted, what is typed is not echoed back (for passwords)
let muted = false;
const write = rl._writeToOutput.bind(rl);
rl._writeToOutput = (text) => {
    if (!muted) write(text);
};

const lines = rl[Symbol.asyncIterator]();

const nextLine = async () => {
    const { value, done } = await lines.next();
    if (done) {
        throw new Error('Input ended before all questions were answered.');
    }
    return value;
};

const ask = async (question) => {
    process.stdout.write(question);
    return (await nextLine()).trim();
};

// Like ask(), but doesn't echo what is typed
const askHidden = async (question) => {
    process.stdout.write(question);
    muted = true;
    try {
        return await nextLine();
    } finally {
        muted = false;
        process.stdout.write('\n');
    }
};

// Asks for a new password twice until it is strong enough and both entries match
const askNewPassword = async () => {
    while (true) {
        const password = await askHidden('Password: ');
        const problem = checkPasswordStrength(password);
        if (problem) {
            console.log(problem);
            continue;
        }
        const confirm = await askHidden('Confirm password: ');
        if (password !== confirm) {
            console.log('Passwords did not match, try again.');
            continue;
        }
        return password;
    }
};

const close = () => rl.close();

module.exports = { ask, askHidden, askNewPassword, close };
