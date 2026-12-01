const express = require("express");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const session = require("express-session");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Student = require("./models/student-model");
const Admission = require("./models/admission-model");
const News = require("./models/news-model");
const Gallery = require("./models/gallery-model");
const Program = require("./models/program-model");
const Download = require("./models/download-model");

const ADMIN_EMAIL = "zoya@gmail.com";

mongoose.connect("mongodb+srv://hafsashabbir177_db_user:fatimanoor678@cluster0.2c6hbto.mongodb.net/")
    .then(() => console.log("Connecting to MongoDB.."))
    .catch(() => console.log("Not connected to MongoDB.."));

const app = express();
app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: "pims-secret-key",
    resave: false,
    saveUninitialized: false
}));

// Ensure upload directories exist
const newsImgDir = path.join(__dirname, "public", "images", "news");
const downloadDir = path.join(__dirname, "public", "downloads");
if (!fs.existsSync(newsImgDir)) fs.mkdirSync(newsImgDir, { recursive: true });
if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true });

// Multer Setup for Images (News & Gallery) with File Type & 1.5MB Size Limit
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "public/images/news");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 1.5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|webp/;
        const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
        const mimeOk = allowed.test(file.mimetype);
        if (extOk && mimeOk) return cb(null, true);
        cb(new Error("Only JPG, PNG, and WEBP images under 1.5MB are allowed."));
    }
});

// Multer Setup for Downloadable Resources (PDF, DOC, DOCX, PPT, PPTX • Max 10MB)
const downloadStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "public/downloads");
    },
    filename: function (req, file, cb) {
        const safeName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
        cb(null, safeName);
    }
});

const uploadDownload = multer({
    storage: downloadStorage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedExt = /pdf|doc|docx|ppt|pptx/;
        const ext = path.extname(file.originalname).toLowerCase().replace(".", "");
        if (allowedExt.test(ext)) return cb(null, true);
        cb(new Error("Only PDF, DOC, DOCX, PPT, and PPTX files under 10MB are allowed."));
    }
});

function isAdmin(req, res, next) {
    if (req.session.userEmail && req.session.userEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        return next();
    }
    return res.status(403).send("Access Denied! Sirf Admin hi dashboard dekh sakta hai.");
}

const bachelorPrograms = [
    "ADP", "BS Computer Science", "BS Information Technology",
    "BS Software Engineering", "BS Mathematics", "BS English",
    "BS Physics", "BS Chemistry", "BS Business Administration"
];

function calculateAge(dobStr) {
    const dob = new Date(dobStr);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age;
}

// Helper function for backend text quality check
function isCleanText(text, min, max, minWords = 1) {
    if (!text || text.length < min || text.length > max) return false;
    if (/(.)\1{3,}/.test(text)) return false;
    if (!/[A-Za-z]{2,}/.test(text)) return false;
    const words = text.split(/\s+/).filter(w => /[A-Za-z]{2,}/.test(w));
    return words.length >= minWords;
}

app.listen(3000, () => console.log("Server is running on port number 3000"));

app.get("/", async (req, res) => {
    try {
        const newsList = await News.find().sort({ createdAt: -1 });
        const galleryList = await Gallery.find().sort({ createdAt: -1 });
        const programList = await Program.find().sort({ createdAt: -1 });
        const downloadList = await Download.find().sort({ createdAt: -1 });
        res.render("home", { newsList, galleryList, programList, downloadList });
    } catch (error) {
        res.render("home", { newsList: [], galleryList: [], programList: [], downloadList: [] });
    }
});

app.get("/login", (req, res) => res.render("login", { error: null }));

app.post("/login", async (req, res) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (!email || !password) {
            return res.render("login", { error: "Please enter both email and password." });
        }

        const student = await Student.findOne({ email });
        if (!student) {
            return res.render("login", { error: "Invalid email or password!" });
        }

        const isMatch = await bcrypt.compare(password, student.password);
        if (isMatch) {
            req.session.userEmail = student.email;
            if (student.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
                return res.redirect("/dashboard");
            }
            return res.render("welcome", { student });
        } else {
            return res.render("login", { error: "Invalid email or password!" });
        }
    } catch (error) {
        return res.render("login", { error: "Something went wrong. Please try again." });
    }
});

