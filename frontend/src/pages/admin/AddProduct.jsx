import { useState } from "react";
import "../../styles/AddProduct.css";
import { toast, ToastContainer } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { MdTurnLeft } from "react-icons/md";

function AddProduct() {
  const [form, setForm] = useState({
    name: "",
    year: "",
    description: "",
    price: "",
    status: "available",
  });
  const [images, setImages] = useState([]);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 4) {
      toast.warn("Maksimum 4 ta rasm yuklash mumkin!");
      return;
    }
    console.log(
      "Selected files:",
      files.map((f) => f.name)
    ); // Debug log
    setImages(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (images.length === 0) {
      toast.warn("Kamida bitta rasm yuklash shart!");
      return;
    }

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("year", form.year);
    formData.append("description", form.description);
    formData.append("price", form.price);
    formData.append("status", form.status);

    images.forEach((image, index) => {
      formData.append("images", image); // Match backend's upload.array("images")
      console.log(`Appending image ${index + 1}: ${image.name}`); // Debug log
    });

    // Debug FormData contents
    for (let [key, value] of formData.entries()) {
      console.log(
        `FormData: ${key} = ${value instanceof File ? value.name : value}`
      );
    }

    try {
      const res = await fetch("http://localhost:4000/admin/product", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Mahsulot qo'shildi ✅");
        setForm({
          name: "",
          year: "",
          description: "",
          price: "",
          status: "available",
        });
        setImages([]);
        e.target.querySelector('input[type="file"]').value = "";
        setTimeout(() => {
          navigate("/admin/product-list");
        }, 1500);
      } else {
        toast.error("Xatolik: " + data.error);
      }
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("Serverga ulanishda xatolik!");
    }
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={1500} />
      <Link to="/admin" className="back-link">
        &#8592; Back to Panel
      </Link>
      <div className="add-product-container">
        <div className="form-container">
          <h1>Add Product</h1>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Year</label>
                <input
                  type="number"
                  name="year"
                  value={form.year}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                ></textarea>
              </div>
              <div className="form-group">
                <label>Price</label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>
              <div className="form-group full-width">
                <label>Images (up to 4)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={handleImageChange}
                  multiple
                  required
                />
                {images.length > 0 && <p>{images.length} image(s) selected</p>}
              </div>
            </div>
            <button type="submit" className="btn">
              Submit
            </button>
          </form>
        </div>
        <div className="image-preview-container">
          <h3>Image Preview</h3>
          {images.length === 0 ? (
            <p>No images selected</p>
          ) : (
            <div className="image-preview-grid">
              {images.map((image, index) => (
                <img
                  key={index}
                  src={URL.createObjectURL(image)}
                  alt={`Preview ${index + 1}`}
                  className="image-preview"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default AddProduct;
