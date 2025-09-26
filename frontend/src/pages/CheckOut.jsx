import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/Checkout.css";
import { Link } from "react-router-dom";

Modal.setAppElement("#root");

export default function CheckOut() {
  const [orders, setOrders] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [paymentType, setPaymentType] = useState("cash");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState("PayMe");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Assume user_id and token are stored in localStorage
  const userId = localStorage.getItem("user_id") || "default_user_id";
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch orders
        const ordersRes = await fetch(
          `http://localhost:4000/user/orders/${userId}`,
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
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [userId, token]);

  const handlePaymentTypeChange = (e) => {
    const type = e.target.value;
    setPaymentType(type);
    if (type === "debit") {
      setModalIsOpen(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (orders.length === 0) {
      toast.warn("Your orders is empty!");
      return;
    }
    try {
      const orderData = {
        user_id: userId,
        items: orders,
        total: totalPrice,
        payment_type:
          paymentType === "cash" ? "cash" : `debit_${selectedGateway}`,
        status: paymentType === "cash" ? "paid" : "pending",
        ...(paymentType === "debit" && {
          card_info: { cardNumber, expiry, cvv },
        }),
      };

      const res = await fetch("http://localhost:4000/user/order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        toast.success("Order successfully created ✅");
        setOrders([]);
        setTotalPrice(0);
        setModalIsOpen(false);
      } else {
        const data = await res.json();
        toast.error(`Error: ${data.error || "Failed to place order"}`);
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error("Server error during checkout");
    }
  };
  const totalPric = orders.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <>
      <Link to="/admin" className="back-link">
        &#8592; Back to Panel
      </Link>

      <div className="checkout-page">
        <h1 className="checkout-title">Checkout</h1>
        {isLoading ? (
          <p className="empty-orders">Loading orders...</p>
        ) : orders.length > 0 ? (
          <>
            <div className="orders-items">
              <h2 className="section-title">Your Orders</h2>
              <ul className="orders-list">
                {orders.map((item) => (
                  <li key={item.order_id} className="orders-item">
                    <div className="item-details">
                      <p className="item-name">{item.product_name}</p>
                      <p className="item-quantity">Quantity: {item.quantity}</p>
                      <p className="item-price">${item.price}</p>
                    </div>
                    {item.image && (
                      <img
                        src={`http://localhost:4000/${item.image}`}
                        alt={item.name}
                        className="item-image"
                      />
                    )}
                  </li>
                ))}
              </ul>
              <div className="total-section">
                <p className="total-label">Total:</p>
                <p className="total-amount">${totalPric}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="payment-form">
              <h2 className="section-title">Payment Details</h2>
              <div className="form-grid">
                <div className="form-group">
                  <label>Payment Type:</label>
                  <div className="radio-group">
                    <label className="radio-label">
                      <input
                        type="radio"
                        value="cash"
                        checked={paymentType === "cash"}
                        onChange={handlePaymentTypeChange}
                      />
                      Cash (Paid automatically)
                    </label>
                    <label className="radio-label">
                      <input
                        type="radio"
                        value="debit"
                        checked={paymentType === "debit"}
                        onChange={handlePaymentTypeChange}
                      />
                      Debit Card (PayMe, Click, Uzum)
                    </label>
                  </div>
                </div>
              </div>
              <button type="submit" className="submit-btn">
                Place Order
              </button>
            </form>
          </>
        ) : (
          <p className="empty-orders">Your don't have any Orders yet.</p>
        )}

        <Modal
          isOpen={modalIsOpen}
          onRequestClose={() => setModalIsOpen(false)}
          className="modal"
          overlayClassName="modal-overlay"
        >
          <h2 className="modal-title">Enter Card Details</h2>
          <div className="gateway-options">
            <div className="gateway-option">
              <img
                src="https://api.logobank.uz/media/logos_png/payme-01.png"
                alt="PayMe"
                className="gateway-logo"
                onError={(e) =>
                  (e.target.src = "https://via.placeholder.com/80?text=PayMe")
                }
              />
              <p>PayMe</p>
            </div>
            <div className="gateway-option">
              <img
                src="https://play-lh.googleusercontent.com/rF43qosP97D5uxXvpQ7T0v9gKVOhLU-ZNYfBpnTZ9oP5naZHwl9zlPbLJLQHNyht330"
                alt="Click"
                className="gateway-logo"
                onError={(e) =>
                  (e.target.src = "https://via.placeholder.com/80?text=Click")
                }
              />
              <p>Click</p>
            </div>
            <div className="gateway-option">
              <img
                src="https://play-lh.googleusercontent.com/JCBYxCERUToAIM2Es2qiEohYPt2ii-ekW7CRlX3qTT_atWfekr78JIfOFBFO0CQEkrgN"
                alt="Uzum"
                className="gateway-logo"
                onError={(e) =>
                  (e.target.src = "https://via.placeholder.com/80?text=Uzum")
                }
              />
              <p>Uzum</p>
            </div>
          </div>
          <form className="card-form">
            <div className="form-grid">
              <div className="form-group">
                <label>Payment Gateway:</label>
                <select
                  value={selectedGateway}
                  onChange={(e) => setSelectedGateway(e.target.value)}
                  className="form-input"
                >
                  <option value="PayMe">PayMe</option>
                  <option value="Click">Click</option>
                  <option value="Uzum">Uzum</option>
                </select>
              </div>
              <div className="form-group">
                <label>Card Number:</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="form-input"
                  placeholder="1234 5678 9012 3456"
                />
              </div>
              <div className="form-group">
                <label>Expiry Date:</label>
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="form-input"
                  placeholder="MM/YY"
                />
              </div>
              <div className="form-group">
                <label>CVV:</label>
                <input
                  type="text"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  className="form-input"
                  placeholder="123"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              className="modal-submit-btn"
            >
              Confirm Payment
            </button>
          </form>
        </Modal>
        <ToastContainer />
      </div>
    </>
  );
}
