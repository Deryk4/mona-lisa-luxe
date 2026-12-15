import { useState } from "react";

export default function Login({ onBack, onLogin, onNavigate }) {
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const handleLogin = (event) => {
    event.preventDefault();
    setError("");
    const input = identity.trim().toLowerCase();
    const users = JSON.parse(localStorage.getItem("ml_users") || "[]");
    const user = users.find((item) => item.email?.trim().toLowerCase() === input || item.phone?.trim() === identity.trim() || item.username?.trim().toLowerCase() === input);
    if (!user || user.password !== password) { setError("The login details you entered are incorrect."); return; }
    if (user.status === "PENDING") { setError("Your seller account is awaiting administrator approval."); return; }
    if (user.status === "REJECTED") { setError("This account is not currently approved. Contact the administrator."); return; }
    onLogin(user);
  };
  return <main className="auth-layout"><section className="auth-aside"><p className="eyebrow">WELCOME BACK</p><h1>Your next favourite find is waiting.</h1><p>Sign in to discover independent campus sellers, explore their collections and place an order.</p></section><section className="auth-card"><p className="eyebrow">MEMBER ACCESS</p><h2>Log in</h2><p className="form-intro">Use your email address, phone number or seller username.</p><form onSubmit={handleLogin}><label>Email, phone or username<input autoComplete="username" value={identity} onChange={e => setIdentity(e.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>{error && <p className="error" role="alert">{error}</p>}<button type="submit" className="primary-btn">Log in to your account</button></form><p className="auth-switch">New to Mona Lisa Luxe? <button onClick={() => onNavigate("signup")}>Create an account</button></p><button className="text-button" onClick={onBack}>Back to marketplace</button></section></main>;
}
