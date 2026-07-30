import { NextResponse } from "next/server";
import { providerStatuses } from "@/lib/providers";
import { bootstrap } from "@/lib/queue";
import { listAssets, listJobs } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Single polling endpoint for the studio: live jobs, gallery and provider wiring. */
export async function GET() {
  await bootstrap();
  const [jobs, assets] = await Promise.all([listJobs(40), listAssets(200)]);
  return NextResponse.json(
    { jobs, assets, providers: providerStatuses() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
