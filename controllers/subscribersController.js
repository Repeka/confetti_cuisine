const Subscriber = require("../models/subscriber");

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

  // GET /subscribe: show the newsletter signup form
  getSubscriptionPage: (req, res) => {
    res.render("subscribe");
  },

  // POST /subscribe: save the posted form data as a new Subscriber
  saveSubscriber: (req, res) => {
    const newSubscriber = new Subscriber({
      name: req.body.name,
      email: req.body.email,
      zipCode: req.body.zipCode
    });

    newSubscriber
      .save()
      .then(() => {
        res.render("subscribed", { name: newSubscriber.name });
      })
      .catch((error) => {
        // plain text so posted values are never interpreted as HTML
        res.status(400).type("text").send(error.message);
      });
  }
};