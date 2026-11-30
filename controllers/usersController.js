const User = require("../models/user");

module.exports = {
  // Step 1 of the index page: run the query and store the result on res.locals
  index: (req, res, next) => {
    User.find({})
      .then((users) => {
        res.locals.users = users;
        next();
      })
      .catch((error) => {
        console.log(`Error fetching users: ${error.message}`);
        next(error);
      });
  },

  // Step 2 of the index page: render the view (it can read res.locals.users)
  indexView: (req, res) => {
    res.render("users/index");
  },

  // GET /users/new: show the empty creation form
  new: (req, res) => {
    res.render("users/new");
  },

  // POST /users/create: save the form data, then let redirectView send the browser on
  create: (req, res, next) => {
    const userParams = {
      name: {
        first: req.body.first,
        last: req.body.last
      },
      email: req.body.email,
      password: req.body.password,
      zipCode: req.body.zipCode
    };

    User.create(userParams)
      .then((user) => {
        res.locals.redirect = "/users";
        res.locals.user = user;
        next();
      })
      .catch((error) => {
        // Invalid data (duplicate email, bad zip...): go back to the form.
        // Flash messages that explain the error come in Lesson 22.
        console.log(`Error saving user: ${error.message}`);
        res.locals.redirect = "/users/new";
        next();
      });
  },

  // Sends the browser to res.locals.redirect when an earlier action set one
  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  },

  // Step 1 of the show page: find one user by the :id in the URL
  show: (req, res, next) => {
    const userId = req.params.id;
    User.findById(userId)
      .then((user) => {
        if (!user) return next("route"); // no such user: skip showView, end at the 404 page
        res.locals.user = user;
        next();
      })
      .catch((error) => {
        console.log(`Error fetching user by ID: ${error.message}`);
        next(error);
      });
  },

  // Step 2 of the show page: render the view
  showView: (req, res) => {
    res.render("users/show");
  }
};