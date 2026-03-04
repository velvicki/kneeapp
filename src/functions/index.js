// functions/index.js
const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

const db = admin.firestore();
const messaging = admin.messaging();

exports.autoReplyBot = functions.firestore
  .document("rooms/{roomId}/messages/{msgId}")
  .onCreate(async (snap, context) => {
    const msg = snap.data();
    const { roomId } = context.params;

    // Only reply to patient messages (not from doctor/bot)
    if (!msg || msg.role === "doctor" || msg.role === "bot") return null;

    // load room document
    const roomRef = db.collection("rooms").doc(roomId);
    const roomSnap = await roomRef.get();
    if (!roomSnap.exists) return null;
    const room = roomSnap.data();

    // check if any doctor ID present in participants or room.doctorId
    const doctorIds = [];
    if (room.doctorId) doctorIds.push(room.doctorId);
    // also check participants that have doctor role - depends on how you create rooms
    if (room.participants && Array.isArray(room.participants)) {
      // if you follow an approach where doctors are separate, you can detect them here
      // For safety we assume room.doctorId is authoritative.
    }

    // check doctor presence documents
    let anyDoctorOnline = false;
    for (const dId of doctorIds) {
      try {
        const pres = await db.collection("presence").doc(dId).get();
        if (pres.exists && pres.data().online) {
          anyDoctorOnline = true;
          break;
        }
      } catch (err) {
        console.error("presence read err", err);
      }
    }

    if (anyDoctorOnline) {
      // a real doctor is online — do not bot reply
      return null;
    }

    // Compose bot reply
    const botText = `Hello! 👋 Thanks for your message. A doctor is currently offline. This is an automated reply — we've received your message and will get back to you as soon as possible. While you wait, please provide any extra details or images.`;

    // write bot message
    const messagesRef = db.collection("rooms").doc(roomId).collection("messages");
    await messagesRef.add({
      fromId: "bot",
      fromName: "HealthBot",
      role: "bot",
      text: botText,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Optionally: notify patient device via FCM if you store token on user doc
    try {
      const userDoc = await db.collection("users").doc(msg.fromId).get();
      if (userDoc.exists && userDoc.data().fcmToken) {
        const token = userDoc.data().fcmToken;
        await messaging.send({
          token,
          notification: {
            title: "HealthBot: We'll notify a doctor",
            body: botText.slice(0, 120),
          },
          android: { priority: "high" },
        });
      }
    } catch (err) {
      console.error("FCM send failed", err);
    }

    return null;
  });
