export type AgeRange = "21-27" | "28-34" | "35-44" | "45+";
export type RsvpStatus = "going" | "maybe" | "declined";
export type MeetupComfort = "Public daytime only" | "Public evening okay" | "Group-hosted event" | "Low-pressure coffee" | "Outdoor walk" | "No private homes";

export interface EditableCircleProfile {
  firstName: string;
  bio: string;
  city: string;
  gender: string;
  avatar?: string;
}

export interface CirclePreferences {
  ageRange: AgeRange;
  backgrounds: string[];
  customBackground?: string;
  interests: string[];
  meetupVibes: string[];
  goals: string[];
  availability: string[];
  distanceRange: string;
  meetupComfort: MeetupComfort;
}

export interface CircleMember {
  id: string;
  firstName: string;
  role: "Host" | "Member";
  distanceRange: string;
  verified: boolean;
  interests: string[];
  goals: string[];
  matchReason: string;
}

export interface CircleCapacityPolicy {
  currentCircleName: string;
  nextCircleName: string;
  seriesNames: string[];
  defaultTargetSize: string;
  targetMinimum: number;
  targetMaximum: number;
  hardMaximum: number;
  currentMemberCount: number;
  isClosed: boolean;
  fullCircleMessage: string;
  premiumRule: string;
  hostRule: string;
}

export interface CircleEventItem {
  id: string;
  title: string;
  dateLabel: string;
  meetingPoint: string;
  notes: string;
  going: number;
  maybe: number;
  myRsvp: RsvpStatus;
}

export const ageRangeOptions: AgeRange[] = ["21-27", "28-34", "35-44", "45+"];
export const backgroundOptions = [
  "Healthcare", "IT & Tech", "Business", "Creative", "Education", "Science",
  "Fitness & Wellness", "Student", "Trades", "Public Service", "Law", "Aviation",
  "Agriculture", "Real Estate", "Finance", "Nonprofit", "Architecture", "Other"
];
export const genderOptions = ["Male", "Female"];
export const distanceOptions = ["within 1–3 miles", "within 3–5 miles", "within 5–10 miles", "Expand distance only if needed"];
export const meetupComfortOptions: MeetupComfort[] = [
  "Public daytime only",
  "Public evening okay",
  "Group-hosted event",
  "Low-pressure coffee",
  "Outdoor walk",
  "No private homes",
];
export const interestOptions = [
  "Sports", "Dance", "Prayer", "Study", "Walking", "Books", "Volunteer", "Coffee", "Cooking", "Parenting",
  "Museums", "Restaurants", "Board games", "Hiking", "Art", "Music", "Business conversations",
  "Wellness", "Photography", "Movies", "Local events", "Traveling", "Gaming", "Language exchange", "Entrepreneurship"
];
export const meetupVibeOptions = [
  "Quiet coffee", "Park walk", "Study session", "Group dinner", "Game night", "Prayer circle",
  "Volunteer activity", "Bookstore visit", "Fitness walk", "Brunch meetup", "Museum visit",
  "Outdoor hangout", "Creative session"
];
export const goalOptions = [
  "Friendship", "Growth", "Accountability", "Consistency", "Service", "Encouragement", "Faith", "Wellness",
  "Find local community", "Meet regularly", "Build routines", "Try new activities", "Expand social circle",
  "Stay motivated", "Meet people with similar lifestyles"
];
export const availabilityOptions = [
  "Weekday evenings", "Friday nights", "Saturday mornings", "Saturday afternoons", "Sunday afternoons",
  "Flexible", "After work", "After class", "After shift"
];

export const profile: EditableCircleProfile = {
  firstName: "Maya",
  bio: "Looking for a thoughtful circle that values consistency and real-life connection.",
  city: "Boston",
  gender: "Female",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
};

export const defaultPreferences: CirclePreferences = {
  ageRange: "28-34",
  backgrounds: ["Education"],
  interests: ["Study", "Prayer", "Walking", "Books"],
  meetupVibes: ["Quiet coffee", "Park walk", "Bookstore visit"],
  goals: ["Friendship", "Growth", "Accountability", "Find local community"],
  availability: ["Weekday evenings", "Sunday afternoons"],
  distanceRange: "within 1–3 miles",
  meetupComfort: "Public daytime only",
};

