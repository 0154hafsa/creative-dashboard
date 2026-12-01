const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema({
    image: {
        type: String,
        required: true
    },
    tag: {
        type: String,
        default: "Campus Highlight"
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Gallery", gallerySchema);