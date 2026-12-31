import { ChatRequestPayload, ChatResponsePayload, ToolRequestPayload, ToolResponsePayload } from '../types';

export class AcademicApiError extends Error {
  constructor(message: string, public status?: number, public errorCode?: string) {
    super(message);
    this.name = 'AcademicApiError';
  }
}

/**
 * Creates an AbortSignal that aborts either when the user triggers their AbortSignal
 * or when the specified timeout (default 50 seconds) expires.
 */
function createBoundedSignal(
  userSignal?: AbortSignal,
  timeoutMs: number = 50000
): { signal: AbortSignal; cleanup: () => void; isTimedOut: () => boolean } {
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort(new DOMException('The AI request took too long. Please try again.', 'TimeoutError'));
  }, timeoutMs);

  const onUserAbort = () => {
    controller.abort(userSignal?.reason);
  };

  if (userSignal) {
    if (userSignal.aborted) {
      controller.abort(userSignal.reason);
    } else {
      userSignal.addEventListener('abort', onUserAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timeoutId);
      if (userSignal) {
        userSignal.removeEventListener('abort', onUserAbort);
      }
    },
    isTimedOut: () => timedOut,
  };
}

export async function sendAcademicChat(
  payload: ChatRequestPayload,
  signal?: AbortSignal
): Promise<{ message: string; thinkingUsed?: boolean }> {
  // Check browser online status first
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new AcademicApiError('You are offline. Reconnect to the internet to ask Academic Hub AI a new question.', 0);
  }

  const bounded = createBoundedSignal(signal, 50000);
  const securePayload: ChatRequestPayload = {
    ...payload,
    requestId: payload.requestId || `req_chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  };

  // Primary endpoint is the Netlify Function path, with fallback to standard /api/chat
  const endpoints = ['/.netlify/functions/chat', '/api/chat'];
  let lastError: Error | null = null;

  try {
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(securePayload),
          signal: bounded.signal,
        });

        // If route not found on this endpoint, try fallback
        if (response.status === 404 && endpoint !== endpoints[endpoints.length - 1]) {
          continue;
        }

        let data: ChatResponsePayload;
        try {
          data = await response.json();
        } catch {
          throw new AcademicApiError('Received an invalid response from the server. Please try again.', response.status);
        }

        if (!response.ok || !data.success) {
          const errorMsg = data.error || (response.status === 429
            ? 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.'
            : 'Academic Hub AI is temporarily unavailable. Please try again.');
          throw new AcademicApiError(errorMsg, response.status, data.errorCode);
        }

        if (!data.message) {
          throw new AcademicApiError('No explanation was returned. Please try again.');
        }

        return {
          message: data.message,
          thinkingUsed: data.thinkingUsed,
        };
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          // If the abort was caused by timeout
          if (bounded.isTimedOut()) {
            throw new AcademicApiError('The AI request took too long. Please try again.', 408, 'AI_TIMEOUT');
          }
          // Student deliberately clicked Stop
          throw err;
        }
        if (err instanceof AcademicApiError) {
          throw err;
        }
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }

    throw new AcademicApiError(
      lastError?.message || 'Please check your internet connection and try again.'
    );
  } finally {
    bounded.cleanup();
  }
}

export async function sendAcademicTool<T = unknown>(
  payload: ToolRequestPayload,
  signal?: AbortSignal
): Promise<{ data: T; rawMarkdown?: string; thinkingUsed?: boolean }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new AcademicApiError('You are offline. Reconnect to use AI generation.', 0);
  }

  const bounded = createBoundedSignal(signal, 50000);
  const securePayload: ToolRequestPayload = {
    ...payload,
    requestId: payload.requestId || `req_tool_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  };

  const endpoints = ['/.netlify/functions/ai', '/api/ai'];
  let lastError: Error | null = null;

  try {
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(securePayload),
          signal: bounded.signal,
        });

        if (response.status === 404 && endpoint !== endpoints[endpoints.length - 1]) {
          continue;
        }

        let data: ToolResponsePayload<T>;
        try {
          data = await response.json();
        } catch {
          throw new AcademicApiError('Received an invalid response from the study tool server.', response.status);
        }

        if (!response.ok || !data.success) {
          const errorMsg = data.error || (response.status === 429
            ? 'AI service quota is currently unavailable. Please check your Gemini API plan and billing configuration.'
            : 'Failed to process study tool request. Please try again.');
          throw new AcademicApiError(errorMsg, response.status, data.errorCode);
        }

        if (data.data === undefined && !data.rawMarkdown) {
          throw new AcademicApiError('The AI did not produce any output. Please retry.');
        }

        return {
          data: data.data as T,
          rawMarkdown: data.rawMarkdown,
          thinkingUsed: data.thinkingUsed,
        };
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (bounded.isTimedOut()) {
            throw new AcademicApiError('The AI request took too long. Please try again.', 408, 'AI_TIMEOUT');
          }
          throw err;
        }
        if (err instanceof AcademicApiError) {
          throw err;
        }
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }

    throw new AcademicApiError(
      lastError?.message || 'Please check your internet connection and try again.'
    );
  } finally {
    bounded.cleanup();
  }
}
