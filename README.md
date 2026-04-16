# PDF to Quiz Generator (QuizGen AI)

A full-stack, AI-powered web application that turns any PDF document into interactive quizzes using Gemini Vision and Gemini 1.5 Pro.

## 🚀 Features
- **Smart PDF Processing:** Extracts both text and images/diagrams from PDFs.
- **Vision AI Support:** Uses Gemini Vision (or Tesseract fallback) to read tables and charts.
- **Dynamic Quiz Generation:** Generates Multiple Choice, True/False, and Short Answer questions based on the extracted content using LLMs.
- **Aetheris Deep UI:** Built with a stunning, cinematic, responsive dark-mode Glassmorphism design system.
- **Performance Tracking:** Grades your answers instantly and shows corrections with visual cues.

---

## 🏗 System Architecture

### Frontend
- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS V4 + Custom CSS (Glassmorphism & Gradients)
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **API Client:** Axios

### Backend
- **Framework:** FastAPI (Python)
- **Database:** MongoDB (Motor Async)
- **PDF Extraction:** PyMuPDF (fitz)
- **Image OCR/Analysis:** Google Gemini Vision (generativeai) / PyTesseract
- **LLM Engine:** Gemini 1.5 Pro

---

## 💻 Local Setup & Running

### 1. Database Setup
Start a local MongoDB instance. If using Docker:
```bash
docker run -d -p 27017:27017 --name mongo mongo:latest
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows: venv\\Scripts\\activate
# On Mac/Linux: source venv/bin/activate

pip install -r requirements.txt

# Rename .env.example to .env and add your Gemini API Key
cp .env.example .env

# Run FastAPI Server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
Backend runs at `http://localhost:8000`. Swagger docs at `http://localhost:8000/docs`.

### 3. Frontend Setup
```bash
cd frontend
npm install

# Run Next.js Dev Server
npm run dev
```
Frontend runs at `http://localhost:3000`.

---

## Environment Variables
**Backend (.env)**
```env
GEMINI_API_KEY=your_gemini_api_key_here
MONGODB_URL=mongodb://localhost:27017
DB_NAME=quizgen
UPLOAD_DIR=uploads
EXTRACTED_DIR=extracted
MAX_FILE_SIZE_MB=50
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```
