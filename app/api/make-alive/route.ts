import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SceneGraph } from "@/engine/types";
import { claudeJson } from "@/engine/ai/anthropic";
import { MAKE_ALIVE_PROMPT } from "@/engine/ai/sceneSchemaPrompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  sceneGraph: SceneGraph,
});

export async function POST(req: NextRequest) {
  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid request body", details: String(err) },
      { status: 400 }
    );
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured" },
      { status: 503 }
    );
  }

  try {
    const { data, raw } = await claudeJson<unknown>({
      systemPrompt: MAKE_ALIVE_PROMPT,
      userMessage: `Existing SceneGraph (rough draft):\n${JSON.stringify(parsed.sceneGraph, null, 2)}\n\nUpgrade it to production quality. Return the full upgraded SceneGraph JSON.`,
      maxTokens: 6000,
      temperature: 0.5,
    });

    const validated = SceneGraph.safeParse(data);
    if (!validated.success) {
      return NextResponse.json(
        {
          error: "Upgraded scene failed schema validation",
          issues: validated.error.issues,
          raw: raw.slice(0, 4000),
        },
        { status: 422 }
      );
    }
    return NextResponse.json({ sceneGraph: validated.data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
