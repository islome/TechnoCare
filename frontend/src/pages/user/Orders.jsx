import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/UserOrders.css";
import { HashLoader } from "react-spinners";

export default function UserOrders() {
  const { userId } = useParams();
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch user data for display
        const userRes = await fetch(
          `http://localhost:4000/admin/user/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const userData = await userRes.json();
        if (!userRes.ok) {
          toast.error(
            `Failed to fetch user: ${userData.error || "Unknown error"}`
          );
          setUser(null);
          return;
        }
        setUser(userData.user);

        // Fetch orders
        const ordersRes = await fetch(
          `http://localhost:4000/admin/orders/user/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const ordersData = await ordersRes.json();
        if (ordersRes.ok) {
          setOrders(ordersData || []);
        } else {
          toast.error(
            `Failed to fetch orders: ${ordersData.error || "Unknown error"}`
          );
          setOrders([]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Server error while fetching data");
        setOrders([]);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [userId, token]);

  const approveOrder = async (id) => {
    try {
      const res = await fetch(`http://localhost:4000/admin/approve/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();
      console.log("approve response:", data);

      if (res.ok) {
        toast.success("Order approved successfully");

        setOrders((prev) =>
          prev.map((order) => {
            const orderKeyMatches = String(order.id) === String(id);

            if (!orderKeyMatches) return order;

            const newStatus =
              (data.order && data.order.status) || data.status || "paid";
            return { ...order, status: newStatus };
          })
        );
      } else {
        toast.error(data.error || "Failed to approve order");
      }
    } catch (err) {
      console.error("Approve error:", err);
      toast.error("Something went wrong while approving");
    }
  };
  return (
    <>
      <Link to="/admin/users" className="back-link">
        &#8592; Back to Panel
      </Link>

      <div className="orders-page">
        <h1 className="orders-title">
          {user
            ? `Orders for ${user.firstname} ${user.lastname}`
            : "User Orders"}
        </h1>
        {isLoading ? (
          <p style={{ textAlign: "center", justifyContent: "center" }}>
            {" "}
            <HashLoader
              color="#36d7b7"
              loading={true}
              size={80}
              style={{ textAlign: "center" }}
            />
          </p>
        ) : !user ? (
          <p className="no-user">User not found.</p>
        ) : orders.length > 0 ? (
          <div className="orders-grid">
            {orders.map((order) => (
              <div
                className="order-card"
                key={order.id}
                onClick={() => navigate(`/product/${order.product_id}`)}
              >
                <div className="order-image-container">
                  {order.image ? (
                    <img
                      src={`http://localhost:4000/${order.image}`}
                      alt={order.product_name}
                      className="order-image"
                      onError={(e) =>
                        (e.target.src =
                          "https://via.placeholder.com/120?text=Product")
                      }
                    />
                  ) : (
                    <div className="order-image-placeholder">No Image</div>
                  )}
                </div>
                <div className="order-details">
                  <h3 className="order-product">{order.product_name}</h3>
                  <p className="order-quantity">
                    <span>Quantity:</span> {order.quantity}
                  </p>
                  <p className="order-date">
                    <span>Ordered:</span>{" "}
                    {new Date(order.ordered_time).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="order-id">
                    <span>Order ID:</span> {order.id}
                  </p>
                  {order.status === "processing" && (
                    <button
                      className="approve-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        approveOrder(order.id);
                      }}
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: "center", marginTop: "40%" }}>
            You have no ordered products yet. <br />
          </p>
        )}
        <ToastContainer />
      </div>
    </>
  );
}
