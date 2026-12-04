import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleBorrowAll = async () => {
    if (items.length === 0) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const token = localStorage.getItem('token');
      for (const book of items) {
        const res = await fetch(`${API_URL}/borrowings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ bookId: book.id }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || `Failed to borrow "${book.title}"`);
        }
      }

      clearList();
      setFeedback({ type: 'success', message: 'Borrow requests submitted successfully!' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Unable to submit borrow requests.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.75rem', color: '#0f172a' }}>My Reading List</h1>
          <p style={{ margin: 0, color: '#475569' }}>
            {items.length} {items.length === 1 ? 'book' : 'books'} queued for borrowing
          </p>
        </div>

        {items.length > 0 && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={clearList}
              style={{
                padding: '0.55rem 1rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#fff',
                color: '#334155',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Clear List
            </button>

            <button
              type="button"
              onClick={handleBorrowAll}
              disabled={submitting}
              style={{
                padding: '0.55rem 1.15rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#fff',
                fontWeight: 600,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Submitting...' : 'Submit Borrow Request'}
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div
          style={{
            padding: '0.85rem 1rem',
            marginBottom: '1.25rem',
            borderRadius: '8px',
            backgroundColor: feedback.type === 'success' ? '#dcfce7' : '#fef2f2',
            border: `1px solid ${feedback.type === 'success' ? '#86efac' : '#fecaca'}`,
            color: feedback.type === 'success' ? '#166534' : '#991b1b',
          }}
        >
          {feedback.message}
        </div>
      )}

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <p style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', margin: '0 0 0.5rem' }}>
            Your reading list is empty
          </p>
          <Link to="/" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
            Browse the catalog to add books &rarr;
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {items.map((book) => (
            <div
              key={book.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                backgroundColor: '#fff',
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
              }}
            >
              <div>
                <Link to={`/books/${book.id}`} style={{ fontWeight: 700, color: '#0f172a', textDecoration: 'none', fontSize: '1.05rem' }}>
                  {book.title}
                </Link>
                <p style={{ margin: '0.2rem 0 0', color: '#475569', fontSize: '0.9rem' }}>by {book.author}</p>
              </div>

              <button
                type="button"
                onClick={() => removeBook(book.id)}
                style={{
                  padding: '0.45rem 0.85rem',
                  borderRadius: '6px',
                  border: '1px solid #fecaca',
                  backgroundColor: '#fef2f2',
                  color: '#b91c1c',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}