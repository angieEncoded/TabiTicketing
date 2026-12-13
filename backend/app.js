require('dotenv').config()
const express = require('express');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const logger = require('./util/logger');
const app = express();
const db = require('./util/database');
const path = require('path');

// Models that do not require associations (only for displaying selects), added here for sequelize sync
const EquipmentType = require('./models/EquipmentType');
const EquipmentVendor = require('./models/EquipmentVendor');
const LicenseVendor = require('./models/LicenseVendor');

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
const KnowledgeArticle = require("./models/KnowledgeArticle");
const ApiKey = require("./models/ApiKey");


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

// routes
//============================================================
const customerRoutes = require('./routes/customers');
const addressRoutes = require('./routes/addresses');
const contactRoutes = require('./routes/contacts');
const equipmentRoutes = require('./routes/equipment');
const firewallRoutes = require('./routes/firewalls');
const licenseRoutes = require('./routes/licenses');
const pictureRoutes = require('./routes/pictures');
const ticketRoutes = require('./routes/tickets');
const userRoutes = require('./routes/users');
const projectsRoutes = require("./routes/projects");
const reportsRoutes = require("./routes/reports");
const knowledgeBaseRoutes = require("./routes/knowledgeBase");
const authRoutes = require("./routes/auth");
const { requireAuth, stampAuditFields } = require('./util/auth');

// sessions
//============================================================
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    console.error("SESSION_SECRET must be set in .env to a random string of at least 32 characters.");
    process.exit(1);
}

// Behind a reverse proxy (nginx, Caddy, etc) in production, so req.ip and secure cookies work
if (process.env.TRUST_PROXY) {
    app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : process.env.TRUST_PROXY);
}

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
        secure: process.env.INDEV !== 'true', // HTTPS only outside of dev
        maxAge: 12 * 60 * 60 * 1000, // 12 hours of inactivity
    },
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '50mb' }));
// Set up the folder where react will live
app.use(express.static('client'));

//Routes - everything lives under /api so it never collides with the React page URLs
//============================================================
const api = express.Router();

// The only routes open without logging in
api.use('/auth', authRoutes);

// Everything below requires a logged in user
api.use(requireAuth);
api.use(stampAuditFields);

api.use('/uploads', express.static(path.join(__dirname, 'uploads')));
api.use('/customers', customerRoutes);
api.use('/addresses', addressRoutes);
api.use('/contacts', contactRoutes);
api.use('/equipment', equipmentRoutes);
api.use('/firewalls', firewallRoutes);
api.use('/licenses', licenseRoutes);
api.use('/pictures', pictureRoutes);
api.use('/tickets', ticketRoutes);
api.use('/users', userRoutes);
api.use("/projects", projectsRoutes);
api.use("/reports", reportsRoutes);
api.use("/knowledge-base", knowledgeBaseRoutes);

// Unknown API routes get a JSON 404 rather than falling through to the React app
api.use((req, res) => res.status(404).json({ status: 404, message: "Not found" }));

app.use('/api', api);

//The default endpoint for the webserver
// app.get('/', (req, res) => {
//     res.render('index.html');
// });




// end of the line error handler
app.use((err, req, res, next) => {

    // Coming from the Multer middleware
    if(err.message && err.message.includes("Invalid file type. Only JPEG, PNG, GIF, TEXT and PDF are allowed.")){
        res.json({ "status": "415", "message": err.message })
        return;
    }

    res.json({ "status": "500", "message": err.message })

});




if (process.env.INDEV === "true") {

    db
        .sync({ alter: true })
        .then(result => {
            const port = process.env.PORT || 8080;
            app.listen(port, function () {
                console.log(`http fired up on ${port}`);
            });

        })
        .catch(error => console.log(error))

} else {
    db
        .sync()
        .then(result => {
            https.createServer(sslOptions, app).listen(process.env.PORT || 443, function () {
                console.log(`https fired up on ${process.env.PORT}`);
            });
            console.log("Fired up https")

        })
        .catch(error => console.log(error))
}