
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext.jsx";
import "./Login.css";

const API_URL = "http://localhost:5000/api";

function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const showToast = useToast();

  async function handleSubmit(event) {
    event.preventDefault();

    if (password.length < 8) {
      showToast("Password must contain at least 8 characters.", "error");
      return;
    }

    if (password !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed.");
      }

      showToast("Account created successfully! Please log in.", "success");

      navigate("/login", {
        replace: true,
        state: { email: email.trim() }
      });

    } catch (error) {
      showToast(error.message || "Registration failed.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>Create ResQNet Account</h2>

        <form onSubmit={handleSubmit}>
          <div className="login-form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={event => setFullName(event.target.value)}
              placeholder="Enter your full name"
              minLength={2}
              maxLength={120}
              autoComplete="name"
              required
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="registerEmail">Email Address</label>
            <input
              id="registerEmail"
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="phone">Phone Number (Optional)</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={event => setPhone(event.target.value)}
              placeholder="Enter your phone number"
              maxLength={20}
              autoComplete="tel"
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="registerPassword">Password</label>
            <input
              id="registerPassword"
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={event => setConfirmPassword(event.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
            />
          </div>

          <button
            className="login-button"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login">Log In</Link>
        </p>

        <p className="auth-note">
          New accounts are registered as normal users.
        </p>
      </div>
    </div>
  );
}

export default Register;
