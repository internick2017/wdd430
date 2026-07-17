// Fake "database" contents. In a real app this data would live in Postgres,
// MySQL, etc. Keeping it as a plain array here lets every demo (search,
// pagination, rendering, streaming) share the same dataset without needing
// an actual database connection just for practice.

export type Book = {
  id: number;
  title: string;
  author: string;
  year: number;
};

export const books: Book[] = [
  { id: 1, title: 'Clean Code', author: 'Robert C. Martin', year: 2008 },
  { id: 2, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', year: 1999 },
  { id: 3, title: 'Design Patterns', author: 'Erich Gamma', year: 1994 },
  { id: 4, title: 'Refactoring', author: 'Martin Fowler', year: 1999 },
  { id: 5, title: 'You Don’t Know JS', author: 'Kyle Simpson', year: 2014 },
  { id: 6, title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', year: 2011 },
  { id: 7, title: 'Learning React', author: 'Alex Banks', year: 2020 },
  { id: 8, title: 'Next.js in Action', author: 'Adam Boduch', year: 2022 },
  { id: 9, title: 'Effective TypeScript', author: 'Dan Vanderkam', year: 2019 },
  { id: 10, title: 'Database Internals', author: 'Alex Petrov', year: 2019 },
  { id: 11, title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', year: 2017 },
  { id: 12, title: 'The Mythical Man-Month', author: 'Frederick Brooks', year: 1975 },
  { id: 13, title: 'Structure and Interpretation of Computer Programs', author: 'Harold Abelson', year: 1985 },
  { id: 14, title: 'Introduction to Algorithms', author: 'Thomas Cormen', year: 1990 },
  { id: 15, title: 'Cracking the Coding Interview', author: 'Gayle Laakmann McDowell', year: 2015 },
];
