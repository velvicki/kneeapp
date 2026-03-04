import "./Chat.css";
import Sidebar from "./Sidebar";
import { useState, useEffect, useRef } from "react";
import { auth, db } from "../firebase";
import {
  addDoc,
  setDoc,
  getDoc,
  updateDoc,
  getDocs,
  onSnapshot,
  doc,
  serverTimestamp,
  collection,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";


// -----------------------------
// 1️⃣ FAKE DOCTORS LIST
// -----------------------------
const fakeDoctors = [
  {
    id: "doctor1",
    name: "Dr. Victoria Adams",
    avatar: "https://i.pravatar.cc/150?img=47",
    online: true,
  },
  {
    id: "doctor2",
    name: "Dr. Daniel Morris",
    avatar: "https://i.pravatar.cc/150?img=12",
    online: false,
  },
  {
    id: "doctor3",
    name: "Dr. Sophia Turner",
    avatar: "https://i.pravatar.cc/150?img=28",
    online: true,
  },
  {
    id: "doctor4",
    name: "Dr. Michael Rodriguez",
    avatar: "https://i.pravatar.cc/150?img=39",
    online: false,
  },
  {
    id: "doctor5",
    name: "Dr. Emily Carter",
    avatar: "https://i.pravatar.cc/150?img=55",
    online: true,
  },
];


// -----------------------------
// 2️⃣ MAIN CHAT FUNCTION
// -----------------------------
export default function Chat() {
  const user = auth.currentUser;
  const myUid = user?.uid;
  const navigateRef = useRef();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeDoctor, setActiveDoctor] = useState(fakeDoctors[0]);

  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [inputMsg, setInputMsg] = useState("");

  const messagesEndRef = useRef(null);



  // -----------------------------
  // 3️⃣ CREATE / LOAD CHAT ROOM
  // -----------------------------
  const createRoomIfNeeded = async (doctorId) => {
    if (!myUid || !doctorId) return;

    const roomRef = collection(db, "rooms");

    const q = query(
      roomRef,
      where("userId", "==", myUid),
      where("doctorId", "==", doctorId)
    );

    const snap = await getDocs(q);

    if (!snap.empty) {
      setRoomId(snap.docs[0].id);
      return;
    }

    const newRoom = await addDoc(roomRef, {
      userId: myUid,
      doctorId,
      participants: [myUid, doctorId],
      createdAt: serverTimestamp(),
      lastMessage: "",
      lastTimestamp: serverTimestamp(),
      unreadCount: 0,
    });

    setRoomId(newRoom.id);
  };


  // -----------------------------
  // 4️⃣ LOAD MESSAGES
  // -----------------------------
  useEffect(() => {
    if (!roomId) return;

    const msgRef = collection(db, "rooms", roomId, "messages");
    const q = query(msgRef, orderBy("timestamp", "asc"));

    const unsubscribe = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMessages(list);
      scrollToBottom();
    });

    return unsubscribe;
  }, [roomId]);


  // -----------------------------
  // 5️⃣ SEND MESSAGE
  // -----------------------------
  const sendMessage = async () => {
    if (!inputMsg.trim()) return;

    const msgObj = {
      message: inputMsg,
      sender: myUid,
      timestamp: serverTimestamp(),
    };

    await addDoc(collection(db, "rooms", roomId, "messages"), msgObj);

    setInputMsg("");
    scrollToBottom();

    // auto doctor reply bot
    autoDoctorReply();
  };


  // -----------------------------
  // 6️⃣ AUTO REPLY BOT
  // -----------------------------
  const autoDoctorReply = () => {
    setTimeout(async () => {
      await addDoc(collection(db, "rooms", roomId, "messages"), {
        message: "Thank you! I will review your data shortly.",
        sender: activeDoctor.id,
        timestamp: serverTimestamp(),
      });
    }, 1500);
  };


  // -----------------------------
  // 7️⃣ SCROLL DOWN
  // -----------------------------
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 300);
  };


  // -----------------------------
  // 8️⃣ WHEN DOCTOR SELECTED
  // -----------------------------
  const openDoctorChat = (doc) => {
    setActiveDoctor(doc);
    createRoomIfNeeded(doc.id);
  };


  // -----------------------------
  // 🔟 UI RENDER
  // -----------------------------
  return (
    <div className="chat-layout">

      {/* SIDEBAR */}
      <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

      {/* MAIN CHAT PAGE */}
      <div className="chat-main">

        {/* TOP BAR */}
        <div className="chat-header">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>☰</button>

          <div className="doctor-header">
            <img src={activeDoctor.avatar} alt="" className="doc-avatar" />
            <div>
              <h3>{activeDoctor.name}</h3>
              <p className={activeDoctor.online ? "online" : "offline"}>
                {activeDoctor.online ? "Online" : "Offline"}
              </p>
            </div>
          </div>
        </div>


        {/* CHAT BODY */}
        <div className="chat-body">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chat-bubble ${
                msg.sender === myUid ? "me" : "them"
              }`}
            >
              <p>{msg.message}</p>
              <span className="msg-time">🕒</span>
            </div>
          ))}

          <div ref={messagesEndRef}></div>
        </div>


        {/* TYPING */}
        {typing && <p className="typing">Doctor is typing…</p>}


        {/* INPUT BOX */}
        <div className="chat-input-box">
          <input
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="Type your message…"
            onFocus={() => setTyping(true)}
            onBlur={() => setTyping(false)}
          />
          <button onClick={sendMessage} className="send-btn">➤</button>
        </div>
      </div>


      {/* DOCTORS LIST LEFT SIDE */}
      <div className="doctor-list">
        <h3>Doctors</h3>

        {fakeDoctors.map((doc) => (
          <div
            key={doc.id}
            className={`doctor-item ${
              activeDoctor.id === doc.id ? "active" : ""
            }`}
            onClick={() => openDoctorChat(doc)}
          >
            <img src={doc.avatar} alt="" />
            <div>
              <h4>{doc.name}</h4>
              <p className={doc.online ? "online" : "offline"}>
                {doc.online ? "Online" : "Offline"}
              </p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
