import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { apiUrl } from "../lib/api.js";

/**
 * @param {{
 *   onAuthenticated: (user: { id: string, email: string }) => void,
 *   initialError?: string
 * }} props
 */
export function Auth({ onAuthenticated, initialError = "" }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  /** @param {import('react').FormEvent<HTMLFormElement>} event */
  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(
        apiUrl(`/api/auth/${mode === "signup" ? "signup" : "login"}`),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email, password }),
        },
      );
      let result;
      try {
        result = await response.json();
      } catch {
        setError(
          response.status === 404
            ? "The authentication API route was not found. Restart the API with npm run dev:api and try again."
            : `The API returned an unexpected response (HTTP ${response.status}).`,
        );
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Unable to sign in. Please try again.");
        return;
      }
      onAuthenticated(result.user);
    } catch {
      setError(
        "Could not reach Downshift. Check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  /** @param {'login' | 'signup'} nextMode */
  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  return (
    <section className="auth-shell" aria-labelledby="auth-title">
      <p className="eyebrow">LLM cost optimizer</p>
      <h1 id="auth-title">
        {mode === "signup" ? "Create your account" : "Welcome back"}
      </h1>
      <p className="auth-lead">
        {mode === "signup"
          ? "Create an account to start optimizing your AI workload costs."
          : "Sign in to continue to your Downshift workspace."}
      </p>
      <form className="auth-form" onSubmit={submit}>
        <label htmlFor="auth-email">Email address</label>
        <input
          autoComplete="email"
          id="auth-email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
        <label htmlFor="auth-password">Password</label>
        <div className="auth-password-field">
          <input
            autoComplete={
              mode === "signup" ? "new-password" : "current-password"
            }
            id="auth-password"
            minLength={mode === "signup" ? 12 : undefined}
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type={showPassword ? "text" : "password"}
            value={password}
          />
          <button
            aria-controls="auth-password"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="password-visibility"
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
        {mode === "signup" && (
          <p className="auth-hint">Use at least 12 characters.</p>
        )}
        {(error || initialError) && (
          <p className="auth-error" role="alert">
            {error || initialError}
          </p>
        )}
        <button
          className="primary auth-submit"
          disabled={submitting}
          type="submit"
        >
          {submitting
            ? "Please wait…"
            : mode === "signup"
              ? "Create account"
              : "Sign in"}
          {!submitting && <ArrowRight size={19} />}
        </button>
      </form>
      <p className="auth-switch">
        {mode === "signup" ? "Already have an account?" : "New to Downshift?"}{" "}
        <button
          onClick={() => changeMode(mode === "signup" ? "login" : "signup")}
          type="button"
        >
          {mode === "signup" ? "Sign in" : "Create an account"}
        </button>
      </p>
      <p className="privacy auth-privacy">
        <LockKeyhole size={15} /> Your password is securely hashed.
      </p>
    </section>
  );
}
