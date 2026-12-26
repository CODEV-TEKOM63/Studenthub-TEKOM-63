import { describe, expect, it } from "vitest";
import {
  assertNoExposedPrivateEnv,
  validatePublicEnv,
  validateServerEnv,
} from "@/lib/env";

const VALID_PUBLIC_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
  NEXT_PUBLIC_APP_URL: "https://studenthub.web.id",
};

const VALID_SERVER_ENV = {
  ...VALID_PUBLIC_ENV,
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
};

describe("env validation", () => {
  it("accepts valid public and server env variables", () => {
    expect(validatePublicEnv(VALID_PUBLIC_ENV)).toEqual({
      supabaseUrl: "https://example.supabase.co",
      supabaseAnonKey: "test-anon-key",
      appUrl: "https://studenthub.web.id",
    });

    expect(validateServerEnv(VALID_SERVER_ENV)).toEqual({
      supabaseUrl: "https://example.supabase.co",
      supabaseAnonKey: "test-anon-key",
      appUrl: "https://studenthub.web.id",
      supabaseServiceRoleKey: "test-service-role-key",
    });
  });

  it("fails fast on server when SUPABASE_SERVICE_ROLE_KEY is missing or blank", () => {
    expect(() => validateServerEnv(VALID_PUBLIC_ENV)).toThrow(
      /SUPABASE_SERVICE_ROLE_KEY/,
    );
    expect(() =>
      validateServerEnv({
        ...VALID_PUBLIC_ENV,
        SUPABASE_SERVICE_ROLE_KEY: "   ",
      }),
    ).toThrow(/SUPABASE_SERVICE_ROLE_KEY/);
  });

  it("rejects invalid or missing public Supabase config", () => {
    expect(() =>
      validatePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
      }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);

    expect(() =>
      validatePublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_ANON_KEY/);
  });

  it("rejects service-role key or private secrets with NEXT_PUBLIC_ prefix", () => {
    expect(() =>
      validatePublicEnv({
        ...VALID_PUBLIC_ENV,
        NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "leaked-key",
      }),
    ).toThrow(/NEXT_PUBLIC_/);

    expect(() =>
      validateServerEnv({
        ...VALID_SERVER_ENV,
        NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "",
      }),
    ).toThrow(/NEXT_PUBLIC_/);

    expect(() =>
      assertNoExposedPrivateEnv({
        NEXT_PUBLIC_IP_HASH_SECRET: "leaked-secret",
      }),
    ).toThrow(/IP_HASH_SECRET/);

    expect(() =>
      assertNoExposedPrivateEnv({
        NEXT_PUBLIC_CUSTOM_SERVICE_ROLE_TOKEN: "leaked",
      }),
    ).toThrow(/NEXT_PUBLIC_CUSTOM_SERVICE_ROLE_TOKEN/);
  });
});
