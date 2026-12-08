// Run with: node seed.js
// Clears the subscribers and courses collections and loads sample data.
const mongoose = require("mongoose"),
  Subscriber = require("./models/subscriber"),
  Course = require("./models/course");

const contacts = [
  { name: "Jon Wexler", email: "jon@jonwexler.com", zipCode: 10016 },
  { name: "Chef Eggplant", email: "eggplant@confettiCuisine.com", zipCode: 20331 },
  { name: "Professor Souffle", email: "souffle@confettiCuisine.com", zipCode: 19103 }
];

const courses = [
  { title: "Italian Pasta from Scratch", description: "Hand-made pasta and three classic sauces", maxStudents: 12, cost: 50 },
  { title: "Knife Skills 101", description: "Safe, fast and precise cutting techniques", maxStudents: 10, cost: 25 },
  { title: "Weeknight Stir-Fry", description: "Quick wok dinners in under 30 minutes", maxStudents: 15, cost: 30 }
];

async function seed() {
  await mongoose.connect("mongodb://localhost:27017/confetti_cuisine");

  await Subscriber.deleteMany({});
  await Course.deleteMany({});
  console.log("Subscriber and course data is empty!");

  const savedSubscribers = await Promise.all(contacts.map((c) => Subscriber.create(c)));
  const savedCourses = await Promise.all(courses.map((c) => Course.create(c)));

  console.log(JSON.stringify(savedSubscribers, null, 2));
  console.log(JSON.stringify(savedCourses, null, 2));
}

seed()
  .catch((error) => console.log(`ERROR: ${error}`))
  .then(() => mongoose.connection.close());