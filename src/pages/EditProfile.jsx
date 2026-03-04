// EditProfile.jsx
import "./Profile.css";
import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function EditProfile() {
  const navigate = useNavigate();
  const uid = auth.currentUser?.uid;

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    photoURL: ""
  });

  const fetchProfile = async () => {
    const snap = await getDoc(doc(db, "users", uid));
    if (snap.exists()) {
      setData(snap.data());
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleSave = async () => {
    const ref = doc(db, "users", uid);

    await updateDoc(ref, {
      ...data,
      name: `${data.firstName} ${data.lastName}`
    });

    alert("Profile updated!");
    navigate("/profile");
  };

  return (
    <div className="edit-profile-container">
      <div className="edit-topbar">
        <button onClick={() => navigate(-1)}>←</button>
        <h2>Edit Profile</h2>
        <button className="save-btn" onClick={handleSave}>✔</button>
      </div>

      <div className="edit-profile-content">

        <img
          src={data.photoURL || "https://i.pravatar.cc/150"}
          className="profile-img-big"
          alt="user"
        />

        <label>First Name</label>
        <input
          value={data.firstName}
          onChange={(e) => setData({ ...data, firstName: e.target.value })}
        />

        <label>Last Name</label>
        <input
          value={data.lastName}
          onChange={(e) => setData({ ...data, lastName: e.target.value })}
        />

        <label>Phone</label>
        <input
          value={data.phone}
          onChange={(e) => setData({ ...data, phone: e.target.value })}
        />

        <label>Email</label>
        <input value={data.email} disabled />

      </div>
    </div>
  );
}
