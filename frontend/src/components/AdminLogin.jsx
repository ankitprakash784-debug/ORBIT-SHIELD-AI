
import { useState } from "react";
import {
  Orbit,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import "./AdminLogin.css";


function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  

 




function handleSubmit(event) {
  event.preventDefault();

  if (isLoading) return;

  if (!email.trim() || !password) {
    setMessage("Please enter your admin email and password.");
    return;
  }

  setMessage("");
  setIsLoading(true);

  window.setTimeout(() => {
    if (typeof onLogin === "function") {
      onLogin();
    }
  }, 3000);
}





  return (
  <>
    <main className="admin-login-page">
      <div className="login-top-label">
        <span>ORBIT-SHIELD AI</span>
        
      </div>

      

      <section className="admin-login-card">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Orbit size={43} strokeWidth={1.6} />
          </div>

          <div>
            <h1>
              ORBIT-SHIELD <span>AI</span>
            </h1>
            <p>AUTONOMOUS ORBITAL SAFETY INTELLIGENCE</p>
          </div>
        </div>

        <div className="login-divider" />

        <p className="login-tagline">Secure the Skies Beyond.</p>

        <div className="login-heading">
          <h2>
            Admin <span>Login</span>
          </h2>
          <p>
            Access mission control to monitor, predict and
            prevent orbital collisions.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="login-field-label" htmlFor="admin-email">
            <Mail size={16} />
            Email Address
          </label>

          <div className="login-input-wrap">
            <Mail size={19} />
            <input
              id="admin-email"
              type="email"
              placeholder="Enter your admin email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setMessage("");
              }}
              autoComplete="username"
              required
            />
          </div>

          <label className="login-field-label" htmlFor="admin-password">
            <LockKeyhole size={16} />
            Password
          </label>

          <div className="login-input-wrap">
            <LockKeyhole size={19} />
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setMessage("");
              }}
              autoComplete="current-password"
              required
            />

            <button
              className="login-password-toggle"
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <div className="login-options">
            <label className="remember-option">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <span className="login-help-text">Admin access only</span>
          </div>

          


<button
  className={`login-submit-button ${isLoading ? "is-loading" : ""}`}
  type="submit"
  disabled={isLoading}
>
  {isLoading ? (
    <>
      <span className="mini-black-hole" aria-hidden="true">
        <span className="black-hole-core" />
        <span className="black-hole-orbit black-hole-orbit-one" />
        <span className="black-hole-orbit black-hole-orbit-two" />
      </span>
      <span>Entering Mission Control...</span>
    </>
  ) : (
    <>
      <span>Sign In</span>
      <ArrowRight size={19} />
    </>
  )}
</button>

          {message && (
            <p className="login-feedback" role="status">
              {message}
            </p>
          )}
        </form>
        
        <div className="login-security-note">
          <span />
          <ShieldCheck size={15} />
          AUTHORIZED PERSONNEL ONLY
          <span />
       
        
        </div>
      </section>
    </main>

  
  </>
  );
}

export default AdminLogin;



