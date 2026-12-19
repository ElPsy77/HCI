/** Минимальный клиент Gemini API (REST generateContent) без SDK. */

export const GENERATION = {
  temperature: 0.2,
  topP: 0.9,
  maxOutputTokens: 400,
};

export class GeminiError extends Error {
  constructor(message, status, retryable) {
    super(message);
    this.status = status;
    this.retryable = retryable;
  }
}

export function createGemini({ apiKey, model, timeoutMs = 20000, fetchImpl = fetch, thinkingBudget }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  async function once(system, contents) {
    const generationConfig = { ...GENERATION };
    if (thinkingBudget !== undefined && thinkingBudget !== '') generationConfig.thinkingConfig = { thinkingBudget: Number(thinkingBudget) };
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig,
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        ],
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 300);
      throw new GeminiError(`Gemini HTTP ${res.status}: ${detail}`, res.status, res.status === 429 || res.status >= 500);
    }
    const data = await res.json();
    const cand = data.candidates?.[0];
    const text = (cand?.content?.parts ?? [])
      .filter((p) => !p.thought)
      .map((p) => p.text ?? '')
      .join('')
      .trim();
    return {
      text,
      finishReason: cand?.finishReason ?? data.promptFeedback?.blockReason ?? 'UNKNOWN',
      modelVersion: data.modelVersion ?? model,
      usage: {
        prompt: data.usageMetadata?.promptTokenCount ?? 0,
        output: data.usageMetadata?.candidatesTokenCount ?? 0,
        thoughts: data.usageMetadata?.thoughtsTokenCount ?? 0,
      },
    };
  }

  /** Один повтор при 429/5xx с небольшой паузой. */
  return async function generate(system, contents) {
    try {
      return await once(system, contents);
    } catch (e) {
      if (e instanceof GeminiError && e.retryable) {
        await new Promise((r) => setTimeout(r, 800));
        return once(system, contents);
      }
      throw e;
    }
  };
}
