const Subscriber = require("../models/subscriber"),
  // One place that picks the subscriber fields out of a form submission
  getSubscriberParams = (body) => {
    return {
      name: body.name,
      email: body.email,
      zipCode: body.zipCode
    };
  };

module.exports = {
  // Step 1 of the index page: run the query and store the result on res.locals
  index: (req, res, next) => {
    Subscriber.find({})
      .then((subscribers) => {
        res.locals.subscribers = subscribers;
        next();
      })
      .catch((error) => {
        console.log(`Error fetching subscribers: ${error.message}`);
        next(error);
      });
  },

  // Step 2 of the index page: render the view (it can read res.locals.subscribers)
  indexView: (req, res) => {
    res.render("subscribers/index");
  },

  // GET /subscribers/new: show the empty signup form
  new: (req, res) => {
    res.render("subscribers/new");
  },

  // POST /subscribers/create: save the form data, then redirectView sends the browser on
  create: (req, res, next) => {
    const subscriberParams = getSubscriberParams(req.body);
    Subscriber.create(subscriberParams)
      .then((subscriber) => {
        req.flash("success", `${subscriber.name} subscribed successfully!`);
        res.locals.redirect = "/subscribers";
        res.locals.subscriber = subscriber;
        next();
      })
      .catch((error) => {
        // Invalid data (duplicate email, bad zip...): go back to the form
        console.log(`Error saving subscriber: ${error.message}`);
        req.flash("error", `Failed to subscribe because: ${error.message}.`);
        res.locals.redirect = "/subscribers/new";
        next();
      });
  },

  // Sends the browser to res.locals.redirect when an earlier action set one
  redirectView: (req, res, next) => {
    const redirectPath = res.locals.redirect;
    if (redirectPath) res.redirect(redirectPath);
    else next();
  },

  // Step 1 of the show page: find one subscriber by the :id in the URL
  show: (req, res, next) => {
    Subscriber.findById(req.params.id)
      .then((subscriber) => {
        if (!subscriber) return next("route"); // no such subscriber: end at the 404 page
        res.locals.subscriber = subscriber;
        next();
      })
      .catch((error) => {
        console.log(`Error fetching subscriber by ID: ${error.message}`);
        next(error);
      });
  },

  // Step 2 of the show page: render the view
  showView: (req, res) => {
    res.render("subscribers/show");
  },

  // GET /subscribers/:id/edit: show the form filled with the subscriber's data
  edit: (req, res, next) => {
    Subscriber.findById(req.params.id)
      .then((subscriber) => {
        if (!subscriber) return next("route");
        res.render("subscribers/edit", { subscriber: subscriber });
      })
      .catch((error) => {
        console.log(`Error fetching subscriber by ID: ${error.message}`);
        next(error);
      });
  },

  // PUT /subscribers/:id/update: save the edited data, then show the subscriber
  update: (req, res, next) => {
    const subscriberId = req.params.id,
      subscriberParams = getSubscriberParams(req.body);

    // runValidators makes the schema rules apply to updates too
    Subscriber.findByIdAndUpdate(
      subscriberId,
      { $set: subscriberParams },
      { runValidators: true }
    )
      .then((subscriber) => {
        req.flash("success", "Subscriber updated successfully!");
        res.locals.redirect = `/subscribers/${subscriberId}`;
        res.locals.subscriber = subscriber;
        next();
      })
      .catch((error) => {
        console.log(`Error updating subscriber by ID: ${error.message}`);
        req.flash("error", `Failed to update subscriber because: ${error.message}.`);
        res.locals.redirect = `/subscribers/${subscriberId}/edit`;
        next();
      });
  },

  // DELETE /subscribers/:id/delete: remove the subscriber, then show the list
  delete: (req, res, next) => {
    Subscriber.findByIdAndDelete(req.params.id)
      .then(() => {
        req.flash("success", "Subscriber deleted successfully!");
        res.locals.redirect = "/subscribers";
        next();
      })
      .catch((error) => {
        console.log(`Error deleting subscriber by ID: ${error.message}`);
        req.flash("error", `Failed to delete subscriber because: ${error.message}.`);
        res.locals.redirect = "/subscribers";
        next();
      });
  }
};
