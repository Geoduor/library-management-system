import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const genres = [
  { name: 'Fiction', description: 'Novels and short stories' },
  { name: 'Science Fiction', description: 'Speculative and futuristic fiction' },
  { name: 'Non-Fiction', description: 'Biography, history and essays' },
  { name: 'Technology', description: 'Computing, engineering and software' },
  { name: 'Fantasy', description: 'Magic, myth and imagined worlds' },
];

// genre name -> books. ISBNs are sample identifiers for seeding only.
const books: Record<
  string,
  { title: string; author: string; isbn: string; publishedYear: number; totalCopies: number }[]
> = {
  Fiction: [
    { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '978-0-00-000001-1', publishedYear: 1958, totalCopies: 4 },
    { title: 'Weep Not, Child', author: 'Ngũgĩ wa Thiong’o', isbn: '978-0-00-000002-2', publishedYear: 1964, totalCopies: 3 },
    { title: 'The Alchemist', author: 'Paulo Coelho', isbn: '978-0-00-000003-3', publishedYear: 1988, totalCopies: 5 },
    { title: 'Half of a Yellow Sun', author: 'Chimamanda Ngozi Adichie', isbn: '978-0-00-000004-4', publishedYear: 2006, totalCopies: 2 },
  ],
  'Science Fiction': [
    { title: 'Dune', author: 'Frank Herbert', isbn: '978-0-00-000005-5', publishedYear: 1965, totalCopies: 3 },
    { title: 'Neuromancer', author: 'William Gibson', isbn: '978-0-00-000006-6', publishedYear: 1984, totalCopies: 2 },
    { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '978-0-00-000007-7', publishedYear: 1969, totalCopies: 2 },
  ],
  'Non-Fiction': [
    { title: 'Long Walk to Freedom', author: 'Nelson Mandela', isbn: '978-0-00-000008-8', publishedYear: 1994, totalCopies: 3 },
    { title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '978-0-00-000009-9', publishedYear: 2011, totalCopies: 4 },
    { title: 'Born a Crime', author: 'Trevor Noah', isbn: '978-0-00-000010-5', publishedYear: 2016, totalCopies: 3 },
  ],
  Technology: [
    { title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0-00-000011-6', publishedYear: 2008, totalCopies: 3 },
    { title: 'The Pragmatic Programmer', author: 'Andrew Hunt and David Thomas', isbn: '978-0-00-000012-7', publishedYear: 1999, totalCopies: 2 },
    { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '978-0-00-000013-8', publishedYear: 2017, totalCopies: 2 },
  ],
  Fantasy: [
    { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '978-0-00-000014-9', publishedYear: 1937, totalCopies: 4 },
    { title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', isbn: '978-0-00-000015-0', publishedYear: 1968, totalCopies: 2 },
    { title: 'The Name of the Wind', author: 'Patrick Rothfuss', isbn: '978-0-00-000016-1', publishedYear: 2007, totalCopies: 3 },
  ],
};

async function main() {
  // Genres (idempotent via unique name)
  const genreIds: Record<string, number> = {};
  for (const g of genres) {
    const genre = await prisma.genre.upsert({
      where: { name: g.name },
      update: { description: g.description },
      create: g,
    });
    genreIds[g.name] = genre.id;
  }

  // Books (idempotent via unique isbn)
  let bookCount = 0;
  for (const [genreName, list] of Object.entries(books)) {
    for (const b of list) {
      await prisma.book.upsert({
        where: { isbn: b.isbn },
        update: { ...b, genreId: genreIds[genreName] },
        create: { ...b, genreId: genreIds[genreName] },
      });
      bookCount++;
    }
  }

  // Users with hashed passwords
  const librarianPassword = await bcrypt.hash('Librarian123!', 10);
  const patronPassword = await bcrypt.hash('Patron123!', 10);

  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.test' },
    update: { password: librarianPassword },
    create: {
      email: 'librarian@library.test',
      password: librarianPassword,
      name: 'Lena Librarian',
      role: Role.LIBRARIAN,
    },
  });
  const patron = await prisma.user.upsert({
    where: { email: 'patron@library.test' },
    update: { password: patronPassword },
    create: {
      email: 'patron@library.test',
      password: patronPassword,
      name: 'Peter Patron',
      role: Role.PATRON,
    },
  });

  // Stretch: a couple of reviews
  const dune = await prisma.book.findUniqueOrThrow({ where: { isbn: '978-0-00-000005-5' } });
  const hobbit = await prisma.book.findUniqueOrThrow({ where: { isbn: '978-0-00-000014-9' } });
  for (const r of [
    { bookId: dune.id, userId: patron.id, rating: 5, comment: 'A landmark of the genre.' },
    { bookId: hobbit.id, userId: patron.id, rating: 4, comment: 'Charming and fun.' },
    { bookId: hobbit.id, userId: librarian.id, rating: 5, comment: 'Always in demand at the desk.' },
  ]) {
    await prisma.review.upsert({
      where: { bookId_userId: { bookId: r.bookId, userId: r.userId } },
      update: {},
      create: r,
    });
  }

  console.log(`Seeded ${genres.length} genres, ${bookCount} books, 2 users, 3 reviews.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
