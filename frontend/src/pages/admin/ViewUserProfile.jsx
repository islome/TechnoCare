import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Modal from "react-modal";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/ViewUserProfile.css";
import { BiX } from "react-icons/bi";
import { timeAgoLocal } from "../../utils/timeAgo";
import { ClipLoader, HashLoader } from "react-spinners";

Modal.setAppElement("#root");

export default function ViewUserProfile() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const [message, setMessage] = useState("");
  const [showMessages, setShowMessages] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setIsLoadingUser(true);
        const res = await fetch(`http://localhost:4000/admin/user/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (res.ok) {
          setUser(data.user);
        } else {
          toast.error(`Failed to fetch user: ${data.error || "Unknown error"}`);
          setUser(null);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        toast.error("Server error while fetching user");
        setUser(null);
      } finally {
        setIsLoadingUser(false);
      }
    };
    fetchUser();
  }, [userId, token]);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setIsLoadingMessages(true);
        const res = await fetch(
          `http://localhost:4000/api/messages/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        if (res.ok) {
          setMessages(data.messages || []);
        } else {
          toast.error(
            `Failed to fetch messages: ${data.error || "Unknown error"}`
          );
          setMessages([]);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
        toast.error("Server error while fetching messages");
        setMessages([]);
      } finally {
        setIsLoadingMessages(false);
      }
    };
    fetchMessages();
  }, [userId, token]);

  const handleMessageSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.warn("Message cannot be empty");
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      console.log("Sending message payload:", {
        sender_id: localStorage.getItem("user_id"),
        recipient_id: userId,
        content: message,
      });
      const res = await fetch("http://localhost:4000/api/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sender_id: localStorage.getItem("user_id"),
          recipient_id: userId,
          content: message,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Message sent successfully ✅");
        setMessage("");
        const resMessages = await fetch(
          `http://localhost:4000/api/messages/${userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const messagesData = await resMessages.json();
        if (resMessages.ok) {
          setMessages(messagesData.messages || []);
        }
      } else {
        toast.error(`Error: ${data.error || "Failed to send message"}`);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Server error while sending message");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(
        `http://localhost:4000/api/message/${messageId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      if (res.ok) {
        toast.success("Message deleted successfully ✅");
        setMessages((prevMessages) =>
          prevMessages.filter((msg) => msg.id !== messageId)
        );
      } else {
        toast.error(`Error: ${data.error || "Failed to delete message"}`);
      }
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Server error while deleting message");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {" "}
      <Link to="/admin/users" className="back-link">
        &#8592; Back to Home
      </Link>
      <div className="profile-page">
        <h1 className="profile-title">User Profile</h1>
        {isLoadingUser ? (
          <p className="loading">Loading user profile...</p>
        ) : user ? (
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-image-container">
                {user.user_image ? (
                  <img
                    src={`http://localhost:4000/uploads/${user.user_image}`}
                    alt={`${user.firstname} ${user.lastname}`}
                    className="profile-image"
                    onError={(e) =>
                      (e.target.src =
                        "https://www.freeiconspng.com/thumbs/human-icon-png/download-link-for-eps--svg-or-file--0.png")
                    }
                  />
                ) : (
                  <div className="profile-image-placeholder">No Image</div>
                )}
              </div>
              <div className="profile-details">
                <h2 className="profile-name">
                  {user.firstname} {user.lastname}
                </h2>
                <p className="profile-info">
                  <span>Username:</span> {user.username}
                </p>
                <p className="profile-info">
                  <span>ID:</span> {user.id}
                </p>
                <p className="profile-info">
                  <span>Registered:</span>{" "}
                  {new Date(user.registration_date).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowMessages(!showMessages)}
              className="see-messages-btn"
            >
              {showMessages ? "Hide Messages" : "See Messages"}
            </button>
          </div>
        ) : (
          <p className="no-user">User not found.</p>
        )}
        <ToastContainer />
      </div>
      {showMessages && (
        <div className="messages-section">
          <h2 className="messages-title">Messages</h2>
          {isLoadingMessages ? (
            <p style={{ textAlign: "center", justifyContent: "center" }}>
              {" "}
              <HashLoader
                color="#36d7b7"
                loading={true}
                size={80}
                style={{ textAlign: "center" }}
              />
            </p>
          ) : messages.length > 0 ? (
            <div className="messages-list">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message-item ${
                    msg.sender_id === user.id ? "sent" : "received"
                  }`}
                >
                  <div className="message-info">
                    <p className="message-sender">
                      {msg.sender_id === user.id ? "User" : "You"}
                    </p>
                    <p className="message-content">{msg.content}</p>
                    <p className="message-timestamp">
                      {timeAgoLocal(msg.sent_time)}
                    </p>
                  </div>
                  {msg.sender_id === user.id && (
                    <div className="delete-msg">
                      <p
                        style={{
                          cursor: "pointer",
                          color: "red",
                          marginLeft: "500px",
                        }}
                        onClick={() => handleDeleteMessage(msg.id)}
                      >
                        <BiX />
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="no-messages">No messages found.</p>
          )}

          <form onSubmit={handleMessageSubmit} className="message-form">
            <div className="form-group">
              <label htmlFor="message">Message:</label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="form-textarea"
                placeholder="Type your message here..."
                rows="5"
                disabled={isSubmitting}
              />
            </div>
            <button
              type="submit"
              className="modal-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? <ClipLoader size={25}/> : "Send Message"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
