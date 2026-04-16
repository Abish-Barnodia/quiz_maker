const express = require('express');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const { getDb } = require('../utils/database');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were', 'have', 'has', 'had',
  'you', 'your', 'about', 'into', 'over', 'under', 'between', 'each', 'all', 'can', 'will', 'shall',
  'their', 'there', 'what', 'which', 'when', 'where', 'who', 'why', 'how', 'also', 'than', 'then',
  'but', 'not', 'only', 'use', 'used', 'using', 'based', 'figure', 'table', 'diagram', 'chart', 'pdf'
]);

function cleanText(text) {
  return (text || '')
    .replace(/\s+/g, ' ')
    .replace(/\u0000/g, '')
    .trim();
}

function splitSentences(text) {
  return cleanText(text)
    .split(/(?<=[.!?])\s+/)
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length >= 30);
}

function extractKeywords(text, limit = 12) {
  const counts = new Map();
  cleanText(text)
    .toLowerCase()
    .match(/[a-z0-9][a-z0-9-]{2,}/g)
    ?.forEach(word => {
      if (STOP_WORDS.has(word)) return;
      counts.set(word, (counts.get(word) || 0) + 1);
    });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word)
    .slice(0, limit);
}

function makeDistractors(answer, seedWords) {
  const safeAnswer = cleanText(answer);
  const words = seedWords.filter(word => word.toLowerCase() !== safeAnswer.toLowerCase());
  const filler = ['None of the above', 'All of the above', 'Cannot be determined from the text'];
  const options = [];

  if (words[0]) options.push(words[0]);
  if (words[1]) options.push(words[1]);
  if (words[2]) options.push(words[2]);

  while (options.length < 3) {
    options.push(filler[options.length % filler.length]);
  }

  return [`A. ${safeAnswer}`, `B. ${options[0]}`, `C. ${options[1]}`, `D. ${options[2]}`];
}

function buildFallbackQuiz(extractedText, numQuestions, difficulty, questionTypes, topic) {
  const sentences = splitSentences(extractedText);
  const keywords = extractKeywords(extractedText, Math.max(8, numQuestions * 2));
  const questionPool = sentences.length ? sentences : [cleanText(extractedText).slice(0, 180) || 'the provided study material'];
  const allowedTypes = Array.isArray(questionTypes) && questionTypes.length ? questionTypes : ['mcq'];
  const questions = [];

  for (let i = 0; i < numQuestions; i += 1) {
    const type = allowedTypes[i % allowedTypes.length];
    const snippet = questionPool[i % questionPool.length];
    const keyword = keywords[i % Math.max(keywords.length, 1)] || 'the document';
    const topicText = topic ? ` about ${topic}` : '';

    if (type === 'true_false') {
      questions.push({
        type: 'true_false',
        question: `True or False: The study material discusses ${keyword}${topicText}.`,
        options: ['True', 'False'],
        answer: 'True',
        explanation: `The fallback generator derived this from the extracted text mentioning ${keyword}.`,
        is_image_based: /figure|diagram|chart|table|image|graph|flowchart/i.test(snippet),
      });
      continue;
    }

    if (type === 'short_answer') {
      questions.push({
        type: 'short_answer',
        question: `Briefly explain the key idea in this excerpt${topicText}: ${snippet.slice(0, 140)}${snippet.length > 140 ? '...' : ''}`,
        options: [],
        answer: snippet,
        explanation: 'Use the excerpt as the model answer and mention the main concept.',
        is_image_based: /figure|diagram|chart|table|image|graph|flowchart/i.test(snippet),
      });
      continue;
    }

    questions.push({
      type: 'mcq',
      question: `Which option best matches the key idea from the study material${topicText}?`,
      options: makeDistractors(snippet, keywords),
      answer: 'A',
      explanation: `Option A is taken directly from the extracted material: ${snippet}.`,
      is_image_based: /figure|diagram|chart|table|image|graph|flowchart/i.test(snippet),
    });
  }

  return {
    title: topic ? `Quiz on ${topic}` : 'Generated Quiz',
    questions,
  };
}

