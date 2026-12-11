const mongoose = require("mongoose"),
  crypto = require("crypto"),
  // Newer versions of this package are ES modules: with require() the plugin
// function is in ".default". Older versions export the function directly.
passportLocalMongooseModule = require("passport-local-mongoose"),
passportLocalMongoose = passportLocalMongooseModule.default || passportLocalMongooseModule,
  { Schema } = mongoose,
  Subscriber = require("./subscriber"),
  userSchema = new Schema(
    {
      name: {
        first: {
          type: String,
          trim: true
        },
        last: {
          type: String,
          trim: true
        }
      },
      email: {
        type: String,
        required: true,
        lowercase: true,
        unique: true
      },
      zipCode: {
        type: Number,
        min: [10000, "Zip code too short"],
        max: 99999
      },
      // Lesson 24: there is no "password" field any more. The passport-local-mongoose
      // plugin below adds "hash" and "salt" fields and does the hashing itself.

      // many-to-many: a user can be enrolled in many courses
      courses: [{ type: Schema.Types.ObjectId, ref: "Course" }],
      // one-to-one: a user can be linked to one subscriber account
      subscribedAccount: { type: Schema.Types.ObjectId, ref: "Subscriber" },
      // Lesson 28: a personal token for using the API without a browser
      apiToken: { type: String }
    },
    {
      // adds createdAt and updatedAt
      timestamps: true
    }
  );

// Virtual attribute: computed when read, never saved in the database.
// Normal function (not an arrow function) so "this" is the user.
userSchema.virtual("fullName").get(function () {
  return [this.name.first, this.name.last].filter(Boolean).join(" ");
});

// Lesson 19: pre("save") hook. Right before a user is saved, link it to the
// subscriber with the same email (if there is one and no link exists yet).
// Normal function (not an arrow function) so "this" is the user. The book calls
// next(); current Mongoose lets an async function replace it.
userSchema.pre("save", async function () {
  if (this.subscribedAccount === undefined) {
    const subscriber = await Subscriber.findOne({ email: this.email });
    if (subscriber) this.subscribedAccount = subscriber;
  }
});

// Lesson 28: give every user a random API token the first time they are saved.
// (The book uses the rand-token package; Node's built-in crypto does the same job.)
userSchema.pre("save", function () {
  if (!this.apiToken) this.apiToken = crypto.randomBytes(8).toString("hex"); // 16 characters
});

// Lesson 24: passport-local-mongoose hashes and salts the password (register,
// setPassword) and checks it at login (authenticate). usernameField "email" means
// users log in with their email address instead of a "username".
// usernameLowerCase makes the email match whatever capital letters the user types.
// This line must come BEFORE mongoose.model(...).
userSchema.plugin(passportLocalMongoose, {
  usernameField: "email",
  usernameLowerCase: true
});

module.exports = mongoose.model("User", userSchema);
