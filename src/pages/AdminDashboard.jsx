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
  const pendingProducts = products.filter(product =>
    product.status === "PENDING" && !product.removedFromMarketplace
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

  const toggleFeatured = product => {
    if (
      (product.status || "APPROVED").toUpperCase() !== "APPROVED" ||
      product.removedFromMarketplace
    ) {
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

    refreshDashboard();
  };

  const updateUserStatus = (email, status) => {
    const updated = users.map(user =>
      user.email === email ? { ...user, status } : user
    );

    localStorage.setItem("ml_users", JSON.stringify(updated));

    const messages = {
      APPROVED: {
        title: "Your seller account is approved",
        message: "Your shop has been approved. You can now publish products for marketplace review.",
        type: "success"
      },
      REJECTED: {
        title: "Seller application rejected",
        message: "Your seller application was rejected. Please contact the administrator for more information.",
        type: "warning"
      },
      SUSPENDED: {
        title: "Seller account suspended",
        message: "Your seller account has been suspended by the administrator. Your products are temporarily hidden from the marketplace. Please contact the administrator for more information.",
        type: "warning"
      }
    };

    const notification = messages[status];

    if (notification) {
      addNotification({
        userEmail: email,
        role: "seller",
        title: notification.title,
        message: notification.message,
        type: notification.type
      });
    }

    refreshDashboard();
  };

  const updateProductStatus = (id, status) => {
    const product = products.find(item => String(item.id) === String(id));

    localStorage.setItem(
      "ml_products",
      JSON.stringify(
        products.map(item =>
          String(item.id) === String(id)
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

    refreshDashboard();
  };

  const removeProduct = product => {
    const reason = window.prompt(
      `Enter the reason for removing "${product.name}" from the marketplace:`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      window.alert("A removal reason is required.");
      return;
    }

    const removalReason = reason.trim();
    const removedAt = new Date().toISOString();

    const updatedProducts = products.map(item =>
      String(item.id) === String(product.id)
        ? {
            ...item,
            removedFromMarketplace: true,
            marketplaceStatus: "REMOVED",
            removalReason,
            removedAt
          }
        : item
    );

    localStorage.setItem("ml_products", JSON.stringify(updatedProducts));

    const updatedFeatured = {
      ...featuredOverrides,
      [String(product.id)]: false
    };

    localStorage.setItem(
      "ml_featured_overrides",
      JSON.stringify(updatedFeatured)
    );

    const sellerEmail =
      product.sellerEmail ||
      users.find(user => user.shopId === product.shopId)?.email;

    if (sellerEmail) {
      addNotification({
        userEmail: sellerEmail,
        role: "seller",
        title: "Product removed from marketplace",
        message: `${product.name} has been removed from the marketplace by the administrator. Reason: ${removalReason}`,
        type: "warning",
        meta: {
          productId: product.id,
          removalReason
        }
      });
    }

    refreshDashboard();
  };

  const restoreProduct = product => {
    const confirmed = window.confirm(
      `Restore "${product.name}" to the marketplace?`
    );

    if (!confirmed) return;

    const updatedProducts = products.map(item =>
      String(item.id) === String(product.id)
        ? {
            ...item,
            removedFromMarketplace: false,
            marketplaceStatus: "ACTIVE",
            restoredAt: new Date().toISOString()
          }
        : item
    );

    localStorage.setItem("ml_products", JSON.stringify(updatedProducts));

    const sellerEmail =
      product.sellerEmail ||
      users.find(user => user.shopId === product.shopId)?.email;

    if (sellerEmail) {
      addNotification({
        userEmail: sellerEmail,
        role: "seller",
        title: "Product restored",
        message: `${product.name} has been restored by the administrator. Its marketplace visibility will depend on its approval, seller account status and available stock.`,
        type: "success",
        meta: { productId: product.id }
      });
    }

    refreshDashboard();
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
                    <span className={`status-pill ${(seller.status || "PENDING").toLowerCase()}`}>
                      {seller.status || "PENDING"}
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
                        onClick={() => updateUserStatus(seller.email, "SUSPENDED")}
                      >
                        Suspend
                      </button>
                    )}

                    {seller.status === "SUSPENDED" && (
                      <button
                        className="admin-btn-approve"
                        onClick={() => updateUserStatus(seller.email, "APPROVED")}
                      >
                        Reinstate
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

                const isRemoved = Boolean(
                  product.removedFromMarketplace ||
                  product.marketplaceStatus === "REMOVED"
                );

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