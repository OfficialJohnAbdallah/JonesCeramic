import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import "./Login.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  /*
   * If the user already has a valid httpOnly session token, they must
   * never be allowed to stay on the login page — whether they arrived
   * here via the browser back arrow or by typing the URL manually.
   */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        await api.get("/admin/me");
        navigate("/items", { replace: true });
      } catch (err) {
        // No valid session — stay on the login page.
      }
    };

    checkAuth();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.post("admin/login", { username, password });
      navigate("/items", { replace: true });
    } catch (err) {
      setError("Invalid username or password. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login__card">
        <div className="login__header">
          <h1 className="login__title">Jones Ceramic Admin</h1>
          <p className="login__subtitle">Sign in to your admin account</p>
        </div>

        <form className="login__form" onSubmit={handleSubmit}>
          <div className="login__field">
            <label htmlFor="username" className="login__label">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              className="login__input"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="login__field">
            <label htmlFor="password" className="login__label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="login__input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          {error && <p className="login__error">{error}</p>}

          <button
            type="submit"
            className="login__btn"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="login__note">
          Demo login page — calls a fake <code>/login</code> API for now.
        </p>
      </div>
    </div>
  );
}
