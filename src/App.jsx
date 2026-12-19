import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import SellerDashboard from "./pages/SellerDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import ShopPage from "./pages/ShopPage";
import { runSeedUsers } from "./data/Products";
import "./App.css";
import { apiRequest } from "./api/client";

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [page, setPage] = useState("home");
  const [currentUser, setCurrentUser] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => { runSeedUsers(); }, []);
  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);
  useEffect(() => {
    const token = localStorage.getItem("ml_access_token");

      if (!token) {
          localStorage.removeItem("ml_current_user");
          return;
      }

      let active = true;

      apiRequest("/api/auth/me")
          .then(data => {
              if (!active) return;

              const account = data.user;
              const profile = data.sellerProfile;

              const user = {
                  id: account.id,
                  name: account.fullName,
                  fullName: account.fullName,
                  email: account.email,
                  phone: account.phone,
                  role: account.role.toLowerCase(),
                  status: account.accountStatus,
                  accountStatus: account.accountStatus,
                  shopId: profile ? String(profile.userId) : null,
                  shopName: profile?.shopName,
                  categories: profile?.categories || [],
                  location: profile?.pickupLocation
              };

              localStorage.setItem("ml_current_user", JSON.stringify(user));
              setCurrentUser(user);
              setPage(
                  user.role === "admin"
                      ? "admin"
                      : user.role === "seller"
                          ? "seller"
                          : "customer"
              );
          })
          .catch(() => {
              localStorage.removeItem("ml_access_token");
              localStorage.removeItem("ml_current_user");
              setCurrentUser(null);
              setPage("home");
          });

      return () => {
          active = false;
      };
  }, []);

  const navigate = (destination) => setPage(destination);
  const login = async (user, accessToken) => {
      localStorage.setItem("ml_current_user", JSON.stringify(user));
      localStorage.setItem("ml_access_token", accessToken);
      try {
          const { sellerProfile } = await apiRequest("/api/auth/me");
          if (sellerProfile) {
              user = {
                  ...user,
                  shopId: String(sellerProfile.userId),
                  shopName: sellerProfile.shopName,
                  categories: sellerProfile.categories || [],
                  location: sellerProfile.pickupLocation
              };
              localStorage.setItem("ml_current_user", JSON.stringify(user));
          }
      } catch {
          setNotice("Could not load your account profile. Please sign in again.");
          localStorage.removeItem("ml_current_user");
          localStorage.removeItem("ml_access_token");
          return;
      }
      setCurrentUser(user);
      setPage(user.role === "admin" ? "admin" : user.role === "seller" ? "seller" : "customer");
      setNotice(`Welcome back, ${user.name}.`);
  };
  const logout = () => {
      localStorage.removeItem("ml_current_user");
      localStorage.removeItem("ml_access_token");
      setCurrentUser(null);
      setPage("home");
      setNotice("You have been signed out.");
  };

  const shopMatch = page.match(/^shop\/(.+)$/);
  return (
    <div className={`app ${theme}`}>
      <Navbar theme={theme} setTheme={setTheme} onNavigate={navigate} currentUser={currentUser} onLogout={logout} />
      {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification">Dismiss</button></div>}
      {page === "home" && <Home onNavigate={navigate} currentUser={currentUser} />}
      {page === "signup" && <Signup onBack={() => navigate("home")} onSignupSuccess={() => navigate("login")} />}
      {page === "login" && <Login onBack={() => navigate("home")} onLogin={login} onNavigate={navigate} />}
      {page === "customer" && <CustomerDashboard currentUser={currentUser} onNavigate={navigate} theme={theme} setTheme={setTheme} onLogout={logout} />}
      {page === "seller" && <SellerDashboard currentUser={currentUser} onNavigate={navigate} theme={theme} setTheme={setTheme} onLogout={logout} />}
      {page === "admin" && <AdminDashboard currentUser={currentUser} onNavigate={navigate} theme={theme} setTheme={setTheme} onLogout={logout} />}
      {shopMatch && <ShopPage shopId={shopMatch[1]} onBack={() => navigate("home")} onProductClick={(product) => { localStorage.setItem("ml_selected_product", JSON.stringify(product)); navigate("home"); }} />}
      <footer className="site-footer"><span>Mona Lisa Luxe</span><span>Moi University Marketplace</span><span>Need help? Contact the system administrator.</span><span>Â© {new Date().getFullYear()} Mona Lisa Luxe. All rights reserved.</span></footer>
    </div>
  );
}
