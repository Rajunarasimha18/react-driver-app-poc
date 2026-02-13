import React, { useEffect, useState } from "react";
import {
  connectDriverWS,
  sendDriverLocation,
  sendChatMessage,
  disconnectDriverWS,
} from "../services/websocket";

const DriverLocationSender = () => {
  const bookingId = 16;
  const driverId = 20;

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    connectDriverWS(bookingId, (chatMsg) => {
      setMessages((prev) => [...prev, chatMsg]);
    });

    const interval = setInterval(() => {
      sendDriverLocation({
        bookingId,
        driverId,
        latitude: 12.97 + Math.random() / 100,
        longitude: 77.59 + Math.random() / 100,
      });
    }, 3000);

    return () => {
      clearInterval(interval);
      disconnectDriverWS();
    };
  }, []);

const sendChat = () => {
  if (!text.trim()) return;

  const payload = {
    bookingId,
    senderId: driverId,
    senderType: "DRIVER",
    message: text,
  };

  // ✅ 1. Optimistic UI update
  setMessages((prev) => [
    ...prev,
    { ...payload, timestamp: new Date().toISOString() },
  ]);

  // ✅ 2. Send via WebSocket
  sendChatMessage(payload);

  setText("");
};


  return (
    <div style={{ padding: 20 }}>
      <h2>🚗 Driver App</h2>

      {/* CHAT UI */}
      <div style={styles.chatBox}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              ...styles.msg,
              alignSelf:
                m.senderType === "DRIVER" ? "flex-end" : "flex-start",
            }}
          >
            {m.message}
          </div>
        ))}
      </div>

      <div style={styles.row}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message rider..."
        />
        <button onClick={sendChat}>Send</button>
      </div>
    </div>
  );
};

const styles = {
  chatBox: {
    height: 200,
    display: "flex",
    flexDirection: "column",
    border: "1px solid #ccc",
    padding: 10,
    marginBottom: 10,
    overflowY: "auto",
  },
  msg: {
    background: "#dcf8c6",
    padding: 8,
    margin: 4,
    borderRadius: 6,
    maxWidth: "70%",
  },
  row: { display: "flex", gap: 8 },
};

export default DriverLocationSender;
