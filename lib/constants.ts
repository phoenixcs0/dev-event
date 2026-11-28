export interface EventItem {
  title: string;
  image: string;
  slug: string;
  location: string;
  date: string;
  time: string;
}

export const events: EventItem[] = [
  {
    title: "GitHub Universe 2027",
    image: "/images/event1.png",
    slug: "github-universe-2027",
    location: "San Francisco, CA",
    date: "October 27, 2027",
    time: "9:00 AM",
  },
  {
    title: "React Summit US 2027",
    image: "/images/event2.png",
    slug: "react-summit-us-2027",
    location: "New York, NY",
    date: "November 18, 2027",
    time: "9:30 AM",
  },
  {
    title: "Next.js Conf 2027",
    image: "/images/event3.png",
    slug: "nextjs-conf-2027",
    location: "San Francisco, CA",
    date: "October 14, 2027",
    time: "10:00 AM",
  },
  {
    title: "KubeCon + CloudNativeCon Europe 2027",
    image: "/images/event4.png",
    slug: "kubecon-europe-2027",
    location: "Amsterdam, Netherlands",
    date: "March 23, 2027",
    time: "8:30 AM",
  },
  {
    title: "ETHGlobal Hackathon Bangkok",
    image: "/images/event5.png",
    slug: "ethglobal-hackathon-bangkok",
    location: "Bangkok, Thailand",
    date: "February 12, 2027",
    time: "11:00 AM",
  },
  {
    title: "TypeScript & AI Developers Meetup",
    image: "/images/event6.png",
    slug: "typescript-ai-developers-meetup",
    location: "Austin, TX",
    date: "January 21, 2027",
    time: "6:30 PM",
  },
];
