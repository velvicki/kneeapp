import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAklcVSvct6ENGshNHF8kLoBPMJvGiQ5cg",
  authDomain: "knee-monitor.firebaseapp.com",

  // ⭐ MUST END WITH "/" or RTDB will break
  databaseURL: "https://knee-monitor-default-rtdb.firebaseio.com/",

  projectId: "knee-monitor",
  storageBucket: "knee-monitor.appspot.com",
  messagingSenderId: "708703901018",
  appId: "1:708703901018:web:666ac93da3ca0dbadb0f63",
};

// initialize app
const app = initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);
export const rtdb = getDatabase(app);   // ⭐ LIVE ESP32 DATA
export const db = getFirestore(app);    // Firestore for profiles, chat, etc.
