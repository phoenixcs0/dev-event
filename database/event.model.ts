import { Schema, model, models, type Document, type Model } from "mongoose";

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

/** Converts an event title into a clean, URL-safe slug. */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Parses and normalizes a date string to ISO calendar format (YYYY-MM-DD). */
function normalizeDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid date format: "${dateStr}"`);
  }
  return parsed.toISOString().split("T")[0];
}

/**
 * Validates and normalizes time strings into 24-hour HH:MM format.
 * Accepts 24-hour ("09:30", "18:00") and 12-hour ("9:30 AM", "6:00 PM") inputs.
 */
function normalizeTime(timeStr: string): string {
  const match = timeStr
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);

  if (!match) {
    throw new Error(
      `Invalid time format: "${timeStr}". Expected HH:MM or HH:MM AM/PM.`
    );
  }

  let hours = Number.parseInt(match[1], 10);
  const minutes = Number.parseInt(match[2], 10);
  const period = match[3]?.toUpperCase();

  if (minutes < 0 || minutes > 59) {
    throw new Error(`Invalid minutes in time: "${timeStr}"`);
  }

  if (period) {
    if (hours < 1 || hours > 12) {
      throw new Error(`Invalid 12-hour clock value in time: "${timeStr}"`);
    }
    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
  } else if (hours < 0 || hours > 23) {
    throw new Error(`Invalid 24-hour clock value in time: "${timeStr}"`);
  }

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}`;
}

/** Reusable validator ensuring string arrays are non-empty and contain non-blank entries. */
const nonEmptyStringArrayValidator = {
  validator: (items: string[]): boolean =>
    Array.isArray(items) &&
    items.length > 0 &&
    items.every((item) => typeof item === "string" && item.trim().length > 0),
  message: "Must contain at least one non-empty value",
};

const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [1, "Title cannot be empty"],
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [1, "Description cannot be empty"],
    },
    overview: {
      type: String,
      required: [true, "Overview is required"],
      trim: true,
      minlength: [1, "Overview cannot be empty"],
    },
    image: {
      type: String,
      required: [true, "Image is required"],
      trim: true,
      minlength: [1, "Image cannot be empty"],
    },
    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
      minlength: [1, "Venue cannot be empty"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      minlength: [1, "Location cannot be empty"],
    },
    date: {
      type: String,
      required: [true, "Date is required"],
      trim: true,
    },
    time: {
      type: String,
      required: [true, "Time is required"],
      trim: true,
    },
    mode: {
      type: String,
      required: [true, "Mode is required"],
      trim: true,
      minlength: [1, "Mode cannot be empty"],
    },
    audience: {
      type: String,
      required: [true, "Audience is required"],
      trim: true,
      minlength: [1, "Audience cannot be empty"],
    },
    agenda: {
      type: [String],
      required: [true, "Agenda is required"],
      validate: nonEmptyStringArrayValidator,
    },
    organizer: {
      type: String,
      required: [true, "Organizer is required"],
      trim: true,
      minlength: [1, "Organizer cannot be empty"],
    },
    tags: {
      type: [String],
      required: [true, "Tags are required"],
      validate: nonEmptyStringArrayValidator,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce unique URL slugs at the database index level.
EventSchema.index({ slug: 1 }, { unique: true });

// Compound index for filtering/sorting events by date and attendance mode.
EventSchema.index({ date: 1, mode: 1 });

// Auto-generate slug on title changes and normalize date/time formats before saving.
EventSchema.pre("save", function () {
  if (this.isModified("title") || this.isNew) {
    const generated = generateSlug(this.title);
    if (!generated) {
      throw new Error("Unable to generate a valid slug from the event title");
    }
    this.slug = generated;
  }

  if (this.isModified("date") || this.isNew) {
    this.date = normalizeDate(this.date);
  }

  if (this.isModified("time") || this.isNew) {
    this.time = normalizeTime(this.time);
  }
});

const Event: Model<IEvent> =
  (models.Event as Model<IEvent> | undefined) ||
  model<IEvent>("Event", EventSchema);

export default Event;
