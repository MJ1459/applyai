const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174"] }));
app.use(express.json());

// Routes
app.use("/api", require("./routes/upload"));
app.use("/api", require("./routes/agent"));
app.use("/api", require("./routes/applications"));

// Test route
app.get("/", (req, res) => {
  res.json({ message: "ApplyAI backend running ✅" });
});

// DB + Server start
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected ✅");
    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT} ✅`);
    });
  })
  .catch((err) => console.error("DB connection failed:", err));