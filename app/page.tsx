import { cacheLife } from "next/cache";
import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn";
import connectToDatabase from "@/lib/mongodb";
import { Event, IEvent } from "@/database";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const Page = async () => {
  "use cache";
  cacheLife("hours");

  let events: IEvent[] = [];

  try {
    const response = await fetch(`${BASE_URL}/api/events`);
    if (!response.ok) {
      throw new Error(`Failed to fetch events: ${response.status}`);
    }
    const data = await response.json();
    events = data.events ?? [];
  } catch {
    // Fallback to MongoDB directly during `next build` when localhost:3000 isn't running
    await connectToDatabase();
    const docs = await Event.find().sort({ createdAt: -1 }).lean();
    events = JSON.parse(JSON.stringify(docs));
  }

  return (
    <section id="home">
      <h1 className="text-center">
        The Hub For Every Dev <br /> Event You Can&apos;t Miss
      </h1>
      <p className="subheading">
        Hackathons, Meetups and Conferences, All in One Place
      </p>

      <ExploreBtn />

      <div id="events" className="mt-20 space-y-7">
        <h3>Featured Events</h3>
        <ul className="events">
          {events &&
            events.length > 0 &&
            events.map((event: IEvent) => (
              <li key={event.slug ?? event.title}>
                <EventCard {...event} />
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
};

export default Page;