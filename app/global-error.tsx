"use client";

import posthog from "posthog-js";
import { useEffect } from "react";

export default function GlobalError({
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
      // Ignore telemetry failures inside global error boundary
    }
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          backgroundColor: "#030708",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, sans-serif",
          textAlign: "center",
          padding: "1.5rem",
        }}
      >
        <h2 style={{ fontSize: "1.75rem", fontWeight: 700, margin: 0 }}>
          Something went wrong
        </h2>
        <p style={{ color: "#bdbdbd", maxWidth: "28rem", margin: 0 }}>
          An unexpected error occurred. The issue has been reported.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          style={{
            backgroundColor: "#59deca",
            color: "#000000",
            border: "none",
            borderRadius: "9999px",
            padding: "0.625rem 1.5rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
