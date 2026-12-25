"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { SAMPLE_ROSTER_CSV } from "@/lib/fixtures/roster";
import { parseRosterCsv } from "@/lib/validators/roster";
import type {
  RosterCsvParseResult,
  RosterCsvPreviewRow,
  RosterEntry,
} from "@/types/roster";

interface RosterImportModalProps {
  existingEntries: RosterEntry[];
  onClose: () => void;
  onConfirmImport: (
    validRows: RosterCsvPreviewRow[],
    summary: { valid: number; invalid: number }
  ) => void;
}

const TEMPLATE_CSV =
  "nim,full_name,ipb_email\nJ0404269015,Contoh Mahasiswa (Fiktif),contoh.mahasiswa@apps.ipb.ac.id\n";

export function RosterImportModal({
  existingEntries,
  onClose,
  onConfirmImport,
}: RosterImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<RosterCsvParseResult | null>(null);

  function processCsvText(text: string, label: string) {
    setFileName(label);
    const result = parseRosterCsv(text, existingEntries);
    setPreview(result);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      processCsvText(content, file.name);
    };
    reader.readAsText(file, "UTF-8");
  }

  function handleLoadSample() {
    processCsvText(SAMPLE_ROSTER_CSV, "contoh-roster-fiktif.csv");
  }

  function handleDownloadTemplate() {
    const blob = new Blob([TEMPLATE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "template-roster-studenthub.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleCommit() {
    if (!preview) return;
    const validRows = preview.rows.filter((row) => row.valid);
    if (validRows.length === 0) return;
    onConfirmImport(validRows, {
      valid: preview.summary.valid,
      invalid: preview.summary.invalid,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roster-import-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="roster-import-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Impor Roster via CSV
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Format kolom:{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">
                nim,full_name,ipb_email
              </code>
              . Validasi di sini bersifat preview sisi klien; validasi server
              tetap dijalankan saat integrasi database.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog impor"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Controls */}
          <div className="flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800/40">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {fileName ? `File dipilih: ${fileName}` : "Pilih file CSV"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                NIM huruf kecil otomatis dinormalisasi ke huruf besar. Baris
                kosong dilewati.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
              >
                Pilih File CSV
              </button>
              <button
                type="button"
                onClick={handleLoadSample}
                className="inline-flex items-center rounded-lg border border-blue-300 bg-blue-50 px-3.5 py-2 text-xs font-medium text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200 dark:hover:bg-blue-900/60"
              >
                Muat Contoh CSV
              </button>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Unduh Template
              </button>
            </div>
          </div>

          {/* Header error */}
          {preview?.headerError ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-200"
            >
              {preview.headerError}
            </div>
          ) : null}

          {/* Summary & Preview Table */}
          {preview && !preview.headerError ? (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Total Baris
                  </p>
                  <p className="mt-0.5 text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {preview.summary.total}
                  </p>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-800/60 dark:bg-emerald-950/40">
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    Valid (Siap Diimpor)
                  </p>
                  <p className="mt-0.5 text-xl font-semibold text-emerald-800 dark:text-emerald-200">
                    {preview.summary.valid}
                  </p>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 dark:border-rose-800/60 dark:bg-rose-950/40">
                  <p className="text-xs text-rose-700 dark:text-rose-300">
                    Gagal Validasi
                  </p>
                  <p className="mt-0.5 text-xl font-semibold text-rose-800 dark:text-rose-200">
                    {preview.summary.invalid}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm dark:divide-slate-800">
                    <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase dark:bg-slate-800/60 dark:text-slate-300">
                      <tr>
                        <th className="px-3 py-2.5 whitespace-nowrap">Baris</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">NIM</th>
                        <th className="px-3 py-2.5">Nama</th>
                        <th className="px-3 py-2.5">Email IPB</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">Hasil</th>
                        <th className="px-3 py-2.5">Alasan Gagal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {preview.rows.map((row) => (
                        <tr
                          key={`${row.rowNumber}-${row.rawNim}`}
                          className={
                            row.valid
                              ? "bg-white dark:bg-slate-900"
                              : "bg-rose-50/40 dark:bg-rose-950/20"
                          }
                        >
                          <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap dark:text-slate-400">
                            {row.rowNumber}
                          </td>
                          <td className="px-3 py-2.5 font-mono whitespace-nowrap text-slate-900 dark:text-slate-100">
                            {row.nim || "-"}
                            {row.rawNim.trim() &&
                            row.rawNim.trim() !== row.nim ? (
                              <span className="ml-1 text-[10px] text-blue-600 dark:text-blue-400">
                                (dari {row.rawNim.trim()})
                              </span>
                            ) : null}
                          </td>
                          <td className="px-3 py-2.5 text-slate-900 dark:text-slate-100">
                            {row.full_name || "-"}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                            {row.ipb_email || "-"}
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            {row.valid ? (
                              <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                                Valid
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300">
                                Gagal
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                            {row.errors.length > 0
                              ? row.errors.join("; ")
                              : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handleCommit}
            disabled={!preview || preview.summary.valid === 0}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
          >
            Impor {preview?.summary.valid ?? 0} Baris Valid
          </button>
        </div>
      </div>
    </div>
  );
}
