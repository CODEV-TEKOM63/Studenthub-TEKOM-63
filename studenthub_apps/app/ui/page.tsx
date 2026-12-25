"use client";

import * as React from "react";
import { notFound } from "next/navigation";
import { toast } from "sonner";
import {
  Loader2,
  MousePointerClick,
  TextCursorInput,
  MessageSquare,
  Table2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

export default function UiShowcasePage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const [isLoading, setIsLoading] = React.useState(false);
  const [email, setEmail] = React.useState("bukan-email");

  const isEmailInvalid = email.trim().length > 0 && !email.includes("@");

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-background to-slate-50/70">
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <header className="rounded-2xl border bg-card p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Studenthub Component Showcase
              </h1>
            </div>
          </div>

        </header>

        <Card id="buttons" className="shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MousePointerClick className="h-5 w-5 text-primary" />
              Button & Badge
            </CardTitle>
            <CardDescription>
              Tap target minimal 44×44px
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Button className="min-h-11 min-w-11 px-5">Default</Button>
              <Button variant="secondary" className="min-h-11 min-w-11 px-5">
                Secondary
              </Button>
              <Button variant="outline" className="min-h-11 min-w-11 px-5">
                Outline
              </Button>
              <Button className="min-h-11 min-w-11 px-5" disabled>
                Disabled
              </Button>
              <Button
                className="min-h-11 min-w-11 px-5"
                disabled={isLoading}
                aria-busy={isLoading}
                onClick={() => {
                  setIsLoading(true);
                  setTimeout(() => setIsLoading(false), 1200);
                }}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? "Memproses..." : "Simulasi Loading"}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t pt-4">
              <Badge>Aktif</Badge>
              <Badge variant="secondary">Draft</Badge>
              <Badge variant="outline">Terjadwal</Badge>
              <Badge variant="destructive">Error</Badge>
            </div>
          </CardContent>
        </Card>

        <Card id="inputs" className="shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TextCursorInput className="h-5 w-5 text-primary" />
              Input, Label & Error State
            </CardTitle>
            <CardDescription>
              Coba ketik email valid (ada @) untuk melihat perubahan state error secara langsung.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email-ok">Email Kampus</Label>
              <Input
                id="email-ok"
                className="h-11"
                placeholder="mahasiswa@apps.ipb.ac.id"
              />
              <p className="text-xs text-muted-foreground">
                Gunakan alamat email aktif untuk notifikasi.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email-err">Email (Validasi Live)</Label>
              <Input
                id="email-err"
                className="h-11"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={isEmailInvalid}
                aria-describedby="email-err-msg"
              />
              {isEmailInvalid ? (
                <p id="email-err-msg" className="text-xs font-medium text-destructive">
                  Format email tidak valid.
                </p>
              ) : (
                <p id="email-err-msg" className="text-xs text-emerald-700">
                  Format email terlihat valid.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card id="overlays" className="shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MessageSquare className="h-5 w-5 text-primary" />
              Dialog & Toast (Sonner)
            </CardTitle>
            <CardDescription>
              Uji fokus trap, tombol Esc, dan notifikasi feedback.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="min-h-11 px-5">
                  Buka Dialog
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Konfirmasi Aksi</DialogTitle>
                  <DialogDescription>
                    Tekan Esc atau klik area luar untuk menutup dialog.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2">
                  <Button
                    className="min-h-11"
                    onClick={() => toast.success("Aksi tersimpan!")}
                  >
                    Simpan & Toast
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button
              className="min-h-11 px-5"
              onClick={() => toast.info("Notifikasi Sonner aktif.")}
            >
              Tampilkan Toast
            </Button>
          </CardContent>
        </Card>

        <Card id="table" className="shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Table2 className="h-5 w-5 text-primary" />
              Table & Skeleton
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Komponen</TableHead>
                    <TableHead>Catatan Aksesibilitas</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Dialog (Radix)</TableCell>
                    <TableCell className="text-muted-foreground">Focus trap & Esc</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="secondary">OK</Badge>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Sonner</TableCell>
                    <TableCell className="text-muted-foreground">Non-blocking toast</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="secondary">OK</Badge>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="flex items-center gap-4 rounded-lg border border-dashed p-4">
              <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
              <div className="w-full space-y-2">
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}