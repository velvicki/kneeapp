import "./Signup.css";
import signupImg from "../assets/loginbg.jpg";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // SIGNUP FUNCTION
  const handleSignup = async () => {
    if (!name || !email || !password) {
      alert("Please fill all fields!");
      return;
    }

    try {
      // Create user
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCred.user.uid;

      // Save name + email in Firestore
      await setDoc(doc(db, "users", uid), {
        name: name,
        email: email,
        createdAt: serverTimestamp(),
      });

      alert("Account created successfully!");
      navigate("/"); // back to login

    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="signup-wrapper">

      <div className="left-panel">
        <img src={signupImg} alt="signup" className="left-image" />
      </div>

      <div className="right-card">
        <h1 className="signup-header">Create Account</h1>

        <div className="input-group">
          <label>Full Name</label>
          <input type="text" onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="input-group">
          <label>Email</label>
          <input type="email" onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input type="password" onChange={(e) => setPassword(e.target.value)} />
        </div>

        <button className="signup-btn" onClick={handleSignup}>
          Create Account
        </button>

        <div className="lower-links">
          <Link to="/">Already have an account?</Link>
        </div>
      </div>

    </div>
  );
}
