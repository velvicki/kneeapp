import "./Sidebar.css";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";

import profilePic from "../assets/profile.jpg";   // 🔥 constant image

export default function Sidebar({ isOpen, closeSidebar }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Fetch logged-in user info
  useEffect(() => {
    const fetchUser = async () => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const ref = doc(db, "users", uid);
      const snap = await getDoc(ref);
      if (snap.exists()) setUser(snap.data());
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    closeSidebar();
    navigate("/");
  };

  return (
    <div className={`sidebar-container ${isOpen ? "open" : ""}`}>
      <div className="sidebar">

        {/* HEADER */}
        <div className="sidebar-header">
          <img src={profilePic} alt="profile" className="sidebar-profile-img" />

          <h3 className="sidebar-name">{user?.name || "Loading..."}</h3>
          <p className="sidebar-email">{user?.email || ""}</p>

          <button className="sidebar-close-btn" onClick={closeSidebar}>×</button>
        </div>

        {/* LINKS */}
        <nav className="sidebar-links">
          <Link to="/dashboard" onClick={closeSidebar}>🏠 Dashboard</Link>
          <Link to="/analytics" onClick={closeSidebar}>📊 Analytics</Link>
          <Link to="/chat" onClick={closeSidebar}>💬 Chat with Doctor</Link>
          <Link to="/profile" onClick={closeSidebar}>👤 Profile</Link>
          <Link to="/settings" onClick={closeSidebar}>⚙️ Settings</Link>

          <button className="logout-btn" onClick={handleLogout}>
            🚪 Sign Out
          </button>
        </nav>

        <footer className="sidebar-footer">
          <p>© 2025 • Knee Monitor</p>
        </footer>
      </div>

      <div className="sidebar-overlay" onClick={closeSidebar}></div>
    </div>
  );
}
