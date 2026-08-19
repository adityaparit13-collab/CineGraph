const driver = require("../config/db");

async function getAllMovies() {
  const session = driver.session();

  try {
    const result = await session.run(`
      MATCH (m:Movie)
      OPTIONAL MATCH (d:Director)-[:DIRECTED]->(m)
      OPTIONAL MATCH (m)-[:HAS_GENRE]->(g:Genre)
      RETURN m, d, g
      ORDER BY m.year DESC
    `);

    return result.records.map((record) => ({
      title: record.get("m").properties.title,
      year: record.get("m").properties.year,
      director: record.get("d")
        ? record.get("d").properties.name
        : null,
      genre: record.get("g")
        ? record.get("g").properties.name
        : null
    }));
  } finally {
    await session.close();
  }
}

async function getMovieByTitle(title) {
  const session = driver.session();

  try {
    const result = await session.run(
      `
      MATCH (m:Movie {title: $title})
      OPTIONAL MATCH (d:Director)-[:DIRECTED]->(m)
      OPTIONAL MATCH (m)-[:HAS_GENRE]->(g:Genre)
      OPTIONAL MATCH (a:Actor)-[:ACTED_IN]->(m)
      RETURN m, d, g, collect(a.name) AS actors
      `,
      { title }
    );

    if (result.records.length === 0) {
      return null;
    }

    const record = result.records[0];

    return {
      title: record.get("m").properties.title,
      year: record.get("m").properties.year,
      director: record.get("d")
        ? record.get("d").properties.name
        : null,
      genre: record.get("g")
        ? record.get("g").properties.name
        : null,
      actors: record.get("actors")
    };
  } finally {
    await session.close();
  }
}

async function getRecommendations(title) {
  const session = driver.session();

  try {
    const result = await session.run(
      `
      MATCH (m:Movie {title: $title})
            <-[:ACTED_IN]-
            (actor:Actor)
            -[:ACTED_IN]->
            (recommended:Movie)

      WHERE recommended.title <> $title

      RETURN DISTINCT
        recommended.title AS title,
        recommended.year AS year,
        collect(DISTINCT actor.name) AS sharedActors

      ORDER BY recommended.year DESC
      LIMIT 5
      `,
      { title }
    );

    return result.records.map((record) => ({
      title: record.get("title"),
      year: record.get("year"),
      sharedActors: record.get("sharedActors")
    }));
  } finally {
    await session.close();
  }
}

module.exports = {
  getAllMovies,
  getMovieByTitle,
  getRecommendations
};