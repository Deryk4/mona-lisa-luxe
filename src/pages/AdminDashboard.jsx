import { useEffect, useState } from "react";
import DashboardSidebar from "../components/DashboardSidebar";
import NotificationsPanel from "../components/NotificationsPanel";
import { addNotification, readStore } from "../data/notifications";

export default function AdminDashboard({ currentUser, onNavigate, theme, setTheme, onLogout }) {
  const [tab, setTab] = useState("sellers");
  const [, setRefreshKey] = useState(0);

  useEffect(() => {
    const refresh = () => setRefreshKey(value => value + 1);

    window.addEventListener("storage", refresh);
    window.addEventListener("ml-data-changed", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("ml-data-changed", refresh);
    };
  }, []);

  const users = readStore("ml_users", []);
  const products = readStore("ml_products", []);
  const featuredOverrides = readStore("ml_featured_overrides", {});

  const sellers = users.filter(user => user.role === "seller");
  const customers = users.filter(user => user.role === "customer");
  const pendingSellers = sellers.filter(user => user.status === "PENDING");
  const pendingProducts = products.filter(product => product.status === "PENDING");

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="dashboard-access">
        <h2>Administrator access required</h2>
        <button onClick={() => onNavigate("login")}>Go to login</button>
      </div>
    );
  }

  const toggleFeatured = (product) => {
    if ((product.status || "APPROVED").toUpperCase() !== "APPROVED") {
      return;
    }

    const productId = String(product.id);

    const currentStatus = Object.prototype.hasOwnProperty.call(
      featuredOverrides,
      productId
    )
      ? featuredOverrides[productId]
      : Boolean(product.featured);

    const updatedOverrides = {
      ...featuredOverrides,
      [productId]: !currentStatus
    };

    localStorage.setItem(
      "ml_featured_overrides",
      JSON.stringify(updatedOverrides)
    );

    window.dispatchEvent(new Event("ml-data-changed"));
    setRefreshKey(value => value + 1);
  };

  const updateUserStatus = (email, status) => {
    const updated = users.map(user =>
      user.email === email ? { ...user, status } : user
    );

    localStorage.setItem("ml_users", JSON.stringify(updated));

    addNotification({
      userEmail: email,
      role: "seller",
      title: status === "APPROVED" ? "Your seller account is approved" : "Seller account update",
      message: status === "APPROVED"
        ? "Your shop has been approved. You can now publish products for marketplace review."
        : "Your shop status has changed. Please contact the administrator for more information.",
      type: status === "APPROVED" ? "success" : "warning"
    });

    setRefreshKey(value => value + 1);
  };

  const updateProductStatus = (id, status) => {
    const product = products.find(item => item.id === id);

    localStorage.setItem(
      "ml_products",
      JSON.stringify(
        products.map(item =>
          item.id === id
            ? { ...item, status, reviewedAt: new Date().toISOString() }
            : item
        )
      )
    );

    addNotification({
      userEmail: product?.sellerEmail || users.find(user => user.shopId === product?.shopId)?.email,
      role: "seller",
      title: status === "APPROVED" ? "Product approved" : "Product rejected",
      message: `${product?.name || "Your product"} was ${status.toLowerCase()} by the administrator.${status === "APPROVED" ? " It is now visible on the marketplace." : " Please review the listing before submitting again."}`,
      type: status === "APPROVED" ? "success" : "warning",
      meta: { productId: id }
    });

    setRefreshKey(value => value + 1);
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
            <h2>{sellers.length}</h2>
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

            {sellers.length === 0 ? (
              <p className="sub-text">No seller applications yet.</p>
            ) : (
              sellers.map(seller => (
                <div className="admin-row" key={seller.email}>
                  <div>
                    <b>{seller.shopName || seller.name}</b>
                    <p className="sub-text">
                      {seller.name} · {seller.email} · {seller.location}
                    </p>
                    <span className={`status-pill ${seller.status?.toLowerCase()}`}>
                      {seller.status}
                    </span>
                  </div>

                  <div className="admin-row-actions">
                    {seller.status === "PENDING" && (
                      <>
                        <button
                          className="admin-btn-approve"
                          onClick={() => updateUserStatus(seller.email, "APPROVED")}
                        >
                          Approve
                        </button>

                        <button
                          className="admin-btn-reject"
                          onClick={() => updateUserStatus(seller.email, "REJECTED")}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {seller.status === "APPROVED" && (
                      <button
                        className="admin-btn-reject"
                        onClick={() => updateUserStatus(seller.email, "PENDING")}
                      >
                        Suspend
                      </button>
                    )}

                    {seller.status === "REJECTED" && (
                      <button
                        className="admin-btn-approve"
                        onClick={() => updateUserStatus(seller.email, "APPROVED")}
                      >
                        Re-approve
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
                const productId = String(product.id);

                const isFeatured = Object.prototype.hasOwnProperty.call(
                  featuredOverrides,
                  productId
                )
                  ? featuredOverrides[productId]
                  : Boolean(product.featured);

                const isApproved =
                  (product.status || "APPROVED").toUpperCase() === "APPROVED";

                return (
                  <div className="admin-row" key={product.id}>
                    <div className="admin-product-info">
                      <img
                        src={product.image || "/product-placeholder.svg"}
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

                        {isFeatured && (
                          <span className="featured-badge">
                            FEATURED
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="admin-row-actions">
                      {isApproved && (
                        <button
                          className="feature-toggle-btn"
                          onClick={() => toggleFeatured(product)}
                        >
                          {isFeatured ? "Remove featured" : "Make featured"}
                        </button>
                      )}

                      {product.status === "PENDING" && (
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