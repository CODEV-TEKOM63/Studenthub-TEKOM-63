// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FormActivate } from "@/components/features/auth/FormActivate";
import { FormLogin } from "@/components/features/auth/FormLogin";
import type {
  ActivateState,
  LoginState,
} from "@/components/features/auth/types";

afterEach(cleanup);

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function submit(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

describe("FormActivate", () => {
  it("menolak domain selain IPB tanpa memanggil action", async () => {
    const action = vi.fn<(data: FormData) => Promise<ActivateState>>();
    render(<FormActivate action={action} />);
    type("Email IPB", "budi@gmail.com");
    submit("Kirim password");

    expect((await screen.findByRole("alert")).textContent).toContain(
      "@apps.ipb.ac.id",
    );
    expect(action).not.toHaveBeenCalled();
    expect(
      screen.getByLabelText("Email IPB").getAttribute("aria-describedby"),
    ).toContain("email-error");
  });

  it("menampilkan pesan sukses dari action", async () => {
    const action = vi.fn(async (): Promise<ActivateState> => {
      return { status: "success", email: "budi@apps.ipb.ac.id" };
    });
    render(<FormActivate action={action} />);
    type("Email IPB", "budi@apps.ipb.ac.id");
    submit("Kirim password");

    expect((await screen.findByRole("status")).textContent).toContain(
      "budi@apps.ipb.ac.id",
    );
  });
});

describe("FormLogin", () => {
  it("memvalidasi NIM dan password sebelum memanggil action", async () => {
    const action = vi.fn<(data: FormData) => Promise<LoginState>>();
    render(<FormLogin action={action} />);
    type("NIM", "123");
    submit("Masuk");

    expect(await screen.findAllByRole("alert")).toHaveLength(2);
    expect(action).not.toHaveBeenCalled();
  });

  it("menampilkan pesan generik saat login gagal", async () => {
    const action = vi.fn(async (): Promise<LoginState> => {
      return { status: "invalid" };
    });
    render(<FormLogin action={action} />);
    type("NIM", "J0404269001");
    type("Password", "salah");
    submit("Masuk");

    expect((await screen.findByRole("alert")).textContent).toBe(
      "NIM atau password tidak cocok.",
    );
  });

  it("menonaktifkan tombol selama request berjalan", async () => {
    const action = vi.fn(() => new Promise<LoginState>(() => {}));
    render(<FormLogin action={action} />);
    type("NIM", "J0404269001");
    type("Password", "rahasia");
    submit("Masuk");

    const button = await screen.findByRole("button", { name: "Memproses..." });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });
});
