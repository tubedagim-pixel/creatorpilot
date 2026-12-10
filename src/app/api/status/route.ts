import { NextResponse } from "next/server";
import type { IntegrationStatus } from "@/lib/types";

/**
 * Reports safe boolean integration readiness flags without exposing secrets.
 */
export async function GET() {
  const status: IntegrationStatus = {
    supabaseConfigured: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ),
    googleOAuthConfigured: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ),
    openAiConfigured: Boolean(process.env.OPENAI_API_KEY),
    cronSecretConfigured: Boolean(process.env.CRON_SECRET),
    tokenEncryptionConfigured: Boolean(process.env.TOKEN_ENCRYPTION_KEY),
  };

  return NextResponse.json({
    ok: true,
    stage: 1,
    mode:
      status.supabaseConfigured && status.googleOAuthConfigured
        ? "connected"
        : "demo",
    integrations: status,
  });
}
