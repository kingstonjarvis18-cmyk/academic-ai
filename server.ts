import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { processAcademicChat } from './server/aiCore';
import { processAcademicTool } from './server/toolsAiCore';
import { AcademicAiError } from './server/aiConfig';
import { checkRateLimit, isDuplicateRequest } from './server/security';
import { StudyToolType } from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security headers middleware
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // JSON parser with safe size limit (512 KB)
  app.use(express.json({ limit: '512kb' }));

  // Shared chat handler for both Netlify Function path and standard API path
  const handleChatRequest = async (req: Request, res: Response) => {
    try {
      const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.ip || '127.0.0.1';
      const rate = checkRateLimit(clientIp, 60, 60000);
      if (!rate.allowed) {
        res.status(429).json({
          success: false,
          errorCode: 'RATE_LIMITED',
          error: 'Too many requests. Please wait a moment before asking another question.',
        });
        return;
      }

      const { message, history, academicLevel, subject, language, responseStyle, thinkingMode, requestId } = req.body || {};

      if (requestId && isDuplicateRequest(requestId)) {
        res.status(409).json({
          success: false,
          errorCode: 'INVALID_REQUEST',
          error: 'A duplicate request is already in progress.',
        });
        return;
      }

      // 1. Validate message
      if (!message || typeof message !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Please provide a valid question or study inquiry.',
        });
        return;
      }

      const trimmedMessage = message.trim();
      if (!trimmedMessage) {
        res.status(400).json({
          success: false,
          error: 'Your message cannot be empty.',
        });
        return;
      }

      if (trimmedMessage.length > 10000) {
        res.status(400).json({
          success: false,
          error: 'Your message exceeds the 10,000 character limit. Please shorten your question.',
        });
        return;
      }

      // 2. Validate history
      let safeHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [];
      if (Array.isArray(history)) {
        safeHistory = history
          .filter(
            (item): item is { role: 'user' | 'assistant'; content: string } =>
              item &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.content === 'string' &&
              item.content.trim().length > 0
          )
          .slice(-16);
      }

      // 3. Process with Gemini
      const result = await processAcademicChat({
        message: trimmedMessage,
        history: safeHistory,
        academicLevel,
        subject,
        language,
        responseStyle,
        thinkingMode,
      });

      res.status(200).json({
        success: true,
        message: result.message,
        thinkingUsed: result.thinkingUsed,
      });
    } catch (err: unknown) {
      console.error('Error handling academic chat request:', err);

      if (err instanceof AcademicAiError) {
        res.status(err.statusCode).json({
          success: false,
          errorCode: err.errorCode,
          error: err.message,
          message: err.message,
        });
        return;
      }

      const errorMessage = err instanceof Error ? err.message : String(err);

      if (errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('quota') || errorMessage.includes('429')) {
        res.status(429).json({
          success: false,
          errorCode: 'AI_QUOTA_EXCEEDED',
          error: 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.',
          message: 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.',
        });
        return;
      }

      if (errorMessage.includes('GEMINI_API_KEY')) {
        res.status(500).json({
          success: false,
          errorCode: 'AI_CONFIG_INCOMPLETE',
          error: 'AI service configuration is incomplete.',
          message: 'AI service configuration is incomplete.',
        });
        return;
      }

      if (errorMessage.includes('ENOTFOUND') || errorMessage.includes('fetch failed')) {
        res.status(503).json({
          success: false,
          errorCode: 'AI_UNAVAILABLE',
          error: 'Please check your internet connection and try again.',
          message: 'Please check your internet connection and try again.',
        });
        return;
      }

      res.status(500).json({
        success: false,
        errorCode: 'AI_UNAVAILABLE',
        error: 'Academic Hub AI is temporarily unavailable. Please try again.',
        message: 'Academic Hub AI is temporarily unavailable. Please try again.',
      });
    }
  };

  // Shared tools handler for Phase 2 AI Study Tools
  const handleToolRequest = async (req: Request, res: Response) => {
    try {
      const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.ip || '127.0.0.1';
      const rate = checkRateLimit(clientIp, 60, 60000);
      if (!rate.allowed) {
        res.status(429).json({
          success: false,
          errorCode: 'RATE_LIMITED',
          error: 'Too many requests. Please wait a moment before trying again.',
        });
        return;
      }

      const { tool, input, academicLevel, subject, language, responseStyle, thinkingMode, requestId } = req.body || {};

      if (requestId && isDuplicateRequest(requestId)) {
        res.status(409).json({
          success: false,
          errorCode: 'INVALID_REQUEST',
          error: 'A duplicate study tool request is already in progress.',
        });
        return;
      }

      if (!tool || typeof tool !== 'string') {
        res.status(400).json({ success: false, errorCode: 'INVALID_REQUEST', error: 'Invalid study tool requested.' });
        return;
      }

      if (!input || typeof input !== 'object') {
        res.status(400).json({ success: false, errorCode: 'INVALID_REQUEST', error: 'Missing tool input parameters.' });
        return;
      }

      const result = await processAcademicTool({
        tool: tool as StudyToolType,
        input,
        academicLevel,
        subject,
        language,
        responseStyle,
        thinkingMode,
      });

      res.status(200).json({
        success: true,
        data: result.data,
        rawMarkdown: result.rawMarkdown,
        thinkingUsed: result.thinkingUsed,
      });
    } catch (err: unknown) {
      console.error('Error handling tool request:', err);

      if (err instanceof AcademicAiError) {
        res.status(err.statusCode).json({
          success: false,
          errorCode: err.errorCode,
          error: err.message,
          message: err.message,
        });
        return;
      }

      const errorMessage = err instanceof Error ? err.message : String(err);

      if (errorMessage.includes('GEMINI_API_KEY')) {
        res.status(500).json({
          success: false,
          errorCode: 'AI_CONFIG_INCOMPLETE',
          error: 'AI service configuration is incomplete.',
          message: 'AI service configuration is incomplete.',
        });
        return;
      }

      if (errorMessage.includes('quota') || errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          success: false,
          errorCode: 'AI_QUOTA_EXCEEDED',
          error: 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.',
          message: 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.',
        });
        return;
      }

      res.status(500).json({
        success: false,
        errorCode: 'AI_UNAVAILABLE',
        error: 'Failed to process study tool request. Please try again.',
        message: 'Failed to process study tool request. Please try again.',
      });
    }
  };

  // Register endpoints for Netlify functions compatibility and local /api
  app.post('/.netlify/functions/chat', handleChatRequest);
  app.post('/api/chat', handleChatRequest);
  app.all('/api/chat', (_req, res) => {
    res.status(405).json({ success: false, errorCode: 'INVALID_REQUEST', error: 'Method Not Allowed. Use POST.' });
  });
  app.all('/.netlify/functions/chat', (_req, res) => {
    res.status(405).json({ success: false, errorCode: 'INVALID_REQUEST', error: 'Method Not Allowed. Use POST.' });
  });

  app.post('/.netlify/functions/ai', handleToolRequest);
  app.post('/api/ai', handleToolRequest);
  app.all('/api/ai', (_req, res) => {
    res.status(405).json({ success: false, errorCode: 'INVALID_REQUEST', error: 'Method Not Allowed. Use POST.' });
  });
  app.all('/.netlify/functions/ai', (_req, res) => {
    res.status(405).json({ success: false, errorCode: 'INVALID_REQUEST', error: 'Method Not Allowed. Use POST.' });
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'Academic Hub AI', version: '1.0.0' });
  });

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const httpServer = http.createServer(app);
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`Academic Hub AI dev server running on http://0.0.0.0:${PORT}`);
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Academic Hub AI production server running on http://0.0.0.0:${PORT}`);
    });
  }
}

startServer();
