import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { items } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header style={{ backgroundColor: '#1e293b', color: '#fff', padding: '1rem 2rem', marginBottom: '2rem' }}>
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.25rem', fontWeight: 700 }}>
          Library Catalog
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: '#e2e8f0', textDecoration: 'none', fontWeight: 500 }}>
            Books
          </Link>

          <Link to="/book-space" style={{ color: '#e2e8f0', textDecoration: 'none', fontWeight: 500 }}>
            Book a Space
          </Link>

          <Link
            to="/reading-list"
            style={{
              color: '#fff',
              textDecoration: 'none',
              fontWeight: 600,
              backgroundColor: '#334155',
              padding: '0.35rem 0.75rem',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <span>Reading List</span>
            <span
              style={{
                backgroundColor: '#2563eb',
                color: '#fff',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.1rem 0.5rem',
                borderRadius: '999px',
              }}
            >
              {items.length}
            </span>
          </Link>

          {token ? (
            <button
              type="button"
              onClick={handleLogout}
              style={{
                backgroundColor: '#dc2626',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                padding: '0.45rem 0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Logout
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <Link to="/login" style={{ color: '#e2e8f0', textDecoration: 'none', fontWeight: 500 }}>
                Login
              </Link>
              <Link
                to="/register"
                style={{
                  backgroundColor: '#2563eb',
                  color: '#fff',
                  textDecoration: 'none',
                  padding: '0.45rem 0.9rem',
                  borderRadius: '6px',
                  fontWeight: 600,
                }}
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}