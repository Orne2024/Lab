import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
import { InsertUser, users, profiles, verificationRecords } from "../drizzle/schema";
import { ENV } from "./_core/env";
import { MeetupSuggestionEngine, type MeetupSuggestion, type CircleEnergy } from "./_core/meetupSuggestionEngine";

let _db: ReturnType<typeof drizzle> | null = null;
let _suggestionEngine: MeetupSuggestionEngine | null = null;

export function getSuggestionEngine(): MeetupSuggestionEngine {
  if (!_suggestionEngine) {
    _suggestionEngine = new MeetupSuggestionEngine({
      placesApiKey: ENV.googlePlacesApiKey,
      placesProvider: "google",
      cacheTtlMs: 60 * 60 * 1000, // 1 hour TTL
    });
  }
  return _suggestionEngine;
}

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  const key = scryptSync(password, salt, 64);
  const hashBuffer = Buffer.from(hash, "hex");
  return timingSafeEqual(key, hashBuffer);
}

export async function signupUser(input: { email: string; password: string; name: string; city: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(users).where(eq(users.email, input.email)).limit(1);
  if (existing.length > 0) throw new Error("Email already registered");

  const passwordHash = hashPassword(input.password);
  const openId = randomBytes(16).toString("hex");

  const values: InsertUser = {
    openId,
    email: input.email,
    name: input.name,
    city: input.city,
    passwordHash,
    loginMethod: "email",
  };

  const [result] = await db.insert(users).values(values);
  const user = await db.select().from(users).where(eq(users.id, result.insertId)).limit(1);
  
  return { ...user[0], isFirstLogin: true };
}

export async function findUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserPassword(userId: number, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const passwordHash = hashPassword(password);
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

export async function loginUser(email: string, password: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (result.length === 0) return undefined;

  const user = result[0];
  if (!user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return undefined;
  }

  const profile = await db.select().from(profiles).where(eq(profiles.userId, user.id)).limit(1);
  const isFirstLogin = profile.length === 0 || !profile[0].onboardingComplete;

  await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, user.id));
  return { ...user, isFirstLogin };
}

export async function getIsFirstLogin(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return true;

  const result = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  if (result.length === 0) return true;

  const profile = result[0];
  
  // Parse JSON fields
  let interests: string[] = [];
  try { interests = JSON.parse(profile.interestsJson || "[]"); } catch (e) {}
  let backgrounds: string[] = [];
  try { backgrounds = JSON.parse(profile.backgroundsJson || "[]"); } catch (e) {}
  
  // The user considers onboarding complete if the flag is true OR 
  // if essential fields are present as a fallback.
  const onboardingIsComplete = 
    profile.onboardingComplete === true || 
    (
      profile.firstName && 
      profile.city && 
      profile.bio && 
      backgrounds.length > 0 &&
      interests.length > 0
    );

  return !onboardingIsComplete;
}

export type AgeRange = "21-27" | "28-34" | "35-44" | "45+";
export type Personality = "calm" | "social" | "active" | "focused";
export type VerificationStatus = "not_started" | "pending" | "verified" | "rejected";
export type CircleStatus = "forming" | "locked" | "archived";
export type RsvpStatus = "going" | "maybe" | "declined";
export type ReportReason = "safety" | "harassment" | "misrepresentation" | "spam" | "other";
export type SubscriptionTier = "free" | "premium" | "host";

export interface CircleTrustProfile {
  userId: number;
  firstName: string;
  ageRange: AgeRange;
  interests: string[];
  goals: string[];
  personality: Personality;
  availability: string[];
  bio?: string;
  onboardingComplete: boolean;
  verificationStatus: VerificationStatus;
}

export interface CircleMember {
  userId: number;
  firstName: string;
  approximateDistanceRange: string;
  verified: boolean;
  role: "member" | "host";
  interests: string[];
  goals: string[];
}

