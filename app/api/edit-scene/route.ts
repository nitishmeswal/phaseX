import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SceneGraph, SceneGraphPatch } from "@/engine/types";
import { claudeJson } from "@/engine/ai/anthropic";
import { PATCH_SCHEMA_PROMPT } from "@/engine/ai/sceneSchemaPrompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  scene: SceneGraph,
  instruction: z.string().min(1).max(2000),
  selectedObjectId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch (err) {
    return NextResponse.json({ error: "Invalid request body", details: String(err) }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured" },
      { status: 503 }
    );
  }

  try {
    const { data, raw } = await claudeJson<unknown>({
      systemPrompt: PATCH_SCHEMA_PROMPT,
      userMessage: `Current scene (JSON):\n${JSON.stringify(parsed.scene, null, 2)}\n\nSelected object id: ${parsed.selectedObjectId ?? "none"}\n\nUser instruction:\n"""${parsed.instruction}"""\n\nReturn the patch JSON now.`,
      maxTokens: 3500,
      temperature: 0.4,
    });

    const validated = SceneGraphPatch.safeParse(data);
    if (!validated.success) {
      return NextResponse.json(
        {
          error: "Generated patch failed schema validation",
          issues: validated.error.issues,
          raw: raw.slice(0, 3500),
        },
        { status: 422 }
      );
    }
    return NextResponse.json({ patch: validated.data });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
