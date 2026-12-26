import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Server-only Supabase admin client using SUPABASE_SERVICE_ROLE_KEY.
 *
 * Allowed callers (see docs/Design/Design.md §2 and studenthub_apps/README.md):
 * - scripts/bootstrap-admin.ts
 * - src/lib/auth/{activation,login,rate-limit,password,admin}.ts
 * - src/lib/notifications/{dispatcher,email,telegram}.ts
 * - Route Handlers /api/cron/reminders and /api/telegram/webhook (via allowed modules only)
 */
export function createAdminClient() {
  const { supabaseUrl, supabaseServiceRoleKey } = getServerEnv();

  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
