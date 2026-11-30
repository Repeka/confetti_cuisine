const mongoose = require("mongoose"),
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
      // WARNING: plain text for this unit only (the book hashes passwords in Unit 5).
      // Never use a real password while testing.
      password: {
        type: String,
        required: true
      },
      // many-to-many: a user can be enrolled in many courses
      courses: [{ type: Schema.Types.ObjectId, ref: "Course" }],
      // one-to-one: a user can be linked to one subscriber account
      subscribedAccount: { type: Schema.Types.ObjectId, ref: "Subscriber" }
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

module.exports = mongoose.model("User", userSchema);