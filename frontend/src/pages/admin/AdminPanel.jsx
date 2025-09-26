import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "../../styles/admin.css";

const AdminPanel = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token || (user && user.role !== "admin")) {
      navigate("/");
      return;
    }

    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme, navigate, user]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setSidebarCollapsed(true);
      } else {
        setSidebarCollapsed(false);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    setLoading(true);

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("theme");
    localStorage.removeItem("user_id");

    setTimeout(() => {
      navigate("/login");
    }, 300);
  };

  const handleThemeToggle = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);

    document.body.classList.add("theme-transitioning");
    setTimeout(() => {
      document.body.classList.remove("theme-transitioning");
    }, 300);
  };

  const navigationItems = [
    {
      path: "/admin/product-list",
      label: "See Products",
      description: "Manage all products",
      isActive: location.pathname === "/admin/product-list",
    },
    {
      path: "/admin/add-product",
      label: "Add Product",
      description: "Create new product",
      isActive: location.pathname === "/admin/add-product",
    },
    {
      path: "/admin/finance",
      label: "Finance Incomes",
      description: "View financial reports",
      isActive: location.pathname === "/admin/finance",
    },
    {
      path: "/admin/users",
      label: "All Users",
      description: "View and delete all Users",
      isActive: location.pathname === "/admin/users",
    },
  ];

  if (loading) {
    return (
      <div className="admin-container admin-loading" data-theme={theme}>
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`admin-container ${
        sidebarCollapsed ? "sidebar-collapsed" : ""
      }`}
      data-theme={theme}
    >
      <aside className={`sidebar ${loading ? "loading" : ""}`}>
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
          <span className="admin-badge">{user?.firstname || "Admin"}</span>
        </div>

        <nav
          className="sidebar-nav"
          role="navigation"
          aria-label="Admin navigation"
        >
          <ul>
            {navigationItems.map((item, index) => (
              <li key={item.path} style={{ "--item-index": index }}>
                <Link
                  to={item.path}
                  className={item.isActive ? "active" : ""}
                  title={item.description}
                  aria-current={item.isActive ? "page" : undefined}
                >
                  <span className="nav-label">{item.label}</span>
                  <span className="nav-indicator"></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-actions">
          <button
            className="theme-toggle"
            onClick={handleThemeToggle}
            aria-label={`Switch to ${
              theme === "light" ? "dark" : "light"
            } mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            <span className="button-text">
              {theme === "light" ? "" : ""}
            </span>
          </button>

          <button
            className="logout-button"
            onClick={handleLogout}
            aria-label="Logout from admin panel"
            title="Logout"
          >
            <span className="button-text"></span>
          </button>
        </div>
      </aside>
    </div>
  );
};

export default AdminPanel;
