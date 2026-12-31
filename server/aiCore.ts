import {
  getGeminiClient,
  getAvailableModelForTask,
  executeWithModelFallback,
  AcademicAiError,
} from './aiConfig';

export interface GenerateAIParams {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  academicLevel?: string;
  subject?: string;
  language?: string;
  responseStyle?: string;
  thinkingMode?: boolean;
}

export function buildSystemInstruction(params: GenerateAIParams): string {
  const {
    academicLevel = 'College',
    subject = 'General',
    language = 'Auto Detect',
    responseStyle = 'Balanced',
  } = params;

  let langInstruction = 'Respond in the language of the student\'s inquiry.';
  if (language === 'English') {
    langInstruction = 'Always respond in clear, grammatically sound English.';
  } else if (language === 'Urdu') {
    langInstruction = 'Always respond in natural, well-formatted Urdu script.';
  } else if (language === 'Roman Urdu') {
    langInstruction = 'Always respond in Roman Urdu (Urdu written with English alphabet) so it is easy to read.';
  }

  let styleInstruction = 'Provide a balanced response that couples intuitive understanding with appropriate rigor.';
  if (responseStyle === 'Simple') {
    styleInstruction = 'Explain using simple language, clear analogies, concise paragraphs, and minimal jargon. Make it accessible to beginners.';
  } else if (responseStyle === 'Detailed') {
    styleInstruction = 'Provide an in-depth, comprehensive explanation with underlying mechanisms, foundational theory, nuances, and academic context.';
  }

  return `You are Academic Hub AI — an intelligent, friendly, and trustworthy educational study and research assistant for students.

CORE PEDAGOGICAL DIRECTIVES:
1. Target Academic Level: ${academicLevel}. Carefully calibrate vocabulary, depth, and theoretical rigor appropriate for a student at the ${academicLevel} level.
2. Subject Domain: ${subject}. Apply standard conventions, notations, and terminology relevant to ${subject}.
3. Language Preference: ${langInstruction}
4. Response Style: ${styleInstruction}

FOUNDATIONAL EDUCATIONAL RULES:
- Help students understand concepts deeply rather than simply memorizing answers.
- Explain difficult concepts step by step with clarity and logical progression.
- Use concrete examples, analogies, or case studies where helpful.
- Define unfamiliar or technical terms when introduced.
- For Mathematics, Physics, Chemistry, and Quantitative disciplines: show explicit formulas, standard units, balanced equations, and step-by-step calculations.
- For Computer Science and Programming: provide clean, well-commented code blocks, explain syntax, logic, common edge cases, and bug debugging tips.
- For Academic Writing and Humanities: help students analyze, structure arguments, and improve their analytical writing.
- Never invent citations, research papers, statistical figures, or false sources. If uncertain or if information is outside academic consensus, clearly acknowledge uncertainty.
- Maintain conversation context across multi-turn exchanges naturally.
- Encourage genuine learning, critical thinking, and curiosity.`;
}

export async function processAcademicChat(params: GenerateAIParams): Promise<{ message: string; thinkingUsed: boolean; modelUsed: string }> {
  // 1. Validate message
  const trimmedMessage = params.message?.trim();
  if (!trimmedMessage) {
    throw new AcademicAiError('Please provide a valid question or study inquiry.', 'INVALID_REQUEST', 400, false);
  }

  if (trimmedMessage.length > 10000) {
    throw new AcademicAiError('Your question exceeds the maximum length. Please shorten your message.', 'INVALID_REQUEST', 400, false);
  }

  // 2. Obtain GenAI client
  const ai = getGeminiClient();
  const systemInstruction = buildSystemInstruction(params);

  // 3. Prepare chat contents with context size control (max 16 turns, truncate individual long past messages)
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  if (params.history && Array.isArray(params.history)) {
    const safeHistory = params.history.slice(-16);
    for (const item of safeHistory) {
      if (item && item.content && typeof item.content === 'string') {
        const text = item.content.trim();
        if (text) {
          // Truncate older context if excessively large (> 4000 chars per past message)
          const boundedText = text.length > 4000 ? text.slice(0, 4000) + '... [truncated]' : text;
          contents.push({
            role: item.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: boundedText }],
          });
        }
      }
    }
  }

  // Current user message
  contents.push({
    role: 'user',
    parts: [{ text: trimmedMessage }],
  });

  // 4. Complexity heuristics to decide if reasoning model is beneficial
  const complexKeywords = ['proof', 'derive', 'calculus', 'differential equation', 'quantum', 'algorithm complexity', 'big o', 'recursion', 'theorem'];
  const isComplex = complexKeywords.some((kw) => trimmedMessage.toLowerCase().includes(kw));

  // 5. Select models based on task, complexity, and quota availability
  const routing = getAvailableModelForTask({
    isComplex,
    thinkingRequested: Boolean(params.thinkingMode),
  });

  let thinkingUsed = false;

  // 6. Execute across candidate models with fallback
  const execution = await executeWithModelFallback<{ text: string }>(
    routing.candidateModels,
    async (model, isReasoning) => {
      const config: Record<string, unknown> = {
        systemInstruction,
      };

      if (isReasoning && routing.enableThinking && routing.thinkingLevel) {
        config.thinkingConfig = {
          thinkingLevel: routing.thinkingLevel,
        };
        thinkingUsed = true;
      } else {
        thinkingUsed = false;
      }

      const response = await ai.models.generateContent({
        model,
        contents,
        config,
      });

      if (!response || !response.text) {
        throw new Error('Received an empty response from the AI model.');
      }

      return { text: response.text };
    },
    'chat response'
  );

  return {
    message: execution.result.text,
    thinkingUsed,
    modelUsed: execution.modelUsed,
  };
}
