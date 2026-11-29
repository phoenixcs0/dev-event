import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { Event } from "@/database";

function parseStringArrayField(
  value: FormDataEntryValue[],
): string[] | undefined {
  if (value.length === 0) return undefined;

  // Support either repeated form fields or a single JSON-encoded array string.
  if (value.length === 1 && typeof value[0] === "string") {
    const trimmed = value[0].trim();
    if (trimmed.startsWith("[")) {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(String);
      }
    }
  }

  return value.filter((item): item is string => typeof item === "string");
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    const contentType = req.headers.get("content-type") ?? "";
    let event: Record<string, unknown>;

    try {
      if (contentType.includes("application/json")) {
        const body: unknown = await req.json();
        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return NextResponse.json(
            { message: "Request body must be a JSON object" },
            { status: 400 },
          );
        }
        event = body as Record<string, unknown>;
      } else {
        const formData = await req.formData();
        const parsed: Record<string, unknown> = Object.fromEntries(
          formData.entries(),
        );

        const tags = parseStringArrayField(formData.getAll("tags"));
        if (tags) parsed.tags = tags;

        const agenda = parseStringArrayField(formData.getAll("agenda"));
        if (agenda) parsed.agenda = agenda;

        event = parsed;
      }
    } catch {
      return NextResponse.json(
        { message: "Invalid request body format" },
        { status: 400 },
      );
    }

    const createdEvent = await Event.create(event);

    return NextResponse.json(
      { message: "Event created successfully", event: createdEvent },
      { status: 201 },
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      {
        message: "Event Creation Failed",
        error: e instanceof Error ? e.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    await connectToDatabase();

    const events = await Event.find().sort({ createdAt: -1 });

    return NextResponse.json(
      { message: "Events fetched successfully", events },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: "Failed to fetch events",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}