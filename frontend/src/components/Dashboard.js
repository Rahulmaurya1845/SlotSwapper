import React, { useState, useEffect } from 'react';
import { getMyEvents, createEvent, updateEvent } from '../api';
import '../styles/Dashboard.css';

export default function Dashboard({ token }) {
  const [events, setEvents] = useState([]);         // always start as array
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await getMyEvents(token);
      // Debug log: inspect what API actually returned
      console.log('getMyEvents response:', res);

      // If API returns an object with error -> surface it
      if (!res) {
        setEvents([]);
        setError('Empty response from server');
      } else if (Array.isArray(res)) {
        setEvents(res);
      } else if (res.error) {
        setEvents([]);
        setError(res.error || 'Server returned an error');
      } else if (res.incoming || res.outgoing) {
        // defensive: if somehow swap requests structure returned, don't crash
        setEvents([]);
        setError('Unexpected response shape from server (swap requests returned).');
      } else if (typeof res === 'object') {
        // try to find array within object (some backends wrap data)
        const possible = res.data || res.events || res.items;
        if (Array.isArray(possible)) {
          setEvents(possible);
        } else {
          setEvents([]);
          setError('Server returned an unexpected object. Check console for details.');
        }
      } else {
        setEvents([]);
        setError('Unexpected server response type. Check console.');
      }
    } catch (err) {
      console.error('Failed to load events:', err);
      setError('Failed to load events. Check console for details.');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function add(e) {
    e.preventDefault();
    setError('');
    try {
      await createEvent(token, { title, startTime, endTime });
      setTitle(''); setStartTime(''); setEndTime('');
      await load();
    } catch (err) {
      console.error('Create event failed:', err);
      setError('Failed to create event.');
    }
  }

  async function makeSwappable(id) {
    setError('');
    try {
      await updateEvent(token, id, { status: 'SWAPPABLE' });
      await load();
    } catch (err) {
      console.error('makeSwappable failed:', err);
      setError('Failed to change status.');
    }
  }

  async function makeBusy(id) {
    setError('');
    try {
      await updateEvent(token, id, { status: 'BUSY' });
      await load();
    } catch (err) {
      console.error('makeBusy failed:', err);
      setError('Failed to change status.');
    }
  }

  return (
    <div className="dashboard-container">
      <h3 className="dashboard-title">My Events</h3>

      <form className="event-form" onSubmit={add}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="event-input"
          required
        />
        <input
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          placeholder="Start (ISO)"
          className="event-input"
          required
        />
        <input
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          placeholder="End (ISO)"
          className="event-input"
          required
        />
        <button type="submit" className="event-btn create-btn">Create</button>
      </form>

      {loading && <p style={{ textAlign:'center' }}>Loading events...</p>}
      {error && <p style={{ color: 'crimson', textAlign:'center' }}>{error}</p>}

      {!loading && !error && (
        <>
          {events.length === 0 ? (
            <p style={{ textAlign:'center', color:'#555' }}>No events yet.</p>
          ) : (
            <ul className="event-list">
              {events.map((ev) => (
                <li key={ev._id} className="event-card">
                  <div className="event-info">
                    <strong>{ev.title}</strong>
                    <p>
                      {new Date(ev.startTime).toLocaleString()} -{' '}
                      {new Date(ev.endTime).toLocaleString()}
                    </p>
                    <p>
                      Status: <span className={`status ${String(ev.status).toLowerCase()}`}>{ev.status}</span>
                    </p>
                  </div>
                  <div className="event-actions">
                    {ev.status === 'BUSY' && (
                      <button className="event-btn swap-btn" onClick={() => makeSwappable(ev._id)}>Make Swappable</button>
                    )}
                    {ev.status === 'SWAPPABLE' && (
                      <button className="event-btn busy-btn" onClick={() => makeBusy(ev._id)}>Set Busy</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
