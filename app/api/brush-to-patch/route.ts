import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BrushKind, SceneGraphPatch } from "@/engine/types";
import { claudeJson } from "@/engine/ai/anthropic";
import { BRUSH_PATCH_PROMPT } from "@/engine/ai/sceneSchemaPrompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  brush: BrushKind,
  points3D: z.array(z.tuple([z.number(), z.number(), z.number()])).min(2),
  caption: z.string().max(1000).optional(),
  bindToObject: z.string().optional(),
  existingObjects: z
    .array(
      z.object({
        id: z.string(),
        label: z.string().optional(),
        geometry: z.string().optional(),
        position: z.tuple([z.number(), z.number(), z.number()]).optional(),
      })
    )
    .default([]),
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
      systemPrompt: BRUSH_PATCH_PROMPT,
      userMessage: `Brush: ${parsed.brush}
Caption: ${parsed.caption ?? "(none)"}
Bind to object: ${parsed.bindToObject ?? "(none)"}
points3D (${parsed.points3D.length} points): ${JSON.stringify(parsed.points3D)}
existingObjects: ${JSON.stringify(parsed.existingObjects)}

Return the patch JSON now.`,
      maxTokens: 2500,
      temperature: 0.4,
    });

    const validated = SceneGraphPatch.safeParse(data);
    if (!validated.success) {
      return NextResponse.json(
        {
          error: "Generated brush patch failed schema validation",
          issues: validated.error.issues,
          raw: raw.slice(0, 3000),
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
