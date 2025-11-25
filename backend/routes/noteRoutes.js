const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Note = require("../models/Note");

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// POST /api/notes - upload a note
router.post("/", upload.single("file"), async (req, res) => {
  try {
    const { title, subject, description, uploadedBy } = req.body;

    if (!title || !subject || !uploadedBy) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "File is required" });
    }

    const newNote = new Note({
      title,
      subject,
      description,
      uploadedBy,
      filePath: `/uploads/${req.file.filename}`
    });

    const savedNote = await newNote.save();
    res.status(201).json(savedNote);
  } catch (error) {
    console.error("Error uploading note:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/notes - get all notes
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/notes/:id - delete a note
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    // remove file from disk
    const absoluteFilePath = path.join(__dirname, "..", note.filePath);
    fs.unlink(absoluteFilePath, (err) => {
      if (err) {
        console.warn("Could not delete file:", err.message);
      }
    });

    await Note.findByIdAndDelete(req.params.id);

    res.json({ message: "Note deleted" });
  } catch (error) {
    console.error("Error deleting note:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
