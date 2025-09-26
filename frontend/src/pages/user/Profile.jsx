import { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/userProfile.css";
import { Link, useNavigate } from "react-router-dom";
import { ClipLoader, HashLoader } from "react-spinners";
import { FaBoxOpen } from "react-icons/fa";
import { timeAgoLocal } from "../../utils/timeAgo";
import bg from "../../assets/text.png";

const UserProfile = () => {
  const userId = localStorage.getItem("user_id");
  const token = localStorage.getItem("token");
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [user, setUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    username: "",
    password: "",
    user_image: null,
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setIsLoadingUser(true);
        if (!token) {
          toast.error("Please log in to view profile");
          return;
        }

        const response = await fetch(
          `http://localhost:4000/user/profile/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch user data");
        }

        const data = await response.json();
        setUser(data);
        setFormData({
          firstname: data.firstname,
          lastname: data.lastname,
          username: data.username,
          password: "",
          user_image: null,
        });
      } catch (err) {
        toast.error(`Error: ${err.message}`);
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUser();
  }, [userId, token]);

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("firstname", formData.firstname);
      formDataToSend.append("lastname", formData.lastname);
      formDataToSend.append("username", formData.username);
      if (formData.password) {
        formDataToSend.append("password", formData.password);
      }
      if (formData.user_image) {
        formDataToSend.append("user_image", formData.user_image);
      }

      const response = await fetch(
        `http://localhost:4000/user/profile/${userId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataToSend,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      const updatedUser = await response.json();
      setUser(updatedUser);
      setShowEditModal(false);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(`Error updating profile: ${err.message}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
      }}>
      <Link to="/" className="back-home">
        &#8592; Back to Home
      </Link>
      <button className="log-out-btn" onClick={handleLogout}>
        Log Out
      </button>
      <div className="sahifa-page">
        <h1 className="sahifa-title">User Profile</h1>
        {isLoadingUser ? (
          <p className="loading">
            <HashLoader size={40} style={{ color: "Highlight" }} />
          </p>
        ) : user ? (
          <div className="sahifa-card">
            <div className="sahifa-header">
              <div className="sahifa-image-container">
                {user.user_image ? (
                  <img
                    src={`http://localhost:4000/uploads/${user.user_image}`}
                    alt={`${user.firstname} `}
                    className="sahifa-image"
                    onError={(e) =>
                      (e.target.src =
                        "https://www.freeiconspng.com/thumbs/human-icon-png/download-link-for-eps--svg-or-file--0.png")
                    }
                  />
                ) : (
                  <div className="profile-image-placeholder">No Image</div>
                )}
              </div>
              <div className="sahifa-details">
                <h2 className="sahifa-name">
                  {user.firstname} {user.lastname}
                </h2>
                <p className="sahifa-info">
                  <span>Username:</span> {user.username}
                </p>
                <p className="sahifa-info">
                  <span>ID:</span> {user.id}
                </p>
                <p className="sahifa-info">
                  <span>Registered:</span>{" "}
                  {new Date(user.registration_date).toLocaleDateString()}
                </p>
                <p className="sahifa-info">
                  <span>Last Updated:</span>{" "}
                  {timeAgoLocal(user.registration_date)}
                </p>
              </div>
            </div>
            <div className="sahifa-stats">
              <p className="sahifa-info">
                <span>Favorite Products:</span> {user.favorite_products_count}
              </p>
              <p className="sahifa-info">
                <span>Booked Products:</span> {user.booked_products_count}
              </p>
            </div>
            <div className="sahifa-actions">
              <button
                onClick={() => navigate(`/notifications/${user.id}`)}
                className="see-habarlar-btn"
              >
                See Messages
              </button>
              <button
                onClick={() => setShowEditModal(true)}
                className="edit-sahifa-btn"
              >
                Edit Profile
              </button>
            </div>
          </div>
        ) : (
          <p className="no-user">
            User not found. <FaBoxOpen size={20} />
          </p>
        )}

        {showEditModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Edit Profile</h2>
              <form
                onSubmit={handleUpdateProfile}
                className="edit-profile-form"
              >
                <div className="form-group">
                  <label htmlFor="firstname">First Name</label>
                  <input
                    type="text"
                    id="firstname"
                    name="firstname"
                    value={formData.firstname}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastname">Last Name</label>
                  <input
                    type="text"
                    id="lastname"
                    name="lastname"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="password">New Password (optional)</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="user_image">Profile Image</label>
                  <input
                    type="file"
                    id="user_image"
                    name="user_image"
                    accept="image/*"
                    onChange={handleInputChange}
                  />
                </div>
                <div className="modal-actions">
                  <button type="submit" className="save-btn">
                    {isLoadingUser ? (
                      <ClipLoader
                        size={15}
                        style={{
                          backgroundColor: "transparent",
                          color: "white",
                        }}
                      />
                    ) : (
                      "Save"
                    )}
                  </button>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ToastContainer position="top-right" autoClose={1500} />
      </div>
    </div>
  );
};

export default UserProfile;
