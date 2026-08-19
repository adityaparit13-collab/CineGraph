const express = require("express");
const router = express.Router();

const {
  getAllMovies,
  getMovieByTitle,
  getRecommendations
} = require("../services/movieService");

// GET all movies
router.get("/", async (req, res) => {
  try {
    const movies = await getAllMovies();

    res.json({
      success: true,
      count: movies.length,
      data: movies
    });
  } catch (error) {
    console.error("Error fetching movies:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch movies"
    });
  }
});

// GET movie recommendations
router.get("/:title/recommendations", async (req, res) => {
  try {
    const title = req.params.title;

    const recommendations = await getRecommendations(title);

    res.json({
      success: true,
      count: recommendations.length,
      data: recommendations
    });
  } catch (error) {
    console.error("Error fetching recommendations:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch recommendations"
    });
  }
});

// GET one movie by title
router.get("/:title", async (req, res) => {
  try {
    const title = req.params.title;

    const movie = await getMovieByTitle(title);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Movie not found"
      });
    }

    res.json({
      success: true,
      data: movie
    });
  } catch (error) {
    console.error("Error fetching movie:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch movie"
    });
  }
});

module.exports = router;