import { products, shops } from "../data/Products";
import ProductCard from "../components/ProductCard";

export default function ShopPage({ shopId, onBack, onProductClick }) {
  const sellerShops = JSON.parse(localStorage.getItem("ml_seller_shops") || "[]");
  const shop = [...shops, ...sellerShops].find(item => String(item.id) === String(shopId));
  if (!shop) return <main className="content-section empty-state"><h2>Shop not found</h2><button onClick={onBack}>Return to marketplace</button></main>;
  const sellerProducts = [...JSON.parse(localStorage.getItem("ml_products") || "[]"), ...JSON.parse(localStorage.getItem("ml_seller_products") || "[]")];
  const shopProducts = [...products, ...sellerProducts].filter(item => String(item.shopId) === String(shopId) && item.stock > 0 && (item.status || "APPROVED") === "APPROVED");
  return <main className="shop-page"><button className="text-button" onClick={onBack}>Back to marketplace</button><section className="shop-profile"><div className="shop-cover"><img src={shop.cover || "/hero.png"} alt="" /></div><div><p className="eyebrow">CAMPUS SELLER</p><h1>{shop.name}</h1><p>{shop.owner} · {shop.location}</p><p>Categories: {shop.categories?.join(", ") || "Various"}</p><p>Contact: {shop.phone}</p></div></section><div className="section-heading"><h2>Shop collection</h2><span>{shopProducts.length} products</span></div>{shopProducts.length ? <div className="product-grid">{shopProducts.map(product => <ProductCard key={product.id} product={product} onClick={onProductClick} />)}</div> : <div className="empty-state">This shop has no available products at the moment.</div>}</main>;
}
