import { ChatMessage } from "@/types/astronomy";
import { buildCosmoSystemPrompt } from "./prompts";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const REQUEST_TIMEOUT_MS = 18_000;

export interface OpenRouterConfigStatus {
  configured: boolean;
  hasApiKey: boolean;
  hasModel: boolean;
}

export function getOpenRouterConfigStatus(): OpenRouterConfigStatus {
  const hasApiKey = Boolean(process.env.OPENROUTER_API_KEY?.trim());
  const hasModel = Boolean(process.env.OPENROUTER_MODEL?.trim());
  return {
    configured: hasApiKey && hasModel,
    hasApiKey,
    hasModel,
  };
}

export class OpenRouterUpstreamError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function requestOpenRouterCompletion(
  messages: ChatMessage[]
): Promise<{ reply: string; model: string }> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  const model = process.env.OPENROUTER_MODEL?.trim();

  if (!apiKey || !model) {
    throw new OpenRouterUpstreamError(
      "OpenRouter server configuration is incomplete.",
      503
    );
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "X-OpenRouter-Title": process.env.OPENROUTER_APP_TITLE?.trim() || "COSMORA",
  };

  const referer = process.env.OPENROUTER_HTTP_REFERER?.trim();
  if (referer) {
    headers["HTTP-Referer"] = referer;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        max_tokens: 650,
        stream: false,
        messages: [
          { role: "system", content: buildCosmoSystemPrompt() },
          ...messages,
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new OpenRouterUpstreamError(
          "COSMO AI is temporarily rate-limited by the upstream provider. Please wait a moment and try again.",
          429
        );
      }
      if (response.status === 401 || response.status === 403) {
        throw new OpenRouterUpstreamError(
          "OpenRouter authentication failed. Please verify the server-side API key.",
          502
        );
      }
      if (response.status === 400 || response.status === 404) {
        throw new OpenRouterUpstreamError(
          "The configured OpenRouter model could not process this request. Please verify OPENROUTER_MODEL.",
          502
        );
      }
      throw new OpenRouterUpstreamError(
        "COSMO AI upstream service returned an unexpected error.",
        502
      );
    }

    const data = (await response.json()) as {
      model?: string;
      choices?: Array<{ message?: { content?: unknown } }>;
    };

    const rawContent = data?.choices?.[0]?.message?.content;
    const reply = typeof rawContent === "string" ? rawContent.trim() : "";

    if (!reply) {
      throw new OpenRouterUpstreamError(
        "COSMO AI received an empty response from the model.",
        502
      );
    }

    return {
      reply,
      model: typeof data.model === "string" ? data.model : model,
    };
  } catch (err) {
    if (err instanceof OpenRouterUpstreamError) {
      throw err;
    }
    if (err instanceof Error && err.name === "AbortError") {
      throw new OpenRouterUpstreamError(
        "COSMO AI timed out waiting for a response. Please try again.",
        504
      );
    }
    throw new OpenRouterUpstreamError(
      "Unable to reach OpenRouter right now. Please try again shortly.",
      502
    );
  } finally {
    clearTimeout(timeout);
  }
}
