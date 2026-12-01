const mongoose = require("mongoose");

const programSchema = new mongoose.Schema({
    icon: {
        type: String,
        default: "💻"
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

module.exports = mongoose.model("Program", programSchema);