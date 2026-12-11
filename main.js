const express = require("express");
const path = require("path");
const layouts = require("express-ejs-layouts");
const methodOverride = require("method-override");

// Lesson 22: sessions, cookies and flash messages
const expressSession = require("express-session");
const cookieParser = require("cookie-parser");
const connectFlash = require("connect-flash");
// Lesson 24: passport logs users in; the User model holds the login strategy
const passport = require("passport");
const User = require("./models/user");

// Lesson 26: all routes now live in the routes/ folder (routes/index.js joins them)
const router = require("./routes/index");

// Connect to MongoDB with Mongoose (Lesson 14)
const mongoose = require("mongoose");

mongoose.connect("mongodb://localhost:27017/confetti_cuisine");
const db = mongoose.connection;

db.once("open", () => {
  console.log("Successfully connected to MongoDB using Mongoose!");
});

const app = express();

app.set("port", process.env.PORT || 3000);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(layouts);
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Lesson 20: method-override lets links and forms send PUT and DELETE requests.
// A request with ?_method=PUT (or DELETE) is treated as that method.
app.use(methodOverride("_method", {
  methods: ["POST", "GET"]
}));

// Lesson 22: cookies + sessions + flash messages. They must come BEFORE the routes.
// The secret signs the cookies so the browser cannot change them unnoticed.
// (The book keeps it in the code; real projects keep it in an environment variable.)
const SECRET = process.env.SESSION_SECRET || "secret_passcode";
app.use(cookieParser(SECRET));
app.use(
  expressSession({
    secret: SECRET,
    cookie: { maxAge: 4000000 }, // about 66 minutes
    resave: false, // do not re-save a session that did not change
    saveUninitialized: false // no cookie until something (a flash message, a login) is stored
  })
);

// Lesson 24: passport uses the session above to remember who is logged in.
// createStrategy() comes from the passport-local-mongoose plugin on the User model;
// serialize/deserialize turn a user into a small value for the session and back.
app.use(passport.initialize());
app.use(passport.session());
passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use(connectFlash());

// Variables every view can read:
//  - flashMessages: the messages saved by the previous request (they show only once)
//  - loggedIn / currentUser: who is logged in (Lesson 24)
app.use((req, res, next) => {
  res.locals.flashMessages = req.flash();
  res.locals.loggedIn = req.isAuthenticated();
  res.locals.currentUser = req.user;
  next();
});

// All the routes (including the 404 and 500 error pages at the very end)
app.use("/", router);

// Lesson 30: socket.io needs the HTTP server object that app.listen returns
const server = app.listen(app.get("port"), () => {
  console.log(`Server running at http://localhost:${app.get("port")}`);
});
const io = require("socket.io")(server);
require("./controllers/chatController")(io);
