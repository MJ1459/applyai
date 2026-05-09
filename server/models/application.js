const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  company: String,
  role: String,
  jdText: String,
  tailoredResumePdf: Buffer,
  coldEmail: String,
  followUpEmail: String,
  status: {
    type: String,
    enum: ["draft", "applied", "followed_up", "replied", "rejected"],
    default: "draft"
  },
  appliedAt: Date,
  followUpDue: Date
}, { timestamps: true });

module.exports = mongoose.model("Application", applicationSchema);