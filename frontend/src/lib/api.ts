import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_URL,
});

export const uploadPDF = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const res = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
};

export const processPDF = async (fileId: string) => {
  const res = await api.post(`/process/${fileId}`);
  return res.data;
};

export const runOCR = async (fileId: string) => {
  const res = await api.post(`/ocr/${fileId}`);
  return res.data;
};

export const generateQuiz = async (
  fileId: string, 
  numQuestions: number, 
  difficulty: string,
  questionTypes: string[],
  topic?: string
) => {
  const res = await api.post('/generate-quiz', {
    file_id: fileId,
    num_questions: numQuestions,
    difficulty: difficulty,
    question_types: questionTypes,
    topic: topic || undefined
  });
  return res.data;
};

export const getQuiz = async (quizId: string) => {
  const res = await api.get(`/quiz/${quizId}`);
  return res.data;
};

export const submitQuizAttempt = async (quizId: string, answers: Record<string, string>) => {
  const res = await api.post(`/quiz/${quizId}/attempt`, {
    quiz_id: quizId,
    answers: answers
  });
  return res.data;
};