export interface ActiveCircle {
  id: number;
  name: string;
  status: CircleStatus;
  ageRange: AgeRange;
  compatibilityScore: number;
  memberCount: number;
  targetSize: string;
  targetMinimum: number;
  targetMaximum: number;
  hardMaximum: number;
  closedForNewMembers: boolean;
  nextSimilarCircleName: string;
  fullCircleMessage: string;
  premiumRule: string;
  hostRule: string;
  privacyRule: string;
  members: CircleMember[];
}

export interface CircleMessage {
  id: number;
  circleId: number;
  senderUserId: number;
  senderFirstName: string;
  body: string;
  createdAt: string;
}

export interface CircleEvent {
  id: number;
  circleId: number;
  title: string;
  startsAt: string;
  generalMeetingPoint: string;
  notes?: string;
  createdByFirstName: string;
  rsvpCounts: Record<RsvpStatus, number>;
  myRsvp?: RsvpStatus;
}

const DEMO_USER_ID = 1;
const CIRCLE_TARGET_MINIMUM = 5;
const CIRCLE_TARGET_MAXIMUM = 6;
const CIRCLE_HARD_MAXIMUM = 10;
const FULL_CIRCLE_MESSAGE = "This circle is full. We’re forming a new similar circle with people who share your interests.";
const PREMIUM_RULE = "Premium users can receive priority placement in the next similar circle, but they cannot override a closed circle.";
const HOST_RULE = "Verified hosts can create a new themed circle, but they cannot force users into an existing full circle.";

let demoProfile: CircleTrustProfile = {
  userId: DEMO_USER_ID,
  firstName: "Maya",
  ageRange: "28-34",
  interests: ["Study", "Prayer", "Walking"],
  goals: ["Friendship", "Growth", "Accountability"],
  personality: "calm",
  availability: ["Evenings", "Weekends"],
  bio: "Looking for a thoughtful circle that values consistency and real-life connection.",
  onboardingComplete: true,
  verificationStatus: "verified",
};

let locationConsent = true;
let verificationStatus: VerificationStatus = "verified";

const demoMembers: CircleMember[] = [
  {
    userId: 1,
    firstName: "Maya",
    approximateDistanceRange: "within 1–3 miles",
    verified: true,
    role: "member",
    interests: ["Study", "Prayer", "Walking"],
    goals: ["Friendship", "Growth", "Accountability"],
  },
  {
    userId: 2,
    firstName: "Jonah",
    approximateDistanceRange: "within 1–3 miles",
    verified: true,
    role: "host",
    interests: ["Prayer", "Running", "Books"],
    goals: ["Growth", "Friendship"],
  },
  {
    userId: 3,
    firstName: "Elena",
    approximateDistanceRange: "within 3–5 miles",
    verified: true,
    role: "member",
    interests: ["Dance", "Study", "Coffee"],
    goals: ["Friendship", "Accountability"],
  },
  {
    userId: 4,
    firstName: "Noah",
    approximateDistanceRange: "within 1–3 miles",
    verified: true,
    role: "member",
    interests: ["Walking", "Sports", "Prayer"],
    goals: ["Growth", "Friendship"],
  },
  {
    userId: 5,
    firstName: "Ari",
    approximateDistanceRange: "within 3–5 miles",
    verified: true,
    role: "member",
    interests: ["Study", "Volunteer"],
    goals: ["Accountability", "Growth"],
  },
];

let demoMessages: CircleMessage[] = [
  {
    id: 1,
    circleId: 101,
    senderUserId: 2,
    senderFirstName: "Jonah",
    body: "Welcome in. I suggested a quiet first meetup so everyone can ease into the circle.",
    createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
  },
  {
    id: 2,
    circleId: 101,
    senderUserId: 3,
    senderFirstName: "Elena",
    body: "That sounds good to me. A calm public place feels right for the first one.",
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 3,
    circleId: 101,
    senderUserId: 1,
    senderFirstName: "Maya",
    body: "I can join Sunday afternoon. Grateful this is private and not public browsing.",
    createdAt: new Date(Date.now() - 1000 * 60 * 16).toISOString(),
  },
];

