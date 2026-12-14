const path = require('path');
// Read .env from the backend folder, whatever folder the server is started from
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true })
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const logger = require('./util/logger');
const app = express();
const db = require('./util/database');
const { runMigrations } = require('./util/migrations');
const { UPLOADS_DIR, getUploadMaxMb } = require('./util/uploads');
const multer = require('multer');

const IN_DEV = process.env.INDEV === 'true';

// Models that do not require associations (only for displaying selects), added here for sequelize sync
const PickList = require('./models/PickList');
const AppSetting = require('./models/AppSetting');

// Import models to create the associations
const Customer = require('./models/Customer');
const Contact = require('./models/Contact');
const License = require('./models/License');
const Equipment = require('./models/Equipment');
const Firewall = require('./models/Firewall');
const Ticket = require('./models/Ticket');
const TicketComment = require('./models/TicketComment');
const TicketTime = require('./models/TicketTime');
const TicketHistory = require('./models/TicketHistory');
const User = require('./models/User');
const Address = require('./models/Address');
const Picture = require('./models/Picture');
const Project = require('./models/Project');
const OnSiteVisit = require("./models/OnSiteVisit");
const OnCallWeek = require("./models/OnCallWeek");
require("./models/CompanyDay");
const KnowledgeArticle = require("./models/KnowledgeArticle");
const ApiKey = require("./models/ApiKey");
const Vendor = require("./models/Vendor");
const VendorContact = require("./models/VendorContact");
const CustomerVendor = require("./models/CustomerVendor");
const Server = require("./models/Server");
const Notification = require("./models/Notification");


// Each on-call week is one person's
OnCallWeek.belongsTo(User, {constraints: true, onDelete: 'NO ACTION'});
User.hasMany(OnCallWeek);

// A contact belongs to a customer
Contact.belongsTo(Customer, { constraints: true, onDelete: 'NO ACTION' }); // A single contact belongs to a single customer
Customer.hasMany(Contact); // set up the inverse relation 

// a license can belong to a customer or a user
License.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'});
License.belongsTo(Contact, {constraints:true, onDelete: 'NO ACTION'}); 
License.belongsTo(User, {constraints:true, onDelete: 'NO ACTION'}); 
Contact.hasMany(License);
Customer.hasMany(License);
User.hasMany(License);

// A piece of equipment can belong to a customer, a user, and can be referenced by a ticket
Equipment.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'});
Equipment.belongsTo(Contact, {constraints:true, onDelete: 'NO ACTION'}); 
Equipment.belongsTo(User, {constraints:true, onDelete: 'NO ACTION'}); 
Equipment.belongsTo(Ticket, {constraints:true, onDelete: 'NO ACTION'})
Customer.hasMany(Equipment);
Contact.hasMany(Equipment);
User.hasMany(Equipment);
Ticket.hasMany(Equipment);


// A router can belong to a customer, a user, and can be referenced by a ticket
Firewall.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'});
Firewall.belongsTo(Contact, {constraints:true, onDelete: 'NO ACTION'}); 
Firewall.belongsTo(User, {constraints:true, onDelete: 'NO ACTION'}); 
Firewall.belongsTo(Ticket, {constraints:true, onDelete: 'NO ACTION'})
Customer.hasMany(Firewall);
Contact.hasMany(Firewall);
User.hasMany(Firewall);
Ticket.hasMany(Firewall);




// A ticket references a customer, a user, and a contact. History will be captured in a separate table
Ticket.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'}); // one ticket, one customer, one issue
Ticket.belongsTo(Contact, {constraints: true, onDelete: 'NO ACTION'}); // one ticket, one contact, one issue
Ticket.belongsTo(User, {constraints: true, onDelete: 'NO ACTION'}); // only one owning tech at time of close
Ticket.belongsTo(Project, {constraints: true, onDelete: 'NO ACTION'} );
Customer.hasMany(Ticket);
Contact.hasMany(Ticket);
User.hasMany(Ticket);
Project.hasMany(Ticket);

