import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, LockKeyhole, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { isEmail } from "../utils/validators";
import BrandLogo from "../components/common/BrandLogo";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!isEmail(form.email)) nextErrors.email = "Enter a valid email address";
    if (!form.password) nextErrors.password = "Password is required";
    setErrors(nextErrors);
    setApiError("");
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (error) {
      setApiError(error.message || "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand"><BrandLogo className="brand-logo-auth" /><span>YUKTRA</span></div>
      <div className="auth-card">
        <div className="auth-heading"><span className="eyebrow">WELCOME BACK</span><h1>Sign in to YUKTRA</h1><p>Find collaborators and build your next project.</p></div>
        {apiError && <div className="form-error" role="alert">{apiError}</div>}
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <div className="input-box"><Mail size={18} /><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            {errors.email && <small className="field-error">{errors.email}</small>}
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="input-box"><LockKeyhole size={18} /><input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
            {errors.password && <small className="field-error">{errors.password}</small>}
          </div>
          <button type="submit" className="primary-btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <ArrowRight size={18} /></button>
        </form>
        <div className="auth-bottom">New to YUKTRA? <Link to="/register">Create account</Link></div>
      </div>
      <p className="auth-footer">© 2026 YUKTRA. Built for developers, by developers.</p>
    </div>
  );
}
