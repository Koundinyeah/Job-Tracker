const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({
  name: String,
  email: String,
  skills: String,
  experience: String,
  education: String
});

module.exports = mongoose.model("Profile", profileSchema);