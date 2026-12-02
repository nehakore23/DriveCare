import { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Mail, ShieldCheck } from "lucide-react";
import { api } from "./api";
import { IMAGES } from "./lib";
import { Brand, Card, useFeedback } from "./ui";

export default function Auth({ mode, setMode, onSuccess, onHome, afterAuth, onNavigate }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const resetToken = new URLSearchParams(window.location.search).get("token") || "";

  useEffect(() => {
    setError("");
    setMessage("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  }, [mode]);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const go = (nextMode) => {
    setMode(nextMode);
    if (onNavigate) onNavigate(nextMode);
  };

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (mode === "register") {
        if (!form.name.trim()) throw new Error("Please enter your full name.");
        if (form.password.length < 6) throw new Error("Password must be at least 6 characters.");
        await api("/api/auth/register", { method: "POST", body: form });
        const data = await api("/api/auth/login", { method: "POST", body: form });
        toast("Account created. Welcome to DriveCare.");
        onSuccess(data, afterAuth);
      } else if (mode === "forgot") {
        await api("/api/auth/forgot-password", {
          method: "POST",
          body: { email: form.email },
        });
        setMessage("If this email is registered, a password reset link has been sent.");
        toast("Password reset email sent.");
      } else if (mode === "reset") {
        if (!resetToken) throw new Error("Invalid or missing reset link.");
        if (form.password.length < 6) throw new Error("Password must be at least 6 characters.");
        if (form.password !== form.confirmPassword) throw new Error("Passwords do not match.");

        await api("/api/auth/reset-password", {
          method: "POST",
          body: { token: resetToken, password: form.password },
        });
        toast("Password reset successfully. Please sign in.");
        go("login");
      } else {
        const path = mode === "mechanic" ? "/api/auth/mechanic/login" : "/api/auth/login";
        onSuccess(await api(path, { method: "POST", body: form }), afterAuth);
        toast("Signed in successfully.");
      }
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  const isForgot = mode === "forgot";
  const isReset = mode === "reset";

  return (
    <main className="auth-page">
      <div className="auth-copy">
        <Brand onClick={onHome} />
        <p className="eyebrow">SMART VEHICLE SERVICE PLATFORM</p>
        <h1>Care for every<br /><em>kilometre.</em></h1>
        <p>Book a service, assign skilled mechanics, track every repair and keep service history in one place.</p>
        <div className="auth-trust">
          <span><ShieldCheck size={14} /> Verified workshops</span>
          <span>Live job updates</span>
          <span>Transparent pricing</span>
        </div>
      </div>

      <Card className="auth-card">
        {!isForgot && !isReset && (
          <div className="auth-tabs">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => go("login")}>Sign in</button>
            <button type="button" className={mode === "register" ? "active" : ""} onClick={() => go("register")}>Register</button>
            <button type="button" className={mode === "mechanic" ? "active" : ""} onClick={() => go("mechanic")}>Mechanic</button>
          </div>
        )}

        {isForgot ? (
          <div className="auth-special-head">
            <div className="auth-icon"><Mail size={22} /></div>
            <h2>Forgot your password?</h2>
            <p className="subtext">Enter your registered email address and we’ll send you a secure password reset link.</p>
          </div>
        ) : isReset ? (
          <div className="auth-special-head">
            <div className="auth-icon"><ShieldCheck size={22} /></div>
            <h2>Create a new password</h2>
            <p className="subtext">Choose a new password for your DriveCare account.</p>
          </div>
        ) : (
          <>
            <h2>{mode === "register" ? "Create your account" : mode === "mechanic" ? "Mechanic sign in" : "Welcome back"}</h2>
            <p className="subtext">{mode === "register" ? "Register as a customer to start booking services." : "Use your registered DriveCare account."}</p>
          </>
        )}

        {message && <p className="form-success">{message}</p>}

        <form onSubmit={submit}>
          {mode === "register" && (
            <>
              <label>Full name<input name="name" value={form.name} onChange={change} required autoComplete="name" /></label>
              <label>Phone number<input name="phone" value={form.phone} onChange={change} autoComplete="tel" /></label>
            </>
          )}

          {!isReset && (
            <label>
              Email address
              <input name="email" type="email" value={form.email} onChange={change} required autoComplete="email" />
            </label>
          )}

          {!isForgot && (
            <>
              <label>
                Password
                <div className="password-wrap">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={change}
                    minLength="6"
                    required
                    autoComplete={isReset ? "new-password" : "current-password"}
                  />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              {isReset && (
                <label>
                  Confirm password
                  <div className="password-wrap">
                    <input
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={change}
                      minLength="6"
                      required
                      autoComplete="new-password"
                    />
                    <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? "Hide password" : "Show password"}>
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </label>
              )}
            </>
          )}

          {error && <p className="form-error">{error}</p>}

          <button className="primary wide auth-submit" disabled={loading} type="submit">
            {loading ? "Please wait…" : isForgot ? "Send reset link" : isReset ? "Reset password" : mode === "register" ? "Create customer account" : "Sign in securely"}
          </button>
        </form>

        {mode === "login" && (
          <button type="button" className="forgot-link" onClick={() => go("forgot")}>Forgot password?</button>
        )}

        {(isForgot || isReset) ? (
          <button type="button" className="link-button auth-back" onClick={() => go("login")}>
            <ArrowLeft size={15} /> Back to sign in
          </button>
        ) : (
          <button type="button" className="link-button auth-back" onClick={onHome}>Back to homepage</button>
        )}
      </Card>

      <div className="auth-photo" style={{ backgroundImage: `url(${IMAGES.mechanic})` }} aria-hidden="true" />
    </main>
  );
}
