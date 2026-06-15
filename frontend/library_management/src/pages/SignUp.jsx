import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../service/AuthService";
import "./SignUp.css";

function SignUp() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    stream: "",
    class: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const response = await AuthService.signUp({
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        stream: formData.stream,
        class: formData.class,
      });
      setMessage("Account created successfully. You can now log in.");
      setFormData({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        stream: "",
        class: "",
      });
      console.log("Sign up success", response);
      navigate('/login');
    } catch (err) {
      const backendMessage =
        err.response?.data?.message || err.response?.data?.error;
      setError(
        backendMessage || "Could not create account. Please try again."
      );
      console.error("Sign up failed", err);
      console.error("Sign up response body:", err.response?.data);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-card">
        <section className="signup-hero">
          <div className="hero-badge">Library Management System</div>
          <h1>Create your account</h1>
          <p>
            Register to manage books, members, and library operations from one
            secure dashboard.
          </p>
          <ul className="feature-list">
            <li>Fast onboarding</li>
            <li>Secure member access</li>
            <li>Easy account control</li>
          </ul>
        </section>

        <section className="signup-form-panel">
          <div className="form-heading">
            <h2>Sign up</h2>
            <p>Complete the form to get started.</p>
          </div>

          <form className="signup-form" onSubmit={handleSubmit}>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />

            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              required
            />

            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter a secure password"
              required
            />

            <label htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat your password"
              required
            />

            <label htmlFor="stream">Stream</label>
            <select
              id="stream"
              name="stream"
              value={formData.stream}
              onChange={handleChange}
              required
            >
              <option value="">Select stream</option>
              <option value="Science">Science</option>
              <option value="Commerce">Commerce</option>
              <option value="Arts">Arts</option>
            </select>

            <label htmlFor="class">Class</label>
            <select
              id="class"
              name="class"
              value={formData.class}
              onChange={handleChange}
              required
            >
              <option value="">Select class</option>
              <option value="Class 11">Class 11</option>
              <option value="Class 12">Class 12</option>
            </select>

            {error && <div className="status-message error">{error}</div>}
            {message && <div className="status-message success">{message}</div>}

            <button type="submit" className="submit-button">
              Create account
            </button>

            <p className="signin-hint">
              Already have an account?{' '}
              <button type="button" className="text-button" onClick={() => navigate('/login')}>
                Sign in
              </button>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

export default SignUp;
