import React, { useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/MessageToUser.css";

export default function MessageToUser() {
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId || !message.trim()) {
      toast.warn("User ID va message kiritilishi kerak ⚠️");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ user_id: userId, message }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Message successfully sent ✅");
        setUserId("");
        setMessage("");
      } else {
        toast.error(data.error || "Failed to send message ❌");
      }
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error("Server error ❌");
    }
  };

  return (
    <div className="message-page">
      <ToastContainer position="top-right" autoClose={1500} />
      <h1 className="message-title">Send Message to User ✉️</h1>
      <form className="message-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>User ID:</label>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Enter user ID"
            className="form-input"
          />
        </div>
        <div className="form-group">
          <label>Message:</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter message..."
            className="form-textarea"
            rows={4}
          />
        </div>
        <button type="submit" className="submit-btn">
          Send
        </button>
      </form>
    </div>
  );
}
