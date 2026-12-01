const mongoose = require("mongoose");

const AdmissionSchema = new mongoose.Schema(
    {
        student_name: { type: String, required: true, trim: true },
        father_name: { type: String, required: true, trim: true },
        gender: { type: String, required: true, trim: true },
        date_of_birth: { type: Date, required: true },
        cnic: { type: String, trim: true },
        religion: { type: String, trim: true },

        phone: { type: String, required: true, trim: true },
        email: { type: String, lowercase: true, trim: true },
        guardian_phone: { type: String, required: true, trim: true },
        city: { type: String, trim: true },
        address: { type: String, required: true, trim: true },

        class: { type: String, required: true, trim: true },
        school_name: { type: String, trim: true },
        previous_qualification: { type: String, trim: true },
        obtained_marks: { type: Number, min: 0 },
        total_marks: { type: Number, min: 1 },
        admission_date: { type: Date, required: true },
        session: { type: String, trim: true },
        admission_type: { type: String, trim: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Admission", AdmissionSchema);