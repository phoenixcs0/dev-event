import {
  Schema,
  model,
  models,
  type Document,
  type Model,
  type Types,
} from "mongoose";
import Event from "./event.model";

export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const BookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event ID is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      validate: {
        validator: (value: string): boolean => EMAIL_REGEX.test(value),
        message: "Please provide a valid email address",
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index eventId to speed up lookups of all bookings for a given event.
BookingSchema.index({ eventId: 1 });

// Compound index for listing an event's bookings ordered by most recent.
BookingSchema.index({ eventId: 1, createdAt: -1 });

// Index email for user booking lookups.
BookingSchema.index({ email: 1 });

// Prevent duplicate bookings for the same event and email address.
BookingSchema.index(
  { eventId: 1, email: 1 },
  { unique: true, name: "uniq_event_email" }
);

// Ensure the referenced Event exists before persisting a booking.
BookingSchema.pre("save", async function () {
  if (this.isModified("eventId") || this.isNew) {
    const eventExists = await Event.exists({ _id: this.eventId });
    if (!eventExists) {
      throw new Error(`Referenced event with ID "${this.eventId.toString()}" does not exist`);
    }
  }
});

const Booking: Model<IBooking> =
  (models.Booking as Model<IBooking> | undefined) ||
  model<IBooking>("Booking", BookingSchema);

export default Booking;
