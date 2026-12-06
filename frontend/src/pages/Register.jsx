import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserRound, Mail, LockKeyhole, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { isEmail, nameError } from "../utils/validators";
import BrandLogo from "../components/common/BrandLogo";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    const nameIssue = nameError(form.name);
    if (nameIssue) nextErrors.name = nameIssue;
    if (!isEmail(form.email)) nextErrors.email = "Enter a valid email address";
    if (form.password.length < 8) nextErrors.password = "Password must be at least 8 characters";
    if (form.confirmPassword !== form.password) nextErrors.confirmPassword = "Passwords do not match";
    setErrors(nextErrors);
    setApiError("");
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setApiError(error.message || "Unable to create account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand"><BrandLogo className="brand-logo-auth" /><span>YUKTRA</span></div>
      <div className="auth-card register-card">
        <div className="auth-heading"><span className="eyebrow">JOIN THE COMMUNITY</span><h1>Create your account</h1><p>Meet developers and launch collaboration projects.</p></div>
        {apiError && <div className="form-error" role="alert">{apiError}</div>}
        <form onSubmit={submit}>
          <div className="field"><label htmlFor="name">Full name</label><div className="input-box"><UserRound size={18} /><input id="name" type="text" autoComplete="name" placeholder="Your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>{errors.name && <small className="field-error">{errors.name}</small>}</div>
          <div className="field"><label htmlFor="email">Email address</label><div className="input-box"><Mail size={18} /><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>{errors.email && <small className="field-error">{errors.email}</small>}</div>
          <div className="field"><label htmlFor="password">Password</label><div className="input-box"><LockKeyhole size={18} /><input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Minimum 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide passwords" : "Show passwords"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{errors.password && <small className="field-error">{errors.password}</small>}</div>
          <div className="field"><label htmlFor="confirmPassword">Confirm password</label><div className="input-box"><LockKeyhole size={18} /><input id="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Repeat password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} /></div>{errors.confirmPassword && <small className="field-error">{errors.confirmPassword}</small>}</div>
          <button type="submit" className="primary-btn" disabled={busy}>{busy ? "Creating account…" : "Create account"} <ArrowRight size={18} /></button>
        </form>
        <div className="auth-bottom">Already have an account? <Link to="/login">Sign in</Link></div>
      </div>
      <p className="auth-footer">© 2026 YUKTRA. Built for developers, by developers.</p>
    </div>
  );
}
