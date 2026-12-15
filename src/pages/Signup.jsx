import { useState } from "react";
import { addNotification } from "../data/notifications";

const categoriesList = ["Hair", "Nails", "Crochet", "Wear", "Mirrors"];
const initialForm = { name: "", email: "", phone: "", username: "", location: "Moi", password: "", categories: [] };

export default function Signup({ onBack, onSignupSuccess }) {
  const [role, setRole] = useState("CUSTOMER");
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const update = (field, value) => setForm(current => ({ ...current, [field]: value }));
  const toggleCategory = (category) => update("categories", form.categories.includes(category) ? form.categories.filter(item => item !== category) : [...form.categories, category]);
  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    if (form.password.length < 8) return setError("Use a password with at least 8 characters.");
    if (role === "SELLER" && (!form.username.trim() || form.categories.length === 0)) return setError("Enter a shop username and select at least one category.");
    const users = JSON.parse(localStorage.getItem("ml_users") || "[]");
    if (users.some(user => user.email?.toLowerCase() === form.email.trim().toLowerCase())) return setError("An account already exists with this email address.");
    if (users.some(user => user.phone?.trim() === form.phone.trim())) return setError("An account already exists with this phone number.");
    if (role === "SELLER" && users.some(user => user.username?.toLowerCase() === form.username.trim().toLowerCase())) return setError("That shop username is already in use.");
    const shopId = role === "SELLER" ? `shop-${Date.now()}` : "";
    const user = { ...form, name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim(), username: form.username.trim(), role: role.toLowerCase(), status: role === "SELLER" ? "PENDING" : "ACTIVE", shopName: role === "SELLER" ? form.username.trim() : "", shopId };
    users.push(user);
    localStorage.setItem("ml_users", JSON.stringify(users));
    if (role === "SELLER") { localStorage.setItem("ml_seller_shops", JSON.stringify([...(JSON.parse(localStorage.getItem("ml_seller_shops") || "[]")), { id: shopId, name: user.shopName, owner: user.name, location: user.location, categories: user.categories, phone: user.phone, cover: "", avatar: "" }])); addNotification({ userEmail: "admin@market.com", role: "admin", title: "New seller application", message: `${user.name} submitted ${user.shopName} for seller approval.`, type: "approval" }); }
    setSuccess(true);
  };
  if (success) return <main className="auth-layout"><section className="auth-card success-card"><p className="eyebrow">REGISTRATION COMPLETE</p><h2>{role === "SELLER" ? "Your shop application is submitted" : "Welcome to Mona Lisa Luxe"}</h2><p>{role === "SELLER" ? "Your seller account is pending administrator approval. You can log in after it has been approved." : "Your customer account is ready. Log in to explore products and place orders."}</p><button className="primary-btn" onClick={onSignupSuccess}>Continue to log in</button><button className="text-button" onClick={onBack}>Back to marketplace</button></section></main>;
  return <main className="auth-layout"><section className="auth-aside"><p className="eyebrow">JOIN THE COMMUNITY</p><h1>Good finds. Great local businesses.</h1><p>Create a customer account to shop, or register your business and reach the campus community.</p></section><section className="auth-card"><p className="eyebrow">GET STARTED</p><h2>Create your account</h2><div className="role-toggle"><button type="button" className={role === "CUSTOMER" ? "active" : ""} onClick={() => setRole("CUSTOMER")}>Customer</button><button type="button" className={role === "SELLER" ? "active" : ""} onClick={() => setRole("SELLER")}>Retailer</button></div><form onSubmit={handleSubmit}><label>Full name<input value={form.name} onChange={e => update("name", e.target.value)} required /></label><label>Email address<input type="email" value={form.email} onChange={e => update("email", e.target.value)} required /></label><label>Phone number<input type="tel" value={form.phone} onChange={e => update("phone", e.target.value)} required /></label>{role === "SELLER" && <><label>Shop name / username<input value={form.username} onChange={e => update("username", e.target.value)} required /></label><fieldset><legend>What do you sell?</legend><div className="category-checks">{categoriesList.map(category => <label key={category} className="check-option"><input type="checkbox" checked={form.categories.includes(category)} onChange={() => toggleCategory(category)} />{category}</label>)}</div></fieldset></>}<label>Pickup location<select value={form.location} onChange={e => update("location", e.target.value)}><option>Moi</option><option>Kapseret</option><option>Chepkoilel</option><option>Kesses</option><option>Kaptebes</option><option>Kabarnet</option><option>Eldoret</option></select></label><label>Password<input type="password" autoComplete="new-password" minLength="8" value={form.password} onChange={e => update("password", e.target.value)} required /></label>{error && <p className="error" role="alert">{error}</p>}<button type="submit" className="primary-btn">Create account</button></form><p className="auth-switch">Already registered? <button onClick={onSignupSuccess}>Log in</button></p><button className="text-button" onClick={onBack}>Back to marketplace</button></section></main>;
}
