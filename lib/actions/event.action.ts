'use server';

import Event, { type IEvent } from '@/database/event.model';
import { connectToDatabase } from "@/lib/mongodb";

export const getSimilarEventsBySlug = async (slug: string): Promise<IEvent[]> => {
    try {
        await connectToDatabase();
        const event = await Event.findOne({ slug }).lean();

        if (!event) {
            return [];
        }

        const similarEvents = await Event.find({
            _id: { $ne: event._id },
            tags: { $in: event.tags },
        }).lean();

        // Serialize MongoDB ObjectIds and Dates into plain JSON values for Client Components.
        return JSON.parse(JSON.stringify(similarEvents));
    } catch {
        return [];
    }
}