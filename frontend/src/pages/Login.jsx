
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, clearAuthError } from "../redux/authSlice";
import { BriefcaseBusiness, Mail, Lock } from "lucide-react";
import "../styles/auth.css";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    dispatch(clearAuthError());

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    await dispatch(loginUser(formData)).unwrap();

    navigate("/");
  } catch (error) {
    if (error === "User not found") {
      navigate("/register", {
        state: {
          email: formData.email,
          message: "Account not found. Please create an account."
        }
      });
    } else {
      console.error("Login failed:", error);
    }
  }
};


  return (
    <div className="auth-container">
      <div className="auth-card">

        <div className="auth-logo">
          <BriefcaseBusiness size={32} />
          <h2>CareerTrack</h2>
        </div>

        <h1>Welcome Back!</h1>
        <p className="auth-subtitle">
          Login to manage your job applications
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <div className="auth-input">
            <Mail size={19} />
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <Lock size={19} />
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account?
          <Link to="/register"> Create Account</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
