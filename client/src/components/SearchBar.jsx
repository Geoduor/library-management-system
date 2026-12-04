import { useState, useEffect } from 'react';

export default function SearchBar({ initialValue = '', onSearch, delay = 400 }) {
  const [inputValue, setInputValue] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(inputValue.trim());
    }, delay);

    return () => clearTimeout(timer);
  }, [inputValue, delay, onSearch]);

  return (
    <div style={{ flex: 1, minWidth: '240px' }}>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search books by title or author..."
        aria-label="Search books by title or author"
        style={{
          width: '100%',
          padding: '0.65rem 1rem',
          borderRadius: '8px',
          border: '1px solid #cbd5e1',
          fontSize: '0.95rem',
          boxSizing: 'border-box',
        }}
      />
    </div>
  );
}