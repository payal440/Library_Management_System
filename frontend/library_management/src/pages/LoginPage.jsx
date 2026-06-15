import { useState } from "react";
import "./Login.css";
import AuthService from "../service/AuthService";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

//validation Schema
const schema = yup.object({
  email: yup
    .string()
    .required("Email is required")
    .email("Invalid email format"),

  password: yup
    .string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
});

function LoginPage() {
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const {
    register,
    handleSubmit: handleFormSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onBlur",
  });

  const onSubmit = async (data) => {
    setError("");
    setMessage("");

    try {
      const response = await AuthService.login({
        email: data.email,
        password: data.password,
      });

      const role =
        response?.role ||
        response?.user?.role ||
        response?.roleName ||
        response?.data?.role ||
        response?.data?.user?.role ||
        response?.data?.user?.roleName ||
        "";

      const token =
        response?.token ||
        response?.accessToken ||
        response?.authToken ||
        response?.data?.token ||
        response?.data?.accessToken ||
        response?.data?.authToken ||
        "";
      if (role) {
        localStorage.setItem("role", String(role).toLowerCase());
      }
      if (token) {
        localStorage.setItem("token", token);
      }

      const userId =
        response?.user?._id ||
        response?.user?.id ||
        response?._id ||
        response?.id ||
        response?.data?.user?._id ||
        response?.data?.user?.id ||
        response?.data?._id ||
        response?.data?.id ||
        "";
      if (userId) {
        localStorage.setItem("userId", userId);
      }

      const normalizedRole = String(role || "").toLowerCase();
      const destination = normalizedRole === "admin" ? "/admin" : "/books";

      setMessage("Login successful.");
      console.log("Login success", response);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your email and password.",
      );
      console.error("Login failed", err);
    }
  };

  
  return (
    <div className="login-page">
      <div className="login-card">
        <section className="login-hero">
          <div className="hero-badge">Library Management System</div>
          <h1>Welcome back</h1>
          <p>
            Sign in to manage books, members, loan history, and library
            operations.
          </p>
          <ul className="feature-list">
            <li>Fast book search</li>
            <li>Loan tracking</li>
            <li>Member access control</li>
          </ul>
        </section>

        <section className="login-form-panel">
          <div className="form-heading">
            <h2>Login</h2>
            <p>Enter your credentials to continue.</p>
          </div>

          <form className="login-form" onSubmit={handleFormSubmit(onSubmit)}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              {...register("email")}
              aria-invalid={errors.email ? "true" : "false"}
            />
            {errors.email && <p className="error-text">{errors.email.message}</p>}

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter password"
              autoComplete="current-password"
              {...register("password")}
              aria-invalid={errors.password ? "true" : "false"}
            />
            {errors.password && (
              <p className="error-text">{errors.password.message}</p>
            )}

            <div className="login-options">
              <label className="checkbox-field" htmlFor="remember">
                <input
                  id="remember"
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button type="button" className="text-button">
                Forgot password?
              </button>
            </div>

            {error && <p className="error-text">{error}</p>}
            {message && <p className="success-text">{message}</p>}

            <button type="submit" className="submit-button">
              Sign in
            </button>

            <div style={{ marginTop: "15px", marginBottom: "15px" }}>
              <GoogleLogin
                onSuccess={(credentialResponse) => {
                  console.log("Google Success", credentialResponse);
                }}
                onError={() => {
                  console.log("Google Login Failed");
                }}
              />
            </div>

            <p className="signup-hint">
              New to the library?{" "}
              <button
                type="button"
                className="text-button"
                onClick={() => navigate("/signup")}
              >
                Create account
              </button>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
