// Where the company logo and tab icon are served from. Open without logging in, because the
// sign in page shows them.
const fileUrl = name => name ? `/api/branding/files/${encodeURIComponent(name)}` : null;

module.exports = { fileUrl };
