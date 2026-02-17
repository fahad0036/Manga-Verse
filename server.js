const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "public/uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

let mangas = [];

// Load manga data from file on startup
const dataFile = path.join(__dirname, "mangas.json");
if (fs.existsSync(dataFile)) {
  try {
    mangas = JSON.parse(fs.readFileSync(dataFile, "utf-8"));
  } catch (err) {
    console.error("Error loading mangas.json:", err);
    mangas = [];
  }
}

// Save manga data to file
function saveMangaData() {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(mangas, null, 2));
  } catch (err) {
    console.error("Error saving mangas.json:", err);
  }
}

// File Upload Setup with validation
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, name + "-" + uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only images are allowed."), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Input validation helper
function validateInput(title, description) {
  const errors = [];
  
  if (!title || typeof title !== "string" || title.trim().length === 0) {
    errors.push("Title is required and must be a non-empty string");
  }
  if (title && title.length > 100) {
    errors.push("Title must be 100 characters or less");
  }
  
  if (!description || typeof description !== "string" || description.trim().length === 0) {
    errors.push("Description is required and must be a non-empty string");
  }
  if (description && description.length > 500) {
    errors.push("Description must be 500 characters or less");
  }
  
  return errors;
}

// Get all manga
app.get("/api/manga", (req, res) => {
  try {
    res.json(mangas);
  } catch (err) {
    console.error("Error fetching mangas:", err);
    res.status(500).json({ error: "Failed to fetch mangas" });
  }
});

// Upload manga
app.post("/api/upload", upload.single("cover"), (req, res) => {
  try {
    const { title, description } = req.body;

    // Validate input
    const validationErrors = validateInput(title, description);
    if (validationErrors.length > 0) {
      if (req.file) {
        fs.unlinkSync(path.join(uploadDir, req.file.filename));
      }
      return res.status(400).json({ errors: validationErrors });
    }

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ error: "Cover image is required" });
    }

    const newManga = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      cover: "/uploads/" + req.file.filename,
      createdAt: new Date().toISOString(),
    };

    mangas.push(newManga);
    saveMangaData();
    
    res.json({ message: "Manga uploaded successfully!", manga: newManga });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Failed to upload manga: " + err.message });
  }
});

// Error handling middleware for multer
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "FILE_TOO_LARGE") {
      return res.status(400).json({ error: "File too large. Maximum size is 5MB" });
    }
    return res.status(400).json({ error: "File upload error: " + err.message });
  }
  
  if (err) {
    return res.status(400).json({ error: err.message });
  }
  
  next();
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
