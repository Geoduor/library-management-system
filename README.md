# Library Management System

Data layer for a library's book catalog, built with Prisma and PostgreSQL (NestJS API in `api/`).

## Setup

```bash
cd api
npm install
cp .env.example .env        # then set DATABASE_URL to your hosted PostgreSQL database
npx prisma migrate dev --name init   # use `npx prisma migrate deploy` against a hosted DB in CI/production
npx prisma db seed          # inserts 5 genres, 16 books, 2 users and 3 reviews
```

The seed command is already configured in `api/package.json` (`"prisma": { "seed": "ts-node prisma/seed.ts" }`). The seed script is idempotent (it uses `upsert`), so it is safe to run more than once.

Then start the API with `npm run start:dev` and try:

- `GET /books` and `GET /books?genreId=1`
- `GET /books/:id`
- `GET /genres`

## Schema Decisions

**Why `Book` references `Genre` instead of embedding it**

`Book` stores a `genreId` foreign key with a `@relation` to `Genre`, rather than copying the genre's name or details into each book record.

- **Single source of truth.** A genre's name and description live in one row. Renaming "Sci-Fi" to "Science Fiction" is one update, not an update to every book that carries the string. Embedding would let copies drift apart ("Sci-Fi", "SciFi", "Science fiction").
- **Integrity enforced by the database.** The foreign key guarantees every book points at a genre that exists, so typos and orphaned values are rejected at write time.
- **Genres are queried on their own.** The catalog needs to list all genres, count books per genre and filter books by genre. With a separate `Genre` table these are simple indexed queries (`@@index([genreId])`) instead of scanning and de-duplicating embedded values.
- **One genre, many books.** This is a classic one-to-many relationship. Embedding would duplicate the same data across potentially thousands of rows.
- **Trade-off.** Reading a book together with its genre needs a join (Prisma's `include: { genre: true }`). For a catalog this is cheap, and the consistency gained is worth it.

**Other decisions**

- `Role` is a Prisma enum (`PATRON`, `LIBRARIAN`) so invalid roles cannot be stored; new users default to `PATRON`.
- `User.email` and `Book.isbn` are `@unique`, which also makes seeding idempotent.
- `Review` (stretch) links a `User` to a `Book` with `rating` and `comment`. `@@unique([bookId, userId])` limits each patron to one review per book, and `onDelete: Cascade` removes reviews when their book or user is deleted. Rating range (1-5) is validated in the application layer.

## Prisma vs. a document database

Modeling in Prisma pushed me to decide the shape of relationships up front. In a document database such as MongoDB, I would have been tempted to nest the genre (or even the reviews) inside each book document and move on. In Prisma, the relational model made me ask "who owns this data?" for every field, and the answer was usually "its own table". The payoff is that the database enforces those relationships, while the cost is that changing the schema means writing a migration instead of just starting to store a different shape.
