"use client";

import { useEffect } from "react";

/**
 * Admin error boundary. Keeps the sidebar/navbar shell usable when a page
 * render fails (for example a transient database connection error) instead of
 * blanking the whole workspace with the default error screen.
 */
export default function AdminError({
  error,
  reset,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  unstable_retry?: () => void;
}) {
  useEffect(() => {
    console.error("[admin] failed to render", error);
  }, [error]);

  // `unstable_retry` refetches the server data; `reset` only re-renders.
  const retry = unstable_retry ?? reset;

  return (
    <div className="mx-auto max-w-3xl">
      <div
        role="alert"
        className="border-2 border-foreground bg-background p-6 shadow-[4px_4px_0_var(--foreground)]"
      >
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[.16em] text-amber">
          Workspace / Error
        </p>
        <h1 className="text-3xl font-semibold uppercase leading-[.95] tracking-[-.05em]">
          Halaman gagal dimuat
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-[1.7] text-muted">
          Terjadi kesalahan saat memuat data dari server. Ini biasanya sementara,
          coba muat ulang halaman.
        </p>
        {error.digest && (
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[.1em] text-muted">
            Error {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={() => retry()}
          className="mt-6 border-2 border-foreground bg-[#e76f51] px-4 py-3 font-mono text-[10px] font-bold uppercase shadow-[3px_3px_0_var(--foreground)] transition-transform hover:-translate-y-0.5"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}
