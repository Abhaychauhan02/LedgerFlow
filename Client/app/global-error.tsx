'use client';

import { useEffect } from 'react';

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-background text-foreground">
        <main className="flex min-h-screen items-center justify-center px-5">
          <div className="max-w-md rounded-[2rem] border border-destructive/20 bg-card/95 p-6 shadow-premium">
            <p className="font-display text-xl font-bold text-foreground">Application error</p>
            <p className="mt-2 text-sm leading-6 text-foreground/72">
              A critical render error occurred, but the app can still be reset safely.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-5 inline-flex items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              Reload app
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
