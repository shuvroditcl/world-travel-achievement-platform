
import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import {
  MIN_PASSWORD_LENGTH,
  isPasswordValid,
  getPasswordRequirements,
} from "../lib/passwordValidation";

export default function Auth() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const passwordRequirements = getPasswordRequirements(password);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (mode === "signup" && !isPasswordValid(password)) {
      setError(
        `Password must contain at least ${MIN_PASSWORD_LENGTH} characters, including an uppercase letter, a lowercase letter, a number and a special character.`
      );
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Account created. You are now signed in.");
        } else {
          setMessage(
            "If registration is available for this email, check your inbox for a confirmation link."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        setMessage("Signed in successfully!");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1>Welcome to GlobeMarks 🌍</h1>
        <p>Track your journeys. Explore the world.</p>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
              setMessage("");
            }}
          >
            Login
          </button>

          <button
            type="button"
            className={mode === "signup" ? "active" : ""}
            onClick={() => {
              setMode("signup");
              setError("");
              setMessage("");
            }}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={
              mode === "signup" ? "new-password" : "current-password"
            }
            required
            minLength={
              mode === "signup" ? MIN_PASSWORD_LENGTH : undefined
            }
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={
              mode === "signup"
                ? `At least ${MIN_PASSWORD_LENGTH} characters`
                : "Enter your password"
            }
          />

          {mode === "signup" && (
            <div className="auth-password-requirements">
              <p className="auth-password-requirements-title">
                Password requirements
              </p>

              <ul className="auth-password-requirements-list">
                {passwordRequirements.map((requirement) => (
                  <li
                    key={requirement.id}
                    className={`auth-password-requirement ${
                      requirement.met ? "met" : "unmet"
                    }`}
                  >
                    <span
                      className="auth-password-requirement-icon"
                      aria-hidden="true"
                    >
                      {requirement.met ? "\u2713" : "\u25CB"}
                    </span>

                    <span>
                      {requirement.label}
                      <span className="auth-sr-only">
                        {requirement.met ? " (satisfied)" : " (not satisfied)"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="auth-success" role="status">
              {message}
            </p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
                ? "Create Account"
                : "Login"}
          </button>
        </form>
      </div>
    </section>
  );
}
