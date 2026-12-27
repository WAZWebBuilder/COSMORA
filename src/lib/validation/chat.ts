import { ChatMessage } from "@/types/astronomy";

export const MAX_MESSAGES = 12;
export const MAX_MESSAGE_LENGTH = 1500;
export const MAX_REQUEST_BYTES = 24_000;

export interface ValidationResult {
  ok: true;
  messages: ChatMessage[];
}

export interface ValidationError {
  ok: false;
  error: string;
  status: number;
}

export function validateChatPayload(body: unknown): ValidationResult | ValidationError {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object.", status: 400 };
  }

  const rawMessages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { ok: false, error: "At least one message is required.", status: 400 };
  }

  if (rawMessages.length > MAX_MESSAGES) {
    return {
      ok: false,
      error: `Conversation history cannot exceed ${MAX_MESSAGES} messages.`,
      status: 400,
    };
  }

  const sanitized: ChatMessage[] = [];
  for (const item of rawMessages) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Invalid message item.", status: 400 };
    }
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;

    if (role !== "user" && role !== "assistant") {
      return {
        ok: false,
        error: "Only 'user' and 'assistant' message roles are accepted.",
        status: 400,
      };
    }

    if (typeof content !== "string") {
      return { ok: false, error: "Message content must be a string.", status: 400 };
    }

    const trimmed = content.trim();
    if (!trimmed) {
      return { ok: false, error: "Message content cannot be empty.", status: 400 };
    }

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      return {
        ok: false,
        error: `Each message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
        status: 400,
      };
    }

    sanitized.push({ role, content: trimmed });
  }

  if (sanitized[sanitized.length - 1].role !== "user") {
    return { ok: false, error: "The latest message must come from the user.", status: 400 };
  }

  return { ok: true, messages: sanitized };
}
