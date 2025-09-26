import React, { useEffect, useState } from "react";
import "../../styles/notifications.css";
import { Link } from "react-router-dom";
import { MdAccessTime } from "react-icons/md";
import { toast, ToastContainer } from "react-toastify";
import { timeAgoLocal } from "../../utils/timeAgo";
import { BiX } from "react-icons/bi";
import { ClipLoader, HashLoader } from "react-spinners";
import bg from "../../assets/text.png";

export default function Notifications() {
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        if (!token) {
          throw new Error("Not authenticated");
        }

        const response = await fetch(
          `http://localhost:4000/api/messages/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (!response.ok) {
          throw new Error("Failed to fetch notifications");
        }
        const data = await response.json();
        setNotifications(data.messages);
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, [user.id, token]); //
  const handleSend = async () => {
    if (!newMessage.trim()) return;
    try {
      const res = await fetch("http://localhost:4000/api/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sender_id: user.id,
          recipient_id: 1,
          content: newMessage,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setNotifications([...notifications, data.message]);
        setNewMessage("");
        toast.success("Message sent!");
      } else {
        toast.error(data.error || "Failed to send");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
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
      if (res.ok) {
        setNotifications(notifications.filter((msg) => msg.id !== messageId));
        toast.success("Message deleted");
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to delete");
      }
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Server error while deleting message");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "70vh",
      }}
    >
      <Link to="/" className="back-link">
        &#8592; Back to Home
      </Link>
      <ToastContainer position="top-right" autoClose={1000} />
      <div className="notifications-gird">
        <h2 className="title">Your Notifications</h2>
        <p className="info">
          You can chat with the admin here. All your previous messages are
          listed below.
        </p>
        <div className="notification-container">
          {loading ? (
            <p style={{ textAlign: "center", justifyContent: "center" }}>
              {" "}
              <HashLoader
                color="#36d7b7"
                loading={true}
                size={80}
                style={{ textAlign: "center" }}
              />
            </p>
          ) : notifications.length === 0 ? (
            <p className="no-notif">No notifications available.</p>
          ) : (
            notifications.map((notification) => (
              <div key={notification.id} className="notification-card">
                <div className="content-msg">
                  <h3>
                    {notification.sender_id === user.id ? "You" : "Admin"}:
                  </h3>
                  <h1
                  >
                    {notification.content}
                  </h1>
                </div>
                <div className="time-delete">
                  <span className="timestamp">
                    Sended {timeAgoLocal(notification.sent_time)}{" "}
                    <MdAccessTime />
                  </span>
                  {notification.sender_id === user.id && (
                    <p
                      style={{
                        cursor: isSubmitting ? "not-allowed" : "pointer",
                        backgroundColor: "transparent",
                        marginTop: "5px",
                        marginLeft: "80%",
                      }}
                      onClick={() => handleDeleteMessage(notification.id)}
                      disabled={loading}
                      title="Delete Message"
                    >
                      <BiX
                        size={25}
                        style={{ backgroundColor: "transparent" }}
                      />
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
          <div className="chat-input">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
            />
            <button onClick={handleSend}>
              {loading ? <ClipLoader size={20} /> : "Send"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
