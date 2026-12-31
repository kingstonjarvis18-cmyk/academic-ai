import { processAcademicTool } from '../../server/toolsAiCore';
import { AcademicAiError } from '../../server/aiConfig';
import { checkRateLimit, isDuplicateRequest, validatePayloadSize } from '../../server/security';
import { StudyToolType } from '../../src/types';

interface ToolRequestPayload {
  tool?: StudyToolType;
  input?: Record<string, unknown>;
  academicLevel?: string;
  subject?: string;
  language?: string;
  responseStyle?: string;
  thinkingMode?: boolean;
  requestId?: string;
}

const ALLOWED_TOOLS: StudyToolType[] = [
  'summarizer',
  'notes',
  'mcq',
  'quiz',
  'flashcards',
  'math',
  'coding',
  'planner',
  'research_assistant',
  'research_methodology',
  'research_paper',
  'literature_review',
  'web_research',
  'citation_assistant',
  'teach_me',
  'exam_prep',
  'document_study',
];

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
        error: 'Too many study tool requests. Please wait a moment before trying again.',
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
        error: 'Request payload is too large. Please shorten your input or document.',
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

  let payload: ToolRequestPayload;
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
        error: 'A duplicate study tool request is already in progress.',
      }),
    };
  }

  const { tool, input, academicLevel, subject, language, responseStyle, thinkingMode } = payload;

  if (!tool || !ALLOWED_TOOLS.includes(tool)) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        error: `Invalid study tool requested. Supported tools: ${ALLOWED_TOOLS.join(', ')}`,
      }),
    };
  }

  if (!input || typeof input !== 'object') {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ success: false, error: 'Missing tool input parameters.' }),
    };
  }

  // Size limit checks based on tool
  if (tool === 'summarizer' && typeof input.text === 'string' && input.text.length > 50000) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'Your input is too large. Please shorten it to under 50,000 characters and try again.',
      }),
    };
  }

  if (tool === 'notes' && typeof input.source === 'string' && input.source.length > 50000) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'Your input is too large. Please shorten it and try again.',
      }),
    };
  }

  if (tool === 'coding' && typeof input.code === 'string' && input.code.length > 30000) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'Your code is too large. Please shorten it and try again.',
      }),
    };
  }

  try {
    const result = await processAcademicTool({
      tool,
      input,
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
        data: result.data,
        rawMarkdown: result.rawMarkdown,
        thinkingUsed: result.thinkingUsed,
      }),
    };
  } catch (err: unknown) {
    console.error(`AI Tool Error [${tool}]:`, err);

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

    const rawError = err instanceof Error ? err.message : 'Unknown AI processing error';

    if (rawError.includes('quota') || rawError.includes('rate') || rawError.includes('429') || rawError.includes('RESOURCE_EXHAUSTED')) {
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
        error: 'Failed to process study tool request. Please try again.',
        message: 'Failed to process study tool request. Please try again.',
      }),
    };
  }
};
