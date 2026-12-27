// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TaskListState } from "@/components/features/tasks/TaskListState";

afterEach(cleanup);

const loading = "Memuat tugas...";
const error = "Gagal memuat tugas.";
const empty = "Tidak ada tugas dalam 7 hari ke depan";

describe("TaskListState", () => {
  it("mengumumkan loading dan menyembunyikan skeleton dekoratif", () => {
    render(<TaskListState state="loading" />);

    const status = screen.getByRole("status");
    expect(status.textContent).toBe(loading);
    expect(
      screen.getByText(loading).closest('[aria-hidden="true"]'),
    ).toBeNull();
    expect(status.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText(error)).toBeNull();
    expect(screen.queryByText(empty)).toBeNull();
  });

  it("menampilkan alert dan memanggil onRetry sekali saat Coba Lagi diklik", () => {
    const onRetry = vi.fn();
    render(<TaskListState state="error" onRetry={onRetry} />);

    expect(screen.getByRole("alert").textContent).toBe(error);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText(loading)).toBeNull();
    expect(screen.queryByText(empty)).toBeNull();
    const retry = screen.getByRole("button", { name: "Coba Lagi" });
    expect(onRetry).not.toHaveBeenCalled();
    fireEvent.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("mengumumkan daftar kosong sesuai REQ-18 tanpa tombol retry", () => {
    render(<TaskListState state="empty" />);

    expect(screen.getByRole("status").textContent).toBe(empty);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText(loading)).toBeNull();
    expect(screen.queryByText(error)).toBeNull();
  });

  it("mengganti loading dengan error dan menyediakan aksi retry", () => {
    const { rerender } = render(<TaskListState state="loading" />);
    expect(screen.getByRole("status").textContent).toBe(loading);

    rerender(<TaskListState state="error" onRetry={vi.fn()} />);
    expect(screen.getByRole("alert").textContent).toBe(error);
    expect(screen.getByRole("button", { name: "Coba Lagi" })).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByText(loading)).toBeNull();
  });

  it("menghapus alert dan tombol retry ketika error beralih ke loading", () => {
    const { rerender } = render(
      <TaskListState state="error" onRetry={vi.fn()} />,
    );
    expect(screen.getByRole("alert").textContent).toBe(error);
    expect(screen.getByRole("button", { name: "Coba Lagi" })).toBeTruthy();

    rerender(<TaskListState state="loading" />);
    expect(screen.getByRole("status").textContent).toBe(loading);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText(error)).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("mengganti pesan loading dan skeleton dengan pesan kosong", () => {
    const { rerender } = render(<TaskListState state="loading" />);
    expect(screen.getByRole("status").textContent).toBe(loading);

    rerender(<TaskListState state="empty" />);
    const status = screen.getByRole("status");
    expect(status.textContent).toBe(empty);
    expect(screen.queryByText(loading)).toBeNull();
    expect(status.querySelector('[aria-hidden="true"]')).toBeNull();
  });
});
