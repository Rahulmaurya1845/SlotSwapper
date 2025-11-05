import React, { useState, useEffect } from 'react';
import { getSwappableSlots, createSwapRequest, getMyEvents } from '../api';
import '../styles/Marketplace.css';

export default function Marketplace({ token }) {
  const [slots, setSlots] = useState([]);
  const [mySwappableSlots, setMySwappableSlots] = useState([]);
  const [selectedMySlot, setSelectedMySlot] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function loadData() {
    setLoading(true);
    const allSlots = await getSwappableSlots(token);
    const myEvents = await getMyEvents(token);
    setSlots(allSlots);
    setMySwappableSlots(myEvents.filter((e) => e.status === 'SWAPPABLE'));
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSwapRequest(theirSlotId) {
    if (!selectedMySlot) {
      setMessage('Please select one of your swappable slots first!');
      return;
    }
    try {
      await createSwapRequest(token, selectedMySlot, theirSlotId);
      setMessage('Swap request sent successfully!');
      setSelectedMySlot('');
      loadData();
    } catch (err) {
      console.error(err);
      setMessage('Failed to send swap request.');
    }
  }

  return (
    <div className="marketplace-container">
      <h2 className="marketplace-title">Swappable Slots</h2>

      {loading ? (
        <p className="loading-text">Loading slots...</p>
      ) : (
        <>
          <div className="my-slot-select">
            <label>Select one of your swappable slots:</label>
            <select
              value={selectedMySlot}
              onChange={(e) => setSelectedMySlot(e.target.value)}
            >
              <option value="">-- Select My Slot --</option>
              {mySwappableSlots.map((slot) => (
                <option key={slot._id} value={slot._id}>
                  {slot.title} ({new Date(slot.startTime).toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {message && <p className="marketplace-message">{message}</p>}

          <div className="slot-grid">
            {slots.length === 0 ? (
              <p className="no-slots">No swappable slots available right now.</p>
            ) : (
              slots.map((slot) => (
                <div key={slot._id} className="slot-card">
                  <h3>{slot.title}</h3>
                  <p>
                    {new Date(slot.startTime).toLocaleString()} -{' '}
                    {new Date(slot.endTime).toLocaleString()}
                  </p>
                  <p className="slot-owner">By: {slot.ownerName || 'Unknown'}</p>
                  <button
                    className="swap-request-btn"
                    onClick={() => handleSwapRequest(slot._id)}
                  >
                    Request Swap
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
