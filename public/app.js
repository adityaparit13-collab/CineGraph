const movieGrid = document.getElementById("movieGrid");
const movieCount = document.getElementById("movieCount");
const statusMessage = document.getElementById("statusMessage");

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const detailsSection = document.getElementById("details");
const movieDetails = document.getElementById("movieDetails");
const backButton = document.getElementById("backButton");

const API_BASE_URL = "/api/movies";

// Load all movies
async function loadMovies() {
  try {
    statusMessage.textContent = "Loading movies...";
    statusMessage.style.display = "block";

    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch movies");
    }

    const result = await response.json();

    movieCount.textContent = `${result.count} movies`;

    displayMovies(result.data);
  } catch (error) {
    console.error(error);

    movieCount.textContent = "";
    statusMessage.textContent =
      "Unable to load movies. Please try again.";
  }
}

// Display movie cards
function displayMovies(movies) {
  movieGrid.innerHTML = "";

  if (!movies || movies.length === 0) {
    statusMessage.textContent = "No movies found.";
    statusMessage.style.display = "block";
    return;
  }

  statusMessage.style.display = "none";

  movies.forEach((movie) => {
    const card = document.createElement("div");

    card.className = "movie-card";

    card.innerHTML = `
      <h3>${movie.title}</h3>

      <div class="movie-meta">
        <span class="meta-tag">${movie.year}</span>
        <span class="meta-tag">${movie.genre || "Unknown genre"}</span>
      </div>

      <p class="movie-director">
        Directed by ${movie.director || "Unknown"}
      </p>

      <button class="card-button">
        View Details
      </button>
    `;

    const button = card.querySelector(".card-button");

    button.addEventListener("click", () => {
      openMovieDetails(movie.title);
    });

    movieGrid.appendChild(card);
  });
}

// Search movies
function searchMovies() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  const cards = document.querySelectorAll(".movie-card");

  let visibleCount = 0;

  cards.forEach((card) => {
    const title = card.querySelector("h3").textContent.toLowerCase();

    if (title.includes(searchTerm)) {
      card.style.display = "block";
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  if (searchTerm === "") {
    movieCount.textContent =
      `${cards.length} movies`;
  } else {
    movieCount.textContent =
      `${visibleCount} result${visibleCount === 1 ? "" : "s"}`;
  }
}

// Open movie details
async function openMovieDetails(title) {
  try {
    movieDetails.innerHTML = `
      <div class="status-message">
        Loading movie details...
      </div>
    `;

    detailsSection.classList.remove("hidden");

    document.getElementById("movies").style.display = "none";

    const response = await fetch(
      `${API_BASE_URL}/${encodeURIComponent(title)}`
    );

    if (!response.ok) {
      throw new Error("Movie details could not be loaded");
    }

    const result = await response.json();

    displayMovieDetails(result.data);

    await loadRecommendations(title);
  } catch (error) {
    console.error(error);

    movieDetails.innerHTML = `
      <div class="status-message">
        Unable to load movie details.
      </div>
    `;
  }
}

// Display movie details
function displayMovieDetails(movie) {
  const actors = movie.actors || [];

  movieDetails.innerHTML = `
    <div class="movie-detail-card">

      <p class="section-label">MOVIE DETAILS</p>

      <h2>${movie.title}</h2>

      <div class="detail-info">
        <span class="meta-tag">${movie.year}</span>
        <span class="meta-tag">
          ${movie.genre || "Unknown genre"}
        </span>
      </div>

      <p class="detail-row">
        <strong>Director:</strong>
        ${movie.director || "Unknown"}
      </p>

      <div class="detail-row">
        <strong>Actors:</strong>

        <div class="actor-list">
          ${
            actors.length > 0
              ? actors
                  .map(
                    (actor) =>
                      `<span class="actor-tag">${actor}</span>`
                  )
                  .join("")
              : "<span>No actor information available</span>"
          }
        </div>
      </div>

    </div>

    <div id="recommendationsContainer">
      <h3 class="recommendations-title">
        🎯 Graph-Based Recommendations
      </h3>

      <div class="status-message">
        Finding connected movies...
      </div>
    </div>
  `;
}

// Load recommendations
async function loadRecommendations(title) {
  const recommendationsContainer = document.getElementById(
    "recommendationsContainer"
  );

  try {
    const response = await fetch(
      `${API_BASE_URL}/${encodeURIComponent(title)}/recommendations`
    );

    if (!response.ok) {
      throw new Error("Recommendations could not be loaded");
    }

    const result = await response.json();

    if (result.data.length === 0) {
      recommendationsContainer.innerHTML = `
        <h3 class="recommendations-title">
          🎯 Graph-Based Recommendations
        </h3>

        <div class="status-message">
          No connected movie recommendations found.
        </div>
      `;

      return;
    }

    recommendationsContainer.innerHTML = `
      <h3 class="recommendations-title">
        🎯 Graph-Based Recommendations
      </h3>

      <div class="recommendation-grid">
        ${result.data
          .map(
            (movie) => `
              <div class="recommendation-card">

                <h3>${movie.title}</h3>

                <span class="meta-tag">
                  ${movie.year}
                </span>

                ${
                  movie.sharedActors &&
                  movie.sharedActors.length > 0
                    ? `
                      <p class="shared-actors">
                        Connected through:
                        ${movie.sharedActors.join(", ")}
                      </p>
                    `
                    : ""
                }

              </div>
            `
          )
          .join("")}
      </div>
    `;
  } catch (error) {
    console.error(error);

    recommendationsContainer.innerHTML = `
      <h3 class="recommendations-title">
        🎯 Graph-Based Recommendations
      </h3>

      <div class="status-message">
        Unable to load recommendations.
      </div>
    `;
  }
}

// Back button
backButton.addEventListener("click", () => {
  detailsSection.classList.add("hidden");

  document.getElementById("movies").style.display = "block";

  window.scrollTo({
    top: document.getElementById("movies").offsetTop - 80,
    behavior: "smooth"
  });
});

// Search events
searchButton.addEventListener("click", searchMovies);

searchInput.addEventListener("input", searchMovies);

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchMovies();
  }
});

// Initial load
loadMovies();