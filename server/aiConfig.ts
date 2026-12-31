import { GoogleGenAI, ThinkingLevel } from '@google/genai';

/**
 * Academic Hub AI — Central AI Model Configuration & Health Router
 * Centralized configuration for all Gemini model routing, quota management, and fallback execution.
 */

export const AI_MODELS = {
  // Fast, high-throughput primary model for general academic tasks and study tools
  fast: 'gemini-3.8-flash',
  // Advanced reasoning model for complex STEM derivations, code analysis, and deep research
  reasoning: 'gemini-3.1-pro-preview',
  // High-efficiency fallback model for rate-limited or constrained environments
  fallback: 'gemini-3.1-flash-lite',
} as const;

export type AiModelKey = keyof typeof AI_MODELS;
export type AiModelName = (typeof AI_MODELS)[AiModelKey];

export type AiErrorCode =
  | 'AI_QUOTA_EXCEEDED'
  | 'AI_CONFIG_INCOMPLETE'
  | 'AI_UNAVAILABLE'
  | 'INVALID_REQUEST'
  | 'RATE_LIMITED';

export class AcademicAiError extends Error {
  constructor(
    message: string,
    public errorCode: AiErrorCode,
    public statusCode: number = 500,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'AcademicAiError';
  }
}

interface ModelHealthRecord {
  isQuotaZero: boolean;
  cooldownUntil: number;
  consecutiveFailures: number;
  lastFailureTime?: number;
  lastErrorMessage?: string;
}

// In-memory model health registry (persists across requests during server runtime)
const modelHealthRegistry = new Map<string, ModelHealthRecord>();

function getModelHealth(model: string): ModelHealthRecord {
  let record = modelHealthRegistry.get(model);
  if (!record) {
    record = {
      isQuotaZero: false,
      cooldownUntil: 0,
      consecutiveFailures: 0,
    };
    modelHealthRegistry.set(model, record);
  }
  return record;
}

/**
 * Check if a model is currently available and not on quota cooldown
 */
export function isModelAvailable(model: string): boolean {
  const health = getModelHealth(model);
  if (health.isQuotaZero && Date.now() < health.cooldownUntil) {
    return false;
  }
  if (health.cooldownUntil > Date.now()) {
    return false;
  }
  return true;
}

/**
 * Record a successful call to a model (clears failure counters)
 */
export function recordModelSuccess(model: string): void {
  const health = getModelHealth(model);
  health.consecutiveFailures = 0;
  health.lastErrorMessage = undefined;
  // If it previously had quotaZero and succeeded, reset it
  if (health.isQuotaZero && health.cooldownUntil <= Date.now()) {
    health.isQuotaZero = false;
  }
}

/**
 * Diagnose an error to determine if it is a quota or rate-limit issue
 */
export function diagnoseGeminiError(err: unknown): {
  isQuotaExceeded: boolean;
  isQuotaZero: boolean;
  isRateLimit: boolean;
  retryDelayMs: number;
  cleanMessage: string;
} {
  const rawMsg = err instanceof Error ? err.message : String(err);
  const lower = rawMsg.toLowerCase();

  const is429 = lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota');
  const isZeroLimit =
    lower.includes('limit: 0') ||
    lower.includes('limit:0') ||
    lower.includes('free_tier_requests') && lower.includes('limit') ||
    lower.includes('free_tier_input_token_count');

  // Check for temporary rate limit (e.g., standard request rate limit with retry hint)
  const isRateLimit = is429 && !isZeroLimit;

  let retryDelayMs = 1500;
  // Extract retry delay if available in message (e.g. "retry in 3s")
  const retryMatch = rawMsg.match(/retry (?:in|after) ([0-9]+(?:\.[0-9]+)?)\s*s/i);
  if (retryMatch && retryMatch[1]) {
    const parsedSec = parseFloat(retryMatch[1]);
    if (!isNaN(parsedSec) && parsedSec > 0 && parsedSec <= 10) {
      retryDelayMs = Math.ceil(parsedSec * 1000);
    }
  }

  let cleanMessage = 'AI service is temporarily unavailable.';
  if (is429) {
    cleanMessage = 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.';
  }

  return {
    isQuotaExceeded: is429,
    isQuotaZero: isZeroLimit,
    isRateLimit,
    retryDelayMs,
    cleanMessage,
  };
}

/**
 * Record a failure on a model and update its cooldown
 */
export function recordModelFailure(model: string, err: unknown): void {
  const health = getModelHealth(model);
  health.consecutiveFailures += 1;
  health.lastFailureTime = Date.now();

  const diagnosis = diagnoseGeminiError(err);
  health.lastErrorMessage = err instanceof Error ? err.message : String(err);

  if (diagnosis.isQuotaZero) {
    // Zero quota on free tier (e.g., gemini-3.1-pro with free tier limit: 0)
    // Place on a 15-minute cooldown so we don't bombard the API and fail every request
    health.isQuotaZero = true;
    health.cooldownUntil = Date.now() + 15 * 60 * 1000;
    console.warn(`[AI Router] Model "${model}" reported quota limit: 0. Entering 15-minute cooldown.`);
  } else if (diagnosis.isQuotaExceeded) {
    // Quota exhausted - 5 minute cooldown
    health.cooldownUntil = Date.now() + 5 * 60 * 1000;
    console.warn(`[AI Router] Model "${model}" exceeded quota. Cooling down for 5 minutes.`);
  } else if (diagnosis.isRateLimit) {
    // Temporary rate limit - 30 second cooldown
    health.cooldownUntil = Date.now() + 30 * 1000;
    console.warn(`[AI Router] Model "${model}" hit rate limit. Cooling down for 30s.`);
  }
}

