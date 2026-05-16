import { io } from "/vendor/socket.io-client/socket.io.esm.min.js";

function createChatSocket({
  socketUrl,
  token,
  onConnect,
  onConnectError,
  onHistory,
  onMessage,
}) {
  const socket = io(socketUrl, {
    transports: ["websocket"],
    auth: {
      token,
    },
  });

  if (onConnect) {
    socket.on("connect", onConnect);
  }
  if (onConnectError) {
    socket.on("connect_error", onConnectError);
  }
  if (onHistory) {
    socket.on("chat_history", onHistory);
  }
  if (onMessage) {
    socket.on("new_message", onMessage);
  }

  function joinChannel(channelNo) {
    return new Promise((resolve, reject) => {
      socket.emit("join_channel", { channelNo }, (response) => {
        if (response && response.ok) {
          resolve();
        } else {
          reject(new Error(response?.error || "Failed to join channel"));
        }
      });
    });
  }

  function sendMessage(channelNo, message) {
    return new Promise((resolve, reject) => {
      socket.emit("send_message", { channelNo, message }, (response) => {
        if (response && response.ok) {
          resolve();
        } else {
          reject(new Error(response?.error || "Failed to send message"));
        }
      });
    });
  }

  function disconnect() {
    socket.disconnect();
  }

  return {
    joinChannel,
    sendMessage,
    disconnect,
  };
}

export { createChatSocket };