app.get("/register", (req, res) => res.render("register"));

app.post("/register", async (req, res) => {
    try {
        const first_name = (req.body.first_name || "").trim();
        const last_name = (req.body.last_name || "").trim();
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (first_name.length < 2 || first_name.length > 25 || last_name.length < 2 || last_name.length > 25) {
            return res.status(400).send("First and Last name must be 2 to 25 characters.");
        }
        if (password.length < 6 || password.length > 25) {
            return res.status(400).send("Password must be 6 to 25 characters.");
        }

        const existingUser = await Student.findOne({ email });
        if (existingUser) {
            return res.status(400).send("Email is already registered!");
        }

        const hashPassword = await bcrypt.hash(password, 10);
        await Student.create({ first_name, last_name, email, password: hashPassword });
        res.redirect("/login");
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.get("/welcome", (req, res) => res.render("welcome"));

app.get("/dashboard", isAdmin, async (req, res) => {
    try {
        const admissions = await Admission.find().sort({ createdAt: -1 });
        const newsList = await News.find().sort({ createdAt: -1 });
        const galleryList = await Gallery.find().sort({ createdAt: -1 });
        const programList = await Program.find().sort({ createdAt: -1 });
        const downloadList = await Download.find().sort({ createdAt: -1 });
        res.render("dashboard", { admissions, newsList, galleryList, programList, downloadList });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// ================= NEWS ROUTES =================
app.post("/news/add", isAdmin, upload.single("image"), async (req, res) => {
    try {
        const title = (req.body.title || "").trim();
        const category = (req.body.category || "").trim();
        const description = (req.body.description || "").trim();

        if (!req.file) return res.status(400).send("Valid image file (max 1.5MB) is required.");
        if (!isCleanText(title, 4, 28, 1)) return res.status(400).send("News title must be 4 to 28 clean characters.");
        if (!isCleanText(description, 10, 75, 3)) return res.status(400).send("News description must be 10 to 75 characters with at least 3 words.");
        if (title.toLowerCase() === description.toLowerCase()) return res.status(400).send("Title and description cannot be the same.");

        const duplicateNews = await News.findOne({ title: new RegExp(`^${title}$`, "i") });
        if (duplicateNews) return res.status(400).send("A news update with this title already exists!");

        const imagePath = "/images/news/" + req.file.filename;
        await News.create({ category, title, description, image: imagePath });
        res.redirect("/dashboard");
    } catch (error) {
        res.status(500).send("Error adding news: " + error.message);
    }
});

app.post("/news/delete/:id", isAdmin, async (req, res) => {
    try {
        await News.findByIdAndDelete(req.params.id);
        res.redirect("/dashboard");
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// ================= GALLERY ROUTES =================
app.post("/gallery/add", isAdmin, upload.single("image"), async (req, res) => {
    try {
        const tag = (req.body.tag || "Campus Highlight").trim();
        const title = (req.body.title || "").trim();
        const description = (req.body.description || "").trim();

        const totalGallery = await Gallery.countDocuments();
        if (totalGallery >= 12) return res.status(400).send("Maximum 12 gallery images allowed.");

        if (!req.file) return res.status(400).send("Valid gallery image (max 1.5MB) is required.");
        if (!isCleanText(title, 4, 25, 1)) return res.status(400).send("Gallery title must be 4 to 25 clean characters.");
        if (!isCleanText(description, 10, 70, 3)) return res.status(400).send("Gallery description must be 10 to 70 characters with at least 3 words.");
        if (title.toLowerCase() === description.toLowerCase()) return res.status(400).send("Title and description cannot be the same.");

        const duplicateGallery = await Gallery.findOne({ title: new RegExp(`^${title}$`, "i") });
        if (duplicateGallery) return res.status(400).send("A gallery item with this title already exists!");

        const imagePath = "/images/news/" + req.file.filename;
        await Gallery.create({ image: imagePath, tag, title, description });
        res.redirect("/dashboard");
    } catch (error) {
        res.status(500).send("Error adding gallery image: " + error.message);
    }
});

app.post("/gallery/delete/:id", isAdmin, async (req, res) => {
    try {
        await Gallery.findByIdAndDelete(req.params.id);
        res.redirect("/dashboard");
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// ================= PROGRAM ROUTES =================
app.post("/program/add", isAdmin, async (req, res) => {
    try {
        const icon = req.body.icon || "💻";
        const title = (req.body.title || "").trim();
        const description = (req.body.description || "").trim();

        const totalPrograms = await Program.countDocuments();
        if (totalPrograms >= 6) return res.status(400).send("Maximum 6 extra programs allowed.");

        if (!/^[A-Za-z\s&\-/]{3,24}$/.test(title) || !isCleanText(title, 3, 24, 1)) {
            return res.status(400).send("Program title must be 3 to 24 alphabetic characters.");
        }
        if (!isCleanText(description, 10, 70, 3)) {
            return res.status(400).send("Program description must be 10 to 70 characters with at least 3 words.");
        }
        if (title.toLowerCase() === description.toLowerCase()) {
            return res.status(400).send("Program title and description cannot be the same.");
        }

        const exists = await Program.findOne({ title: new RegExp(`^${title}$`, "i") });
        if (exists) return res.status(400).send("This program already exists!");

        await Program.create({ icon, title, description });
        res.redirect("/dashboard");
    } catch (error) {
        res.status(500).send("Error adding program: " + error.message);
    }
});

app.post("/program/delete/:id", isAdmin, async (req, res) => {
    try {
        await Program.findByIdAndDelete(req.params.id);
        res.redirect("/dashboard");
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// ================= DOWNLOAD ROUTES =================
app.post("/download/add", isAdmin, uploadDownload.single("file"), async (req, res) => {
    try {
        const title = (req.body.title || "").trim();
        const category = (req.body.category || "").trim();
        const description = (req.body.description || "").trim();

        if (!req.file) return res.status(400).send("Valid document file (PDF, DOC, DOCX, PPT, PPTX max 10MB) is required.");
        if (!isCleanText(title, 3, 45, 1)) return res.status(400).send("Resource title must be 3 to 45 clean characters.");
        if (!isCleanText(description, 10, 120, 3)) return res.status(400).send("Resource description must be 10 to 120 characters with at least 3 words.");
        if (title.toLowerCase() === description.toLowerCase()) return res.status(400).send("Title and description cannot be the same.");

        const duplicateDownload = await Download.findOne({ title: new RegExp(`^${title}$`, "i") });
        if (duplicateDownload) return res.status(400).send("A download resource with this title already exists!");

        const filePath = "/downloads/" + req.file.filename;
        await Download.create({
            title,
            category,
            description,
            fileName: req.file.originalname,
            filePath
        });
        res.redirect("/dashboard#downloadsSection");
    } catch (error) {
        res.status(500).send("Error adding download resource: " + error.message);
    }
});

app.post("/download/delete/:id", isAdmin, async (req, res) => {
    try {
        const item = await Download.findById(req.params.id);
        if (item) {
            const fullPath = path.join(__dirname, "public", item.filePath);
            if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
            await Download.findByIdAndDelete(req.params.id);
        }
        res.redirect("/dashboard#downloadsSection");
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// ================= ADMISSION ROUTES =================
app.post("/admission", async (req, res) => {
    try {
        const {
            student_name, father_name, gender, date_of_birth, cnic, religion,
            phone, email, guardian_phone, city, address, class: studentClass,
            school_name, previous_qualification, obtained_marks, total_marks,
            admission_date, session: admissionSession, admission_type
        } = req.body;

        const nameRegex = /^[A-Za-z\s]{3,30}$/;
        const phoneRegex = /^03[0-9]{9}$/;
        const cnicRegex = /^(\d{13}|\d{5}-\d{7}-\d{1})$/;

        if (!nameRegex.test((student_name || "").trim()) || !nameRegex.test((father_name || "").trim())) {
            return res.status(400).json({ message: "Student and Father name must be 3-30 letters only." });
        }
        if (!phoneRegex.test((phone || "").trim()) || !phoneRegex.test((guardian_phone || "").trim())) {
            return res.status(400).json({ message: "Phone numbers must be 11 digits starting with 03." });
        }
        if (phone.trim() === guardian_phone.trim()) {
            return res.status(400).json({ message: "Student and Guardian phone numbers cannot be identical." });
        }
        if (cnic && cnic.trim() !== "" && !cnicRegex.test(cnic.trim())) {
            return res.status(400).json({ message: "CNIC must be 13 digits or XXXXX-XXXXXXX-X format." });
        }
        if (!address || address.trim().length < 10 || address.trim().length > 100) {
            return res.status(400).json({ message: "Home address must be 10 to 100 characters." });
        }

        // Academic Eligibility & Age Check
        if (bachelorPrograms.includes(studentClass) && previous_qualification === "Matric") {
            return res.status(400).json({ message: `${studentClass} requires at least Intermediate qualification.` });
        }
        const age = calculateAge(date_of_birth);
        if (bachelorPrograms.includes(studentClass) && age < 16) {
            return res.status(400).json({ message: `Student must be at least 16 years old for ${studentClass}.` });
        }
        if (age < 14) {
            return res.status(400).json({ message: "Student must be at least 14 years old for admission." });
        }

        // Duplicate Student Check
        const duplicateStudent = await Admission.findOne({
            student_name: new RegExp(`^${student_name.trim()}$`, "i"),
            father_name: new RegExp(`^${father_name.trim()}$`, "i"),
            class: studentClass
        });
        if (duplicateStudent) {
            return res.status(400).json({ message: "This student is already registered in this program!" });
        }

        const obtainedNum = obtained_marks === "" || obtained_marks === undefined ? undefined : Number(obtained_marks);
        const totalNum = total_marks === "" || total_marks === undefined ? undefined : Number(total_marks);

        if (obtainedNum !== undefined && totalNum !== undefined) {
            if (Number.isNaN(obtainedNum) || Number.isNaN(totalNum) || obtainedNum < 0 || totalNum <= 0 || obtainedNum > totalNum) {
                return res.status(400).json({ message: "Invalid obtained or total marks." });
            }
            if ((obtainedNum / totalNum) * 100 < 33) {
                return res.status(400).json({ message: "Minimum 33% marks are required for admission." });
            }
        }

        const newAdmission = await Admission.create({
            student_name: student_name.trim(),
            father_name: father_name.trim(),
            gender, date_of_birth,
            cnic: cnic ? cnic.trim() : "",
            religion,
            phone: phone.trim(),
            email: email ? email.trim().toLowerCase() : "",
            guardian_phone: guardian_phone.trim(),
            city: city ? city.trim() : "",
            address: address.trim(),
            class: studentClass,
            school_name: school_name ? school_name.trim() : "",
            previous_qualification,
            obtained_marks: obtainedNum,
            total_marks: totalNum,
            admission_date,
            session: admissionSession,
            admission_type
        });

        return res.status(201).json({ data: newAdmission });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

app.get("/admission/edit/:id", isAdmin, async (req, res) => {
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).send("Record not found");
    res.render("edit-admission", { admission });
});

app.post("/admission/edit/:id", isAdmin, async (req, res) => {
    try {
        const student_name = (req.body.student_name || "").trim();
        const father_name = (req.body.father_name || "").trim();
        const phone = (req.body.phone || "").trim();
        const guardian_phone = (req.body.guardian_phone || "").trim();
        const address = (req.body.address || "").trim();

        const nameRegex = /^[A-Za-z\s]{3,30}$/;
        const phoneRegex = /^03[0-9]{9}$/;

        if (!nameRegex.test(student_name) || !nameRegex.test(father_name)) {
            return res.status(400).send("Student and Father name must be 3-30 letters only.");
        }
        if (!phoneRegex.test(phone) || !phoneRegex.test(guardian_phone) || phone === guardian_phone) {
            return res.status(400).send("Invalid or identical phone numbers.");
        }
        if (address.length < 10 || address.length > 100) {
            return res.status(400).send("Address must be 10 to 100 characters.");
        }

        await Admission.findByIdAndUpdate(req.params.id, {
            student_name,
            father_name,
            gender: req.body.gender,
            phone,
            guardian_phone,
            city: (req.body.city || "").trim(),
            address,
            class: req.body.class,
            session: req.body.session,
            admission_type: req.body.admission_type
        });
        res.redirect("/dashboard");
    } catch (error) {
        res.status(500).send("Error updating record: " + error.message);
    }
});

app.post("/admission/delete/:id", isAdmin, async (req, res) => {
    await Admission.findByIdAndDelete(req.params.id);
    res.redirect("/dashboard");
});