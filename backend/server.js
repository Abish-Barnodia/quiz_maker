const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { connectDb } = require('./utils/database');

const uploadRouter = require('./routes/upload');
const processRouter = require('./routes/process');
const ocrRouter = require('./routes/ocr');
const quizRouter = require('./routes/quiz');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));

app.use(express.json());

// Ensure directories exist
const uploadDir = path.join(__dirname, 'uploads');
const extractedDir = path.join(__dirname, 'extracted');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(extractedDir)) fs.mkdirSync(extractedDir);

app.use('/uploads', express.static(uploadDir));

app.use('/api', uploadRouter);
app.use('/api', processRouter);
app.use('/api', ocrRouter);
app.use('/api', quizRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'PDF to Quiz Generator API is running' });
});

app.listen(PORT, async () => {
  await connectDb();
  console.log(`Server is running on http://localhost:${PORT}`);
});
