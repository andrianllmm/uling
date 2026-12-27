import { useDeferredValue, useState } from "react";
import type { Book } from "./types";

interface SearchProps {
  books: Book[];
  limit?: number;
}

// Matches on title only, ignoring case.
export function Search({ books, limit = 20 }: SearchProps) {
  const [query, setQuery] = useState("");
  const term = useDeferredValue(query.trim().toLowerCase());
  const matches = books.filter((book) => book.title.includes(term));

  if (matches.length === 0) return <p>No results for “{query}”</p>;

  return (
    <section className="search" aria-live="polite">
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {matches.slice(0, limit).map((book) => (
        <Result key={book.id} {...book} featured={true} />
      ))}
    </section>
  );
}
