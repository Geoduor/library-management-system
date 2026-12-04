import { useState, useEffect, useMemo } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function SkeletonGrid() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '1.25rem',
      }}
      aria-busy="true"
      aria-label="Loading books"
    >
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          style={{
            backgroundColor: '#fff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            padding: '1.25rem',
            height: '185px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ width: '40%', height: '16px', backgroundColor: '#e2e8f0', borderRadius: '4px', marginBottom: '0.85rem' }} />
            <div style={{ width: '85%', height: '20px', backgroundColor: '#e2e8f0', borderRadius: '4px', marginBottom: '0.5rem' }} />
            <div style={{ width: '60%', height: '15px', backgroundColor: '#f1f5f9', borderRadius: '4px' }} />
          </div>
          <div style={{ width: '100%', height: '14px', backgroundColor: '#f1f5f9', borderRadius: '4px' }} />
        </div>
      ))}
    </div>
  );
}

export default function BookGrid({ genreId, search, sortBy = 'title-asc' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (genreId) params.append('genreId', genreId);
        if (search) params.append('search', search);
        params.append('limit', '50');

        const queryString = params.toString();
        const url = `${API_URL}/books${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Failed to fetch books (${response.status})`);
        }

        const payload = await response.json();
        // Supports both paginated { data: [...] } and plain array [...] responses
        const items = Array.isArray(payload) ? payload : payload.data || [];
        setBooks(items);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load books.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [genreId, search]);

  const sortedBooks = useMemo(() => {
    const list = [...books];
    switch (sortBy) {
      case 'title-desc':
        return list.sort((a, b) => b.title.localeCompare(a.title));
      case 'author-asc':
        return list.sort((a, b) => a.author.localeCompare(b.author));
      case 'author-desc':
        return list.sort((a, b) => b.author.localeCompare(a.author));
      case 'title-asc':
      default:
        return list.sort((a, b) => a.title.localeCompare(b.title));
    }
  }, [books, sortBy]);

  if (loading) {
    return <SkeletonGrid />;
  }

  if (error) {
    return (
      <div style={{ padding: '1.5rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b' }}>
        <strong>Error:</strong> {error}
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem', backgroundColor: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', color: '#475569' }}>
        <p style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.25rem' }}>No books found</p>
        <p style={{ fontSize: '0.9rem', margin: 0 }}>Try clearing your search term or selecting a different genre.</p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '1.25rem',
      }}
    >
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}