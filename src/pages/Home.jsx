import { useEffect, useState } from "react";
import { products } from "../data/Products";
import ProductCard from "../components/ProductCard";
import ProductDetails from "../components/ProductDetails";
import ShopPage from "./ShopPage";
import { addNotification } from "../data/notifications";
import heroImage from "../assets/hero1.png";

export default function Home({ currentUser, onNavigate }) {
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(() => {
    const pending = JSON.parse(
      localStorage.getItem("ml_selected_product") || "null"
    );

    if (pending) {
      localStorage.removeItem("ml_selected_product");
    }

    return pending;
  });

  const [viewShopId, setViewShopId] = useState(null);
  const [bookingMsg, setBookingMsg] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All locations");
  const [, setRefreshKey] = useState(0);

  useEffect(() => {
    const categoryHandler = event => {
      setCategory(event.detail);
    };

    const refreshHandler = () => {
      setRefreshKey(value => value + 1);
    };

    window.addEventListener("ml-category", categoryHandler);
    window.addEventListener("ml-data-changed", refreshHandler);
    window.addEventListener("storage", refreshHandler);

    return () => {
      window.removeEventListener("ml-category", categoryHandler);
      window.removeEventListener("ml-data-changed", refreshHandler);
      window.removeEventListener("storage", refreshHandler);
    };
  }, []);

  const stockOverrides = JSON.parse(
    localStorage.getItem("ml_stock_overrides") || "{}"
  );

  const featuredOverrides = JSON.parse(
    localStorage.getItem("ml_featured_overrides") || "{}"
  );

  const users = JSON.parse(
    localStorage.getItem("ml_users") || "[]"
  );

  const allProducts = [
    ...products,
    ...JSON.parse(localStorage.getItem("ml_products") || "[]"),
    ...JSON.parse(localStorage.getItem("ml_seller_products") || "[]")
  ]
    .filter((item, index, array) =>
      array.findIndex(
        other => String(other.id) === String(item.id)
      ) === index
    )
    .map(item => ({
      ...item,
      stock: stockOverrides[item.id] ?? item.stock,
      featured: Object.prototype.hasOwnProperty.call(
        featuredOverrides,
        String(item.id)
      )
        ? featuredOverrides[String(item.id)]
        : Boolean(item.featured)
    }));

  const available = allProducts.filter(item => {
    const productStatus = (item.status || "APPROVED").toUpperCase();

    const hasSellerReference = Boolean(
      item.sellerEmail || item.shopId
    );

    const seller = users.find(user =>
      user.role === "seller" &&
      (
        (item.sellerEmail &&
          user.email?.toLowerCase() === item.sellerEmail.toLowerCase()) ||
        (item.shopId &&
          String(user.shopId) === String(item.shopId))
      )
    );

    const sellerIsEligible = !hasSellerReference ||
      seller?.status === "APPROVED";

    const isRemoved =
      item.removedFromMarketplace === true ||
      (item.marketplaceStatus || "").toUpperCase() === "REMOVED" ||
      productStatus === "REMOVED";

    return (
      Number(item.stock) > 0 &&
      productStatus === "APPROVED" &&
      sellerIsEligible &&
      !isRemoved
    );
  });

  const filtered = available.filter(item =>
    (category === "All" || item.category === category) &&
    (location === "All locations" || item.location === location) &&
    `${item.name} ${item.shop} ${item.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const featured = available.filter(item => item.featured);

  const handleBook = (product, quantity, pickupTime) => {
    if (!currentUser) {
      setSelected(null);
      onNavigate("login");
      return;
    }

    if (currentUser.role !== "customer") {
      setBookingMsg("Only customer accounts can place orders.");
      return;
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1 ||
      Number(quantity) > Number(product.stock)
    ) {
      setBookingMsg(
        "The requested quantity is no longer available. Please refresh the listing and try again."
      );
      return;
    }

    const bookings = JSON.parse(
      localStorage.getItem("ml_bookings") || "[]"
    );

    const orderId = `order-${Date.now()}`;

    const order = {
      id: orderId,
      productId: product.id,
      product: product.name,
      price: product.price,
      shop: product.shop,
      shopId: product.shopId,
      customer: currentUser.email,
      customerName: currentUser.name,
      date: new Date().toISOString(),
      status: "PENDING",
      quantity: Number(quantity),
      pickupTime,
      total: product.price * Number(quantity)
    };

    bookings.push(order);

    localStorage.setItem(
      "ml_bookings",
      JSON.stringify(bookings)
    );

    const sellerOrders = JSON.parse(
      localStorage.getItem("ml_orders") || "[]"
    );

    sellerOrders.push({
      ...order,
      items: [
        {
          name: product.name,
          productId: product.id,
          shopId: product.shopId,
          price: product.price,
          quantity: Number(quantity)
        }
      ]
    });

    localStorage.setItem(
      "ml_orders",
      JSON.stringify(sellerOrders)
    );

    const seller = users.find(
      user =>
        user.shopId === product.shopId ||
        user.email === product.sellerEmail
    );

    addNotification({
      userEmail: seller?.email,
      role: "seller",
      title: "New order request",
      message: `${currentUser.name} placed an order for ${quantity} unit(s) of ${product.name}. Requested pickup: ${new Date(
        pickupTime
      ).toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short"
      })}. Order total: KSh ${(product.price * quantity).toLocaleString("en-KE")}.`,
      type: "order",
      meta: {
        orderId,
        productId: product.id,
        product: product.name,
        customerName: currentUser.name,
        units: Number(quantity),
        pickupTime,
        total: product.price * Number(quantity)
      }
    });

    addNotification({
      userEmail: "admin@market.com",
      role: "admin",
      title: "New marketplace order",
      message: `${currentUser.name} placed an order request for ${product.name}.`,
      type: "order",
      meta: { orderId }
    });

    window.dispatchEvent(new Event("ml-data-changed"));

    setSelected(null);

    setBookingMsg(
      `Your order request for ${product.name} has been sent. You can track it in My bookings.`
    );
  };

  if (viewShopId) {
    return (
      <>
        <ShopPage
          shopId={viewShopId}
          onBack={() => setViewShopId(null)}
          onProductClick={setSelected}
        />

        <ProductDetails
          product={selected}
          currentUser={currentUser}
          onClose={() => setSelected(null)}
          onViewShop={setViewShopId}
          onBook={handleBook}
          onNavigate={onNavigate}
        />
      </>
    );
  }

  return (
    <main className="marketplace">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">THE UNIVERSITY MARKETPLACE</p>

          <h1>
            Discover your <em>next</em> favourite thing.
          </h1>

          <p>
            Shop beauty, fashion and handmade finds from independent campus retailers.
          </p>

          <div className="hero-actions">
            <a href="#catalogue" className="primary-link">
              Explore the collection
            </a>

            <button onClick={() => onNavigate("signup")}>
              Become a seller
            </button>
          </div>

          <div className="hero-proof">
            <span>
              <b>{available.length}+</b> products to discover
            </span>

            <span>
              <b>Local</b> campus sellers
            </span>
          </div>
        </div>

        <div className="hero-image">
          <img src={heroImage} alt="Luxury beauty product collection" />

          <div className="hero-caption">
            <span>THE EDIT</span>
            <b>Everyday, elevated.</b>
          </div>
        </div>
      </section>

      {bookingMsg && (
        <div className="notice" role="status">
          {bookingMsg}

          <button onClick={() => setBookingMsg("")}>
            Dismiss
          </button>
        </div>
      )}

      {featured.length > 0 && (
        <section className="content-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">HAND-PICKED FOR YOU</p>
              <h2>Featured finds</h2>
            </div>

            <span>Selected pieces from our sellers</span>
          </div>

          <div className="product-grid">
            {featured.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={setSelected}
              />
            ))}
          </div>
        </section>
      )}

      <section className="content-section" id="catalogue">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE MARKETPLACE</p>
            <h2>Explore the collection</h2>
          </div>

          <span>{filtered.length} available items</span>
        </div>

        <div className="catalogue-tools">
          <input
            aria-label="Search products"
            placeholder="Search products, shops or categories"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <select
            aria-label="Filter by location"
            value={location}
            onChange={event => setLocation(event.target.value)}
          >
            <option>All locations</option>

            {[...new Set(
              available.map(item => item.location).filter(Boolean)
            )].map(place => (
              <option key={place}>{place}</option>
            ))}
          </select>
        </div>

        <div className="filters">
          {["All", "Hair", "Nails", "Crochet", "Wear", "Mirrors"].map(item => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={category === item ? "active" : ""}
            >
              {item}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <div className="product-grid">
            {filtered.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={setSelected}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No products found</h3>

            <p>
              Try another search term or clear your filters.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setCategory("All");
                setLocation("All locations");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="seller-cta">
        <div>
          <p className="eyebrow">SELL WITH US</p>

          <h2>Have something worth sharing?</h2>

          <p>
            Bring your products to a community that values local creativity and independent businesses.
          </p>
        </div>

        <button onClick={() => onNavigate("signup")}>
          Open your seller account
        </button>
      </section>

      {selected && (
        <ProductDetails
          product={selected}
          currentUser={currentUser}
          onClose={() => setSelected(null)}
          onViewShop={id => {
            setSelected(null);
            setViewShopId(id);
          }}
          onBook={handleBook}
          onNavigate={onNavigate}
        />
      )}
    </main>
  );
}