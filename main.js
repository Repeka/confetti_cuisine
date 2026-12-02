const express = require("express");
const path = require("path");
const layouts = require("express-ejs-layouts");

const methodOverride = require("method-override");
const homeController = require("./controllers/homeController");
const errorController = require("./controllers/errorController");

const subscribersController = require("./controllers/subscribersController");
const usersController = require("./controllers/usersController");
const coursesController = require("./controllers/coursesController");
const messages = require("./messages");

// Connect to MongoDB with Mongoose (Lesson 14). The Subscriber model is now
// used from subscribersController.js, so main.js no longer needs it.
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

// Pages
// Lesson 19: a Router object organizes the routes. Every route below uses
// "router" instead of "app"; app.use("/", router) tells Express to use it.
const router = express.Router();
app.use("/", router);
// Lesson 20: method-override lets links and forms send PUT and DELETE requests.
// A request with ?_method=PUT (or DELETE) is treated as that method.
router.use(methodOverride("_method", {
  methods: ["POST", "GET"]
}));
// Pages
router.get("/", homeController.showHome);
router.get("/courses", homeController.showCourses);
router.get("/menu", homeController.showMenu);
router.get("/contact", homeController.showSignUp);

// Contact form: save the message (messages.js), then show the thank-you page
router.post("/contact", messages.saveContactMessage, homeController.postedSignUpForm);

// Newsletter subscribers (saved in MongoDB through the Subscriber model)
router.get("/subscribers", subscribersController.index, subscribersController.indexView);
router.get("/subscribe", subscribersController.getSubscriptionPage);
router.post("/subscribe", subscribersController.saveSubscriber);
router.get("/subscribers/:id", subscribersController.show, subscribersController.showView);

// Users: index (Lesson 18), then new, create and show (Lesson 19).
// "/users/new" must come BEFORE "/users/:id", or Express reads "new" as an id.
router.get("/users", usersController.index, usersController.indexView);
router.get("/users/new", usersController.new);
router.post("/users/create", usersController.create, usersController.redirectView);
router.get("/users/:id", usersController.show, usersController.showView);
router.get("/users/:id/edit", usersController.edit);
router.put("/users/:id/update", usersController.update, usersController.redirectView);
router.delete("/users/:id/delete", usersController.delete, usersController.redirectView);

// Courses: the database list lives at /courses/list
// (/courses is already the public course page)
router.get("/courses/list", coursesController.index, coursesController.indexView);
// Student "My messages" pages and the admin inbox
app.use(messages);

// Error handlers must stay LAST
app.use(errorController.pageNotFoundError);
app.use(errorController.internalServerError);

app.listen(app.get("port"), () => {
  console.log(`Server running at http://localhost:${app.get("port")}`);
});
