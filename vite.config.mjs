import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'api-chat-dev-server',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url === '/api/chat' && req.method === 'POST') {
              let body = '';
              req.on('data', (chunk) => {
                body += chunk;
              });
              req.on('end', async () => {
                try {
                  const parsed = JSON.parse(body || '{}');
                  const message = parsed.message;
                  if (!message || typeof message !== 'string' || !message.trim()) {
                    res.statusCode = 400;
                    res.setHeader('Content-Type', 'application/json');
                    return res.end(JSON.stringify({ error: 'Message is required' }));
                  }

                  const apiKey =
                    env.GEMINI_API_KEY ||
                    env.VITE_GEMINI_API_KEY ||
                    process.env.GEMINI_API_KEY ||
                    process.env.VITE_GEMINI_API_KEY;

                  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
                    res.statusCode = 500;
                    res.setHeader('Content-Type', 'application/json');
                    return res.end(
                      JSON.stringify({
                        error:
                          'GEMINI_API_KEY is not configured. Please add your actual Gemini API key in .env.local'
                      })
                    );
                  }

                  const genAI = new GoogleGenerativeAI(apiKey);
                  let answer = "";
                  try {
                    const model = genAI.getGenerativeModel({
                      model: 'gemini-3.6-flash',
                      systemInstruction:
                        'You are the IPSA Study Assistant, an intelligent academic doubt-solving companion for IPS Academy students. Your goal is to answer student questions clearly and concisely regarding Previous Year Questions (PYQs), academic study materials, syllabus, notes, exam patterns, subject concepts, and academic guidance. Be polite, encouraging, well-structured, and helpful.'
                    });
                    const result = await model.generateContent(message);
                    const response = await result.response;
                    answer = response.text();
                  } catch (primaryErr) {
                    const fallbackModel = genAI.getGenerativeModel({
                      model: 'gemini-3.8-flash',
                      systemInstruction:
                        'You are the IPSA Study Assistant, an intelligent academic doubt-solving companion for IPS Academy students. Your goal is to answer student questions clearly and concisely regarding Previous Year Questions (PYQs), academic study materials, syllabus, notes, exam patterns, subject concepts, and academic guidance. Be polite, encouraging, well-structured, and helpful.'
                    });
                    const result = await fallbackModel.generateContent(message);
                    const response = await result.response;
                    answer = response.text();
                  }

                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(JSON.stringify({ answer }));
                } catch (err) {
                  console.error('Vite dev api/chat error:', err);
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  return res.end(
                    JSON.stringify({
                      error: err.message || 'Internal error processing doubt query'
                    })
                  );
                }
              });
              return;
            }
            next();
          });
        }
      }
    ]
  };
});
