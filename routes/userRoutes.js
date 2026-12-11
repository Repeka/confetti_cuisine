const router = require("express").Router(),
  usersController = require("../controllers/usersController");

// Mounted under /users in routes/index.js, so "/" here means "/users".
// The fixed words (new, login, logout) must come BEFORE "/:id",
// or Express would read them as a user id.
router.get("/", usersController.index, usersController.indexView);
router.get("/new", usersController.new);
router.post("/create", usersController.validate, usersController.create, usersController.redirectView);
router.get("/login", usersController.login);
router.post("/login", usersController.authenticate);
router.get("/logout", usersController.logout, usersController.redirectView);
router.get("/:id/edit", usersController.edit);
router.put("/:id/update", usersController.update, usersController.redirectView);
router.get("/:id", usersController.show, usersController.showView);
router.delete("/:id/delete", usersController.delete, usersController.redirectView);

module.exports = router;