export const circleMembers: CircleMember[] = [
  {
    id: "1",
    firstName: "Maya",
    role: "Member",
    distanceRange: "within 1–3 miles",
    verified: true,
    interests: ["Study", "Prayer", "Walking"],
    goals: ["Friendship", "Growth", "Accountability"],
    matchReason: "Shared interest in steady, low-pressure real-life connection.",
  },
  {
    id: "2",
    firstName: "Jonah",
    role: "Host",
    distanceRange: "within 1–3 miles",
    verified: true,
    interests: ["Prayer", "Running", "Books"],
    goals: ["Growth", "Friendship"],
    matchReason: "Strong overlap around growth, faith, and calm Sunday availability.",
  },
  {
    id: "3",
    firstName: "Elena",
    role: "Member",
    distanceRange: "within 3–5 miles",
    verified: true,
    interests: ["Dance", "Study", "Coffee"],
    goals: ["Friendship", "Accountability"],
    matchReason: "Compatible goals and comfort with public first meetups.",
  },
  {
    id: "4",
    firstName: "Noah",
    role: "Member",
    distanceRange: "within 1–3 miles",
    verified: true,
    interests: ["Walking", "Sports", "Prayer"],
    goals: ["Growth", "Friendship"],
    matchReason: "Nearby, verified, and prefers a small group instead of browsing strangers.",
  },
  {
    id: "5",
    firstName: "Ari",
    role: "Member",
    distanceRange: "within 3–5 miles",
    verified: true,
    interests: ["Study", "Volunteer"],
    goals: ["Accountability", "Growth"],
    matchReason: "Aligned around consistency, service, and a slower trust-building pace.",
  },
];

export const circleCapacityPolicy: CircleCapacityPolicy = {
  currentCircleName: "Sunday Growth Circle A",
  nextCircleName: "Sunday Growth Circle B",
  seriesNames: ["Sunday Growth Circle A", "Sunday Growth Circle B", "Sunday Growth Circle C"],
  defaultTargetSize: "5–6 members",
  targetMinimum: 5,
  targetMaximum: 6,
  hardMaximum: 10,
  currentMemberCount: circleMembers.length,
  isClosed: circleMembers.length >= 5,
  fullCircleMessage: "This circle is full. We’re forming a new similar circle with people who share your interests.",
  premiumRule: "Premium can receive priority placement in the next similar circle, but it never overrides a closed circle.",
  hostRule: "Verified hosts can create a new themed circle, but they cannot force users into an existing full circle.",
};

export const initialEvents: CircleEventItem[] = [
  {
    id: "1",
    title: "First circle coffee",
    dateLabel: "Sunday, 3:30 PM",
    meetingPoint: "Quiet coffee shop near the central park entrance",
    notes: "General meeting point only. Keep exact addresses and real-time location sharing out of chat until everyone is comfortable.",
    going: 3,
    maybe: 1,
    myRsvp: "going",
  },
];

export const matchingRules = [
  "We use your private preference settings to suggest one small circle, not an endless browsing feed.",
  "Exact location is never shown to members; location only helps calculate proximity, and members only see broad distance ranges.",
  "You have one active private group at a time, limited to 5–6 verified adults so the circle can become familiar.",
  "A circle closes when it reaches its target size, and the hard maximum is 10 members.",
  "No one can pay to force entry into a full circle; premium only helps with priority placement in the next similar circle.",
  "When more people match the same criteria, CircleTrust forms a sister circle instead of expanding a closed one.",
  "Profiles can be edited in this preview, and the Home and Circle tabs update from the same local state.",
];

export const notificationCards = [
  { id: "new-circle", title: "Circle ready", body: "Your matched circle is available when your verification, preferences, and location consent are ready. Closed circles stay closed; similar matches form sister circles." },
  { id: "messages", title: "Gentle chat prompts", body: "Try a simple first message that feels natural instead of forced." },
  { id: "events", title: "Meetup planning", body: "Plan a public first meetup using only a general meeting point." },
];
