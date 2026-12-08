const Course = require("../models/course"),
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
        res.locals.redirect = "/courses/list";
        res.locals.course = course;
        next();
      })
      .catch((error) => {
        // Invalid data (duplicate title, negative cost...): go back to the form.
        // Flash messages that explain the error come in Lesson 22.
        console.log(`Error saving course: ${error.message}`);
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
        res.locals.redirect = `/courses/${courseId}`;
        res.locals.course = course;
        next();
      })
      .catch((error) => {
        console.log(`Error updating course by ID: ${error.message}`);
        res.locals.redirect = `/courses/${courseId}/edit`;
        next();
      });
  },

  // DELETE /courses/:id/delete: remove the course, then show the list
  delete: (req, res, next) => {
    Course.findByIdAndDelete(req.params.id)
      .then(() => {
        res.locals.redirect = "/courses/list";
        next();
      })
      .catch((error) => {
        console.log(`Error deleting course by ID: ${error.message}`);
        next(error);
      });
  }
};