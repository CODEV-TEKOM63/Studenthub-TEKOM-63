// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activateAccount } from "@/app/(auth)/activate/actions";
import { loginWithNIM } from "@/app/(auth)/login/actions";
import { FormLogin } from "@/components/features/auth/FormLogin";

afterEach(cleanup);

function formData(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

describe("stub server action", () => {
  it("activate menolak domain salah di server", async () => {
    const result = await activateAccount(formData({ email: "a@gmail.com" }));
    expect(result.status).toBe("domain_error");
  });

  it("activate menormalisasi email", async () => {
    const result = await activateAccount(
      formData({ email: "  Budi@APPS.ipb.ac.id " }),
    );
    expect(result).toEqual({
      status: "success",
      email: "budi@apps.ipb.ac.id",
    });
  });

  it("login mengirim retryAfter saat kena rate limit", async () => {
    const result = await loginWithNIM(
      formData({ nim: "j0404269001", password: "limit" }),
    );
    expect(result).toMatchObject({ status: "rate_limited", retryAfter: 60 });
  });
});

describe("keyboard", () => {
  it("field dan tombol bisa difokus dan tombolnya men-submit form", () => {
    render(<FormLogin action={loginWithNIM} />);
    const elements = [
      screen.getByLabelText("NIM"),
      screen.getByLabelText("Password"),
      screen.getByRole("button", { name: "Masuk" }),
    ];

    for (const element of elements) {
      element.focus();
      expect(document.activeElement).toBe(element);
      expect(element.tabIndex).toBe(0);
    }
    expect(elements[2].getAttribute("type")).toBe("submit");
  });
});
