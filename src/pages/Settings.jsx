import Sidebar from "../pages/Sidebar";
import { useState, useEffect } from "react";
import "./Settings.css";
import { auth } from "../firebase";
import { updateEmail, updatePassword, deleteUser } from "firebase/auth";

export default function Settings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load saved settings
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );
  const [notifications, setNotifications] = useState(
    localStorage.getItem("notifications") === "true"
  );

  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // APPLY DARK MODE
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }

    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  // SAVE NOTIFICATIONS
  useEffect(() => {
    localStorage.setItem("notifications", notifications);
  }, [notifications]);

  // UPDATE EMAIL
  const handleUpdateEmail = async () => {
    if (!newEmail) {
      alert("Please enter a valid email.");
      return;
    }

    try {
      await updateEmail(auth.currentUser, newEmail);
      alert("Email updated successfully!");
      setNewEmail("");
    } catch (error) {
      alert(error.message);
    }
  };

  // UPDATE PASSWORD
  const handleUpdatePassword = async () => {
    if (!newPassword) {
      alert("Please enter a new password.");
      return;
    }

    try {
      await updatePassword(auth.currentUser, newPassword);
      alert("Password updated!");
      setNewPassword("");
    } catch (error) {
      alert(error.message);
    }
  };

  // DELETE ACCOUNT
  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete your account?"
    );
    if (!confirmDelete) return;

    try {
      await deleteUser(auth.currentUser);
      alert("Account deleted.");
      window.location.href = "/";
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="dashboard-layout">

      <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="page-container">

          <div className="topbar">
            <button className="menu-btn" onClick={() => setSidebarOpen(true)}>☰</button>
            <h2>Settings</h2>
          </div>

          <div className="settings-container">

            {/* ACCOUNT SETTINGS */}
            <div className="settings-card">
              <h3>Account Settings</h3>

              <div className="setting-row">
                <p>Change Email</p>
                <button className="btn-small" onClick={() => {
                  const email = prompt("Enter new email:");
                  if (email) {
                    setNewEmail(email);
                    handleUpdateEmail();
                  }
                }}>
                  Edit
                </button>
              </div>

              <div className="setting-row">
                <p>Change Password</p>
                <button className="btn-small" onClick={() => {
                  const pass = prompt("Enter new password:");
                  if (pass) {
                    setNewPassword(pass);
                    handleUpdatePassword();
                  }
                }}>
                  Edit
                </button>
              </div>

              <div className="setting-row">
                <p>Delete Account</p>
                <button className="btn-small danger" onClick={handleDeleteAccount}>
                  Delete
                </button>
              </div>
            </div>

            {/* NOTIFICATIONS */}
            <div className="settings-card">
              <h3>Notifications</h3>

              <div className="setting-row">
                <p>Enable Notifications</p>

                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={() => setNotifications(!notifications)}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            {/* APPEARANCE */}
            <div className="settings-card">
              <h3>Appearance</h3>

              <div className="setting-row">
                <p>Dark Mode</p>

                <label className="switch">
                  <input
                    type="checkbox"
                    checked={darkMode}
                    onChange={() => setDarkMode(!darkMode)}
                  />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            {/* PRIVACY */}
            <div className="settings-card">
              <h3>Privacy</h3>
              <p className="privacy-text">Manage your privacy and data permissions.</p>

              <button className="btn-large">
                Manage Privacy
              </button>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
