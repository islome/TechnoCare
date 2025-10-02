import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/main.css";
import { FaClipboardList, FaShoppingCart } from "react-icons/fa";
import { BsChatDotsFill } from "react-icons/bs";
import { HashLoader } from "react-spinners";
import gsap from "gsap";

const MainPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = localStorage.getItem("user_id") || (user ? user.id : null);
  const baseUrl = "http://localhost:4000"; // Base URL for API and images

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("Not authenticated");
        }
        const response = await fetch(`${baseUrl}/api/products`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError(err.message);
        if (err.message === "Not authenticated") {
          navigate("/login");
        }
      }
    };
    fetchProducts();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("user_id");
    navigate("/login");
  };

  const handleCart = () => {
    navigate(`/cart/${user.id}`);
  };

  const handleFavorite = () => {
    navigate(`/favorites/${user.id}`);
  };

  const handleImageError = (e) => {
    console.warn(`Failed to load image: ${e.target.src}`);
    e.target.src = "https://via.placeholder.com/350x250?text=No+Image";
  };

  const logoRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    tl.fromTo(
      logoRef.current,
      { opacity: 0, scale: 0.3, y: -150, rotationX: 45 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        rotationX: 0,
        duration: 1.2,
        ease: "elastic.out(1, 0.5)",
      }
    )
      .to(
        logoRef.current,
        {
          textShadow:
            "0px 0px 15px rgba(255, 255, 255, 0.8), 0px 0px 30px rgba(37, 99, 235, 0.5)",
          scale: 1.05,
          duration: 1.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        },
        "-=0.5"
      )
      // Subtle rotation for depth
      .to(
        logoRef.current,
        {
          rotation: 1,
          duration: 2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        },
        "-=1.5"
      );

    // Cleanup on unmount
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div className="main-container" data-theme={theme}>
      <header className="main-header">
        <h1 ref={logoRef} className="intro-logo">TechnoCare</h1>
        <div className="header-actions">
          {user && (
            <span
              className="user-greeting"
              onClick={() => navigate("/user/profile")}
              title="View Profile"
            >
              Hello, {user.firstname}
            </span>
          )}
          <button
            onClick={() => navigate("/my-orders")}
            style={{
              backgroundColor: "transparent",
              border: "none",
              cursor: "pointer",
              color: "black",
              fontWeight: "700",
            }}
          >
            Orders
          </button>
          <button
            onClick={handleFavorite}
            style={{
              backgroundColor: "transparent",
              border: "none",
              cursor: "pointer",
              color: "black",
              fontWeight: "700",
            }}
          >
            Favorites
          </button>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <main className="products-grid">
        <h2>Innovative Fabric Technologies</h2>
        {error && <p className="error">{error}</p>}
        {products.length === 0 && !error && (
          <p style={{ textAlign: "center", justifyContent: "center" }}>
            {" "}
            <HashLoader
              color="#36d7b7"
              loading={true}
              size={80}
              style={{ textAlign: "center", marginTop: "50%" }}
            />
          </p>
        )}
        <div className="grid">
          {products.map((product) => (
            <div className="box" key={product.id} style={{ gap: "10px" }}>
              {product.images && product.images.length > 0 ? (
                <img
                  style={{
                    height: "250px",
                    width: "350px",
                    objectFit: "cover",
                  }}
                  src={`${baseUrl}/${product.images[0]}`} // Use first image
                  alt={product.name}
                  onError={handleImageError}
                  loading="lazy" // Optimize image loading
                />
              ) : (
                <div
                  style={{
                    height: "250px",
                    width: "350px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#f0f0f0",
                    color: "#666",
                  }}
                >
                  No Image
                </div>
              )}
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <p>
                Price: $ <strong>{product.price}</strong>
              </p>
              <Link to={`/product/${product.id}`} className="details-button">
                View Details
              </Link>
            </div>
          ))}
        </div>
        <button
          onClick={handleCart}
          style={{
            backgroundColor: "lightgreen",
            border: "none",
            cursor: "pointer",
            color: "black",
            borderRadius: "50%",
            padding: "22px",
            position: "fixed",
            bottom: "30px",
            right: "20px",
            boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
          }}
          title="Go to Cart"
        >
          <FaShoppingCart
            size={30}
            style={{ backgroundColor: "transparent" }}
          />
        </button>
        <button
          onClick={() => navigate(`/notifications/${user.id}`)}
          style={{
            backgroundColor: "lightyellow",
            border: "none",
            cursor: "pointer",
            color: "black",
            borderRadius: "50%",
            padding: "22px",
            position: "fixed",
            bottom: "130px",
            right: "20px",
            boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
          }}
          title="Notifications"
        >
          <BsChatDotsFill
            size={30}
            style={{ backgroundColor: "transparent" }}
            title="Notifications"
          />
        </button>
        <button
          onClick={() => navigate(`/orders/${userId}`)}
          style={{
            backgroundColor: "lightblue",
            border: "none",
            cursor: "pointer",
            color: "black",
            borderRadius: "50%",
            padding: "22px",
            position: "fixed",
            bottom: "230px",
            right: "20px",
            boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
          }}
          title="Your Pending Orders"
        >
          <FaClipboardList
            size={30}
            style={{ backgroundColor: "transparent" }}
            title="Your Orders"
          />
        </button>
      </main>
    </div>
  );
};

export default MainPage;
