'use client';

import { useEffect } from 'react';

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function Error({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <div className="max-w-md rounded-[2rem] border border-destructive/20 bg-card/95 p-6 shadow-premium">
        <p className="font-display text-xl font-bold text-foreground">Something went wrong</p>
        <p className="mt-2 text-sm leading-6 text-foreground/72">
          The page hit a client-side error, but the app is still recoverable.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
