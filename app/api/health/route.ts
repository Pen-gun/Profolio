import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Used by the Docker HEALTHCHECK, Compose and the deploy job. */
export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      version: process.env.APP_VERSION ?? "dev",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
