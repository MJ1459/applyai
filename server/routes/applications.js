const express = require("express");
const router = express.Router();
const Application = require("../models/Application");

router.get("/applications/:userId", async (req, res) => {
  try {
    const applications = await Application.find({
      userId: req.params.userId
    }).sort({ createdAt: -1 });
    res.json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/applications/:id", async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json({ success: true, application });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
