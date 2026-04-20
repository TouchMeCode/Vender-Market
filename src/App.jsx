import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { SettingsProvider } from "./context/SettingsContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Core Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Checkout from "./pages/Checkout";
import VendorDashboard from "./pages/VendorDashboard";
import AdminPanel from "./pages/AdminPanel";
import ProductsSearch from "./pages/ProductsSearch";
import ProductDetails from "./pages/ProductDetails";
import ShopProfile from "./pages/ShopProfile";
import CartPage from "./pages/CartPage";
import Settings from "./pages/Settings";
import TrackingPage from "./pages/TrackingPage";
import DisputeCenter from "./pages/DisputeCenter";
import DisputeChat from "./pages/DisputeChat";
import EliteWallet from "./pages/EliteWallet";
import MyOrders from "./pages/MyOrders";

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <Routes>
              {/* Public Elite Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/products" element={<ProductsSearch />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/shops/:id" element={<ShopProfile />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/track" element={<TrackingPage />} />
              <Route path="/track/:id" element={<TrackingPage />} />
        <Route path="/support" element={<DisputeCenter />} />
        <Route path="/support/dispute/:id" element={<DisputeChat />} />
        <Route path="/wallet" element={<EliteWallet />} />

              {/* Private Marketplace Routes */}
              <Route path="/my-orders" element={
                <ProtectedRoute>
                  <MyOrders />
                </ProtectedRoute>
              } />
              <Route path="/checkout" element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              } />

              {/* Merchant Hub */}
              <Route path="/vendor" element={
                <ProtectedRoute allowedRoles={["vendor"]}>
                  <VendorDashboard />
                </ProtectedRoute>
              } />

              {/* Global Command Center */}
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminPanel />
                </ProtectedRoute>
              } />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}
