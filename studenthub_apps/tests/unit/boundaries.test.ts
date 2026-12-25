import fs from "node:fs";
import path from "node:path";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const APP_ROOT = path.resolve(__dirname, "../..");

describe("server/client security boundaries", () => {
  it('starts src/lib/supabase/admin.ts with import "server-only"', () => {
    const adminPath = path.join(APP_ROOT, "src/lib/supabase/admin.ts");
    const content = fs.readFileSync(adminPath, "utf8").trimStart();
    expect(content).toMatch(/^import\s+["']server-only["'];?/);
  });

  it("blocks static and dynamic imports of server-only modules in components", async () => {
    const eslint = new ESLint({ cwd: APP_ROOT });
    const componentFile = path.join(
      APP_ROOT,
      "src/components/features/BoundaryCheck.tsx",
    );

    const forbiddenCases = [
      {
        code: 'import { createAdminClient } from "@/lib/supabase/admin";\nexport const x = createAdminClient;\n',
        ruleId: "no-restricted-imports",
      },
      {
        code: 'import { activateAccount } from "@/lib/auth/activation";\nexport const x = activateAccount;\n',
        ruleId: "no-restricted-imports",
      },
      {
        code: 'import { sendEmail } from "@/lib/notifications/email";\nexport const x = sendEmail;\n',
        ruleId: "no-restricted-imports",
      },
      {
        code: 'export async function leak() {\n  return import("@/lib/supabase/admin");\n}\n',
        ruleId: "no-restricted-syntax",
      },
      {
        code: "export async function leak(mod: string) {\n  return import(mod);\n}\n",
        ruleId: "no-restricted-syntax",
      },
    ];

    for (const testCase of forbiddenCases) {
      const [result] = await eslint.lintText(testCase.code, {
        filePath: componentFile,
      });
      const ruleIds = result.messages.map((message) => message.ruleId);
      expect(ruleIds).toContain(testCase.ruleId);
    }
  });

  it("allows browser supabase client inside components and blocks admin in user pages", async () => {
    const eslint = new ESLint({ cwd: APP_ROOT });

    const [allowedResult] = await eslint.lintText(
      'import { createClient } from "@/lib/supabase/client";\nexport const x = createClient;\n',
      {
        filePath: path.join(
          APP_ROOT,
          "src/components/features/SafeClient.tsx",
        ),
      },
    );
    const allowedBoundaryErrors = allowedResult.messages.filter(
      (message) =>
        message.ruleId === "no-restricted-imports" ||
        message.ruleId === "no-restricted-syntax",
    );
    expect(allowedBoundaryErrors).toHaveLength(0);

    const [userPageResult] = await eslint.lintText(
      'import { createAdminClient } from "@/lib/supabase/admin";\nexport const x = createAdminClient;\n',
      {
        filePath: path.join(APP_ROOT, "src/app/(user)/today/page.tsx"),
      },
    );
    expect(userPageResult.messages.map((message) => message.ruleId)).toContain(
      "no-restricted-imports",
    );
  });
});
