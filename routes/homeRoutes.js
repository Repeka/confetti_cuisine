const router = require("express").Router(),
  homeController = require("../controllers/homeController"),
  messages = require("../messages");

// Pages (mounted at "/" in routes/index.js)
router.get("/", homeController.showHome);
router.get("/courses", homeController.showCourses);
router.get("/menu", homeController.showMenu);
router.get("/contact", homeController.showSignUp);
router.get("/chat", homeController.chat); // Lesson 30

// Contact form: save the message (messages.js), then show the thank-you page
router.post("/contact", messages.saveContactMessage, homeController.postedSignUpForm);

module.exports = router;
