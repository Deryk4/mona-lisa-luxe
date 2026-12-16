import { useEffect, useState } from "react";
import DashboardSidebar from "../components/DashboardSidebar";
import NotificationsPanel from "../components/NotificationsPanel";
import { addNotification, readStore } from "../data/notifications";

const emptyForm = {
  name: "",
  price: "",
  category: "Hair",
  desc: "",
  stock: "",
  image: ""
};

const emptyStockForm = {
  action: "ADD",
  quantity: "",
  reason: "",
  customReason: ""
};

const adjustmentReasons = [
  "Restock",
  "Stall sale",
  "Damaged goods",
  "Other"
];

export default function SellerDashboard({ currentUser, onNavigate, theme, setTheme, onLogout }) {
  const [tab, setTab] = useState("overview");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [imageName, setImageName] = useState("");
  const [stockProductId, setStockProductId] = useState(null);
  const [stockForm, setStockForm] = useState(emptyStockForm);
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

  const refreshData = () => {
    window.dispatchEvent(new Event("ml-data-changed"));
    setRefreshKey(value => value + 1);
  };

  const stockOverrides = readStore("ml_stock_overrides", {});

  const myProducts = readStore("ml_products", [])
    .filter(product =>
      product.shopId === currentUser?.shopId ||
      product.shopId === currentUser?.email ||
      product.sellerEmail === currentUser?.email
    )
    .map(product => ({
      ...product,
      stock: Number(stockOverrides[product.id] ?? product.stock ?? 0)
    }));

  const myProductIds = myProducts.map(product => String(product.id));

  const inventoryAdjustments = readStore("ml_inventory_adjustments", [])
    .filter(adjustment =>
      myProductIds.includes(String(adjustment.productId))
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const myOrders = readStore("ml_orders", []).filter(order =>
    order.items?.some(item =>
      item.shopId === currentUser?.shopId ||
      item.shopId === currentUser?.email
    ) ||
    order.shopId === currentUser?.shopId ||
    order.shopId === currentUser?.email
  );

  const totalRevenue = myOrders
    .filter(order => order.status === "APPROVED")
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  if (!currentUser || currentUser.role !== "seller") {
    return (
      <div className="dashboard-access">
        <h2>Seller access required</h2>
        <button onClick={() => onNavigate("login")}>Go to login</button>
      </div>
    );
  }

  if (["PENDING", "REJECTED", "SUSPENDED"].includes(currentUser.status)) {
    const statusMessages = {
      PENDING: {
        title: "Your shop is awaiting approval",
        message: `Hi ${currentUser.name}, the administrator is reviewing ${currentUser.shopName}.`
      },
      REJECTED: {
        title: "Shop application not approved",
        message: "Please contact the administrator if you need help with your application."
      },
      SUSPENDED: {
        title: "Your seller account is suspended",
        message: "Your shop is currently suspended. Contact the administrator for more information."
      }
    };

    return (
      <div className="seller-page seller-status-page">
        <p className="eyebrow">SELLER ACCOUNT</p>
        <h1>{statusMessages[currentUser.status].title}</h1>
        <p className="sub-text">{statusMessages[currentUser.status].message}</p>
        <button className="seller-btn" onClick={() => onNavigate("home")}>
          Browse marketplace
        </button>
        <NotificationsPanel currentUser={currentUser} />
      </div>
    );
  }

  const handleImage = event => {
    const file = event.target.files?.[0];

    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Choose an image file.");
    if (file.size > 2 * 1024 * 1024) return alert("Choose an image smaller than 2MB.");

    const reader = new FileReader();

    reader.onload = () => {
      setForm(value => ({ ...value, image: reader.result }));
      setImageName(file.name);
    };

    reader.readAsDataURL(file);
  };

  const handleAdd = () => {
    if (
      !form.name.trim() ||
      !form.price ||
      Number(form.price) <= 0 ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 1 ||
      !form.image
    ) {
      return alert("Enter product details, stock and upload a product image.");
    }

    if (
      currentUser.categories?.length &&
      !currentUser.categories.includes(form.category)
    ) {
      return alert("This category is not included in your approved shop profile.");
    }

    const all = readStore("ml_products", []);

    const product = {
      id: `product-${Date.now()}`,
      name: form.name.trim(),
      price: Number(form.price),
      category: form.category,
      desc: form.desc.trim(),
      stock: Number(form.stock),
      image: form.image,
      gallery: [form.image],
      shop: currentUser.shopName,
      shopId: currentUser.shopId || currentUser.email,
      sellerEmail: currentUser.email,
      location: currentUser.location || "Moi",
      status: "PENDING",
      featured: false
    };

    localStorage.setItem("ml_products", JSON.stringify([...all, product]));

    addNotification({
      userEmail: "admin@market.com",
      role: "admin",
      title: "Product awaiting review",
      message: `${currentUser.shopName} submitted ${product.name} for marketplace approval.`,
      type: "approval"
    });

    setForm(emptyForm);
    setImageName("");
    setShowForm(false);
    refreshData();
  };

  const openStockForm = product => {
    setStockProductId(product.id);
    setStockForm(emptyStockForm);
  };

  const closeStockForm = () => {
    setStockProductId(null);
    setStockForm(emptyStockForm);
  };

  const handleStockAdjustment = product => {
    const quantity = Number(stockForm.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return alert("Enter a valid quantity of at least one unit.");
    }

    if (!stockForm.reason) {
      return alert("Select a reason for this stock adjustment.");
    }

    if (stockForm.reason === "Other" && !stockForm.customReason.trim()) {
      return alert("Please explain the reason for this adjustment.");
    }

    const allProducts = readStore("ml_products", []);
    const existingProduct = allProducts.find(
      item => String(item.id) === String(product.id)
    );

    if (!existingProduct) {
      return alert("This product could not be found.");
    }

    const currentOverrides = readStore("ml_stock_overrides", {});
    const currentStock = Number(
      currentOverrides[product.id] ?? existingProduct.stock ?? 0
    );

    const isAdding = stockForm.action === "ADD";

    if (!isAdding && quantity > currentStock) {
      return alert(`You only have ${currentStock} unit(s) available.`);
    }

    const newStock = isAdding
      ? currentStock + quantity
      : currentStock - quantity;

    const reason = stockForm.reason === "Other"
      ? stockForm.customReason.trim()
      : stockForm.reason;

    const updatedOverrides = {
      ...currentOverrides,
      [product.id]: newStock
    };

    localStorage.setItem(
      "ml_stock_overrides",
      JSON.stringify(updatedOverrides)
    );

    const updatedProducts = allProducts.map(item =>
      String(item.id) === String(product.id)
        ? { ...item, stock: newStock }
        : item
    );

    localStorage.setItem(
      "ml_products",
      JSON.stringify(updatedProducts)
    );

    const adjustment = {
      id: `adjustment-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      sellerEmail: currentUser.email,
      shopId: currentUser.shopId || currentUser.email,
      action: stockForm.action,
      quantity,
      reason,
      previousStock: currentStock,
      newStock,
      createdAt: new Date().toISOString()
    };

    const allAdjustments = readStore("ml_inventory_adjustments", []);

    localStorage.setItem(
      "ml_inventory_adjustments",
      JSON.stringify([...allAdjustments, adjustment])
    );

    closeStockForm();
    refreshData();
  };

  const updateOrder = (order, status) => {
    if (order.status === "APPROVED" || order.status === "REJECTED") {
      return;
    }

    const units = Number(
      order.quantity || order.items?.[0]?.quantity || 1
    );

    const productId = order.productId || order.items?.[0]?.productId;

    if (!Number.isInteger(units) || units < 1) {
      alert("This order has an invalid quantity.");
      return;
    }

    const allProducts = readStore("ml_products", []);
    const product = allProducts.find(
      item => String(item.id) === String(productId)
    );

    if (status === "APPROVED") {
      if (!product) {
        alert("The product associated with this order could not be found. Stock was not changed.");
        return;
      }

      const stock = readStore("ml_stock_overrides", {});
      const currentStock = Number(stock[productId] ?? product.stock ?? 0);

      if (currentStock < units) {
        alert(`Insufficient stock. Only ${currentStock} unit(s) remain available.`);
        return;
      }

      const remainingStock = currentStock - units;

      const updatedStock = {
        ...stock,
        [productId]: remainingStock
      };

      localStorage.setItem(
        "ml_stock_overrides",
        JSON.stringify(updatedStock)
      );

      const updatedProducts = allProducts.map(item =>
        String(item.id) === String(productId)
          ? { ...item, stock: remainingStock }
          : item
      );

      localStorage.setItem(
        "ml_products",
        JSON.stringify(updatedProducts)
      );
    }

    const reviewedAt = new Date().toISOString();

    const updatedOrders = readStore("ml_orders", []).map(item =>
      item.id === order.id
        ? {
            ...item,
            status,
            reviewedAt,
            ...(status === "APPROVED" ? { stockDeducted: true } : {})
          }
        : item
    );

    localStorage.setItem("ml_orders", JSON.stringify(updatedOrders));

    const updatedBookings = readStore("ml_bookings", []).map(item =>
      item.id === order.id
        ? {
            ...item,
            status,
            reviewedAt,
            ...(status === "APPROVED" ? { stockDeducted: true } : {})
          }
        : item
    );

    localStorage.setItem("ml_bookings", JSON.stringify(updatedBookings));

    const pickup = order.pickupTime
      ? new Date(order.pickupTime).toLocaleString("en-KE", {
          dateStyle: "medium",
          timeStyle: "short"
        })
      : "the agreed time";

    const productName = order.product || order.items?.[0]?.name || "your item";

    addNotification({
      userEmail: order.customer,
      role: "customer",
      title: status === "APPROVED" ? "Your booking is approved" : "Booking declined",
      message: status === "APPROVED"
        ? `${currentUser.shopName} approved ${units} unit(s) of ${productName}. Your requested pickup time is ${pickup}. Order total: KSh ${Number(order.total || 0).toLocaleString("en-KE")}.`
        : `${currentUser.shopName} declined your request for ${productName}. Please contact the seller if you need more information.`,
      type: status === "APPROVED" ? "success" : "warning",
      meta: {
        orderId: order.id,
        product: productName,
        units,
        pickupTime: order.pickupTime,
        total: order.total
      }
    });

    refreshData();
  };

  const deleteProduct = id => {
    if (!confirm("Delete this product?")) return;

    localStorage.setItem(
      "ml_products",
      JSON.stringify(
        readStore("ml_products", []).filter(item => item.id !== id)
      )
    );

    refreshData();
  };

  return (
    <div className="dashboard-layout">
      <DashboardSidebar
        title="Seller studio"
        active={tab}
        onSelect={id => {
          setTab(id === "add-product" ? "products" : id);
          if (id === "add-product") setShowForm(true);
        }}
        theme={theme}
        setTheme={setTheme}
        onLogout={onLogout}
        items={[
          { id: "overview", label: "Overview", icon: "⌂" },
          {
            id: "catalog",
            label: "Catalogue",
            icon: "▧",
            children: [
              { id: "products", label: "All products" },
              { id: "add-product", label: "Add a product" }
            ]
          },
          { id: "orders", label: "Orders", icon: "▤" },
          { id: "notifications", label: "Notifications", icon: "◉" }
        ]}
      />

      <main className="dashboard-main seller-dashboard">
        <div className="dashboard-title-row">
          <div>
            <p className="eyebrow">SELLER WORKSPACE</p>
            <h1>{currentUser.shopName}</h1>
            <p className="sub-text">
              Welcome back, {currentUser.name} · {currentUser.location}
            </p>
          </div>

          <button
            className="seller-btn-outline"
            onClick={() => onNavigate(`shop/${currentUser.shopId}`)}
          >
            View marketplace shop
          </button>
        </div>

        {tab === "overview" && (
          <>
            <div className="seller-stats">
              <div className="seller-stat-card">
                <h2>{myProducts.length}</h2>
                <p>Products</p>
              </div>

              <div className="seller-stat-card">
                <h2>{myOrders.length}</h2>
                <p>Orders</p>
              </div>

              <div className="seller-stat-card">
                <h2>KSh {totalRevenue.toLocaleString("en-KE")}</h2>
                <p>Approved order value</p>
              </div>

              <div className="seller-stat-card">
                <h2>
                  {myProducts.reduce((sum, item) => sum + Number(item.stock || 0), 0)}
                </h2>
                <p>Units in stock</p>
              </div>
            </div>

            <NotificationsPanel currentUser={currentUser} />

            <section className="dashboard-content-card">
              <h2>Recent orders</h2>

              {myOrders.slice(0, 3).map(order => (
                <div className="compact-order" key={order.id}>
                  <b>{order.product || order.items?.[0]?.name}</b>
                  <span>{order.customerName} · {order.status}</span>
                </div>
              ))}

              {myOrders.length === 0 && (
                <p className="sub-text">New customer orders will appear here.</p>
              )}
            </section>
          </>
        )}

        {tab === "products" && (
          <>
            <section className="dashboard-content-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR CATALOGUE</p>
                  <h2>My products ({myProducts.length})</h2>
                </div>

                <button
                  className="seller-btn"
                  onClick={() => setShowForm(value => !value)}
                >
                  {showForm ? "Close form" : "Add product"}
                </button>
              </div>

              {showForm && (
                <div className="seller-card product-form">
                  <h3>Product information</h3>

                  <label>
                    Product name
                    <input
                      className="seller-input"
                      value={form.name}
                      onChange={event => setForm({ ...form, name: event.target.value })}
                    />
                  </label>

                  <div className="form-grid-two">
                    <label>
                      Price (KSh)
                      <input
                        className="seller-input"
                        type="number"
                        min="1"
                        value={form.price}
                        onChange={event => setForm({ ...form, price: event.target.value })}
                      />
                    </label>

                    <label>
                      Available units
                      <input
                        className="seller-input"
                        type="number"
                        min="1"
                        step="1"
                        value={form.stock}
                        onChange={event => setForm({ ...form, stock: event.target.value })}
                      />
                    </label>
                  </div>

                  <label>
                    Category
                    <select
                      className="seller-select"
                      value={form.category}
                      onChange={event => setForm({ ...form, category: event.target.value })}
                    >
                      {["Hair", "Nails", "Crochet", "Wear", "Mirrors", "Beauty"].map(item => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Product description
                    <textarea
                      className="seller-textarea"
                      value={form.desc}
                      onChange={event => setForm({ ...form, desc: event.target.value })}
                    />
                  </label>

                  <label className="upload-control">
                    Product image
                    <input type="file" accept="image/*" onChange={handleImage} />
                    <span>{imageName || "Choose an image (maximum 2MB)"}</span>
                  </label>

                  {form.image && (
                    <img
                      className="product-upload-preview"
                      src={form.image}
                      alt="Product preview"
                    />
                  )}

                  <button className="seller-btn-green" onClick={handleAdd}>
                    Submit product for approval
                  </button>

                  <p className="form-hint">
                    Approved products appear directly on the public marketplace.
                  </p>
                </div>
              )}

              {myProducts.length === 0 ? (
                <p className="sub-text">You have not listed any products yet.</p>
              ) : (
                myProducts.map(product => {
                  const isRemoved = Boolean(
                    product.removedFromMarketplace ||
                    product.marketplaceStatus === "REMOVED"
                  );

                  const isAdjusting = String(stockProductId) === String(product.id);

                  return (
                    <div className="seller-product-row" key={product.id}>
                      <div>
                        <img src={product.image} alt={product.name} />

                        <div>
                          <b>{product.name}</b>

                          <p className="sub-text">
                            KSh {Number(product.price).toLocaleString("en-KE")} · {product.category}
                          </p>

                          <p className="sub-text">
                            Available stock: <strong>{product.stock} units</strong>
                          </p>

                          <span className={`status-pill ${product.status?.toLowerCase()}`}>
                            {product.status || "APPROVED"}
                          </span>

                          {isRemoved && (
                            <div className="product-removal-notice">
                              <span className="status-pill rejected">
                                REMOVED FROM MARKETPLACE
                              </span>

                              <p className="sub-text">
                                <strong>Administrator's reason:</strong>{" "}
                                {product.removalReason || "No reason provided."}
                              </p>

                              {product.removedAt && (
                                <p className="sub-text">
                                  Removed on: {new Date(product.removedAt).toLocaleDateString("en-KE")}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="seller-product-actions">
                        <button
                          className="seller-btn-outline"
                          onClick={() => isAdjusting ? closeStockForm() : openStockForm(product)}
                        >
                          {isAdjusting ? "Close" : "Adjust stock"}
                        </button>

                        <button
                          className="seller-btn-red"
                          onClick={() => deleteProduct(product.id)}
                        >
                          Delete
                        </button>
                      </div>

                      {isAdjusting && (
                        <div className="seller-card stock-adjustment-form">
                          <h3>Adjust {product.name} stock</h3>

                          <p className="sub-text">
                            Current available stock: <strong>{product.stock} units</strong>
                          </p>

                          <label>
                            Adjustment type
                            <select
                              className="seller-select"
                              value={stockForm.action}
                              onChange={event => setStockForm({
                                ...stockForm,
                                action: event.target.value
                              })}
                            >
                              <option value="ADD">Add units</option>
                              <option value="REMOVE">Decrease units</option>
                            </select>
                          </label>

                          <label>
                            Number of units
                            <input
                              className="seller-input"
                              type="number"
                              min="1"
                              step="1"
                              value={stockForm.quantity}
                              onChange={event => setStockForm({
                                ...stockForm,
                                quantity: event.target.value
                              })}
                              placeholder="Enter quantity"
                            />
                          </label>

                          <label>
                            Reason for adjustment
                            <select
                              className="seller-select"
                              value={stockForm.reason}
                              onChange={event => setStockForm({
                                ...stockForm,
                                reason: event.target.value,
                                customReason: ""
                              })}
                            >
                              <option value="">Select a reason</option>
                              {adjustmentReasons.map(reason => (
                                <option key={reason} value={reason}>
                                  {reason}
                                </option>
                              ))}
                            </select>
                          </label>

                          {stockForm.reason === "Other" && (
                            <label>
                              Explain the reason
                              <textarea
                                className="seller-textarea"
                                value={stockForm.customReason}
                                onChange={event => setStockForm({
                                  ...stockForm,
                                  customReason: event.target.value
                                })}
                                placeholder="Enter the reason for this adjustment"
                              />
                            </label>
                          )}

                          <div className="order-actions">
                            <button
                              className="seller-btn-green"
                              onClick={() => handleStockAdjustment(product)}
                            >
                              Save stock adjustment
                            </button>

                            <button
                              className="seller-btn-outline"
                              onClick={closeStockForm}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </section>

            <section className="dashboard-content-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">INVENTORY RECORDS</p>
                  <h2>Stock adjustment history</h2>
                </div>
                <span className="status-pill approved">
                  {inventoryAdjustments.length} records
                </span>
              </div>

              {inventoryAdjustments.length === 0 ? (
                <p className="sub-text">
                  Your stock adjustments will appear here.
                </p>
              ) : (
                <div className="inventory-history-list">
                  {inventoryAdjustments.map(adjustment => (
                    <article className="seller-order-card" key={adjustment.id}>
                      <div className="order-card-heading">
                        <div>
                          <h3>{adjustment.productName}</h3>
                          <span className={`status-pill ${adjustment.action === "ADD" ? "approved" : "rejected"}`}>
                            {adjustment.action === "ADD" ? "STOCK ADDED" : "STOCK REMOVED"}
                          </span>
                        </div>

                        <strong>
                          {adjustment.action === "ADD" ? "+" : "-"}
                          {adjustment.quantity} units
                        </strong>
                      </div>

                      <div className="order-detail-grid">
                        <span>
                          Reason
                          <strong>{adjustment.reason}</strong>
                        </span>

                        <span>
                          Previous stock
                          <strong>{adjustment.previousStock} units</strong>
                        </span>

                        <span>
                          New stock
                          <strong>{adjustment.newStock} units</strong>
                        </span>

                        <span>
                          Date
                          <strong>
                            {new Date(adjustment.createdAt).toLocaleString("en-KE")}
                          </strong>
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {tab === "orders" && (
          <section className="dashboard-content-card">
            <p className="eyebrow">CUSTOMER REQUESTS</p>
            <h2>Orders ({myOrders.length})</h2>

            {myOrders.length === 0 ? (
              <p className="sub-text">You have no customer orders yet.</p>
            ) : (
              myOrders.map(order => (
                <article className="seller-order-card" key={order.id}>
                  <div className="order-card-heading">
                    <div>
                      <span className={`status-pill ${order.status?.toLowerCase()}`}>
                        {order.status || "PENDING"}
                      </span>
                      <h3>{order.product || order.items?.[0]?.name}</h3>
                    </div>

                    <b>KSh {Number(order.total || 0).toLocaleString("en-KE")}</b>
                  </div>

                  <div className="order-detail-grid">
                    <span>
                      Customer
                      <strong>{order.customerName}</strong>
                    </span>

                    <span>
                      Units
                      <strong>{order.quantity || order.items?.[0]?.quantity || 1}</strong>
                    </span>

                    <span>
                      Pickup requested
                      <strong>
                        {order.pickupTime
                          ? new Date(order.pickupTime).toLocaleString("en-KE")
                          : "Not provided"}
                      </strong>
                    </span>

                    <span>
                      Order date
                      <strong>{new Date(order.date).toLocaleDateString("en-KE")}</strong>
                    </span>
                  </div>

                  {(order.status === "PENDING" ||
                    order.status === "Received" ||
                    order.status === "New" ||
                    !order.status) && (
                    <div className="order-actions">
                      <button
                        className="admin-btn-approve"
                        onClick={() => updateOrder(order, "APPROVED")}
                      >
                        Approve booking
                      </button>

                      <button
                        className="admin-btn-reject"
                        onClick={() => updateOrder(order, "REJECTED")}
                      >
                        Reject booking
                      </button>
                    </div>
                  )}
                </article>
              ))
            )}
          </section>
        )}

        {tab === "notifications" && (
          <NotificationsPanel currentUser={currentUser} />
        )}
      </main>
    </div>
  );
}