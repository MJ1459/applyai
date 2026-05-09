const express = require("express");
const router = express.Router();
const multer = require("multer");
const { extractTextFromPDF } = require("../utils/pdfHandler");
const User = require("../models/User");

// Store file in memory as buffer
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  }
});

// POST /api/upload-resume
router.post("/upload-resume", upload.single("resume"), async (req, res) => {
  try {
    const { name, email, targetRole, locations, experience } = req.body;

    // Validate required fields
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }
    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    // Extract text from PDF
    const resumeText = await extractTextFromPDF(req.file.buffer);

    // Save or update user in MongoDB
    const user = await User.findOneAndUpdate(
      { email },
      {
        name,
        email,
        resumeText,
        resumePdfBuffer: req.file.buffer,
        preferences: {
          roles: targetRole ? [targetRole] : [],
          locations: locations ? [locations] : [],
          experience: experience || ""
        }
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      userId: user._id,
      name: user.name,
      resumePreview: resumeText.slice(0, 300) + "..." // first 300 chars
    });

  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;