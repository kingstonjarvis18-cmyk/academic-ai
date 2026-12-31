import { processAcademicChat } from '../../server/aiCore';
import { AcademicAiError } from '../../server/aiConfig';
import { checkRateLimit, isDuplicateRequest, validatePayloadSize } from '../../server/security';

interface ChatRequestPayload {
  message?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  academicLevel?: string;
  subject?: string;
  language?: string;
  responseStyle?: string;
  thinkingMode?: boolean;
  requestId?: string;
}

export const handler = async (event: {
  httpMethod: string;
  body: string | null;
  headers?: Record<string, string | undefined>;
}) => {
  const headers = {
    'Content-Type': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
  };

  // 1. Validate HTTP method
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        ...headers,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        success: false,
        errorCode: 'INVALID_REQUEST',
        error: 'Method Not Allowed. Use POST.',
      }),
    };
  }

  // 2. Client IP Rate Limiting
  const clientIp =
    event.headers?.['x-forwarded-for']?.split(',')[0].trim() ||
    event.headers?.['client-ip'] ||
    '127.0.0.1';

  const rateCheck = checkRateLimit(clientIp, 60, 60000);
  if (!rateCheck.allowed) {
    return {
      statusCode: 429,
      headers,
      body: JSON.stringify({
        success: false,
        errorCode: 'RATE_LIMITED',
        error: 'Too many requests. Please wait a moment before asking another question.',
      }),
    };
  }

  // 3. Payload size check
  const sizeCheck = validatePayloadSize(event.body, 512000);
  if (!sizeCheck.valid) {
    return {
      statusCode: 413,
      headers,
      body: JSON.stringify({
        success: false,
        errorCode: 'INVALID_REQUEST',
        error: 'Request payload is too large. Please shorten your message or history.',
      }),
    };
  }

  // 4. Validate request body
  if (!event.body) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        errorCode: 'INVALID_REQUEST',
        error: 'Missing request payload.',
      }),
    };
  }

  let payload: ChatRequestPayload;
  try {
    payload = JSON.parse(event.body);
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        errorCode: 'INVALID_REQUEST',
        error: 'Invalid JSON request payload.',
      }),
    };
  }

  // 5. Deduplication check
  if (payload.requestId && isDuplicateRequest(payload.requestId)) {
    return {
      statusCode: 409,
      headers,
      body: JSON.stringify({
        success: false,
        errorCode: 'INVALID_REQUEST',
        error: 'A duplicate request is already in progress.',
      }),
    };
  }

  const { message, history, academicLevel, subject, language, responseStyle, thinkingMode } = payload;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        errorCode: 'INVALID_REQUEST',
        error: 'Please enter a valid question or study topic.',
      }),
    };
  }

  try {
    const result = await processAcademicChat({
      message,
      history,
      academicLevel,
      subject,
      language,
      responseStyle,
      thinkingMode,
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: result.message,
        thinkingUsed: result.thinkingUsed,
      }),
    };
  } catch (err: unknown) {
    console.error('Netlify function chat error:', err);

    if (err instanceof AcademicAiError) {
      return {
        statusCode: err.statusCode,
        headers,
        body: JSON.stringify({
          success: false,
          errorCode: err.errorCode,
          error: err.message,
          message: err.message,
        }),
      };
    }

    const rawError = err instanceof Error ? err.message : String(err);
    if (rawError.includes('quota') || rawError.includes('429') || rawError.includes('RESOURCE_EXHAUSTED')) {
      return {
        statusCode: 429,
        headers,
        body: JSON.stringify({
          success: false,
          errorCode: 'AI_QUOTA_EXCEEDED',
          error: 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.',
          message: 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.',
        }),
      };
    }

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        errorCode: 'AI_UNAVAILABLE',
        error: 'Academic Hub AI is temporarily unavailable. Please try again.',
        message: 'Academic Hub AI is temporarily unavailable. Please try again.',
      }),
    };
  }
};
