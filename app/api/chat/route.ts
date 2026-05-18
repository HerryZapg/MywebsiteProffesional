import { buildDigitalTwinSystemPrompt, OPENROUTER_MODEL } from "@/lib/digital-twin";

export const runtime = "nodejs";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

async function getOpenRouterKeyHint(apiKey: string): Promise<string | null> {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/auth/key", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: { is_management_key?: boolean; is_provisioning_key?: boolean };
    };
    if (
      json.data?.is_management_key ||
      json.data?.is_provisioning_key
    ) {
      return "Your OpenRouter key is a management/provisioning key. Create a standard API key at openrouter.ai/keys (for chat/models), update OPENROUTER_API_KEY in .env.local, and restart npm run dev.";
    }
  } catch {
    return null;
  }
  return null;
}

function isValidMessages(messages: unknown): messages is ChatMessage[] {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
    return false;
  }
  return messages.every(
    (m) =>
      m &&
      typeof m === "object" &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.length > 0 &&
      m.content.length <= 4000,
  );
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();

  if (!apiKey) {
    return Response.json(
      {
        error:
          "OPENROUTER_API_KEY is not configured. Add it to .env.local in the project root.",
      },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const messages = (body as { messages?: unknown })?.messages;
  if (!isValidMessages(messages)) {
    return Response.json({ error: "Invalid messages array" }, { status: 400 });
  }

  const recentMessages = messages.slice(-10);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90_000);

  let upstream: Response;
  try {
    upstream = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": siteUrl,
          "X-Title": "Herry Zapatel Digital Twin",
        },
        body: JSON.stringify({
          model: OPENROUTER_MODEL,
          messages: [
            { role: "system", content: buildDigitalTwinSystemPrompt() },
            ...recentMessages,
          ],
          stream: true,
          max_tokens: 512,
          temperature: 0.6,
          provider: {
            sort: "latency",
            allow_fallbacks: true,
          },
        }),
      },
    );
  } catch (err) {
    clearTimeout(timeout);
    if (err instanceof Error && err.name === "AbortError") {
      return Response.json(
        { error: "La respuesta tardó demasiado. Intenta de nuevo con una pregunta más corta." },
        { status: 504 },
      );
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }

  if (!upstream.ok) {
    const detail = await upstream.text();
    console.error("OpenRouter error:", upstream.status, detail);

    if (upstream.status === 401) {
      const hint = await getOpenRouterKeyHint(apiKey);
      return Response.json(
        {
          error:
            hint ??
            "OpenRouter rejected the API key. Create a new key at openrouter.ai/keys, set OPENROUTER_API_KEY in .env.local, and restart npm run dev.",
        },
        { status: 401 },
      );
    }

    return Response.json(
      { error: "Digital Twin is temporarily unavailable. Try again shortly." },
      { status: upstream.status >= 500 ? 502 : upstream.status },
    );
  }

  if (!upstream.body) {
    return Response.json({ error: "Empty response from model" }, { status: 502 });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
