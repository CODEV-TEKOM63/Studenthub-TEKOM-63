"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export type TaskListStateProps =
  { state: "loading" | "empty" } | { state: "error"; onRetry: () => void };

export function TaskListState(props: TaskListStateProps) {
  if (props.state === "error") {
    return (
      <Card className="py-10">
        <CardContent className="text-center">
          <p role="alert" className="mb-4 font-semibold text-destructive">
            Gagal memuat tugas.
          </p>
          <Button
            type="button"
            onClick={() => props.onRetry()}
            className="min-h-11 min-w-11 scroll-my-2 px-5 font-semibold focus-visible:ring-ring"
          >
            Coba Lagi
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card role="status">
      <CardContent>
        {props.state === "loading" ? (
          <>
            <p className="text-sm font-medium">Memuat tugas...</p>
            <div aria-hidden="true" className="mt-4 space-y-3">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-1/3 rounded motion-reduce:animate-none" />
                <Skeleton className="h-5 w-1/4 rounded-full motion-reduce:animate-none" />
              </div>
              <Skeleton className="h-6 w-2/3 rounded motion-reduce:animate-none" />
              <Skeleton className="h-4 w-1/2 rounded motion-reduce:animate-none" />
              <Skeleton className="ml-auto h-11 rounded-lg sm:w-40 motion-reduce:animate-none" />
            </div>
          </>
        ) : (
          <p className="py-8 text-center font-medium">
            Tidak ada tugas dalam 7 hari ke depan
          </p>
        )}
      </CardContent>
    </Card>
  );
}