let demoEvents: CircleEvent[] = [
  {
    id: 1,
    circleId: 101,
    title: "First circle coffee",
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
    generalMeetingPoint: "A quiet coffee shop near the central park entrance",
    notes: "General meeting point only. No live or exact location sharing.",
    createdByFirstName: "Jonah",
    rsvpCounts: { going: 3, maybe: 1, declined: 0 },
    myRsvp: "going",
  },
];

export async function getCircleTrustOverview() {
  return {
    profile: { ...demoProfile, verificationStatus },
    locationConsent,
    activeCircle: buildActiveCircle(),
    notifications: [
      { id: 1, type: "new_circle", title: "Your circle is ready", body: "Five verified members have been matched nearby." },
      { id: 2, type: "event", title: "Upcoming meetup", body: "First circle coffee has 3 RSVPs." },
    ],
    membership: getMembershipOptions(),
  };
}

export async function saveProfile(input: Omit<CircleTrustProfile, "userId" | "verificationStatus">) {
  demoProfile = {
    ...demoProfile,
    ...input,
    userId: DEMO_USER_ID,
    verificationStatus,
  };
  return demoProfile;
}

export async function submitVerification() {
  verificationStatus = "pending";
  demoProfile.verificationStatus = "pending";
  return {
    status: verificationStatus,
    message: "ID and selfie were received for review. Only verification status is shown to circle members.",
  };
}

export async function approveDemoVerification() {
  verificationStatus = "verified";
  demoProfile.verificationStatus = "verified";
  return { status: verificationStatus };
}

export async function setLocationConsent(consented: boolean) {
  locationConsent = consented;
  return {
    consented,
    privacyRule: "Location is used only for matching. Members only see approximate distance ranges.",
  };
}

export async function runMatching() {
  const sharedInterests = demoMembers.flatMap((member) => member.interests).filter((interest) => demoProfile.interests.includes(interest));
  const sharedGoals = demoMembers.flatMap((member) => member.goals).filter((goal) => demoProfile.goals.includes(goal));
  const compatibilityScore = Math.min(96, 72 + sharedInterests.length * 2 + sharedGoals.length * 3);

  return {
    filters: ["verified identity", "21+ access", "same age range", "within 1–5 miles", "one active circle only"],
    compatibilityScore,
    circle: buildActiveCircle(compatibilityScore),
    placement: {
      blockedFromClosedCircle: demoMembers.length >= CIRCLE_TARGET_MINIMUM,
      nextSimilarCircleName: "Sunday Growth Circle B",
      message: FULL_CIRCLE_MESSAGE,
      premiumRule: PREMIUM_RULE,
      hostRule: HOST_RULE,
    },
  };
}

export async function getActiveCircle() {
  return buildActiveCircle();
}

export async function listMessages() {
  return demoMessages;
}

export async function sendMessage(body: string) {
  const message: CircleMessage = {
    id: demoMessages.length + 1,
    circleId: 101,
    senderUserId: DEMO_USER_ID,
    senderFirstName: demoProfile.firstName,
    body,
    createdAt: new Date().toISOString(),
  };
  demoMessages = [...demoMessages, message];
  return message;
}

export async function listEvents() {
  return demoEvents;
}

export async function createEvent(input: Pick<CircleEvent, "title" | "startsAt" | "generalMeetingPoint" | "notes">) {
  const event: CircleEvent = {
    id: demoEvents.length + 1,
    circleId: 101,
    title: input.title,
    startsAt: input.startsAt,
    generalMeetingPoint: input.generalMeetingPoint,
    notes: input.notes,
    createdByFirstName: demoProfile.firstName,
    rsvpCounts: { going: 1, maybe: 0, declined: 0 },
    myRsvp: "going",
  };
  demoEvents = [event, ...demoEvents];
  return event;
}

