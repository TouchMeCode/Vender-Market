const Pusher = require('pusher');

// [Elite Phase F] Production Real-Time Manager (Vercel Compatible)
// ⚠️ ต้องนำ Key จาก Pusher Dashboard มาใส่ใน .env ก่อนใช้งานจริงครับลูกพี่
const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID || "PLACEHOLDER",
  key: process.env.PUSHER_KEY || "PLACEHOLDER",
  secret: process.env.PUSHER_SECRET || "PLACEHOLDER",
  cluster: process.env.PUSHER_CLUSTER || "ap1", // default cluster for SE Asia
  useTLS: true
});

module.exports = pusher;
