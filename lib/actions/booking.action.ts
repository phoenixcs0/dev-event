'use server';

import Booking from '@/database/booking.model';
import connectDB from "@/lib/mongodb";

export const createBooking = async ({
    eventId,
    email,
}: {
    eventId: string;
    email: string;
}): Promise<{ success: boolean; error?: string }> => {
    try {
        await connectDB();

        await Booking.create({ eventId, email });

        return { success: true };
    } catch (e) {
        const isDuplicate =
            typeof e === "object" &&
            e !== null &&
            "code" in e &&
            (e as { code?: number }).code === 11000;

        if (isDuplicate) {
            return {
                success: false,
                error: "You have already booked a spot for this event.",
            };
        }

        console.error('create booking failed', e);
        return {
            success: false,
            error:
                e instanceof Error
                    ? e.message
                    : "Could not complete your booking. Please try again.",
        };
    }
};

export const getBookingCountByEventId = async (
    eventId: string
): Promise<number> => {
    try {
        await connectDB();
        return await Booking.countDocuments({ eventId });
    } catch {
        return 0;
    }
};