export async function updateRsvp(eventId: number, status: RsvpStatus) {
  demoEvents = demoEvents.map((event) => {
    if (event.id !== eventId) return event;
    const previous = event.myRsvp;
    const counts = { ...event.rsvpCounts };
    if (previous) counts[previous] = Math.max(0, counts[previous] - 1);
    counts[status] += 1;
    return { ...event, myRsvp: status, rsvpCounts: counts };
  });
  return demoEvents.find((event) => event.id === eventId);
}

export async function reportUser(input: { reportedUserId: number; reason: ReportReason; details?: string }) {
  return {
    id: Date.now(),
    status: "open" as const,
    ...input,
    message: "Report received privately. The reported member is not notified with reporter details.",
  };
}

export async function blockUser(blockedUserId: number) {
  return {
    blockedUserId,
    success: true,
    message: "Member blocked for your safety. Future matching will avoid this pairing.",
  };
}

export function getMembershipOptions() {
  return [
    {
      tier: "free" as SubscriptionTier,
      title: "Free",
      price: "$0",
      description: "Join one private circle.",
    },
    {
      tier: "premium" as SubscriptionTier,
      title: "Premium",
      price: "$8/month",
      description: "Priority placement in the next similar circle; never paid override of a closed circle.",
    },
    {
      tier: "host" as SubscriptionTier,
      title: "Verified Host",
      price: "Paid group creation",
      description: "Create a new themed circle after verification; never force users into a full one.",
    },
  ];
}

function buildActiveCircle(compatibilityScore = 91): ActiveCircle {
  return {
    id: 101,
    name: "Sunday Growth Circle A",
    status: demoMembers.length >= CIRCLE_TARGET_MINIMUM ? "locked" : "forming",
    ageRange: demoProfile.ageRange,
    compatibilityScore,
    memberCount: demoMembers.length,
    targetSize: "5–6 members",
    targetMinimum: CIRCLE_TARGET_MINIMUM,
    targetMaximum: CIRCLE_TARGET_MAXIMUM,
    hardMaximum: CIRCLE_HARD_MAXIMUM,
    closedForNewMembers: demoMembers.length >= CIRCLE_TARGET_MINIMUM,
    nextSimilarCircleName: "Sunday Growth Circle B",
    fullCircleMessage: FULL_CIRCLE_MESSAGE,
    premiumRule: PREMIUM_RULE,
    hostRule: HOST_RULE,
    privacyRule: "Exact locations and cities are never shown. Distance is displayed only as ranges. Closed circles stay closed; similar matches create sister circles.",
    members: demoMembers.map((member) => ({
      ...member,
      firstName: member.userId === DEMO_USER_ID ? demoProfile.firstName : member.firstName,
    })),
  };
}

export async function getMeetupSuggestions(
  circleId?: number,
  city: string = "nearby",
  interests: string[] = [],
  goals: string[] = [],
  energy: CircleEnergy = "calm",
): Promise<MeetupSuggestion[]> {
  // For demo purposes, use a fixed location (San Francisco)
  // In production, this would query the circle's location from the database
  const latitude = 37.7749;
  const longitude = -122.4194;

  const engine = getSuggestionEngine();

  try {
    const suggestions = await engine.getSuggestions(latitude, longitude, energy, interests, city);
    return suggestions;
  } catch (error) {
    console.error("[MeetupSuggestions] Error getting suggestions:", error);
    return [];
  }
}

