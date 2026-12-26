export interface PublicEnv {
  supabaseUrl: string;
  supabaseAnonKey: string;
  appUrl?: string;
}

export interface ServerEnv extends PublicEnv {
  supabaseServiceRoleKey: string;
}

type RawEnv = Record<string, string | undefined>;

const PRIVATE_SECRET_NAMES = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "IP_HASH_SECRET",
  "BREVO_API_KEY",
  "GMAIL_APP_PASSWORD",
  "CRON_SECRET",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_WEBHOOK_SECRET",
] as const;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function readRequiredString(rawEnv: RawEnv, name: string): string {
  const value = rawEnv[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function assertNoExposedPrivateEnv(rawEnv: RawEnv): void {
  for (const secretName of PRIVATE_SECRET_NAMES) {
    const publicKey = `NEXT_PUBLIC_${secretName}`;
    if (rawEnv[publicKey] !== undefined) {
      throw new Error(
        `Security violation: private secret "${secretName}" must not use the NEXT_PUBLIC_ prefix (${publicKey}).`,
      );
    }
  }

  for (const key of Object.keys(rawEnv)) {
    if (
      key.startsWith("NEXT_PUBLIC_") &&
      key.toUpperCase().includes("SERVICE_ROLE") &&
      rawEnv[key] !== undefined
    ) {
      throw new Error(
        `Security violation: service-role environment variable "${key}" must not use the NEXT_PUBLIC_ prefix.`,
      );
    }
  }
}

export function validatePublicEnv(rawEnv: RawEnv): PublicEnv {
  assertNoExposedPrivateEnv(rawEnv);

  const supabaseUrl = readRequiredString(rawEnv, "NEXT_PUBLIC_SUPABASE_URL");
  if (!isValidHttpUrl(supabaseUrl)) {
    throw new Error(
      "Invalid environment variable: NEXT_PUBLIC_SUPABASE_URL must be a valid http(s) URL.",
    );
  }

  const supabaseAnonKey = readRequiredString(
    rawEnv,
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  );

  const rawAppUrl = rawEnv.NEXT_PUBLIC_APP_URL?.trim();
  if (rawAppUrl && !isValidHttpUrl(rawAppUrl)) {
    throw new Error(
      "Invalid environment variable: NEXT_PUBLIC_APP_URL must be a valid http(s) URL.",
    );
  }

  return {
    supabaseUrl,
    supabaseAnonKey,
    ...(rawAppUrl ? { appUrl: rawAppUrl } : {}),
  };
}

export function validateServerEnv(rawEnv: RawEnv): ServerEnv {
  const publicEnv = validatePublicEnv(rawEnv);
  const supabaseServiceRoleKey = readRequiredString(
    rawEnv,
    "SUPABASE_SERVICE_ROLE_KEY",
  );

  return {
    ...publicEnv,
    supabaseServiceRoleKey,
  };
}

export function getPublicEnv(): PublicEnv {
  return validatePublicEnv({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY,
  });
}

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() can only be called on the server.");
  }

  return validateServerEnv(process.env);
}
