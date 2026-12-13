// Creates a System Administrator account, or gives an existing user (matched by work email)
// a password and the SYSADMIN role. Run from the backend folder:
//
//     node scripts/create-admin.js
//
// Start the server once before running this, so the database has the password columns.

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
const { v4: uuidv4 } = require('uuid');
const db = require('../util/database');
const User = require('../models/User');
const { hashPassword } = require('../util/passwords');
const { ask, askNewPassword, close } = require('./prompt');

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
        const password = await askNewPassword();
        await User.update(
            { password_hash: await hashPassword(password), role: 'SYSADMIN', status: 'Active', must_change_password: false, updated_by: 'create-admin script' },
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
    const password = await askNewPassword();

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
        close();
        await db.close();
    });
