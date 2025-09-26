import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/Cart.css";
import { BiX } from "react-icons/bi";
import { ClipLoader, HashLoader } from "react-spinners";

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOrdering, setIsOrdering] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = localStorage.getItem("user_id") || (user ? user.id : null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }

    const fetchCartItems = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`http://localhost:4000/user/cart/${userId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        const data = await res.json();
        if (res.ok) {
          setCartItems(data.cart || []);
        } else {
          toast.error(data.error || "Failed to fetch cart items");
        }
      } catch (err) {
        toast.error("Network error while fetching cart");
        console.error("Error fetching cart items:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCartItems();
  }, [userId, navigate]);

  const handleCancelCart = async (productId) => {
    const confirmMessage = `Are you sure you want to cancel the product?\n\nThis action cannot be undone.`;

    if (!window.confirm(confirmMessage)) return;

    try {
      const res = await fetch(
        `http://localhost:4000/user/cart/${productId}/${userId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`, //
          },
        }
      );

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Product removed from cart");

        setCartItems((prev) =>
          prev.filter((item) => item.product_id !== productId)
        );
      } else {
        toast.error(data.error || "Failed to remove product");
      }
    } catch (error) {
      console.error("Error removing product:", error);
      toast.error("Server error");
    }
  };
  const totalItems = cartItems.reduce((t, it) => t + (it.quantity || 0), 0);
  const totalPrice = cartItems.reduce(
    (t, it) => t + Number(it.price || 0) * Number(it.quantity || 0),
    0
  );

  // const handleCheckout = () => {
  //   if (cartItems.length === 0) {
  //     toast.info("Your cart is empty.");

  //     return;
  //   }
  //   navigate(`/orders/${userId}`);
  // };
  const handleCreateOrderAll = async () => {
    if (!token) {
      toast.error("Iltimos, avval tizimga kiring!");
      return;
    }
    if (!cartItems || cartItems.length === 0) {
      toast.info("Savat bo'sh!");
      return;
    }

    setIsOrdering(true);

    try {
      for (const item of cartItems) {
        const productId = item.product_id || item.id || item.productId;
        const qty = Number(item.quantity || 1);
        const unitPrice = Number(item.price || 0);
        const totalPrice = unitPrice * qty;

        if (!productId) {
          throw new Error("Product ID topilmadi for one of cart items");
        }

        const res = await fetch("http://localhost:4000/user/order", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            product_id: productId,
            price: totalPrice, // backendda total narx sifatida qabul qilinsin
            status: "paid", // sen istaganding status paid bo'lsin
            quantity: qty, // optional
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || "Failed to create order for product " + productId
          );
        }

        try {
          await fetch(
            `http://localhost:4000/user/cart/${productId}/${userId}`,
            {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            }
          );
        } catch (err) {
          console.warn(
            "Failed to remove cart item after ordering:",
            productId,
            err
          );
        }
      }

      setCartItems([]); // frontendda bo'shatamiz
      toast.success("Buyurtma muvaffaqiyatli yaratilidi va to‘landi ✅");
      navigate(`/orders/${userId}`);
    } catch (err) {
      console.error("Order creation error:", err);
      toast.error(err.message || "Order yaratishda xatolik yuz berdi");
    } finally {
      setIsOrdering(false);
    }
  };

  const formatPrice = (v) =>
    Number(v).toLocaleString(undefined, { minimumFractionDigits: 0 });

  return (
    <>
      <Link to="/" className="back-link">
        &#8592; Back to Home
      </Link>
      <div className="cart-page">
        <ToastContainer position="top-right" autoClose={1800} />
        <div className="cart-wrapper">
          <section className="cart-left">
            <h1 className="cart-title">{user.firstname}'s Cart</h1>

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
            ) : error ? (
              <div className="empty-state error">{error}</div>
            ) : cartItems.length === 0 ? (
              <div className="empty-state">Your cart is empty.</div>
            ) : (
              <div className="cart-list">
                {cartItems.map((item) => {
                  return (
                    <div
                      className="cart-item"
                      key={item.product_id}
                      onClick={() => navigate(`/product/${item.product_id}`)}
                    >
                      <div className="cart-item-media">
                        <img
                          src={item.image}
                          alt={item.name || "Product"}
                          className="cart-item-image"
                        />
                      </div>

                      <div className="cart-item-body">
                        <h3 className="cart-item-title">
                          {item.name || "Unnamed product"}
                        </h3>
                        <p className="cart-item-desc">
                          {item.description || ""}
                        </p>

                        <div className="cart-item-meta">
                          <div className="price">
                            ${formatPrice(item.price || 0)}
                          </div>

                          <div className="quantity">Sheet: {item.quantity}</div>

                          <div className="line-total">
                            Total: $
                            {formatPrice(
                              (item.price || 0) * (item.quantity || 0)
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="cancel-cart">
                        <p onClick={() => handleCancelCart(item.product_id)}>
                          <BiX
                            style={{
                              width: "25px",
                              cursor: "pointer",
                              background: "transparent",
                            }}
                            title="Cancel the Product"
                          />
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <aside className="cart-right">
            <div className="summary-card">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Items</span>
                <span>{totalItems}</span>
              </div>
              <div className="summary-row total">
                <span>Total Price</span>
                <span>${formatPrice(totalPrice)}</span>
              </div>

              <button
                className="checkout-button"
                onClick={handleCreateOrderAll}
                disabled={cartItems.length === 0 || loading}
              >
                {isOrdering ? <ClipLoader size={15}/> : "Checkout"}
              </button>

              <button
                className="continue-button"
                onClick={() => navigate("/")}
                aria-label="Continue shopping"
              >
                Continue Shopping
              </button>
            </div>
            <div className="help-card">
              <h4>Need help?</h4>
              <p className="muted">
                Contact support or change your cart items.
              </p>
              <button
                className="linkish"
                onClick={() =>
                  toast.info("Contact support at support@example.com")
                }
              >
                Contact support
              </button>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
