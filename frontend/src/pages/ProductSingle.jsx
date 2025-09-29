import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../styles/ProductSingle.css";
import { toast, ToastContainer } from "react-toastify";
import { ClipLoader, HashLoader } from "react-spinners";

export default function ProductSingle() {
  const userId =
    localStorage.getItem("user_id") ||
    JSON.parse(localStorage.getItem("user"))?.id;
  const userRole = JSON.parse(localStorage.getItem("user"))?.role; // Get user role
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const { id } = useParams();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(
          `http://localhost:4000/admin/product/single/${id}`
        );
        const data = await res.json();
        if (res.ok) {
          setProduct(data);
        } else {
          console.error("Failed to fetch product");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      }
    };

    const checkFav = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return; // User not logged in
        const res = await fetch(`http://localhost:4000/user/favorite/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          setIsFavorite(false);
        } else {
          const data = await res.json();
          setIsFavorite(Boolean(data.isFavorite));
        }
      } catch (err) {
        console.error("Check favorite error:", err);
        setIsFavorite(false);
      }
    };

    checkFav();
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    setLoading(true);
    if (!userId) {
      toast.error("Please log in to add items to your cart.");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("http://localhost:4000/user/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          user_id: userId,
          product_id: id,
          quantity: 1,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Savatga qo'shildi!");
      } else {
        toast.error(data.error || "Xatolik yuz berdi");
      }
    } catch (err) {
      toast.error("Serverga ulanishda xatolik!");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    const token = localStorage.getItem("token");
    const userId = JSON.parse(localStorage.getItem("user"))?.id;
    if (!token || !userId) {
      toast.error("Iltimos, avval tizimga kiring");
      return;
    }

    setFavLoading(true);
    try {
      if (isFavorite) {
        const res = await fetch(`http://localhost:4000/user/favorite/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ user_id: userId }),
        });
        const data = await res.json();
        if (res.ok) {
          setIsFavorite(false);
          toast.info("Removed from favorites 💔");
        } else {
          toast.error(data.error || "Could not remove from favorites");
        }
      } else {
        const res = await fetch(`http://localhost:4000/user/favorite/${id}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            user_id: userId,
            product_id: id,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setIsFavorite(true);
          toast.success("Added to favorites ❤️");
        } else {
          if (
            res.status === 400 &&
            data.error &&
            data.error.toLowerCase().includes("already")
          ) {
            setIsFavorite(true);
            toast.info("Already in favorites");
          } else {
            toast.error(data.error || "Could not add to favorites");
          }
        }
      }
    } catch (err) {
      console.error("Toggle favorite error:", err);
      toast.error("Server error");
    } finally {
      setFavLoading(false);
    }
  };

  const handleBack = () => {
    window.history.back(-1);
  };

  const renderActionButtons = () => {
    if (userRole === "user") {
      return (
        <div className="actions">
          <button onClick={handleAddToCart} disabled={loading}>
            {loading ? <ClipLoader size={15} /> : "Add to Cart"}
          </button>
          <button
            onClick={() => handleToggleFavorite(product.id)}
            style={{ backgroundColor: "transparent", color: "black" }}
          >
            {favLoading ? (
              <ClipLoader size={20} />
            ) : isFavorite ? (
              "💔 Remove favorite"
            ) : (
              "❤️ Add to favorite"
            )}
          </button>
        </div>
      );
    }
    return null; // No buttons for admin role
  };

  return (
    <>
      <p onClick={handleBack} className="back-link">
        &#8592; Back
      </p>
      <ToastContainer position="top-right" autoClose="1200" />
      <div className="product-single-page">
        {product ? (
          <div className="product-card" key={product.id}>
            <h1 className="title-row">{product.name}</h1>
            <img
              className="main-image"
              src={`http://localhost:4000/${product.images[0]}`}
              alt={product.name}
            />
            <div className="contents">
              <h2>{product.description}</h2>
              <h2>Price: ${product.price}</h2>
              <h2>Year: {product.year}</h2>
              <h2>Status: {product.status}</h2>
            </div>
            {renderActionButtons()}
          </div>
        ) : (
          <p style={{ textAlign: "center", justifyContent: "center" }}>
            <HashLoader
              color="#36d7b7"
              loading={true}
              size={80}
              style={{ textAlign: "center" }}
            />
          </p>
        )}
      </div>
    </>
  );
}
