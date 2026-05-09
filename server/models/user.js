const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  resumeText: String,
  resumePdfBuffer: Buffer,
  preferences: {
    roles: [String],
    locations: [String],
    experience: String
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);