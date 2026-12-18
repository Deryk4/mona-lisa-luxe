import { useState } from "react";
import { apiRequest } from "../api/client";

export default function Login({ onBack, onLogin, onNavigate }) {
    const [identity, setIdentity] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await apiRequest("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email: identity.trim().toLowerCase(),
                    password
                })
            });

            const user = {
                id: response.user.id,
                name: response.user.fullName,
                fullName: response.user.fullName,
                email: response.user.email,
                phone: response.user.phone,
                role: response.user.role.toLowerCase(),
                status: response.user.accountStatus,
                accountStatus: response.user.accountStatus
            };

            onLogin(user, response.accessToken);
        } catch (error) {
            setError(error.message || "The login details you entered are incorrect.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-layout">
            <section className="auth-aside">
                <p className="eyebrow">WELCOME BACK</p>
                <h1>Your next favourite find is waiting.</h1>
                <p>Sign in to discover independent campus sellers, explore their collections and place an order.</p>
            </section>

            <section className="auth-card">
                <p className="eyebrow">MEMBER ACCESS</p>
                <h2>Log in</h2>
                <p className="form-intro">Use your registered email address and password.</p>

                <form onSubmit={handleLogin}>
                    <label>
                        Email address
                        <input
                            type="email"
                            autoComplete="username"
                            value={identity}
                            onChange={e => setIdentity(e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Password
                        <input
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </label>

                    {error && <p className="error" role="alert">{error}</p>}

                    <button type="submit" className="primary-btn" disabled={loading}>
                        {loading ? "Logging in..." : "Log in to your account"}
                    </button>
                </form>

                <p className="auth-switch">
                    New to Mona Lisa Luxe?{" "}
                    <button onClick={() => onNavigate("signup")}>Create an account</button>
                </p>

                <button className="text-button" onClick={onBack}>Back to marketplace</button>
            </section>
        </main>
    );
}