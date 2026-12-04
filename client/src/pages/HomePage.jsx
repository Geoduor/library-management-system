import { useState, useEffect, useCallback } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title-asc');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    async function fetchGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`);
        if (res.ok) {
          const data = await res.json();
          setGenres(Array.isArray(data) ? data : data.data || []);
        }
      } catch {
        // Keep genre dropdown usable with default "All Genres" option if request fails
      }
    }
    fetchGenres();
  }, []);

  const handleSearch = useCallback((query) => {
    setSearch(query);
  }, []);

  return (
    <section>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: '0 0 0.4rem', fontSize: '1.75rem' }}>Browse Catalog</h1>
        <p style={{ margin: 0, color: '#475569' }}>
          Search by title or author, filter by genre, or click a book to inspect availability and details.
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.75rem',
          backgroundColor: '#fff',
          padding: '1rem',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
        }}
      >
        <SearchBar initialValue={search} onSearch={handleSearch} />

        <select
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          aria-label="Filter by genre"
          style={{
            padding: '0.65rem 1rem',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#fff',
            fontSize: '0.95rem',
            minWidth: '180px',
          }}
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort books"
          style={{
            padding: '0.65rem 1rem',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#fff',
            fontSize: '0.95rem',
            minWidth: '180px',
          }}
        >
          <option value="title-asc">Sort: Title (A–Z)</option>
          <option value="title-desc">Sort: Title (Z–A)</option>
          <option value="author-asc">Sort: Author (A–Z)</option>
          <option value="author-desc">Sort: Author (Z–A)</option>
        </select>
      </div>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </section>
  );
}