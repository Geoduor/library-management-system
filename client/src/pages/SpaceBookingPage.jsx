import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const DEFAULT_SPACES = [
  { id: 1, name: 'Quiet Study Room A', capacity: 4 },
  { id: 2, name: 'Collaborative Pod B', capacity: 8 },
  { id: 3, name: 'Media & Research Lab', capacity: 12 },
];

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState(DEFAULT_SPACES);
  const [spaceId, setSpaceId] = useState(String(DEFAULT_SPACES[0].id));
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    async function loadSpaces() {
      try {
        const res = await fetch(`${API_URL}/spaces`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data.data || [];
          if (list.length > 0) {
            setSpaces(list);
            setSpaceId(String(list[0].id));
          }
        }
      } catch {
        // Keep DEFAULT_SPACES if /spaces endpoint is not yet exposed
      }
    }
    loadSpaces();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (startTime && endTime && endTime <= startTime) {
      setStatus({ type: 'error', message: 'End time must be after start time.' });
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          spaceId: Number(spaceId),
          date,
          startTime,
          endTime,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        throw new Error(message || `Booking request failed (${res.status})`);
      }

      setStatus({
        type: 'success',
        message: 'Space booking confirmed!',
      });
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'Unable to submit booking.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '520px', margin: '1rem auto', backgroundColor: '#fff', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h1 style={{ margin: '0 0 0.4rem', fontSize: '1.65rem', color: '#0f172a' }}>Book a Study Space</h1>
      <p style={{ margin: '0 0 1.5rem', color: '#475569', fontSize: '0.95rem' }}>
        Choose a library room and select your preferred date and time slot.
      </p>

      {status && (
        <div
          style={{
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            borderRadius: '8px',
            backgroundColor: status.type === 'success' ? '#dcfce7' : '#fef2f2',
            border: `1px solid ${status.type === 'success' ? '#86efac' : '#fecaca'}`,
            color: status.type === 'success' ? '#166534' : '#991b1b',
            fontSize: '0.9rem',
          }}
        >
          {status.message}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label htmlFor="spaceId" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>
            Study Space
          </label>
          <select
            id="spaceId"
            value={spaceId}
            onChange={(e) => setSpaceId(e.target.value)}
            required
            style={{ width: '100%', padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', color: '#0f172a', backgroundColor: '#fff' }}
          >
            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name} {space.capacity ? `(Capacity: ${space.capacity})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="date" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>
            Date
          </label>
          <input
            id="date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ width: '100%', padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', color: '#0f172a', backgroundColor: '#fff' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div>
            <label htmlFor="startTime" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>
              Start Time
            </label>
            <input
              id="startTime"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              style={{ width: '100%', padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', color: '#0f172a', backgroundColor: '#fff' }}
            />
          </div>

          <div>
            <label htmlFor="endTime" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>
              End Time
            </label>
            <input
              id="endTime"
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              style={{ width: '100%', padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', color: '#0f172a', backgroundColor: '#fff' }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          style={{
            marginTop: '0.5rem',
            padding: '0.75rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#2563eb',
            color: '#fff',
            fontWeight: 600,
            fontSize: '1rem',
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? 'Submitting Booking...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}