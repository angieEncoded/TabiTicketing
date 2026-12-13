const path = require('path');
const { Sequelize } = require('sequelize');
const { Umzug, SequelizeStorage } = require('umzug');
const db = require('./database');

// Database migrations
// ============================================================
// At startup the server creates any missing tables from the models (db.sync), then runs
// the migrations here that have not been run before. Each one is recorded in the
// SequelizeMeta table so it only ever runs once per database.
//
// When you need one:
//   - A brand new model/table: no migration needed, sync creates it.
//   - A change to an existing table (add/rename/drop a column, change a type, add an index):
//     add a file to backend/migrations named like 002-short-description.js.
//
// Write migrations so they are safe to run against a table that already has the change
// (check with describeTable first). A fresh database gets its tables from the current
// models, already up to date, and dev databases are altered by sync({ alter: true }).
//
// A migration file looks like:
//   module.exports = {
//       async up({ context: { queryInterface, Sequelize } }) { ... },
//       async down({ context: { queryInterface, Sequelize } }) { ... },
//   };

const umzug = new Umzug({
    migrations: {
        glob: ['migrations/*.js', { cwd: path.join(__dirname, '..') }],
        // Load migrations with require(). Umzug's default loader uses import(), which doesn't
        // reliably expose the functions of a CommonJS (module.exports) migration file.
        resolve: ({ name, path: filePath, context }) => {
            const migration = require(filePath);
            if (typeof migration.up !== 'function') {
                throw new Error(`Migration ${name} has no up() function`);
            }
            return {
                name,
                up: () => migration.up({ context }),
                down: () => (migration.down ? migration.down({ context }) : Promise.resolve()),
            };
        },
    },
    context: { queryInterface: db.getQueryInterface(), Sequelize },
    storage: new SequelizeStorage({ sequelize: db }),
    logger: undefined, // we log what ran ourselves
});

const runMigrations = async () => {
    const ran = await umzug.up();
    for (const migration of ran) {
        console.log(`Ran migration ${migration.name}`);
    }
    return ran;
};

module.exports = { umzug, runMigrations };
