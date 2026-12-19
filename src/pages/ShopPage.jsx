import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { getMarketplaceProducts } from "../api/products";
import ProductCard from "../components/ProductCard";

export default function ShopPage({ shopId, onBack, onProductClick }) {
  const [shop, setShop] = useState(null);
  const [shopProducts, setShopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setShop(null);
    setShopProducts([]);

    Promise.all([
      apiRequest(`/api/shops/${encodeURIComponent(shopId)}`),
      getMarketplaceProducts()
    ])
      .then(([profile, products]) => {
        if (!active) return;

        setShop(profile);
        setShopProducts(products.filter(product =>
          String(product.sellerId) === String(shopId) &&
          product.status === "APPROVED" &&
          !product.removed &&
          Number(product.stock) > 0
        ));
      })
      .catch(() => {
        if (active) setError("Could not load this shop. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [shopId]);

  if (loading) {
    return <main className="content-section empty-state">Loading shop...</main>;
  }

  if (error || !shop) {
    return (
      <main className="content-section empty-state">
        <h2>{error || "Shop not found"}</h2>
        <button onClick={onBack}>Return to marketplace</button>
      </main>
    );
  }

  return (
    <main className="shop-page">
      <button className="text-button" onClick={onBack}>
        Back to marketplace
      </button>

      <section className="shop-profile">
        <div className="shop-cover">
          <img src="/hero.png" alt="" />
        </div>
        <div>
          <p className="eyebrow">CAMPUS SELLER</p>
          <h1>{shop.shopName}</h1>
          <p>{shop.sellerName} | {shop.pickupLocation}</p>
          <p>Categories: {shop.categories?.join(", ") || "Various"}</p>
        </div>
      </section>

      <div className="section-heading">
        <h2>Shop collection</h2>
        <span>{shopProducts.length} products</span>
      </div>

      {shopProducts.length ? (
        <div className="product-grid">
          {shopProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onClick={onProductClick}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          This shop has no available products at the moment.
        </div>
      )}
    </main>
  );
}