// Picture locations joined the managed lists after 008 had already run on some databases.
// 008 only fills lists that are still empty, so running it again adds just the new one.

module.exports = {
    up: () => require('./008-seed-pick-lists').up(),
};
