const router = require("express").Router(),
  errorController = require("../controllers/errorController");

// Must be the LAST routes: they catch everything the other routes did not.
router.use(errorController.pageNotFoundError);
router.use(errorController.internalServerError);

module.exports = router;
