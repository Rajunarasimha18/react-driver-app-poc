import { Client } from "@stomp/stompjs";

let stompClient = null;

/**
 * Connect Driver WebSocket
 */
export const connectDriverWS = (bookingId, onChatMessage) => {
  if (stompClient?.active) {
    console.warn("⚠️ WebSocket already active");
    return;
  }

  stompClient = new Client({
    // ✅ PURE WebSocket URL (NO HTTP, NO SOCKJS)
    brokerURL: "ws://localhost:8084/ws-aboosto",

    reconnectDelay: 5000, // auto-reconnect in 5s
    debug: (str) => console.log("WS:", str),

    onConnect: () => {
      console.log("✅ Driver WebSocket connected");

      // 💬 Subscribe to booking chat
      stompClient.subscribe(
        `/topic/booking/${bookingId}/chat`,
        (msg) => {
          try {
            const body = JSON.parse(msg.body);
            console.log("📥 CHAT RECEIVED:", body);
            onChatMessage(body);
          } catch (e) {
            console.error("❌ Invalid JSON:", msg.body);
          }
        }
      );
    },

    onWebSocketError: (error) => {
      console.error("❌ WebSocket error:", error);
    },

    onStompError: (frame) => {
      console.error("❌ STOMP error:", frame.headers["message"]);
      console.error("Details:", frame.body);
    },
  });

  stompClient.activate();
};

/**
 * Send driver live location
 */
export const sendDriverLocation = (payload) => {
  if (!stompClient?.connected) {
    console.warn("⚠️ WebSocket not connected");
    return;
  }

  stompClient.publish({
    destination: "/app/driver/location",
    body: JSON.stringify(payload),
  });
};

/**
 * Send chat message
 */
export const sendChatMessage = (payload) => {
  if (!stompClient?.connected) {
    console.warn("⚠️ WebSocket not connected");
    return;
  }

  stompClient.publish({
    destination: "/app/chat/send",
    body: JSON.stringify(payload),
  });
};

/**
 * Disconnect WebSocket
 */
export const disconnectDriverWS = () => {
  if (stompClient) {
    stompClient.deactivate();
    stompClient = null;
    console.log("🔌 Driver WebSocket disconnected");
  }
};
