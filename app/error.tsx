"use client";

import posthog from "posthog-js";
import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    try {
      posthog.captureException(error);
    } catch {
      // Ignore telemetry failures inside error boundary
    }
  }, [error]);

  return (
    <section className="flex-center min-h-[60vh] flex-col gap-5 text-center">
      <h2 className="font-schibsted-grotesk text-3xl font-bold">
        Something went wrong
      </h2>
      <p className="text-light-200 max-w-md text-sm">
        An unexpected error occurred while loading this page. The issue has been
        reported.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="bg-primary hover:bg-primary/90 cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold text-black"
      >
        Try again
      </button>
    </section>
  );
}
