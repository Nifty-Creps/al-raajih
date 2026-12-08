import "./_group.css";
import "./Forms.css";
import { AuthFrame } from "./AuthFrame";

export default function CurrentAuthFrame() {
  return (
    <AuthFrame eyebrow="RETURN TO YOUR STUDY" title="Welcome back.">
      <div className="auth-card">
        <p className="auth-card-intro">Sign in to pick up where your recitation study left off.</p>
        <form className="auth-form">
          <div className="auth-field">
            <label htmlFor="preview-email">Email address</label>
            <input id="preview-email" type="email" autoComplete="email" placeholder="you@example.com" readOnly />
          </div>
          <div className="auth-field">
            <label htmlFor="preview-password">Password</label>
            <input id="preview-password" type="password" autoComplete="current-password" placeholder="Your password" readOnly />
          </div>
          <div className="auth-inline-link"><a href="#forgot">Forgot your password?</a></div>
          <p className="auth-small-note">Need to confirm your email? <a href="#verify">Request a new verification link</a></p>
          <button className="auth-submit" type="button">Sign in to your study</button>
        </form>
        <p className="auth-switch">New to the course? <a href="#signup">Create a student account</a></p>
        <p className="auth-small-note">Administrator? <a href="#admin">Sign in to the admin portal</a></p>
      </div>
    </AuthFrame>
  );
}