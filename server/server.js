const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const movieRoutes = require("./routes/movieRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend files from public folder
app.use(express.static(path.join(__dirname, "../public")));

// API routes
app.use("/api/movies", movieRoutes);

// Fallback for the main website
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 CineGraph server running on http://localhost:${PORT}`);
});