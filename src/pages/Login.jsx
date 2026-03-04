import "./Login.css";
import loginImg from "../assets/loginbg.jpg";
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  // login form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("Login successful!");
      console.log("Navigating to dashboard...");
      navigate("/dashboard");  // Redirect to dashboard
    } catch (error) {
      if (error.code === "auth/user-not-found") {
        alert("No user found with this email.");
      } else if (error.code === "auth/wrong-password") {
        alert("Incorrect password. Try again.");
      } else {
        alert(error.message);
      }
    }
  };

  return (
    <div className="login-wrapper">

      {/* LEFT IMAGE PANEL */}
      <div className="left-panel">
        <img src={loginImg} alt="login" className="left-image" />
      </div>

      {/* RIGHT GLASS CARD */}
      <div className="right-card">
        <h1 className="login-header">Login</h1>

        <div className="input-group">
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="login-btn" onClick={handleLogin}>
          Login
        </button>

        <div className="lower-links">
          <Link to="/signup">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
