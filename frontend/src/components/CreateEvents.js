import React, { useState } from "react";
import { createEvent } from "../api";
import "../styles/CreateEvents.css";

export default function CreateEvent({ token, setView }) {
  const [form, setForm] = useState({
    title: "",
    date: "",
    time: "",
    description: "",
  });
  const [message, setMessage] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    try {
      const res = await createEvent(token, form);
      if (res && res._id) {
        setMessage("✅ Event created successfully!");
        setTimeout(() => setView("dashboard"), 1500);
      } else {
        setMessage("❌ Failed to create event. Try again.");
      }
    } catch (err) {
      setMessage("⚠️ Error creating event.");
    }
  }

  return (
    <div className="create-event-container">
      <h2>Create New Event</h2>

      <form className="create-event-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Event Title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
        />
        <input
          type="time"
          name="time"
          value={form.time}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Event Description"
          value={form.description}
          onChange={handleChange}
          rows="3"
          required
        />

        <button type="submit" className="create-btn">
          Create Event
        </button>
      </form>

      {message && <p className="create-message">{message}</p>}
    </div>
  );
}