// a Ticket comment belongs to only one ticket
TicketComment.belongsTo(Ticket, {constraints: true, onDelete: 'NO ACTION'});
TicketComment.belongsTo(User, {constraints: true, onDelete: 'NO ACTION'});
Ticket.hasMany(TicketComment);
User.hasMany(TicketComment);

// a notification is for one person, about one ticket, and goes if either is ever removed for good
Notification.belongsTo(User, {constraints: true, onDelete: 'CASCADE'});
Notification.belongsTo(Ticket, {constraints: true, onDelete: 'CASCADE'});

// A ticket time belongs to a ticket and a user
TicketTime.belongsTo(Ticket, {constraints: true, onDelete:'NO ACTION'});
TicketTime.belongsTo(User, {constraints: true, onDelete:'NO ACTION'});
Ticket.hasMany(TicketTime);
User.hasMany(TicketTime)

// Ticket History belongs to a ticket and a user
TicketHistory.belongsTo(Ticket, {constraints: true, onDelete:'NO ACTION'});
TicketHistory.belongsTo(User, {constraints: true, onDelete:'NO ACTION'});
Ticket.hasMany(TicketHistory);
User.hasMany(TicketHistory);

// A project belongs to a customer or a user
Project.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'});
Project.belongsTo(User, {constraints: true, onDelete:'NO ACTION'});
Customer.hasMany(Project);
User.hasMany(Project);


// An address can belong to anything, and anything can have more than one address
Address.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'});
Address.belongsTo(Contact, {constraints: true, onDelete: 'NO ACTION'});
Address.belongsTo(User, {constraints: true, onDelete: 'NO ACTION'});
Customer.hasMany(Address)
Contact.hasMany(Address)
User.hasMany(Address)

// A picture belongs to a customer, contact or a ticket.
Picture.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'});
Picture.belongsTo(Ticket, {constraints: true, onDelete:'NO ACTION'});
Picture.belongsTo(Contact, {constraints: true, onDelete:'NO ACTION'});
Customer.hasMany(Picture);
Ticket.hasMany(Picture);
Contact.hasMany(Picture);



// An onsite visit belongs to a ticket
OnSiteVisit.belongsTo(Ticket, {constraints: true, onDelete: 'NO ACTION'});
OnSiteVisit.belongsTo(Customer,  {constraints: true, onDelete: 'NO ACTION'});
OnSiteVisit.belongsTo(Contact,  {constraints: true, onDelete: 'NO ACTION'});
OnSiteVisit.belongsTo(User,  {constraints: true, onDelete: 'NO ACTION'});
Ticket.hasMany(OnSiteVisit);
Customer.hasMany(OnSiteVisit);
Contact.hasMany(OnSiteVisit);
User.hasMany(OnSiteVisit);

// A knowledge base article is written by a user
KnowledgeArticle.belongsTo(User, {constraints: true, onDelete: 'NO ACTION'});
User.hasMany(KnowledgeArticle);

// An API key acts as one user
ApiKey.belongsTo(User, {constraints: true, onDelete: 'NO ACTION'});
User.hasMany(ApiKey);

// People work at a vendor, and customers are linked to vendors many to many
VendorContact.belongsTo(Vendor, {constraints: true, onDelete: 'NO ACTION'});
Vendor.hasMany(VendorContact);
CustomerVendor.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'});
CustomerVendor.belongsTo(Vendor, {constraints: true, onDelete: 'NO ACTION'});
Customer.hasMany(CustomerVendor);
Vendor.hasMany(CustomerVendor);

// Servers belong to a customer, and a virtual machine to the server it runs on
Server.belongsTo(Customer, {constraints: true, onDelete: 'NO ACTION'});
Customer.hasMany(Server);
Server.belongsTo(Server, {as: 'host', foreignKey: 'hostId', constraints: true, onDelete: 'NO ACTION'});

