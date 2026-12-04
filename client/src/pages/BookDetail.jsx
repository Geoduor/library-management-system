import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_URL}/books/${id}`, { signal: controller.signal });
        if (res.status === 404) {
          throw new Error('Book not found.');
        }
        if (!res.ok) {
          throw new Error(`Failed to load book details (${res.status})`);
        }
        const data = await res.json();
        setBook(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load book details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <div style={{ width: '120px', height: '16px', backgroundColor: '#e2e8f0', borderRadius: '4px', marginBottom: '1.25rem' }} />
        <div style={{ width: '55%', height: '28px', backgroundColor: '#e2e8f0', borderRadius: '4px', marginBottom: '0.75rem' }} />
        <div style={{ width: '35%', height: '18px', backgroundColor: '#f1f5f9', borderRadius: '4px', marginBottom: '1.5rem' }} />
        <div style={{ width: '100%', height: '80px', backgroundColor: '#f1f5f9', borderRadius: '6px' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Link to="/" style={{ display: 'inline-block', marginBottom: '1rem', color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>
          &larr; Back to Catalog
        </Link>
        <div style={{ padding: '1.5rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#991b1b' }}>
          {error}
        </div>
      </div>
    );
  }

  if (!book) return null;

  const available = book.availableCopies ?? book.totalCopies ?? 0;

  return (
    <div>
      <Link to="/" style={{ display: 'inline-block', marginBottom: '1.25rem', color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>
        &larr; Back to Catalog
      </Link>

      <article style={{ backgroundColor: '#fff', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              padding: '0.25rem 0.75rem',
              borderRadius: '999px',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
            }}
          >
            {book.genre?.name || 'General'}
          </span>

          <span
            style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              padding: '0.25rem 0.75rem',
              borderRadius: '999px',
              backgroundColor: available > 0 ? '#dcfce7' : '#fee2e2',
              color: available > 0 ? '#166534' : '#991b1b',
            }}
          >
            {available > 0 ? `${available} of ${book.totalCopies ?? available} copies available` : 'Currently Unavailable'}
          </span>
        </div>

        <h1 style={{ margin: '0 0 0.4rem', fontSize: '2rem' }}>{book.title}</h1>
        <p style={{ margin: '0 0 1.5rem', fontSize: '1.1rem', color: '#475569' }}>by {book.author}</p>

        {book.description && (
          <p style={{ margin: '0 0 1.75rem', lineHeight: 1.65, color: '#334155' }}>
            {book.description}
          </p>
        )}

        <dl
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            padding: '1.25rem',
            backgroundColor: '#f8fafc',
            borderRadius: '8px',
            margin: 0,
          }}
        >
          <div>
            <dt style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>ISBN</dt>
            <dd style={{ margin: '0.25rem 0 0', fontWeight: 500 }}>{book.isbn || 'N/A'}</dd>
          </div>
          <div>
            <dt style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>Published Year</dt>
            <dd style={{ margin: '0.25rem 0 0', fontWeight: 500 }}>{book.publishedYear || 'N/A'}</dd>
          </div>
          <div>
            <dt style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>Total Copies</dt>
            <dd style={{ margin: '0.25rem 0 0', fontWeight: 500 }}>{book.totalCopies ?? available}</dd>
          </div>
        </dl>

        {Array.isArray(book.reviews) && book.reviews.length > 0 && (
          <section style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
            <h2 style={{ fontSize: '1.2rem', margin: '0 0 1rem' }}>Reader Reviews ({book.reviews.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {book.reviews.map((review) => (
                <div key={review.id} style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                    Rating: {review.rating}/5 {review.user?.name ? `— ${review.user.name}` : ''}
                  </div>
                  <p style={{ margin: 0, color: '#334155', fontSize: '0.9rem' }}>{review.comment}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}