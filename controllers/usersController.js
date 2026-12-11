const User = require("../models/user");
// Lesson 23: express-validator checks and cleans the form data before "create" runs
const { body, validationResult } = require("express-validator");
// Lesson 24: passport logs users in; Lesson 28: JSON web tokens for the API
const passport = require("passport");
const jsonWebToken = require("jsonwebtoken");
const httpStatus = require("http-status-codes");

// The key that signs the tokens. Keep the real one in an environment variable.
const JWT_SECRET = process.env.JWT_SECRET || "secret_encoding_passphrase";

// One place that picks the user fields out of a form submission.
// Lesson 24: no password here; passport-local-mongoose receives it separately.
const getUserParams = (formData) => {
  return {
    name: {
      first: formData.first,
      last: formData.last
    },
    email: formData.email,
    zipCode: formData.zipCode
  };
};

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
  create: async (req, res, next) => {
    // Lesson 23: "validate" found a problem and already set the flash message
    // and the redirect path, so skip straight to redirectView.
    if (req.skip) return next();

    try {
      // Lesson 24: register() saves the user and stores a salted hash of the password
      const newUser = new User(getUserParams(req.body));
      const user = await User.register(newUser, req.body.password);
      // Lesson 22: a flash message shows once on the next page
      req.flash("success", `${user.fullName}'s account created successfully!`);
      res.locals.redirect = "/users";
      res.locals.user = user;
      next();
    } catch (error) {
      // Invalid data (duplicate email, bad zip...): go back to the form
      console.log(`Error saving user: ${error.message}`);
      req.flash("error", `Failed to create user account because: ${error.message}.`);
      res.locals.redirect = "/users/new";
      next();
    }
  },

  // Lesson 23: validators check the data, sanitizers clean it. This is an array of
  // middleware: Express runs each one in order, then the last function reads the result.
  validate: [
    // email: validate the format, then lowercase it
    // (gmail_remove_dots: false keeps "jon.wexler@gmail.com" exactly as typed)
    body("email")
      .trim()
      .isEmail()
      .withMessage("Email is invalid")
      .normalizeEmail({ gmail_remove_dots: false, gmail_remove_subaddress: false }),
    // zip code: exactly five digits
    body("zipCode")
      .trim()
      .matches(/^\d{5}$/)
      .withMessage("Zip code is invalid (use exactly 5 digits)"),
    // password: not empty
    body("password").notEmpty().withMessage("Password cannot be empty"),
    // collect the results of the checks above
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const messages = errors.array().map((e) => e.msg);
        req.skip = true; // tells "create" not to save anything
        req.flash("error", messages.join(" and "));
        res.locals.redirect = "/users/new";
      }
      next();
    }
  ],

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
  },

  // GET /users/:id/edit: show the form filled with the user's current data
  edit: (req, res, next) => {
    const userId = req.params.id;
    User.findById(userId)
      .then((user) => {
        if (!user) return next("route"); // no such user: end at the 404 page
        res.render("users/edit", { user: user });
      })
      .catch((error) => {
        console.log(`Error fetching user by ID: ${error.message}`);
        next(error);
      });
  },

  // PUT /users/:id/update: save the edited data, then redirect to the user's page.
  // The user is loaded and saved with save() (not findByIdAndUpdate) so that the
  // schema validators and the pre("save") hooks run.
  update: async (req, res, next) => {
    const userId = req.params.id;
    try {
      const user = await User.findById(userId);
      if (!user) return next("route"); // no such user: end at the 404 page

      user.name = { first: req.body.first, last: req.body.last };
      user.email = req.body.email;
      user.zipCode = req.body.zipCode;
      // The password field is left empty in the edit form; only change it when typed
      // Lesson 24: setPassword() makes a new salt and hash (it does not save yet)
      if (req.body.password) await user.setPassword(req.body.password);

      await user.save(); // runs the schema validators and the hooks
      req.flash("success", `${user.fullName}'s account updated successfully!`);
      res.locals.redirect = `/users/${userId}`;
      res.locals.user = user;
      next();
    } catch (error) {
      // Invalid data (duplicate email, bad zip...): go back to the edit form
      console.log(`Error updating user by ID: ${error.message}`);
      req.flash("error", `Failed to update user account because: ${error.message}.`);
      res.locals.redirect = `/users/${userId}/edit`;
      next();
    }
  },

  // DELETE /users/:id/delete: remove the user, then redirect to the list
  // (the book's findByIdAndRemove no longer exists in current Mongoose)
  delete: (req, res, next) => {
    const userId = req.params.id;
    User.findByIdAndDelete(userId)
      .then(() => {
        req.flash("success", "User account deleted successfully!");
        res.locals.redirect = "/users";
        next();
      })
      .catch((error) => {
        console.log(`Error deleting user by ID: ${error.message}`);
        req.flash("error", `Failed to delete user account because: ${error.message}.`);
        res.locals.redirect = "/users";
        next();
      });
  },

  // Lesson 23: GET /users/login shows the login form
  login: (req, res) => {
    res.render("users/login");
  },

  // Lesson 24: POST /users/login. passport checks the email and password with the
  // "local" strategy (set up in main.js) and redirects with a flash message.
  // keepSessionInfo keeps the flash message when passport starts the new session.
  authenticate: passport.authenticate("local", {
    failureRedirect: "/users/login",
    failureFlash: "Failed to login.",
    successRedirect: "/",
    successFlash: "Logged in!",
    keepSessionInfo: true
  }),

  // Lesson 24: GET /users/logout ends the session (passport 0.6+ needs a callback)
  logout: (req, res, next) => {
    req.logout((error) => {
      if (error) return next(error);
      req.flash("success", "You have been logged out!");
      res.locals.redirect = "/";
      next();
    });
  },

  // Lesson 28: POST /api/login. For clients without a browser (curl, other apps):
  // check the email and password, then answer with a signed JSON web token (JWT).
  apiAuthenticate: (req, res, next) => {
    passport.authenticate("local", { session: false }, (error, user) => {
      if (error) return next(error);
      if (!user) {
        return res.status(httpStatus.UNAUTHORIZED).json({
          success: false,
          message: "Could not authenticate user."
        });
      }
      // The token carries the user id and stops working after one day
      const token = jsonWebToken.sign({ data: user._id }, JWT_SECRET, { expiresIn: "1d" });
      res.json({ success: true, token: token });
    })(req, res, next);
  },

  // Lessons 27-28: guard for every /api route (except /api/login). One of three
  // things lets a request in, and the user it finds is saved in req.apiUser:
  //   1. a logged-in browser session (this is how the modal on the site works),
  //   2. a JWT in the "token" header (curl and other apps),
  //   3. the user's personal apiToken in the URL (?apiToken=...).
  verifyApiAccess: async (req, res, next) => {
    try {
      if (req.isAuthenticated()) {
        req.apiUser = req.user;
        return next();
      }

      if (req.headers.token) {
        let payload;
        try {
          payload = jsonWebToken.verify(req.headers.token, JWT_SECRET);
        } catch (error) {
          return res.status(httpStatus.UNAUTHORIZED).json({
            error: true,
            message: "Cannot verify API token."
          });
        }
        const user = await User.findById(payload.data);
        if (!user) {
          return res.status(httpStatus.FORBIDDEN).json({
            error: true,
            message: "No User account found."
          });
        }
        req.apiUser = user;
        return next();
      }

      if (req.query.apiToken) {
        // String(...) so a request cannot send an object like ?apiToken[$ne]=x
        const user = await User.findOne({ apiToken: String(req.query.apiToken) });
        if (!user) {
          return res.status(httpStatus.FORBIDDEN).json({
            error: true,
            message: "Invalid API token."
          });
        }
        req.apiUser = user;
        return next();
      }

      res.status(httpStatus.UNAUTHORIZED).json({
        error: true,
        message: "Log in, or provide a token."
      });
    } catch (error) {
      next(error);
    }
  }
};
