import { NextRequest, NextResponse } from "next/server";
import {
  getOpenRouterConfigStatus,
  OpenRouterUpstreamError,
  requestOpenRouterCompletion,
} from "@/lib/ai/openrouter";
import { MAX_REQUEST_BYTES, validateChatPayload } from "@/lib/validation/chat";

// Lightweight per-process sliding window rate limiter
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;
  const timestamps = (rateBuckets.get(clientKey) || []).filter((t) => t > windowStart);

  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(clientKey, timestamps);
    return true;
  }

  timestamps.push(now);
  rateBuckets.set(clientKey, timestamps);
  return false;
}

export async function GET() {
  const status = getOpenRouterConfigStatus();
  return NextResponse.json({
    configured: status.configured,
    hasApiKey: status.hasApiKey,
    hasModel: status.hasModel,
  });
}

export async function POST(req: NextRequest) {
  const config = getOpenRouterConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "COSMO AI is not configured yet. Set OPENROUTER_API_KEY and OPENROUTER_MODEL in .env.local on the server.",
      },
      { status: 503 }
    );
  }

  const forwarded = req.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "local";
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { error: "Too many requests to COSMO AI. Please wait a minute before trying again." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json(
      { error: "Request payload exceeds the maximum allowed size." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    const rawText = await req.text();
    if (rawText.length > MAX_REQUEST_BYTES) {
      return NextResponse.json(
        { error: "Request payload exceeds the maximum allowed size." },
        { status: 413 }
      );
    }
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Malformed JSON request body." }, { status: 400 });
  }

  const validation = validateChatPayload(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: validation.status });
  }

  try {
    const result = await requestOpenRouterCompletion(validation.messages);
    return NextResponse.json({
      reply: result.reply,
      model: result.model,
    });
  } catch (err) {
    if (err instanceof OpenRouterUpstreamError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "An unexpected server error occurred while contacting COSMO AI." },
      { status: 500 }
    );
  }
}
