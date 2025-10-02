import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import MainPage from "./pages/MainPage";
import AdminPanel from "./pages/admin/AdminPanel";
import AddProduct from "./pages/admin/AddProduct";
import ProductsList from "./pages/ProductList";
import EditProductDetails from "./pages/admin/EditProductDetails";
import Finance from "./pages/admin/Finance";
import RegisterPage from "./pages/RegisterPage";
import ProductSingle from "./pages/ProductSingle";
import Cart from "./pages/user/Cart";
import Favorites from "./pages/user/Favourites";
import CheckOut from "./pages/CheckOut";
import GetAllUsers from "./pages/admin/GetAllUsers";
import ViewUserProfile from "./pages/admin/ViewUserProfile";
import UserOrders from "./pages/user/Orders";
import ProtectedRoute from "./contexts/ProtectedRoute";
import NotFoundPage from "./components/NotFoundPage";
import ChatWithUser from "./pages/user/Notifications";
import UserProfile from "./pages/user/Profile";
import bg from "./assets/text.png";
import Intro from "./components/Activision";
import MyOrders from "./pages/user/MyOrders";

function App() {
  return (
    <div
      className="app"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/intro" element={<Intro />} />
          <Route
            path="/"
            element={
              <ProtectedRoute element={<MainPage />} allowedRoles={["user"]} />
            }
          />
          <Route
            path="/my-orders"
            element={
              <ProtectedRoute element={<MyOrders />} allowedRoles={["user"]} />
            }
          />
          <Route path="/cart/:userId" element={<Cart />} />
          <Route path="/notifications/:userId" element={<ChatWithUser />} />
          <Route path="/favorites/:userId" element={<Favorites />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/user/profile" element={<UserProfile />} />
          <Route
            path="/admin/user-orders/:userId"
            element={
              <ProtectedRoute
                element={<UserOrders />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/admin/user-profile/:userId"
            element={
              <ProtectedRoute
                element={<ViewUserProfile />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute
                element={<GetAllUsers />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route path="/admin/add-product" element={<AddProduct />} />
          <Route
            path="/admin/product-list"
            element={
              <ProtectedRoute
                element={<ProductsList />}
                allowedRoles={["admin"]}
              />
            }
          />
          <Route path="/product/:id" element={<ProductSingle />} />
          <Route
            path="/admin/finance"
            element={
              <ProtectedRoute element={<Finance />} allowedRoles={["admin"]} />
            }
          />
          <Route path="/orders/:userId" element={<CheckOut />} />
          <Route path="/*" element={<NotFoundPage />} />
          <Route
            path="/admin/product/:id"
            element={
              <ProtectedRoute
                element={<EditProductDetails />}
                allowedRoles={["admin"]}
              />
            }
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
