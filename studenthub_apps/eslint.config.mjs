import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const SERVER_ONLY_COMPONENT_PATTERNS = [
  {
    group: [
      "@/lib/supabase/admin",
      "@/lib/supabase/admin.*",
      "**/lib/supabase/admin",
      "**/lib/supabase/admin.*",
    ],
    message:
      "Components must not import lib/supabase/admin (service_role is server-only).",
  },
  {
    group: ["@/lib/auth", "@/lib/auth/**", "**/lib/auth", "**/lib/auth/**"],
    message:
      "Components must not import lib/auth/** directly. Pass Server Actions via props.",
  },
  {
    group: [
      "@/lib/notifications",
      "@/lib/notifications/**",
      "**/lib/notifications",
      "**/lib/notifications/**",
    ],
    message:
      "Components must not import lib/notifications/** (server-only modules).",
  },
  {
    group: ["@/app", "@/app/**"],
    message: "Components must not import from src/app/**.",
  },
];

const ADMIN_CLIENT_RESTRICTED_PATTERNS = [
  {
    group: [
      "@/lib/supabase/admin",
      "@/lib/supabase/admin.*",
      "**/lib/supabase/admin",
      "**/lib/supabase/admin.*",
    ],
    message:
      "lib/supabase/admin (service_role) is restricted to allowlisted server-only modules.",
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/components/**/*.{ts,tsx,js,jsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: SERVER_ONLY_COMPONENT_PATTERNS,
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ImportExpression[source.value=/lib\\/(supabase\\/admin|auth|notifications)/]",
          message:
            "Dynamic imports of server-only modules are forbidden in components.",
        },
        {
          selector: "ImportExpression[source.type!='Literal']",
          message:
            "Dynamic imports with non-literal specifiers are forbidden in components to prevent bypassing server-only boundaries.",
        },
      ],
    },
  },
  {
    files: [
      "src/app/(user)/**/*.{ts,tsx,js,jsx}",
      "src/app/(public)/**/*.{ts,tsx,js,jsx}",
      "src/middleware.{ts,js}",
      "src/lib/metrics/**/*.{ts,tsx,js,jsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: ADMIN_CLIENT_RESTRICTED_PATTERNS,
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportExpression[source.value=/lib\\/supabase\\/admin/]",
          message:
            "Dynamic import of lib/supabase/admin is forbidden in this module.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
