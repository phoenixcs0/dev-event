import { createOnRequestError } from "@posthog/next";
import type { Instrumentation } from "next";
import { getPostHogServer } from "./lib/posthog-server";

export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    getPostHogServer();
  }
}

const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

const posthogOnRequestError = apiKey
  ? createOnRequestError({ apiKey, host })
  : null;

export const onRequestError: Instrumentation.onRequestError = async (
  err,
  request,
  context
) => {
  if (!posthogOnRequestError) return;

  try {
    await posthogOnRequestError(err, request, context);
  } catch (captureError) {
    console.warn("PostHog onRequestError capture failed:", captureError);
  }
};