// routes
//============================================================
const customerRoutes = require('./routes/customers');
const addressRoutes = require('./routes/addresses');
const contactRoutes = require('./routes/contacts');
const equipmentRoutes = require('./routes/equipment');
const firewallRoutes = require('./routes/firewalls');
const scheduleRoutes = require('./routes/schedule');
const licenseRoutes = require('./routes/licenses');
const pictureRoutes = require('./routes/pictures');
const ticketRoutes = require('./routes/tickets');
const userRoutes = require('./routes/users');
const projectsRoutes = require("./routes/projects");
const reportsRoutes = require("./routes/reports");
const knowledgeBaseRoutes = require("./routes/knowledgeBase");
const deletedRoutes = require("./routes/deleted");
const authRoutes = require("./routes/auth");
const vendorRoutes = require("./routes/vendors");
const serverRoutes = require("./routes/servers");
const pickListRoutes = require("./routes/picklists");
const settingsRoutes = require("./routes/settings");
const notificationRoutes = require("./routes/notifications");
const { closeStreams, startEmailing } = require("./util/notify");
const brandingRoutes = require("./routes/branding");
const appSettings = require("./util/appSettings");
const { requireAuth, requireEditAccess, stampAuditFields } = require('./util/auth');
const checkUniqueEmails = require("./util/checkUniqueEmails");

// basics
//============================================================
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    console.error("SESSION_SECRET must be set in .env to a random string of at least 32 characters.");
    process.exit(1);
}

app.disable('x-powered-by');

// Behind a reverse proxy (the Synology NAS in production), so req.ip and secure cookies work.
// Set TRUST_PROXY to the proxy's IP address (or "true" to trust one hop).
if (process.env.TRUST_PROXY) {
    app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : process.env.TRUST_PROXY);
}

// A few cheap browser protections on every response
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    next();
});

// the React app
//============================================================
// In production Express serves the built React app from backend/client (npm run build:server
// in the project root puts it there). In dev, Vite serves it instead and this folder may not exist.
const CLIENT_DIR = path.join(__dirname, 'client');
const CLIENT_INDEX = path.join(CLIENT_DIR, 'index.html');

app.use(express.static(CLIENT_DIR, {
    setHeaders: (res, filePath) => {
        // Vite puts a hash in asset file names, so they can be cached forever;
        // index.html must always be re-checked so a new deploy is picked up
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
            res.setHeader('Cache-Control', 'no-cache');
        }
    },
}));

// Any other page URL (e.g. /customers, /knowledge-base/2) is a React route: send the app and let it route
app.use((req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || req.path === '/api' || req.path.startsWith('/api/') || !fs.existsSync(CLIENT_INDEX)) {
        return next();
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(CLIENT_INDEX);
});

// sessions
//============================================================
// Sessions are stored in MariaDB, so logins survive a server restart and can be ended server side
const sessionStore = new SequelizeStore({
    db,
    tableName: 'sessions',
    checkExpirationInterval: 15 * 60 * 1000, // clean out expired sessions every 15 minutes
});

app.use(session({
    name: 'tabi.sid',
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    rolling: true, // each request pushes the expiry back, so it logs out after a period of inactivity
    cookie: {
        httpOnly: true, // not readable by JavaScript in the browser
        sameSite: 'lax',
        secure: !IN_DEV, // HTTPS only outside of dev (the NAS terminates HTTPS and says so via X-Forwarded-Proto)
        maxAge: 12 * 60 * 60 * 1000, // 12 hours of inactivity
    },
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '50mb' }));

//Routes - everything lives under /api so it never collides with the React page URLs
//============================================================
const api = express.Router();

// For monitoring: is the app up and can it reach the database? Open without logging in.
api.get('/health', async (req, res) => {
    try {
        await db.authenticate();
        // "https" shows whether the app knows the browser connection is HTTPS. Behind the NAS this
        // must be true in production, or login cookies won't be set (check TRUST_PROXY).
        res.json({ status: 200, message: 'ok', https: req.secure, mode: IN_DEV ? 'development' : 'production' });
    } catch (error) {
        res.status(503).json({ status: 503, message: 'database unavailable' });
    }
});

