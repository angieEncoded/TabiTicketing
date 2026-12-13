// Sets a new password for any existing user, e.g. when someone has forgotten theirs.
// Their role and status are left alone. Run from the backend folder:
//
//     node scripts/set-password.js

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
const db = require('../util/database');
const User = require('../models/User');
const { hashPassword } = require('../util/passwords');
const { ask, askNewPassword, close } = require('./prompt');

const main = async () => {
    const email = (await ask('Work email of the user: ')).toLowerCase();
    const user = await User.findOne({ where: { work_email: email } });

    if (!user) {
        console.log('No user has that email.');
        return;
    }

    console.log(`Setting a new password for ${user.first_name} ${user.last_name} (role ${user.role}, status ${user.status}).`);
    const password = await askNewPassword();

    await User.update(
        { password_hash: await hashPassword(password), must_change_password: false, updated_by: 'set-password script' },
        { where: { id: user.id } }
    );

    // End their existing logins so the old password's sessions can't carry on
    const [, result] = await db.query("DELETE FROM sessions WHERE data LIKE ?", { replacements: [`%"userId":${user.id}%`] });
    console.log(`Done. ${result && result.affectedRows ? result.affectedRows : 0} existing session(s) were logged out.`);
};

main()
    .catch((error) => console.error(error.message))
    .finally(async () => {
        close();
        await db.close();
    });
