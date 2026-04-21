import Pusher from 'pusher-js';

// [Elite Phase F] Production-ready Pusher Client
// เชื่อมต่อระบบแจ้งเตือนแบบมหาโกลบอล ทำงานได้เสถียรทั้ง Local และ Vercel
const pusher = new Pusher(import.meta.env.VITE_PUSHER_KEY || 'PLACEHOLDER', {
  cluster: import.meta.env.VITE_PUSHER_CLUSTER || 'ap1',
  forceTLS: true,
  enabledTransports: ['ws', 'wss'] // Disable sockjs fallback to prevent DNS errors on some networks
});

export default pusher;
