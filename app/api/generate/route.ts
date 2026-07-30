import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { bootstrap, enqueue } from "@/lib/queue";
import { insertJob } from "@/lib/store";
import type { Job } from "@/lib/types";
import { parseGenerationRequest, ValidationError } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await bootstrap();
  try {
    const generation = parseGenerationRequest(await request.json());
    const now = Date.now();
    const job: Job = {
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
      status: "queued",
      progress: 0,
      stage: "Na fila",
      request: generation,
    };
    await insertJob(job);
    enqueue(job);
    return NextResponse.json({ job }, { status: 202 });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Erro inesperado";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
