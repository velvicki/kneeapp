// Profile.jsx
import "./Profile.css";
import Sidebar from "./Sidebar";
import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom";
import profilePic from "../assets/profile.jpg"; 

export default function Profile() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  const navigate = useNavigate();
  const uid = auth.currentUser?.uid;

  const fetchProfile = async () => {
    if (!uid) return;

    try {
      const ref = doc(db, "users", uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setProfile(snap.data());
      }
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) return <p className="loading">Loading profile...</p>;

  return (
    <div className="profile-layout">

      <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

      <div className="profile-main">

        {/* TOP BAR */}
        <div className="profile-topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>☰</button>
          <h2>User Profile</h2>
        </div>

        {/* MAIN CONTENT */}
        <div className="profile-card">

          <div className="profile-header">
            <img
              src={profilePic}
              className="profile-img-big"
              alt="user"
            />

            <h3>{profile.name || "No Name"}</h3>
            <p className="email-text">{profile.email}</p>

            <button className="edit-btn" onClick={() => navigate("/edit-profile")}>
              Edit Profile
            </button>
          </div>

          {/* MENU LIST */}
          <div className="profile-list">
            <div className="list-item">⭐ Favourites</div>
            <div className="list-item">⬇ Downloads</div>
            <div className="list-item">🌐 Language</div>
            <div className="list-item">📍 Location</div>
            <div className="list-item">🔔 Notifications</div>
            <div className="list-item">🎛 Display</div>
            <div className="list-item">📊 Subscription</div>
          </div>

          <div className="danger-zone">
            <button className="logout-btn" onClick={() => { auth.signOut(); navigate("/"); }}>
              Log Out
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