function buildPrompt(extractedText, numQuestions, difficulty, questionTypes, topic) {
  const typesStr = questionTypes.join(", ").toUpperCase();
  const topicNote = topic ? ` Focus specifically on the topic: '${topic}'.` : "";

  return `You are an intelligent teacher and quiz creator. Based on the following study material AND the attached PDF document (including all its visual content), generate a quiz.

Requirements:
- Generate exactly ${numQuestions} questions total
- Question types to include: ${typesStr}
- Difficulty level: ${difficulty.toUpperCase()}${topicNote}
- Focus on key concepts, definitions, and important facts

**CRITICAL — IMAGE & DIAGRAM-BASED QUESTIONS:**
- You MUST carefully analyze every diagram, figure, chart, graph, table, flowchart, illustration, and image present in the PDF document.
- At least 30-40% of the questions MUST be based directly on visual/image content found in the document (diagrams, flowcharts, graphs, charts, tables, figures, illustrations).
- For image-based questions, reference the specific figure/diagram/chart in the question text. For example: "Based on Figure 3..." or "According to the diagram showing..." or "Looking at the flowchart for..."
- Ask about data shown in graphs/charts, steps shown in flowcharts, relationships shown in diagrams, values in tables, etc.
- DO NOT skip or ignore any visual content in the document.

- Provide correct answers for all questions
- For MCQ: provide exactly 4 options labeled A, B, C, D
- For True/False: answer must be "True" or "False"
- For Short Answer: provide a concise model answer

Return ONLY valid JSON with this exact structure:
{
  "title": "Quiz on [main topic]",
  "questions": [
    {
      "type": "mcq",
      "question": "What is...",
      "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
      "answer": "A",
      "explanation": "Brief explanation of the correct answer",
      "is_image_based": false
    },
    {
      "type": "mcq",
      "question": "Based on the diagram in Figure 2, which component...",
      "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
      "answer": "B",
      "explanation": "As shown in the diagram...",
      "is_image_based": true
    },
    {
      "type": "true_false",
      "question": "According to the chart showing..., the value of X is greater than Y.",
      "options": ["True", "False"],
      "answer": "True",
      "explanation": "The chart clearly shows...",
      "is_image_based": true
    },
    {
      "type": "short_answer",
      "question": "Explain...",
      "options": [],
      "answer": "Model answer here",
      "explanation": "Key points to include",
      "is_image_based": false
    }
  ]
}

Study Material Excerpt:
${extractedText ? extractedText.substring(0, 5000) : "Use the primary PDF document provided. Analyze BOTH text and all visual content."}
`;
}

async function generateWithGemini(prompt, fileId) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('Gemini API key is not configured.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ 
    model: "gemini-2.0-flash",
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
    }
  });

  // Build the content parts
  const parts = [];

  // If we have the original PDF file, attach it as inline data for Gemini's native PDF vision
  const pdfPath = path.join(__dirname, '..', UPLOAD_DIR, `${fileId}.pdf`);
  if (fileId && fs.existsSync(pdfPath)) {
    const pdfBuffer = fs.readFileSync(pdfPath);
    const base64Data = pdfBuffer.toString('base64');
    
    parts.push({
      inlineData: {
        mimeType: "application/pdf",
        data: base64Data,
      }
    });
    console.log(`[Gemini] Attached PDF file (${(pdfBuffer.length / 1024 / 1024).toFixed(2)} MB) for vision analysis`);
  } else {
    console.warn(`[Gemini] PDF file not found at ${pdfPath}, generating from text only`);
  }

  // Add the text prompt
  parts.push({ text: prompt });

  console.log('[Gemini] Sending request to Gemini 2.0 Flash with PDF vision...');
  const result = await model.generateContent(parts);
  const response = result.response;
  let rawText = response.text().trim();

  // Clean up markdown code fences if present
  const match = rawText.match(/```(?:json)?([\s\S]*?)```/);
  if (match) {
    rawText = match[1].trim();
  }

  const parsed = JSON.parse(rawText);
  
  // Log image-based question stats
  const imageQuestions = (parsed.questions || []).filter(q => q.is_image_based);
  console.log(`[Gemini] Generated ${(parsed.questions || []).length} questions total, ${imageQuestions.length} image/diagram-based`);

  return parsed;
}