// The only routes open without logging in
api.use('/auth', authRoutes);
api.use('/branding', brandingRoutes);

// Everything below requires a logged in user
api.use(requireAuth);
api.use(stampAuditFields);
// With a temporary password, nothing else works until it has been replaced
api.use((req, res, next) => {
    if (req.user.must_change_password && !req.apiKey) {
        return res.status(403).json({ status: 403, message: 'Choose a new password first.' });
    }
    next();
});

// ahead of the view only check: marking your own alerts read is open to everyone
api.use('/notifications', notificationRoutes);
api.use(requireEditAccess);

// also what upload forms read to refuse an oversized file before sending it
api.use('/settings', settingsRoutes);
api.use('/picklists', pickListRoutes);

api.use('/uploads', express.static(UPLOADS_DIR));
api.use('/customers', customerRoutes);
api.use('/addresses', addressRoutes);
api.use('/contacts', contactRoutes);
api.use('/equipment', equipmentRoutes);
api.use('/firewalls', firewallRoutes);
api.use('/schedule', scheduleRoutes);
api.use('/licenses', licenseRoutes);
api.use('/pictures', pictureRoutes);
api.use('/tickets', ticketRoutes);
api.use('/users', userRoutes);
api.use("/projects", projectsRoutes);
api.use("/reports", reportsRoutes);
api.use("/knowledge-base", knowledgeBaseRoutes);
api.use("/deleted", deletedRoutes);
api.use("/vendors", vendorRoutes);
api.use("/servers", serverRoutes);

// Unknown API routes get a JSON 404 rather than falling through to the React app
api.use((req, res) => res.status(404).json({ status: 404, message: "Not found" }));

app.use('/api', api);


// end of the line error handler
app.use((err, req, res, next) => {

    // Coming from the Multer middleware
    if(err.message && err.message.includes("Invalid file type.")){
        res.json({ "status": "415", "message": err.message })
        return;
    }

    // Multer refused the upload (too big, more than one file, ...). Multer removes any partial file.
    if (err instanceof multer.MulterError) {
        const message = err.code === 'LIMIT_FILE_SIZE'
            ? `That file is larger than the ${getUploadMaxMb()} MB upload limit.`
            : `Upload refused: ${err.message}.`;
        res.json({ "status": err.code === 'LIMIT_FILE_SIZE' ? "413" : "400", "message": message })
        return;
    }

    // Errors we raise on purpose (e.g. a bad upload location) carry their own status
    if (err.status && err.status < 500) {
        res.json({ "status": String(err.status), "message": err.message })
        return;
    }

    logger.error(`${req.method} ${req.originalUrl}: ${err.stack || err.message}`);

    // Don't send internal details (SQL, file paths) to the browser outside of dev
    res.json({ "status": "500", "message": IN_DEV ? err.message : "Something went wrong on the server. The details are in the server's error log." })

});


// start up
//============================================================
// Tables: new models get their tables created automatically. In dev, existing tables are also
// altered to match the models; in production they are not, so changes to existing tables
// need a migration in backend/migrations (see util/migrations.js).
const start = async () => {
    await db.authenticate();
    await checkUniqueEmails();
    await db.sync(IN_DEV ? { alter: true } : {});
    await runMigrations();
    await appSettings.apply();
    startEmailing();

    const port = Number(process.env.PORT) || 8080;
    const host = process.env.HOST || undefined; // undefined listens on every network interface
    const server = app.listen(port, host, () => {
        console.log(`http fired up on ${host || '*'}:${port} (${IN_DEV ? 'development' : 'production'})`);
    });

    // systemd sends SIGTERM to stop or restart the service: finish open requests, then exit
    const shutdown = (signal) => {
        console.log(`${signal} received, shutting down`);
        closeStreams();
        server.close(() => {
            db.close().finally(() => process.exit(0));
        });
        setTimeout(() => process.exit(1), 10000).unref();
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
};

start().catch((error) => {
    console.error('Startup failed:', error.message);
    logger.error(`Startup failed: ${error.stack || error.message}`);
    process.exit(1);
});
