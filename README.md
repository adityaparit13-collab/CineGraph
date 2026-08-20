# 🎬 CineGraph

CineGraph is a movie discovery and recommendation application built using Node.js, Express.js, JavaScript, and CognoDB.

The application uses a graph database to represent relationships between movies, actors, genres, and directors, allowing users to explore movies and discover related movies.

## 📌 Overview

CineGraph is designed as a graph-based movie discovery application.

The database stores movies and their relationships with:

- Actors
- Genres
- Directors

The application provides a backend API for retrieving movie information and uses graph traversal for movie recommendations.

## 💡 Why a Graph Database?

Movie data contains many natural relationships.

For example:

- A movie belongs to a genre.
- A director directs a movie.
- An actor acts in a movie.
- An actor can act in multiple movies.

A graph database is suitable for this use case because connected information can be traversed directly.

For example:

Movie → Actor → Movie

This allows CineGraph to find other movies connected through shared actors.

## 🧩 Data Model

### Nodes

The application contains four main node types:

- Movie
- Actor
- Genre
- Director

## Graph Recommendation Traversal

Movie
  ↓
Actor
  ↓
Movie

This is a multi-hop graph traversal because the query moves from one Movie node to an Actor node and then to another Movie node.

## Sample Data

The database contains:

- RRR
- Dhurandhar
- Dangal
- Interstellar
- Inception
- 3 Idiots

Each movie contains a title, year, genre, director, and actors.

## Main Cypher Queries

### Get All Movies

```cypher
MATCH (m:Movie)
OPTIONAL MATCH (d:Director)-[:DIRECTED]->(m)
OPTIONAL MATCH (m)-[:HAS_GENRE]->(g:Genre)
RETURN m, d, g
ORDER BY m.year DESC
```

### Get Movie Details and Actors

```cypher
MATCH (m:Movie {title: $title})
OPTIONAL MATCH (d:Director)-[:DIRECTED]->(m)
OPTIONAL MATCH (m)-[:HAS_GENRE]->(g:Genre)
OPTIONAL MATCH (a:Actor)-[:ACTED_IN]->(m)
RETURN m, d, g, collect(a.name) AS actors
```

### Movie Recommendations

This query finds other movies that share actors with the selected movie.

```cypher
MATCH (m:Movie {title: $title})
<-[:ACTED_IN]-(actor:Actor)
-[:ACTED_IN]->(recommended:Movie)
WHERE recommended.title <> $title
RETURN DISTINCT
    recommended.title AS title,
    recommended.year AS year,
    collect(DISTINCT actor.name) AS sharedActors
ORDER BY recommended.year DESC
LIMIT 5
```

The query uses the `$title` parameter instead of directly inserting user input into the Cypher query.

## Technologies Used

- Node.js
- Express.js
- CognoDB
- Neo4j JavaScript Driver
- JavaScript
- HTML
- CSS
- Git
- GitHub

## Project Structure

```text
CineGraph/
├── public/
├── scripts/
│   └── seed.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── routes/
│   │   │   └── movieRoutes.js
│   │   └── server.js
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Setup

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file containing the CognoDB connection details.

Do not commit the `.env` file to GitHub.

### Seed the database

```bash
node scripts/seed.js
```

### Start the server

```bash
node server/server.js
```

The application runs locally at:

http://localhost:5000

## API

### Get all movies

```text
GET /api/movies
```

Live API:

https://cinegraph-oac8.onrender.com/api/movies

## Live Demo

https://cinegraph-oac8.onrender.com/


## Security

CognoDB credentials and other sensitive configuration values are stored using environment variables.

The `.env` file is excluded from GitHub using `.gitignore`.

## Assessment Objective

CineGraph demonstrates a practical graph database use case using connected movie, actor, genre, and director data.

The application demonstrates Cypher queries, parameterized queries, and multi-hop graph traversal for movie discovery and recommendations.
