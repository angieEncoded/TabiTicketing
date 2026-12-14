const express = require("express");
const router = express.Router();
const Joi = require('joi');
const { v4: uuidv4 } = require('uuid');
const PickList = require("../models/PickList");
const Picture = require("../models/Picture");
const softDelete = require('../util/softDelete');
const { LISTS, isLocked } = require("../util/pickLists");

// /picklists
// Anyone who can change records may change these; app.js refuses view only accounts.

const schema = Joi.object({
    name: Joi.string().trim().max(60).required(),
    added_by: Joi.string(),
    updated_by: Joi.string().required(),
});

const handle = work => async (req, res) => {
    try {
        return res.json(await work(req));
    } catch (error) {
        return res.json({ status: 500, message: error.message });
    }
};

const missing = { status: 404, message: "Record does not exist" };
const taken = name => ({ status: 409, message: `${name} is already on that list.` });


// Every list. Most are alphabetical; those with codes keep the order they were added in,
// and also report removed entries so old records can still be given their names.
router.get("/", handle(async () => {
    const all = await PickList.findAll({ paranoid: false, order: [['name', 'ASC']] });
    const lists = Object.fromEntries(Object.entries(LISTS).map(([key, { title, hint, codes, last = [] }]) => {
        const entries = all.filter(item => item.list === key);
        const items = entries.filter(item => !item.deletedAt);
        if (codes) items.sort((a, b) => (last.indexOf(a.code) - last.indexOf(b.code)) || a.id - b.id);
        return [key, {
            title,
            hint,
            items: items.map(item => ({ id: item.id, name: item.name, ...(codes && { code: item.code }), locked: isLocked(key, item) })),
            ...(codes && { removed: entries.filter(item => item.deletedAt).map(item => ({ name: item.name, code: item.code })) }),
        }];
    }));
    return { status: 200, message: "Successfully fetched", lists };
}));

// what records will store for a new entry: its name in capitals, numbered if that is taken
const newCode = async (list, name) => {
    const used = new Set((await PickList.findAll({ where: { list }, paranoid: false })).map(item => String(item.code).toUpperCase()));
    let code = name.toUpperCase();
    for (let n = 2; used.has(code); n++) code = `${name.toUpperCase()} ${n}`;
    return code;
};


router.post("/:list", handle(async req => {
    const { list } = req.params;
    if (!Object.hasOwn(LISTS, list)) return missing;
    const { error, value } = schema.validate(req.body);
    if (error) return { status: 400, message: error.details.map(d => d.message).join(",") };

    // adding back something that was removed brings the old entry back
    const before = await PickList.findOne({ where: { list, name: value.name }, paranoid: false });
    if (before && !before.deletedAt) return taken(before.name);
    if (before) {
        await before.restore();
        await before.update({ name: value.name, updated_by: value.updated_by });
        return { status: 200, message: "Successfully saved", item: before };
    }
    const code = LISTS[list].codes ? await newCode(list, value.name) : null;
    const item = await PickList.create({ uuid: uuidv4(), list, code, ...value });
    return { status: 200, message: "Successfully saved", item };
}));


router.put("/items/:id", handle(async req => {
    const item = await PickList.findByPk(req.params.id);
    if (!item) return missing;
    if (isLocked(item.list, item)) return { status: 409, message: `${item.name} can't be renamed.` };
    const { error, value } = schema.validate(req.body);
    if (error) return { status: 400, message: error.details.map(d => d.message).join(",") };

    const other = await PickList.findOne({ where: { list: item.list, name: value.name }, paranoid: false });
    if (other && other.id !== item.id) {
        // a removed entry still holds its name
        if (!other.deletedAt) return taken(other.name);
        // ...and on a list with codes, records may still be showing it
        if (LISTS[item.list].codes) return { status: 409, message: `${other.name} was removed from this list. Add it again to bring it back.` };
        await other.destroy({ force: true });
    }
    // pictures are filtered by their location, so a new name has to reach them too
    if (item.list === 'picture_location') {
        await Picture.update({ location: value.name, updated_by: value.updated_by }, { where: { location: item.name }, paranoid: false });
    }
    await item.update(value);
    return { status: 200, message: "Successfully updated", item };
}));


router.delete("/items/:id", softDelete(PickList, {
    refuse: item => isLocked(item.list, item) && `${item.name} can't be removed.`,
}));


module.exports = router;
