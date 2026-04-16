const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../utils/database');

const router = express.Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
const MAX_SIZE_MB = parseInt(process.env.MAX_FILE_SIZE_MB || '50', 10);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const fileId = uuidv4();
    req.fileId = fileId; // Store for later
    cb(null, `${fileId}.pdf`);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ detail: 'No file uploaded' });
    }

    const { file } = req;
    const fileId = req.fileId;
    const sizeMb = file.size / (1024 * 1024);

    const db = getDb();
    const doc = {
      _id: fileId,
      original_name: file.originalname,
      stored_name: file.filename,
      file_path: file.path,
      size_mb: parseFloat(sizeMb.toFixed(2)),
      status: 'uploaded',
      uploaded_at: new Date(),
      quiz_id: null,
    };

    if (db) {
      await db.pdfs.insertOne(doc);
    }

    res.json({
      file_id: fileId,
      filename: file.originalname,
      size_mb: parseFloat(sizeMb.toFixed(2)),
      status: 'uploaded',
      message: 'PDF uploaded successfully'
    });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

router.get('/uploads', async (req, res) => {
  const db = getDb();
  if (!db) {
    return res.json({ uploads: [] });
  }

  // Very loose mock of getting uploads
  const cursor = await db.pdfs.find().toArray();
  const sorted = cursor.sort((a, b) => new Date(b.uploaded_at) - new Date(a.uploaded_at)).slice(0, 10);
  
  res.json({ uploads: sorted });
});

module.exports = router;
