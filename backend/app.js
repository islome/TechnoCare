require("dotenv").config();
const express = require("express");
const cors = require("cors");
const productRoutes = require("./routes/products");
const adminOrderRoutes = require("./routes/admin/order");
const userOrderRoutes = require("./routes/user/order");
const userCartRoutes = require("./routes/user/cart");
const adminProductRoutes = require("./routes/admin/product");
const financeRoutes = require("./routes/admin/finance");
const messageRoutes = require("./routes/admin/message");
const register = require("./routes/auth");
const users = require("./routes/admin/users");
const path = require("path");
const userProfile = require("./routes/user/profile")

const app = express();
const PORT = process.env.PORT || 4000;


// Middleware
app.use(cors({ origin: "http://localhost:5173" })); // Adjust for production
app.use(express.json());

// Routes
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/user", userProfile);
app.use("/", register);
app.use("/admin", adminProductRoutes);
app.use("/admin", users);
app.use("/api", productRoutes);
app.use("/admin", adminOrderRoutes);
app.use("/user", userOrderRoutes);
app.use("/user", userCartRoutes);
app.use("/api", financeRoutes);
app.use("/api", messageRoutes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
