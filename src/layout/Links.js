// "roles" limits a link to users with one of those roles; links without it are shown to everyone
export const linkAllowed = (link, user) => (!link.roles || link.roles.includes(user?.role))
    && (!link.edits || user?.can_edit !== false);

export const offcanvasLinks = [
    { "title": "Add Cust.", "href": "/add-customer", "edits": true, "icon": "la-4x las la-industry" },
    { "title": "Users", "href": "/manage-users", "icon": "la-4x las la-user", "roles": ["SYSADMIN", "MGMT"] },
    { "title": "Reports", "href": "/reports", "icon": "la-4x las la-clipboard" },
    { "title": "KB Articles", "href": "/knowledge-base", "icon": "la-4x las la-question" },
    { "title": "History", "href": "/history", "icon": "la-4x las la-history" },
    // { "title": "Backup", "href": "/backup", "icon": "la-4x las la-save" },
    { "title": "Settings", "href": "/settings", "edits": true, "icon": "la-4x las la-cog" },
]

export const sidebarLinks = [
    { "title": "Add Cust.", "href": "/add-customer", "edits": true, "icon": "la-2x las la-industry" },
    { "title": "Users", "href": "/manage-users", "icon": "la-2x las la-user", "roles": ["SYSADMIN", "MGMT"] },
    { "title": "Reports", "href": "/reports", "icon": "la-2x las la-clipboard" },
    { "title": "KB Articles", "href": "/knowledge-base", "icon": "la-2x las la-question" },
    { "title": "History", "href": "/history", "icon": "la-2x las la-history" },
    // { "title": "Backup", "href": "/backup", "icon": "la-2x las la-save" },
    { "title": "Settings", "href": "/settings", "edits": true, "icon": "la-2x las la-cog" },
]


