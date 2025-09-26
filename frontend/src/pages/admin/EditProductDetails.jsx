import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/EditProductDetails.css";
import { HashLoader } from "react-spinners";

const EditProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    year: "",
    description: "",
    price: "",
    status: "pending",
  });
  const [images, setImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("Authentication token not found");
        }
        const response = await fetch(
          `http://localhost:4000/api/product/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!response.ok) {
          if (response.status === 401) {
            navigate("/login");
            return;
          }
          throw new Error("Failed to fetch product");
        }
        const data = await response.json();
        setFormData({
          name: data.name,
          year: data.year,
          description: data.description,
          price: data.price,
          status: data.status,
        });
        if (data.images) {
          setPreviewImages(
            Array.isArray(data.images)
              ? data.images.map((img) => `http://localhost:4000/uploads/${img}`)
              : [`http://localhost:4000/uploads/${data.images}`]
          );
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        toast.error(err.message, { position: "top-right" });
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  // Image preview function
  const imgPreview = (files) => {
    // Clean up previous previews to prevent memory leaks
    previewImages.forEach((url) => {
      if (url.startsWith("blob:")) {
        URL.revokeObjectURL(url);
      }
    });

    const previews = files.map((file) => URL.createObjectURL(file));
    setPreviewImages(previews);
    return previews;
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const files = [...e.target.files];
    setImages(files);
    imgPreview(files);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Authentication token not found");
      }

      const fd = new FormData();
      fd.append("name", formData.name);
      fd.append("year", formData.year);
      fd.append("description", formData.description);
      fd.append("price", formData.price);
      fd.append("status", formData.status);
      images.forEach((img) => fd.append("images", img));

      const response = await fetch(
        `http://localhost:4000/admin/product/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: fd,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update product");
      }

      toast.success("Product updated successfully! ✅", {
        position: "top-right",
      });
      setTimeout(() => navigate("/admin/product-list"), 2000);
    } catch (err) {
      setError(err.message);
      toast.error(`❌ ${err.message}`, { position: "top-right" });
    }
  };

  // Cleanup preview URLs on component unmount
  useEffect(() => {
    return () => {
      previewImages.forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [previewImages]);

  if (loading) {
    return (
      <div className="loading-container">
        <HashLoader color="#36d7b7" loading={true} size={80} />
        <p>Loading product...</p>
      </div>
    );
  }

  return (
    <>
      <Link to="/admin/product-list" className="back-link">
        &larr; Back to List
      </Link>
      <div className="edit-page">
        <h2>Edit Product</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Product Name</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="year">Year</label>
            <input
              type="number"
              id="year"
              name="year"
              placeholder="Year"
              value={formData.year}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="price">Price</label>
            <input
              type="number"
              id="price"
              name="price"
              placeholder="Price"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="available">Available</option>
              <option value="pending">Pending</option>
              <option value="order">Order</option>
              <option value="paid">Paid</option>
              <option value="finished">Finished</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="images">Update Images</label>
            <input
              type="file"
              id="images"
              multiple
              accept="image/*"
              onChange={handleImageChange}
            />
          </div>
          {previewImages.length > 0 && (
            <div className="preview-container">
              {previewImages.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={`preview-${idx}`}
                  className="preview-img"
                />
              ))}
            </div>
          )}
          <div className="form-actions">
            <button type="submit" className="submit-btn">
              Update Product
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate("/admin/product-list")}
            >
              Cancel
            </button>
          </div>
        </form>
        <ToastContainer position="top-right" autoClose={1500} />
      </div>
    </>
  );
};

export default EditProductDetails;
