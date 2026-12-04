import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookCard({ book }) {
  const { items, addBook, removeBook } = useReadingList();
  const inList = items.some((item) => item.id === book.id);
  const available = book.availableCopies ?? book.totalCopies ?? 0;
  const isAvailable = available > 0;

  return (
    <article
      style={{
        backgroundColor: '#fff',
        borderRadius: '10px',
        border: '1px solid #e2e8f0',
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              padding: '0.2rem 0.6rem',
              borderRadius: '999px',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
            }}
          >
            {book.genre?.name || 'General'}
          </span>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: isAvailable ? '#15803d' : '#b91c1c',
            }}
          >
            {isAvailable ? `${available} available` : 'Checked out'}
          </span>
        </div>

        <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.1rem', lineHeight: 1.35 }}>
          <Link to={`/books/${book.id}`} style={{ color: '#0f172a', textDecoration: 'none' }}>
            {book.title}
          </Link>
        </h3>
        <p style={{ margin: '0 0 0.75rem', color: '#475569', fontSize: '0.9rem' }}>
          by {book.author}
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
        <button
          type="button"
          onClick={() => (inList ? removeBook(book.id) : addBook(book))}
          style={{
            padding: '0.35rem 0.7rem',
            borderRadius: '6px',
            border: inList ? '1px solid #cbd5e1' : 'none',
            backgroundColor: inList ? '#f1f5f9' : '#2563eb',
            color: inList ? '#334155' : '#fff',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {inList ? 'In Reading List' : '+ Reading List'}
        </button>

        <Link
          to={`/books/${book.id}`}
          style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2563eb', textDecoration: 'none' }}
        >
          Details &rarr;
        </Link>
      </div>
    </article>
  );
}