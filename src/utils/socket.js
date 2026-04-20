import { io } from "socket.io-client";

// In production, the socket connects to the same host as the frontend
// In development, we use the VITE_API_URL or localhost:5000
const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true
});

export default socket;