/**
 * Validate and initialize the GoogleGenAI client safely
 */
export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new AcademicAiError(
      'AI service configuration is incomplete.',
      'AI_CONFIG_INCOMPLETE',
      500,
      false
    );
  }

  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'academic-hub-ai',
      },
    },
  });
}

/**
 * Determine the optimal model and fallback sequence for a given academic task
 */
export function getAvailableModelForTask(options: {
  task?: string;
  tool?: string;
  isComplex?: boolean;
  thinkingRequested?: boolean;
}): {
  primaryModel: string;
  candidateModels: string[];
  enableThinking: boolean;
  thinkingLevel?: ThinkingLevel;
} {
  const complexTools = ['math', 'coding', 'research_paper', 'research_methodology'];
  const isToolComplex = options.tool ? complexTools.includes(options.tool) : false;
  const isComplex = Boolean(options.isComplex || isToolComplex);
  const thinkingRequested = options.thinkingRequested === true;

  // Check reasoning model availability
  const reasoningAvailable = isModelAvailable(AI_MODELS.reasoning);

  // Use reasoning model only when:
  // 1. Task is genuinely complex OR user explicitly requested high thinking
  // 2. The reasoning model is NOT currently on quota cooldown (e.g. limit: 0)
  if ((isComplex || thinkingRequested) && reasoningAvailable) {
    return {
      primaryModel: AI_MODELS.reasoning,
      candidateModels: [AI_MODELS.reasoning, AI_MODELS.fast, AI_MODELS.fallback],
      enableThinking: true,
      thinkingLevel: ThinkingLevel.HIGH,
    };
  }

  // Standard and fast mode: use gemini-3.8-flash directly
  // This avoids burning latency and quota on simple tasks
  const candidateModels: string[] = [];
  if (isModelAvailable(AI_MODELS.fast)) {
    candidateModels.push(AI_MODELS.fast);
  }
  if (isModelAvailable(AI_MODELS.fallback)) {
    candidateModels.push(AI_MODELS.fallback);
  }
  // If all were marked unavailable, still offer fast and fallback so user gets a fresh attempt
  if (candidateModels.length === 0) {
    candidateModels.push(AI_MODELS.fast, AI_MODELS.fallback);
  }

  return {
    primaryModel: candidateModels[0],
    candidateModels,
    enableThinking: false,
  };
}

/**
 * Execute an AI operation across candidate models with automatic quota detection,
 * single-attempt rate-limit retry, and graceful fallback.
 */
export async function executeWithModelFallback<T>(
  candidateModels: string[],
  operation: (model: string, isReasoningModel: boolean) => Promise<T>,
  contextName: string = 'academic operation'
): Promise<{ result: T; modelUsed: string }> {
  let lastError: unknown = null;
  let sawQuotaExceeded = false;

  for (let i = 0; i < candidateModels.length; i++) {
    const model = candidateModels[i];
    const isReasoning = model === AI_MODELS.reasoning;

    // Skip if on cooldown and we still have alternative models
    if (!isModelAvailable(model) && i < candidateModels.length - 1) {
      console.log(`[AI Router] Skipping "${model}" (on cooldown) for next fallback.`);
      continue;
    }

    try {
      const result = await operation(model, isReasoning);
      recordModelSuccess(model);
      return { result, modelUsed: model };
    } catch (err: unknown) {
      lastError = err;
      const diagnosis = diagnoseGeminiError(err);
      recordModelFailure(model, err);

      if (diagnosis.isQuotaExceeded) {
        sawQuotaExceeded = true;
      }

      // If it is a temporary rate limit (not limit: 0) and we haven't retried yet,
      // allow a single bounded retry with backoff before falling back
      if (diagnosis.isRateLimit && !diagnosis.isQuotaZero) {
        try {
          console.warn(`[AI Router] Temporary rate limit on "${model}". Waiting ${diagnosis.retryDelayMs}ms before bounded retry...`);
          await new Promise((resolve) => setTimeout(resolve, diagnosis.retryDelayMs));
          const retryResult = await operation(model, isReasoning);
          recordModelSuccess(model);
          return { result: retryResult, modelUsed: model };
        } catch (retryErr: unknown) {
          lastError = retryErr;
          recordModelFailure(model, retryErr);
          console.warn(`[AI Router] Bounded retry on "${model}" failed. Proceeding to fallback model.`);
        }
      }

      console.warn(`[AI Router] Model "${model}" failed for ${contextName}: ${diagnosis.cleanMessage}. Checking next fallback...`);
    }
  }

  // All models failed
  if (sawQuotaExceeded) {
    throw new AcademicAiError(
      'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.',
      'AI_QUOTA_EXCEEDED',
      429,
      false
    );
  }

  const errorMsg = lastError instanceof Error ? lastError.message : String(lastError);
  throw new AcademicAiError(
    errorMsg || 'Academic Hub AI is temporarily unavailable. Please try again shortly.',
    'AI_UNAVAILABLE',
    500,
    true
  );
}