export async function saveOnboardingProfile(userId: number, input: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  console.log(`[Database] Saving onboarding profile for user ${userId}:`, JSON.stringify(input, null, 2));

  // Update user name and city if available
  const userUpdate: any = {};
  if (input.firstName) {
    userUpdate.name = input.lastName ? `${input.firstName} ${input.lastName}` : input.firstName;
  }
  if (input.city) {
    userUpdate.city = input.city;
  }

  if (Object.keys(userUpdate).length > 0) {
    await db.update(users).set(userUpdate).where(eq(users.id, userId));
  }

  // Upsert profile
  const existing = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  
  // Format JSON fields safely
  const interests = Array.isArray(input.interests) ? input.interests : (input.interest ? [input.interest] : []);
  const goals = Array.isArray(input.goals) ? input.goals : [];
  const availability = Array.isArray(input.availability) ? input.availability : [];
  const backgrounds = Array.isArray(input.backgrounds) ? input.backgrounds : (input.background ? [input.background] : []);

  const profileData: any = {
    userId,
    firstName: input.firstName || "User",
    ageRange: input.ageRange || "28-34",
    interestsJson: JSON.stringify(interests),
    goalsJson: JSON.stringify(goals),
    personality: "social",
    availabilityJson: JSON.stringify(availability),
    backgroundsJson: JSON.stringify(backgrounds),
    bio: input.bio || "",
    onboardingComplete: true,
  };

  if (existing.length > 0) {
    await db.update(profiles).set(profileData).where(eq(profiles.userId, userId));
  } else {
    await db.insert(profiles).values(profileData);
  }
}

export async function saveVerificationDocuments(userId: number, keys: {
  idFront: string;
  idBack: string;
  selfie: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db.select().from(verificationRecords).where(eq(verificationRecords.userId, userId)).limit(1);
  const recordData = {
    userId,
    status: "pending" as const,
    idDocumentKey: keys.idFront,
    idDocumentBackKey: keys.idBack,
    selfieKey: keys.selfie,
  };

  if (existing.length > 0) {
    await db.update(verificationRecords).set(recordData).where(eq(verificationRecords.userId, userId));
  } else {
    await db.insert(verificationRecords).values(recordData);
  }
}
export async function getFullUserProfile(openId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [user] = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  if (!user) return undefined;

  const userId = user.id;
  const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  const [verification] = await db.select().from(verificationRecords).where(eq(verificationRecords.userId, userId)).limit(1);

  let interests: string[] = [];
  let goals: string[] = [];
  let availability: string[] = [];
  let backgrounds: string[] = [];

  if (profile) {
    try { interests = JSON.parse(profile.interestsJson || "[]"); } catch (e) {}
    try { goals = JSON.parse(profile.goalsJson || "[]"); } catch (e) {}
    try { availability = JSON.parse(profile.availabilityJson || "[]"); } catch (e) {}
    try { backgrounds = JSON.parse(profile.backgroundsJson || "[]"); } catch (e) {}
  }

  return {
    ...user,
    profile: profile ? {
      ...profile,
      interests,
      goals,
      availability,
      backgrounds
    } : null,
    verification: verification || null,
    isFirstLogin: await getIsFirstLogin(userId)
  };
}

export async function listUsersForAdmin() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const allUsers = await db.select().from(users);
  
  const result = [];
  for (const user of allUsers) {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, user.id)).limit(1);
    const [verification] = await db.select().from(verificationRecords).where(eq(verificationRecords.userId, user.id)).limit(1);

    let interests: string[] = [];
    let goals: string[] = [];
    let availability: string[] = [];
    let backgrounds: string[] = [];

    if (profile) {
      try { interests = JSON.parse(profile.interestsJson || "[]"); } catch (e) {}
      try { goals = JSON.parse(profile.goalsJson || "[]"); } catch (e) {}
      try { availability = JSON.parse(profile.availabilityJson || "[]"); } catch (e) {}
      try { backgrounds = JSON.parse(profile.backgroundsJson || "[]"); } catch (e) {}
    }

    result.push({
      ...user,
      profile: profile ? {
        ...profile,
        interests,
        goals,
        availability,
        backgrounds
      } : null,
      verification: verification || null,
    });
  }

  return result;
}

export async function updateUserActiveStatus(userId: number, isActive: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ isActive }).where(eq(users.id, userId));
}

