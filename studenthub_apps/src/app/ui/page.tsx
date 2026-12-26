"use client";

import * as React from "react";
import { notFound } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type BadgeTone = "aktif" | "draft" | "error";

function Badge({
  tone,
  children,
}: {
  tone: BadgeTone;
  children: React.ReactNode;
}) {
  const styles: Record<BadgeTone, string> = {
    aktif: "bg-[#00178a] text-white",
    draft: "bg-[#e7eef8] text-[#1e293b]",
    error: "bg-[#fce8ea] text-[#c81e2b]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold leading-none ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export default function UiShowcasePage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const [isLoading, setIsLoading] = React.useState(false);
  const [email, setEmail] = React.useState("bukan-email");
  const isEmailInvalid = email.trim().length > 0 && !email.includes("@");

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">/ui Showcase</h1>
        <p className="text-sm text-muted-foreground">
          State disabled, loading, error, focus ring, tap target 44×44px,
          Dialog, dan Sonner.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Button &amp; Badge
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button className="min-h-11 min-w-11 bg-[#00178a] px-5 font-semibold text-white hover:bg-[#00126b]">
              Default
            </Button>
            <Button
              variant="secondary"
              className="min-h-11 min-w-11 bg-[#e7eef8] px-5 font-semibold text-[#00178a] hover:bg-[#d8e3f5]"
            >
              Secondary
            </Button>
            <Button
              variant="outline"
              className="min-h-11 min-w-11 border-[#00178a]/35 bg-white px-5 font-semibold text-[#00178a] hover:bg-[#f3f6fc]"
            >
              Outline
            </Button>
            <Button
              className="min-h-11 min-w-11 bg-[#00178a] px-5 font-semibold text-white disabled:bg-[#00178a]/40 disabled:text-white/85 disabled:opacity-100"
              disabled
            >
              Disabled
            </Button>
            <Button
              className="min-h-11 min-w-11 bg-[#00178a] px-5 font-semibold text-white hover:bg-[#00126b] disabled:bg-[#00178a]/75 disabled:opacity-100"
              disabled={isLoading}
              aria-busy={isLoading}
              onClick={() => {
                setIsLoading(true);
                setTimeout(() => setIsLoading(false), 1200);
              }}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? "Loading..." : "Simulasi Loading"}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t pt-4">
            <Badge tone="aktif">Aktif</Badge>
            <Badge tone="draft">Draft</Badge>
            <Badge tone="error">Error</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Input, Label &amp; Error State
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email-ok" className="font-semibold">
              Email
            </Label>
            <Input
              id="email-ok"
              className="h-11"
              placeholder="mahasiswa@apps.ipb.ac.id"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email-err" className="font-semibold">
              Email (Error)
            </Label>
            <Input
              id="email-err"
              className="h-11"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={isEmailInvalid}
              aria-describedby="email-err-msg"
            />
            {isEmailInvalid ? (
              <p
                id="email-err-msg"
                className="text-sm font-semibold text-destructive"
              >
                Format email tidak valid.
              </p>
            ) : (
              <p
                id="email-err-msg"
                className="text-sm font-semibold text-emerald-700"
              >
                Format email valid.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Dialog &amp; Toast (Sonner)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="min-h-11 border-[#00178a]/35 bg-white px-5 font-semibold text-[#00178a] hover:bg-[#f3f6fc]"
              >
                Buka Dialog
              </Button>
            </DialogTrigger>
            <DialogContent className="border border-slate-200 bg-white text-slate-900 opacity-100 shadow-2xl sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-semibold text-slate-900">
                  Contoh Dialog
                </DialogTitle>
                <DialogDescription className="text-slate-600">
                  Tekan Esc atau klik luar untuk menutup.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  className="min-h-11 bg-[#00178a] font-semibold text-white hover:bg-[#00126b]"
                  onClick={() => toast.success("Aksi tersimpan!")}
                >
                  Trigger Toast
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button
            className="min-h-11 bg-[#00178a] px-5 font-semibold text-white hover:bg-[#00126b]"
            onClick={() => toast("Notifikasi dari Sonner")}
          >
            Tampilkan Toast
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Table &amp; Skeleton
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/70">
                  <TableHead className="font-semibold text-foreground">
                    Komponen
                  </TableHead>
                  <TableHead className="text-right font-semibold text-foreground">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Dialog (Radix)</TableCell>
                  <TableCell className="text-right">
                    <Badge tone="aktif">Aktif</Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Sonner</TableCell>
                  <TableCell className="text-right">
                    <Badge tone="draft">Draft</Badge>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="space-y-2.5 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full bg-slate-300" />
              <div className="w-full space-y-2">
                <Skeleton className="h-4 w-2/5 bg-slate-300" />
                <Skeleton className="h-4 w-4/5 bg-slate-300" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
