import { useEffect, useState } from "react";
import "../../styles/MyOrders.css";
import { timeAgoLocal } from "../../utils/timeAgo";
import logo from "../../assets/react.svg";
import { HashLoader } from "react-spinners";
import { Link } from "react-router-dom";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");
  const userId =
    localStorage.getItem("user_id") ||
    (userStr ? JSON.parse(userStr).id : null);
  if (!userId) {
    console.error("No userId found in localStorage");
    return <p>Error: User not logged in. Please log in again.</p>; //
  }
  useEffect(() => {
    if (!token) {
      setError("No token found. Please log in.");
      setLoading(false);
      return;
    }
    const fetchOrders = async () => {
      setError(null);
      try {
        const res = await fetch("http://localhost:4000/user/orderlarim", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
          setOrders(data.orders || []);
        } else {
          setError(data.error || "Failed to fetch orders");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  if (loading)
    return (
      <p style={{ textAlign: "center", justifyContent: "center" }}>
        {" "}
        <HashLoader
          color="#000000"
          loading={true}
          size={80}
          style={{ textAlign: "center", marginTop: "50%" }}
        />
      </p>
    );

  if (orders.length === 0)
    return (
      <p>
        <Link to="/" className="back-link">
          &#8592;
        </Link>{" "}
        No paid orders found.
      </p>
    );

  if (error) return <p>Error: {error}</p>;

  return (
    <>
      <Link to="/" className="back-link">
        &#8592; Back to Home
      </Link>
      <div className="app-container">
        <div className="orders-container">
          <h2>My Orders</h2>
          {loading && (
            <div className="loading">
              <div className="spinner"></div>
              <p style={{ textAlign: "center", justifyContent: "center" }}>
                {" "}
                <HashLoader
                  color="#36d7b7"
                  loading={true}
                  size={80}
                  style={{ textAlign: "center", marginTop: "50%" }}
                />
              </p>
            </div>
          )}
          {error && (
            <div className="error">
              <p>Error: {error}</p>
            </div>
          )}
          {!loading && !error && orders.length === 0 && (
            <div className="no-orders">
              <p>No paid orders found.</p>
            </div>
          )}
          {!loading && !error && orders.length > 0 && (
            <div className="orders-grid">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="order-card"
                  role="article"
                  aria-labelledby={`order-${order.id}`}
                >
                  <h3 id={`order-${order.id}`}>Order #{order.id}</h3>
                  <div className="product-info">
                    <img
                      src={
                        order.image
                          ? `http://localhost:4000/${order.image}`
                          : logo
                      }
                      alt={order.product_name || "Product"}
                      className="product-image"
                      onError={(e) => (e.target.src = "/no-image.png")}
                    />
                    <div>
                      <p className="label">Product</p>
                      <p className="value">{order.product_name || "N/A"}</p>
                    </div>
                  </div>
                  <p className="status">
                    <span className="label">Status: </span>
                    <span
                      className={`status-badge ${
                        order.status === "paid" ? "paid" : ""
                      }`}
                    >
                      {order.status}
                    </span>
                  </p>
                  <p>
                    <span className="label">Amount: </span>
                    <span className="value">
                      ${order.quantity * order.price}
                    </span>
                  </p>
                  <p>
                    <span className="label">Date: </span>
                    <span className="value">
                      {timeAgoLocal(order.ordered_time)}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MyOrders;
