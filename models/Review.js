const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    // สินค้าที่รีวิว
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    // ผู้รีวิว
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // คะแนน 1-5
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    // ความเห็น
    comment: {
        type: String,
        required: true
    },
    // รูปภาพประกอบรีวิว
    images: [String],
    // จำนวนคนที่กดว่ารีวิวนี้มีประโยชน์ (Elite Feature)
    helpfulVotes: {
        type: Number,
        default: 0
    },
    // รายชื่อ User ID ที่เคยกด Vote (ป้องกันการกดซ้ำ)
    votedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { 
    timestamps: true 
});

module.exports = mongoose.model('Review', reviewSchema);
