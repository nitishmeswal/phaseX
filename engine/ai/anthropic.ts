import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set");
  }
  if (!client) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

export interface ClaudeJsonOptions {
  systemPrompt: string;
  userMessage: string;
  maxTokens?: number;
  temperature?: number;
}

export async function claudeJson<T>(opts: ClaudeJsonOptions): Promise<{ raw: string; data: T }> {
  const c = getClient();
  const res = await c.messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 4096,
    temperature: opts.temperature ?? 0.7,
    system: opts.systemPrompt,
    messages: [{ role: "user", content: opts.userMessage }],
  });
  const textBlock = res.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude returned no text");
  }
  const raw = textBlock.text.trim();
  const cleaned = stripFences(raw);
  let data: T;
  try {
    data = JSON.parse(cleaned) as T;
  } catch (err) {
    const recovered = extractFirstJsonObject(cleaned);
    if (!recovered) {
      throw new Error(
        `Failed to parse Claude JSON output: ${(err as Error).message}\nPayload (first 500): ${cleaned.slice(0, 500)}`
      );
    }
    data = JSON.parse(recovered) as T;
  }
  return { raw, data };
}

function stripFences(s: string): string {
  let v = s.trim();
  if (v.startsWith("```")) {
    v = v.replace(/^```[a-zA-Z0-9_-]*\s*/, "");
    if (v.endsWith("```")) v = v.slice(0, -3);
  }
  return v.trim();
}

function extractFirstJsonObject(s: string): string | null {
  const start = s.indexOf("{");
  if (start < 0) return null;
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\") {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  return null;
}
