// Creates a System Administrator account, or gives an existing user (matched by work email)
// a password and the SYSADMIN role. Run from the backend folder:
//
//     node scripts/create-admin.js
//
// Start the server once before running this, so the database has the password columns.

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const readline = require('readline');
const { v4: uuidv4 } = require('uuid');
const db = require('../util/database');
const User = require('../models/User');
const { hashPassword, checkPasswordStrength } = require('../util/passwords');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (question) => new Promise((resolve) => rl.question(question, (answer) => resolve(answer.trim())));

// Like ask(), but doesn't echo what is typed
const askHidden = (question) => new Promise((resolve) => {
    const write = rl._writeToOutput;
    rl._writeToOutput = (text) => {
        if (text.includes(question)) write.call(rl, text);
    };
    rl.question(question, (answer) => {
        rl._writeToOutput = write;
        rl.output.write('\n');
        resolve(answer);
    });
});

const askPassword = async () => {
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

const main = async () => {
    const columns = await db.getQueryInterface().describeTable('users');
    if (!columns.password_hash) {
        console.log('The users table has no password_hash column yet. Start the server once (it updates the tables), then run this again.');
        return;
    }

    const email = (await ask('Work email: ')).toLowerCase();
    if (!email.includes('@')) {
        console.log('That does not look like an email address.');
        return;
    }

    const existing = await User.findOne({ where: { work_email: email } });

    if (existing) {
        console.log(`Found ${existing.first_name} ${existing.last_name} (role ${existing.role}, status ${existing.status}).`);
        const answer = await ask('Set their password, make them SYSADMIN and mark them Active? (y/n): ');
        if (answer.toLowerCase() !== 'y') {
            console.log('Nothing changed.');
            return;
        }
        const password = await askPassword();
        await User.update(
            { password_hash: await hashPassword(password), role: 'SYSADMIN', status: 'Active', updated_by: 'create-admin script' },
            { where: { id: existing.id } }
        );
        console.log('Done. You can log in now.');
        return;
    }

    console.log('No user with that email yet, so a new one will be created.');
    const first_name = await ask('First name: ');
    const last_name = await ask('Last name: ');
    if (!first_name || !last_name) {
        console.log('First and last name are required.');
        return;
    }
    const isTechnician = (await ask('Are they a technician? (y/n): ')).toLowerCase() === 'y';
    const password = await askPassword();

    await User.create({
        uuid: uuidv4(),
        first_name,
        last_name,
        work_email: email,
        status: 'Active',
        role: 'SYSADMIN',
        is_technician: isTechnician,
        password_hash: await hashPassword(password),
        added_by: 'create-admin script',
        updated_by: 'create-admin script',
    });
    console.log('Done. You can log in now.');
};

main()
    .catch((error) => console.error(error.message))
    .finally(async () => {
        rl.close();
        await db.close();
    });
