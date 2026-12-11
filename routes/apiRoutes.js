const router = require("express").Router(),
  coursesController = require("../controllers/coursesController"),
  usersController = require("../controllers/usersController");

// Mounted under /api in routes/index.js. These routes answer with JSON, not web pages.

// Lesson 28: get a JWT without a browser. This route is NOT protected.
router.post("/login", usersController.apiAuthenticate);

// Everything below needs a login session, a JWT header or an apiToken
router.use(usersController.verifyApiAccess);

// Lesson 27: the course list (with a "joined" flag) and joining a course.
// Joining changes data, so it is a POST (the book uses GET).
router.get(
  "/courses",
  coursesController.index,
  coursesController.filterUserCourses,
  coursesController.respondJSON
);
router.post("/courses/:id/join", coursesController.join, coursesController.respondJSON);

// Errors inside /api answer with JSON
router.use(coursesController.errorJSON);

module.exports = router;