router.post('/generate-quiz', async (req, res) => {
  try {
    const { file_id, num_questions = 15, difficulty = 'medium', question_types = ['mcq', 'true_false', 'short_answer'], topic } = req.body;
    const db = getDb();

    const extractedDoc = await db.extracted.findOne({ file_id });
    if (!extractedDoc) {
      return res.status(400).json({ detail: "Cannot find extracted PDF content in database. Process PDF first." });
    }

    const extractedText = cleanText([extractedDoc.full_text, extractedDoc.combined_ocr_text].filter(Boolean).join('\n\n'));

    const prompt = buildPrompt(extractedText, num_questions, difficulty, question_types, topic);

    let quizData;
    try {
      quizData = await generateWithGemini(prompt, file_id);
    } catch (e) {
      console.warn('Gemini generation failed, using fallback quiz generator:', e.message);
      quizData = buildFallbackQuiz(extractedText, num_questions, difficulty, question_types, topic);
    }

    if (!quizData || !Array.isArray(quizData.questions)) {
      quizData = buildFallbackQuiz(extractedText, num_questions, difficulty, question_types, topic);
    }

    const quizId = uuidv4();
    const quizDoc = {
      _id: quizId,
      file_id,
      title: quizData.title || "Generated Quiz",
      questions: quizData.questions || [],
      num_questions: (quizData.questions || []).length,
      difficulty,
      question_types,
      topic,
      created_at: new Date()
    };

    if (db) {
      await db.quizzes.insertOne(quizDoc);
      await db.pdfs.updateOne({ _id: file_id }, { $set: { quiz_id: quizId } });
    }

    res.json({
      quiz_id: quizId,
      title: quizDoc.title,
      num_questions: quizDoc.num_questions,
      difficulty,
      questions: quizDoc.questions,
      created_at: quizDoc.created_at.toISOString()
    });

  } catch (err) {
    console.error("AI Generation failed:", err);
    res.status(500).json({ detail: `AI generation failed: ${err.message}` });
  }
});

router.get('/quiz/:quiz_id', async (req, res) => {
  const { quiz_id } = req.params;
  const db = getDb();
  const quiz = await db.quizzes.findOne({ _id: quiz_id });
  
  if (!quiz) {
    return res.status(404).json({ detail: "Quiz not found" });
  }

  res.json(quiz);
});

router.post('/quiz/:quiz_id/attempt', async (req, res) => {
  try {
    const { quiz_id } = req.params;
    const { answers: userAnswers } = req.body;
    const db = getDb();
    
    const quiz = await db.quizzes.findOne({ _id: quiz_id });
    if (!quiz) {
      return res.status(404).json({ detail: "Quiz not found" });
    }

    const questions = quiz.questions || [];
    const results = [];
    let score = 0;

    questions.forEach((question, i) => {
      const qType = question.type;
      const correct = question.answer || "";
      const userAns = userAnswers[String(i)] || "";

      let isCorrect = false;
      if (qType === 'mcq') {
        const userPrefix = userAns.includes('.') ? userAns.split('.')[0].trim().toUpperCase() : userAns.trim().toUpperCase();
        const correctPrefix = correct.trim().toUpperCase();
        isCorrect = userPrefix === correctPrefix;
      } else if (qType === 'true_false') {
        isCorrect = userAns.trim().toUpperCase() === correct.trim().toUpperCase();
      } else {
        isCorrect = Boolean(userAns.trim());
      }

      if (isCorrect) score += 1;

      let correctFullText = correct;
      if (qType === 'mcq') {
        const matchingOpt = (question.options || []).find(opt => opt.startsWith(correct));
        if (matchingOpt) correctFullText = matchingOpt;
      }

      results.push({
        question_index: i,
        question: question.question,
        user_answer: userAns,
        correct_answer: correctFullText,
        is_correct: isCorrect,
        is_image_based: question.is_image_based || false,
        explanation: question.explanation || ""
      });
    });

    const attemptId = uuidv4();
    const attemptDoc = {
      _id: attemptId,
      quiz_id,
      answers: userAnswers,
      results,
      score,
      total: questions.length,
      percentage: questions.length ? Number(((score / questions.length) * 100).toFixed(1)) : 0,
      submitted_at: new Date()
    };

    if (db) {
      await db.attempts.insertOne(attemptDoc);
    }

    res.json({
      attempt_id: attemptId,
      quiz_id,
      score,
      total: questions.length,
      percentage: attemptDoc.percentage,
      results,
      submitted_at: attemptDoc.submitted_at.toISOString()
    });
  } catch (err) {
    res.status(500).json({ detail: err.message });
  }
});

module.exports = router;
