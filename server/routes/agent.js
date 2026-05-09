const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { runAgentLoop } = require("../agent/agentLoop");
const { generateTailoredPDF } = require("../utils/pdfHandler");

router.get("/run-agent-stream", async (req, res) => {
  try {
    const { userId, jdText } = req.query;

    if (!userId || !jdText) return res.status(400).json({ error: "userId and jdText are required" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const onStep = (stepName) => {
      res.write(`data: ${JSON.stringify({ step: stepName })}\n\n`);
    };

    const results = await runAgentLoop(
      user._id,
      user.resumeText,
      jdText,
      { name: user.name, targetRole: user.preferences.roles[0] },
      onStep
    );

    const pdfBuffer = await generateTailoredPDF(
      user.name,
      user.preferences.roles[0],
      results.tailored_bullets
    );

    res.write(`data: ${JSON.stringify({
      step: "done",
      results: {
        tailored_bullets: results.tailored_bullets,
        tailored_summary: results.tailored_summary,
        cold_email: results.cold_email,
        company_research: results.company_research,
        pdfBase64: pdfBuffer.toString("base64")
      }
    })}\n\n`);

    res.end();

  } catch (err) {
    console.error("Agent error:", err);
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

module.exports = router;