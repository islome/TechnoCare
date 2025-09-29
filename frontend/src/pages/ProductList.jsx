import { useEffect, useState } from "react";
import { BiRightArrowAlt, BiTrash } from "react-icons/bi";
import { MdTurnLeft, MdSort } from "react-icons/md";
import { PiPencilBold } from "react-icons/pi";
import { Link, useNavigate } from "react-router-dom";
import "../styles/ProductList.css";
import { toast, ToastContainer } from "react-toastify";
import { ClipLoader, HashLoader } from "react-spinners";

const ProductsList = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("id");
  const [sortOrder, setSortOrder] = useState("asc");
  const [deleteLoading, setDeleteLoading] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch("http://localhost:4000/api/products", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            navigate("/login");
            return;
          }
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        setProducts(data);
        setFilteredProducts(data);
        setError("");
      } catch (err) {
        setError(err.message);
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [navigate]);

  useEffect(() => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.id.toString().includes(searchTerm)
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((product) => product.status === statusFilter);
    }

    setFilteredProducts(filtered);
  }, [products, searchTerm, statusFilter]);

  const handleDelete = async (id, productName) => {
    const confirmMessage = `Are you sure you want to delete "${productName}"?\n\nThis action cannot be undone.`;

    if (!window.confirm(confirmMessage)) return;

    try {
      setDeleteLoading(id);
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:4000/admin/product/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          navigate("/login");
          return;
        }
        throw new Error("Failed to delete product");
      }

      setProducts(products.filter((product) => product.id !== id));

      toast.success(`${productName} deleted successfully`);
    } catch (err) {
      toast.error(`Error deleting product: ${err.message}`);
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div
          className="loading-container"
          style={{ backgroundColor: "transparent" }}
        >
          <p style={{ textAlign: "center", marginTop: "35%" }}>
            <HashLoader size={80} style={{backgroundColor: 'transparent'}}/>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <ToastContainer position="top-right" autoClose="1500" />
      <div className="page-header">
        <Link to="/admin" className="back-link">
          &#8592; Back to Admin Panel
        </Link>
      </div>

      <div className="page-title">
        <h2>All Products</h2>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <span>{error}</span>
          <button onClick={() => setError("")} className="error-close">
            ×
          </button>
        </div>
      )}

      <div className="table-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search products by name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <p
          className="products-count"
          style={{ margin: "10px 0", textAlign: "center", color: "#555" }}
        >
          {filteredProducts.length} of {products.length} products
        </p>
      </div>

      <div className="table-container">
        <table className={`admin-table ${loading ? "loading" : ""}`}>
          <thead>
            <tr>
              <th
                onClick={() => handleSort("id")}
                className={`sortable ${
                  sortBy === "id" ? `sorted-${sortOrder}` : ""
                }`}
              >
                ID
                <span className="sort-indicator"></span>
              </th>
              <th
                onClick={() => handleSort("name")}
                className={`sortable ${
                  sortBy === "name" ? `sorted-${sortOrder}` : ""
                }`}
              >
                Name
                <span className="sort-indicator"></span>
              </th>
              <th
                onClick={() => handleSort("year")}
                className={`sortable ${
                  sortBy === "year" ? `sorted-${sortOrder}` : ""
                }`}
              >
                Year
                <span className="sort-indicator"></span>
              </th>
              <th
                onClick={() => handleSort("price")}
                className={`sortable ${
                  sortBy === "price" ? `sorted-${sortOrder}` : ""
                }`}
              >
                Price
                <span className="sort-indicator"></span>
              </th>
              <th
                onClick={() => handleSort("status")}
                className={`sortable ${
                  sortBy === "status" ? `sorted-${sortOrder}` : ""
                }`}
              >
                Status
                <span className="sort-indicator"></span>
              </th>
              <th>View</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">
                  <div className="no-data-content">
                    <span className="no-data-icon">📦</span>
                    <p>No products found</p>
                    {searchTerm || statusFilter !== "all" ? (
                      <button
                        onClick={() => {
                          setSearchTerm("");
                          setStatusFilter("all");
                        }}
                        className="clear-filters-button"
                      >
                        Clear Filters
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className={deleteLoading === product.id ? "deleting" : ""}
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.year}</td>
                  <td>${product.price}</td>
                  <td className={`status ${product.status}`}>
                    {product.status}
                  </td>
                  <td>
                    <Link
                      to={`/product/${product.id}`}
                      className="view-link"
                      title="View Product"
                    >
                      <BiRightArrowAlt />
                    </Link>
                  </td>
                  <td className="actions-cell">
                    <Link
                      to={`/admin/product/${product.id}`}
                      className="edit-button"
                      title="Edit Product"
                    >
                      <PiPencilBold size={25} style={{ backgroundColor: "transparent", marginTop: '1rem' }} />
                    </Link>
                    <button
                      onClick={() => handleDelete(product.id, product.name)}
                      className="uchir-button"
                      title="Delete Product"
                      disabled={deleteLoading === product.id}
                    >
                      {deleteLoading === product.id ? (
                        <ClipLoader size={20}/>
                      ) : (
                        <BiTrash size={25} style={{ backgroundColor: "transparent", color: 'black' }} />
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductsList;
