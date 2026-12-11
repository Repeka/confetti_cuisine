const router = require("express").Router(),
  userRoutes = require("./userRoutes"),
  subscriberRoutes = require("./subscriberRoutes"),
  courseRoutes = require("./courseRoutes"),
  apiRoutes = require("./apiRoutes"),
  homeRoutes = require("./homeRoutes"),
  errorRoutes = require("./errorRoutes"),
  messages = require("../messages");

// Lesson 26: namespaces. Each group of routes lives under its own prefix.
router.use("/users", userRoutes);
router.use("/subscribers", subscriberRoutes);
router.use("/courses", courseRoutes);
router.use("/api", apiRoutes);
router.use("/", homeRoutes);

// Student "My messages" pages and the admin inbox (messages.js)
router.use(messages);

// Order matters: the error routes catch everything, so they come last
router.use("/", errorRoutes);

module.exports = router;
