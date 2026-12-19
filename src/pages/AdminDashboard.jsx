import { useEffect, useState } from "react";
import DashboardSidebar from "../components/DashboardSidebar";
import NotificationsPanel from "../components/NotificationsPanel";
import { readStore } from "../data/notifications";
import { apiRequest } from "../api/client";

export default function AdminDashboard({ currentUser, onNavigate, theme, setTheme, onLogout }) {
  const [tab, setTab] = useState("sellers");
  const [refreshKey, setRefreshKey] = useState(0);
  const [sellerLoading, setSellerLoading] = useState(true);
  const [sellerError, setSellerError] = useState("");
  const [pendingSellers, setPendingSellers] = useState([]);
  const [sellerAccounts, setSellerAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState("");
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  useEffect(() => {
    const refresh = () => setRefreshKey(value => value + 1);

    window.addEventListener("storage", refresh);
    window.addEventListener("ml-data-changed", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("ml-data-changed", refresh);
    };
  }, []);

  const loadPendingSellers = async () => {
    try {
      setSellerLoading(true);
      setSellerError("");

      const data = await apiRequest("/api/admin/sellers/pending");
      setPendingSellers(data);
    } catch (error) {
      setSellerError(error.message);
    } finally {
      setSellerLoading(false);
    }
  };

  const loadSellerAccounts = async () => {
    try {
      setAccountsLoading(true);
      setAccountsError("");

      const data = await apiRequest("/api/admin/sellers");
      setSellerAccounts(data);
    } catch (error) {
      setAccountsError(error.message);
    } finally {
      setAccountsLoading(false);
    }
  };

  useEffect(() => {
    loadPendingSellers();
    loadSellerAccounts();
  }, []);

  const users = readStore("ml_users", []);

  useEffect(() => {
    let active = true;
    setProductsLoading(true);
    apiRequest("/api/admin/products")
      .then(data => {
        if (active) setProducts(data);
      })
      .catch(error => {
        if (active) setProductsError(error.message);
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });
    return () => { active = false; };
  }, [refreshKey]);

  const sellers = users.filter(user => user.role === "seller");
  const customers = users.filter(user => user.role === "customer");
  const pendingProducts = products.filter(product =>
    product.status === "PENDING" && !product.removed
  );

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="dashboard-access">
        <h2>Administrator access required</h2>
        <button onClick={() => onNavigate("login")}>Go to login</button>
      </div>
    );
  }

  const refreshDashboard = () => {
    window.dispatchEvent(new Event("ml-data-changed"));
    setRefreshKey(value => value + 1);
  };

  const toggleFeatured = async product => {
    if (
      product.status !== "APPROVED" ||
      product.removed
    ) {
      return;
    }

    const action = product.featured ? "unfeature" : "feature";

    try {
      await apiRequest(`/api/admin/products/${product.id}/${action}`, {
        method: "PATCH"
      });

      refreshDashboard();
    } catch (error) {
      window.alert(error.message);
    }
  };

  const updateUserStatus = async (id, status) => {
    try {
      setSellerError("");

      const action = status === "APPROVED" ? "approve" : "reject";

      await apiRequest(`/api/admin/sellers/${id}/${action}`, {
        method: "PATCH"
      });

      await Promise.all([
        loadPendingSellers(),
        loadSellerAccounts()
      ]);
    } catch (error) {
      setSellerError(error.message);
    }
  };
  const manageSellerAccount = async (id, action) => {
    const actionLabel = action === "suspend" ? "suspend" : "restore";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel} this seller account?`
    );

    if (!confirmed) return;

    try {
      setAccountsError("");

      await apiRequest(`/api/admin/sellers/${id}/${action}`, {
        method: "PATCH"
      });

      await Promise.all([
        loadSellerAccounts(),
        loadPendingSellers()
      ]);
    } catch (error) {
      setAccountsError(error.message);
    }
  };

  const updateProductStatus = async (id, status) => {
    const action = status === "APPROVED" ? "approve" : "reject";

    try {
      await apiRequest(`/api/admin/products/${id}/${action}`, {
        method: "PATCH"
      });

      refreshDashboard();
    } catch (error) {
      window.alert(error.message);
    }
  };

  const removeProduct = async product => {
    const reason = window.prompt(
      `Enter the reason for removing "${product.name}" from the marketplace:`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      window.alert("A removal reason is required.");
      return;
    }

    try {
      await apiRequest(`/api/admin/products/${product.id}/remove`, {
        method: "PATCH",
        body: JSON.stringify({ reason: reason.trim() })
      });

      refreshDashboard();
    } catch (error) {
      window.alert(error.message);
    }
  };

  const restoreProduct = async product => {
    const confirmed = window.confirm(
      `Restore "${product.name}" to the marketplace?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/api/admin/products/${product.id}/restore`, {
        method: "PATCH"
      });

      refreshDashboard();
    } catch (error) {
      window.alert(error.message);
    }
  };
  return (
    <div className="dashboard-layout">
      <DashboardSidebar
        title="Admin console"
        active={tab}
        onSelect={setTab}
        theme={theme}
        setTheme={setTheme}
        onLogout={onLogout}
        items={[
          { id: "sellers", label: "Seller approvals", icon: "♙" },
          { id: "seller-accounts", label: "Seller accounts", icon: "♡" },
          { id: "products", label: "Product reviews", icon: "▧" },
          { id: "customers", label: "Customers", icon: "♧" },
          { id: "notifications", label: "Notifications", icon: "◉" }
        ]}
      />

      <main className="dashboard-main admin-dashboard">
        <div className="dashboard-title-row">
          <div>
            <p className="eyebrow">PLATFORM MANAGEMENT</p>
            <h1>Admin dashboard</h1>
            <p className="sub-text">
              Manage sellers, review product listings and monitor the marketplace.
            </p>
          </div>
        </div>

        <div className="admin-stats">
          <div className="admin-stat-card">
            <h2>{sellerAccounts.length}</h2>
            <p>Sellers</p>
          </div>

          <div className="admin-stat-card">
            <h2>{customers.length}</h2>
            <p>Customers</p>
          </div>

          <div className="admin-stat-card">
            <h2>{products.length}</h2>
            <p>Total products</p>
          </div>

          <div className="admin-stat-card pending">
            <h2>{pendingSellers.length + pendingProducts.length}</h2>
            <p>Pending reviews</p>
          </div>
        </div>

        {tab === "sellers" && (
          <section className="dashboard-content-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">ACCOUNT REVIEW</p>
                <h2>
                  Seller applications{" "}
                  <span className="notification-count">{pendingSellers.length}</span>
                </h2>
              </div>
            </div>

            {sellerLoading ? (
              <p className="sub-text">Loading seller applications...</p>
            ) : sellerError ? (
              <p className="sub-text">{sellerError}</p>
            ) : pendingSellers.length === 0 ? (
              <p className="sub-text">No seller applications yet.</p>
            ) : (
              pendingSellers.map(seller => (
                <div className="admin-row" key={seller.email}>
                  <div>
                    <b>{seller.shopName}</b>
                    <p className="sub-text">
                      {seller.fullName} · {seller.email} · {seller.pickupLocation}
                    </p>
                    <p className="sub-text">
                      Phone: {seller.phone}
                    </p>
                    <p className="sub-text">
                      Categories: {seller.categories?.join(", ")}
                    </p>
                    <span className={`status-pill ${(seller.accountStatus || "PENDING").toLowerCase()}`}>
                      {seller.accountStatus}
                    </span>
                  </div>

                  <div className="admin-row-actions">
                    {seller.accountStatus === "PENDING" && (
                      <>
                        <button
                          className="admin-btn-approve"
                          onClick={() => updateUserStatus(seller.id, "APPROVED")}
                        >
                          Approve
                        </button>

                        <button
                          className="admin-btn-reject"
                          onClick={() => updateUserStatus(seller.id, "REJECTED")}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {tab === "seller-accounts" && (
          <section className="dashboard-content-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">SELLER MANAGEMENT</p>
                <h2>
                  Seller accounts{" "}
                  <span className="notification-count">{sellerAccounts.length}</span>
                </h2>
              </div>
            </div>

            {accountsLoading ? (
              <p className="sub-text">Loading seller accounts...</p>
            ) : accountsError ? (
              <p className="sub-text">{accountsError}</p>
            ) : sellerAccounts.length === 0 ? (
              <p className="sub-text">No seller accounts found.</p>
            ) : (
              sellerAccounts.map(seller => (
               <div className="admin-row admin-seller-account-card" key={seller.id}>
              <div className="admin-seller-account-info">
                <b>{seller.shopName}</b>
                <p className="sub-text">
                  {seller.fullName} · {seller.email}
                </p>
                <p className="sub-text">
                  Phone: {seller.phone || "Not provided"}
                </p>
                <p className="sub-text">
                  Pickup location: {seller.pickupLocation || "Not provided"}
                </p>
                <p className="sub-text">
                  Categories: {seller.categories?.join(", ") || "Not provided"}
                </p>
                <span className={`status-pill ${(seller.accountStatus || "").toLowerCase()}`}>
                  {seller.accountStatus}
                </span>
              </div>

              <div className="admin-seller-account-actions">
                {seller.accountStatus === "ACTIVE" && (
                  <button
                    className="secondary-button"
                    onClick={() => manageSellerAccount(seller.id, "suspend")}
                  >
                    Suspend
                  </button>
                )}

                {seller.accountStatus === "SUSPENDED" && (
                  <button
                    className="primary-button"
                    onClick={() => manageSellerAccount(seller.id, "restore")}
                  >
                    Restore
                  </button>
                )}
              </div>
            </div>
                            
              ))
            )}
          </section>
        )}

        {tab === "products" && (
          <section className="dashboard-content-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">MARKETPLACE QUALITY</p>
                <h2>
                  Product reviews{" "}
                  <span className="notification-count">{pendingProducts.length}</span>
                </h2>
              </div>
            </div>

            {products.length === 0 ? (
              <p className="sub-text">No products submitted yet.</p>
            ) : (
              products.map(product => {
                const isFeatured = Boolean(product.featured);

                const isApproved =
                  (product.status || "APPROVED").toUpperCase() === "APPROVED";

                const isRemoved = Boolean(product.removed);

                return (
                  <div className="admin-row" key={product.id}>
                    <div className="admin-product-info">
                      <img
                        src={product.imageUrl || product.image || "/product-placeholder.svg"}
                        alt={product.name}
                      />

                      <div>
                        <b>{product.name}</b>

                        <p className="sub-text">
                          KSh {Number(product.price).toLocaleString("en-KE")} · {product.shop} · {product.category}
                        </p>

                        <span className={`status-pill ${(product.status || "APPROVED").toLowerCase()}`}>
                          {product.status || "APPROVED"}
                        </span>

                        {isRemoved && (
                          <div>
                            <span className="status-pill rejected">
                              REMOVED FROM MARKETPLACE
                            </span>
                            <p className="sub-text">
                              Reason: {product.removalReason || "Not provided"}
                            </p>
                          </div>
                        )}

                        {isFeatured && !isRemoved && (
                          <span className="featured-badge">
                            FEATURED
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="admin-row-actions">
                      {!isRemoved && isApproved && (
                        <button
                          className="feature-toggle-btn"
                          onClick={() => toggleFeatured(product)}
                        >
                          {isFeatured ? "Remove featured" : "Make featured"}
                        </button>
                      )}

                      {product.status === "PENDING" && !isRemoved && (
                        <>
                          <button
                            className="admin-btn-approve"
                            onClick={() => updateProductStatus(product.id, "APPROVED")}
                          >
                            Approve
                          </button>

                          <button
                            className="admin-btn-reject"
                            onClick={() => updateProductStatus(product.id, "REJECTED")}
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {isApproved && !isRemoved && (
                        <button
                          className="admin-btn-reject"
                          onClick={() => removeProduct(product)}
                        >
                          Remove product
                        </button>
                      )}

                      {isRemoved && (
                        <button
                          className="admin-btn-approve"
                          onClick={() => restoreProduct(product)}
                        >
                          Restore product
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </section>
        )}

        {tab === "customers" && (
          <section className="dashboard-content-card">
            <p className="eyebrow">COMMUNITY</p>
            <h2>Customers ({customers.length})</h2>

            {customers.map(customer => (
              <div className="admin-row" key={customer.email}>
                <div>
                  <b>{customer.name}</b>
                  <p className="sub-text">
                    {customer.email} · {customer.phone} · {customer.location}
                  </p>
                </div>

                <span className="status-pill approved">ACTIVE</span>
              </div>
            ))}
          </section>
        )}

        {tab === "notifications" && (
          <NotificationsPanel currentUser={currentUser} />
        )}
      </main>
    </div>
  );
}