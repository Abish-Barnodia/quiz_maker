const express = require('express');
const { getDb } = require('../utils/database');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

// With Gemini, we don't need a separate OCR step.
// Gemini 2.0 Flash reads PDFs natively including all visual content (diagrams, charts, images).
// This route verifies the PDF exists and marks it ready for Gemini vision analysis.
router.post('/ocr/:file_id', async (req, res) => {
  const { file_id } = req.params;
  const db = getDb();

  const filePath = path.join(__dirname, '..', UPLOAD_DIR, `${file_id}.pdf`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ detail: "PDF not found for OCR" });
  }

  try {
    if (db) {
      await db.extracted.updateOne(
        { file_id },
        {
          $set: {
            ocr_processed_at: new Date(),
            ocr_method: "gemini-vision"
          }
        }
      );
    }

    res.json({
      file_id,
      ocr_results: [],
      combined_ocr_text: "PDF ready for Gemini vision analysis. All diagrams, charts, tables, and images will be analyzed during quiz generation.",
      image_count: 0,
      method: "gemini-vision"
    });
  } catch (error) {
    console.error("OCR step failed", error);
    res.status(500).json({ detail: `OCR processing failed: ${error.message}` });
  }
});

module.exports = router;
