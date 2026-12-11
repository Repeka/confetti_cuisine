const router = require("express").Router(),
  coursesController = require("../controllers/coursesController");

// Mounted under /courses in routes/index.js. "/courses" itself is the public
// course page (homeRoutes), so the database list lives at "/courses/list".
// "list" and "new" must come BEFORE "/:id".
router.get("/list", coursesController.index, coursesController.indexView);
router.get("/new", coursesController.new);
router.post("/create", coursesController.create, coursesController.redirectView);
router.get("/:id/edit", coursesController.edit);
router.put("/:id/update", coursesController.update, coursesController.redirectView);
router.get("/:id", coursesController.show, coursesController.showView);
router.delete("/:id/delete", coursesController.delete, coursesController.redirectView);

module.exports = router;
