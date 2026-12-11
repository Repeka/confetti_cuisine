const Course = require("../models/course"),
  User = require("../models/user"),
  httpStatus = require("http-status-codes"),
  // One place that picks the course fields out of a form submission
  getCourseParams = (body) => {
    return {
      title: body.title,
      description: body.description,
      maxStudents: body.maxStudents,
      cost: body.cost
    };
  };

module.exports = {
  // Step 1 of the index page: run the query and store the result on res.locals
  index: (req, res, next) => {
    Course.find({})
      .then((courses) => {
        res.locals.courses = courses;
        next();
      })
      .catch((error) => {
        console.log(`Error fetching courses: ${error.message}`);
        next(error);
      });
  },

  // Step 2 of the index page: render the view (it can read res.locals.courses)
  indexView: (req, res) => {
    res.render("courses/index");
  },

  // GET /courses/new: show the empty creation form
  new: (req, res) => {
    res.render("courses/new");
  },

  // POST /courses/create: save the form data, then redirectView sends the browser on
  create: (req, res, next) => {
    const courseParams = getCourseParams(req.body);
    Course.create(courseParams)
      .then((course) => {
        req.flash("success", `Course "${course.title}" created successfully!`);
        res.locals.redirect = "/courses/list";
        res.locals.course = course;
        next();
      })
      .catch((error) => {
        // Invalid data (duplicate title, negative cost...): go back to the form
        console.log(`Error saving course: ${error.message}`);
        req.flash("error", `Failed to create course because: ${error.message}.`);
        res.locals.redirect = "/courses/new";
        next();
      });
  },

  // Sends the browser to res.locals.redirect when an earlier action set one
  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  },

  // Step 1 of the show page: find one course by the :id in the URL
  show: (req, res, next) => {
    Course.findById(req.params.id)
      .then((course) => {
        if (!course) return next("route"); // no such course: end at the 404 page
        res.locals.course = course;
        next();
      })
      .catch((error) => {
        console.log(`Error fetching course by ID: ${error.message}`);
        next(error);
      });
  },

  // Step 2 of the show page: render the view
  showView: (req, res) => {
    res.render("courses/show");
  },

  // GET /courses/:id/edit: show the form filled with the course's data
  edit: (req, res, next) => {
    Course.findById(req.params.id)
      .then((course) => {
        if (!course) return next("route");
        res.render("courses/edit", { course: course });
      })
      .catch((error) => {
        console.log(`Error fetching course by ID: ${error.message}`);
        next(error);
      });
  },

  // PUT /courses/:id/update: save the edited data, then show the course
  update: (req, res, next) => {
    const courseId = req.params.id,
      courseParams = getCourseParams(req.body);

    // runValidators makes the schema rules (no negative cost...) apply to updates too
    Course.findByIdAndUpdate(courseId, { $set: courseParams }, { runValidators: true })
      .then((course) => {
        req.flash("success", "Course updated successfully!");
        res.locals.redirect = `/courses/${courseId}`;
        res.locals.course = course;
        next();
      })
      .catch((error) => {
        console.log(`Error updating course by ID: ${error.message}`);
        req.flash("error", `Failed to update course because: ${error.message}.`);
        res.locals.redirect = `/courses/${courseId}/edit`;
        next();
      });
  },

  // DELETE /courses/:id/delete: remove the course, then show the list
  delete: (req, res, next) => {
    Course.findByIdAndDelete(req.params.id)
      .then(() => {
        req.flash("success", "Course deleted successfully!");
        res.locals.redirect = "/courses/list";
        next();
      })
      .catch((error) => {
        console.log(`Error deleting course by ID: ${error.message}`);
        req.flash("error", `Failed to delete course because: ${error.message}.`);
        res.locals.redirect = "/courses/list";
        next();
      });
  },

  // ---- Lessons 27-29: JSON actions used by the /api routes ----

  // Marks each course with joined: true/false for the user who is asking.
  // req.apiUser is set by usersController.verifyApiAccess.
  filterUserCourses: (req, res, next) => {
    const user = req.apiUser;
    if (user) {
      res.locals.courses = res.locals.courses.map((course) => {
        const userJoined = user.courses.some((userCourse) => userCourse.equals(course._id));
        // toObject() turns the Mongoose document into a plain object we can add to
        return Object.assign(course.toObject(), { joined: userJoined });
      });
    }
    next();
  },

  // POST /api/courses/:id/join: add the course to the asking user's courses.
  // $addToSet adds the id only if it is not already in the array (no duplicates).
  join: (req, res, next) => {
    const courseId = req.params.id,
      user = req.apiUser;

    if (!user) return next(new Error("User must log in."));

    User.findByIdAndUpdate(user._id, { $addToSet: { courses: courseId } })
      .then(() => {
        res.locals.success = true;
        next();
      })
      .catch((error) => {
        next(error);
      });
  },

  // Sends the JSON answer. Only the fields we choose are sent, never all of
  // res.locals (that holds currentUser with its password hash and salt).
  respondJSON: (req, res) => {
    res.json({
      status: httpStatus.OK,
      data: {
        courses: res.locals.courses,
        success: res.locals.success
      }
    });
  },

  // Error handler for the API (four arguments): answer with JSON, not an HTML page
  errorJSON: (error, req, res, next) => {
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      status: httpStatus.INTERNAL_SERVER_ERROR,
      message: error && error.message ? error.message : "Unknown Error."
    });
  }
};
