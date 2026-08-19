const driver = require("../server/config/db");

const movies = [
  {
    title: "RRR",
    year: 2022,
    genre: "Action",
    director: "S. S. Rajamouli",
    actors: ["N. T. Rama Rao Jr.", "Ram Charan"]
  },
 {
  title: "Dhurandhar",
  year: 2025,
  genre: "Action",
  director: "Aditya Dhar",
  actors: ["Ranveer Singh", "Sanjay Dutt", "Akshaye Khanna"]
},
  {
    title: "Interstellar",
    year: 2014,
    genre: "Sci-Fi",
    director: "Christopher Nolan",
    actors: ["Matthew McConaughey", "Anne Hathaway"]
  },
  {
    title: "3 Idiots",
    year: 2009,
    genre: "Comedy",
    director: "Rajkumar Hirani",
    actors: ["Aamir Khan", "R. Madhavan"]
  },
  {
    title: "Dangal",
    year: 2016,
    genre: "Drama",
    director: "Nitesh Tiwari",
    actors: ["Aamir Khan", "Fatima Sana Shaikh"]
  }
];

async function seedDatabase() {
  const session = driver.session();

  try {
    console.log("🌱 Starting database seed...");

    for (const movie of movies) {
      await session.run(
        `
        MERGE (m:Movie {title: $title})
        SET m.year = $year

        MERGE (g:Genre {name: $genre})
        MERGE (d:Director {name: $director})

        MERGE (m)-[:HAS_GENRE]->(g)
        MERGE (d)-[:DIRECTED]->(m)

        WITH m
        UNWIND $actors AS actorName
        MERGE (a:Actor {name: actorName})
        MERGE (a)-[:ACTED_IN]->(m)
        `,
        {
          title: movie.title,
          year: movie.year,
          genre: movie.genre,
          director: movie.director,
          actors: movie.actors
        }
      );

      console.log(`✅ Added: ${movie.title}`);
    }

    console.log("🎉 Database seeded successfully!");
  } catch (error) {
    console.error("❌ Seed failed:", error.message);
  } finally {
    await session.close();
    await driver.close();
  }
}

seedDatabase();