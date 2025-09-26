import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "../../styles/Favorites.css";
import { MdTurnLeft } from "react-icons/md";
import { BsTrash2Fill } from "react-icons/bs";
import { ClipLoader, HashLoader } from "react-spinners";
import Lottie from "lottie-react";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removeLoading, setRemoveLoading] = useState({}); // Track loading per product

  const token = localStorage.getItem("token");
  const userId = JSON.parse(localStorage.getItem("user"))?.id;
  const baseUrl = "http://localhost:4000";

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!token || !userId) {
        toast.error("Iltimos, tizimga kiring");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${baseUrl}/user/favorites/${userId}`, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
          console.log("Favorites data:", data); // Debug log
          setFavorites(data); // Expecting array from getFavoritesByUserId
        } else {
          toast.error(data.error || "Could not fetch favorites");
        }
      } catch (err) {
        console.error("fetchFavorites error:", err);
        toast.error("Server error");
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [token, userId]);

  const handleRemove = async (productId) => {
    setRemoveLoading((prev) => ({ ...prev, [productId]: true }));
    try {
      const res = await fetch(`${baseUrl}/user/favorite/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setFavorites((prev) => prev.filter((p) => p.product_id !== productId));
        toast.info("Removed from favorites 💔");
      } else {
        toast.error(data.error || "Could not remove from favorites");
      }
    } catch (err) {
      console.error("remove favorite error:", err);
      toast.error("Server error");
    } finally {
      setRemoveLoading((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const handleClearAllFavorites = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/user/favorites/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setFavorites([]);
        toast.success("Removed all from favorites");
      } else {
        toast.error(data.error || "Could not remove from favorites");
      }
    } catch (err) {
      console.error("remove all favorites error:", err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <HashLoader color="#36d7b7" loading={true} size={80} />
      </div>
    );
  }

  return (
    <>
      <ToastContainer position="top-right" autoClose={1200} />
      <Link to="/" className="back-link">
        <MdTurnLeft /> Back to Home
      </Link>
      <div className="favorites-page">
        <h1>Your Favorites ❤️</h1>
        {favorites.length > 0 && (
          <h3 className="trash" onClick={handleClearAllFavorites}>
            Delete All Favorites <BsTrash2Fill />
          </h3>
        )}
        {favorites.length === 0 ? (
          <div className="empty-state">
            <Lottie
              autoPlay
              loop={true}
              style={{ width: 200, height: 200 }}
            />
            <p>You have no favorite products yet.</p>
          </div>
        ) : (
          <div className="favorites-grid">
            {favorites.map((product) => (
              <div className="favorite-card" key={product.product_id}>
                <img
                  src={
                    product.image ||
                    "https://via.placeholder.com/350x250?text=No+Image"
                  }
                  alt={product.product_name}
                  onError={(e) => {
                    console.warn(`Failed to load image: ${e.target.src}`);
                    e.target.src =
                      "https://via.placeholder.com/350x250?text=No+Image";
                  }}
                />
                <h3>{product.product_name}</h3>
                <div className="buyruq">
                  <Link to={`/product/${product.product_id}`}>View</Link>
                  <button
                    onClick={() => handleRemove(product.product_id)}
                    disabled={removeLoading[product.product_id]}
                  >
                    {removeLoading[product.product_id] ? (
                      <ClipLoader color="#000" size={20} />
                    ) : (
                      "Remove"
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
