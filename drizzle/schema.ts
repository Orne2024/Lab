import {
  boolean,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing the auth flow.
 * Product data is stored in separate tables so sensitive profile, verification,
 * and location-derived matching data can be controlled independently.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  passwordHash: text("passwordHash"),
  city: varchar("city", { length: 120 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const profiles = mysqlTable("profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  firstName: varchar("firstName", { length: 80 }).notNull(),
  ageRange: mysqlEnum("ageRange", ["21-27", "28-34", "35-44", "45+"]).notNull(),
  interestsJson: text("interestsJson").notNull(),
  goalsJson: text("goalsJson").notNull(),
  personality: mysqlEnum("personality", ["calm", "social", "active", "focused"]).notNull(),
  availabilityJson: text("availabilityJson").notNull(),
  backgroundsJson: text("backgroundsJson"),
  bio: text("bio"),
  onboardingComplete: boolean("onboardingComplete").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const verificationRecords = mysqlTable("verificationRecords", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["not_started", "pending", "verified", "rejected"]).default("not_started").notNull(),
  idDocumentKey: varchar("idDocumentKey", { length: 255 }),
  idDocumentBackKey: varchar("idDocumentBackKey", { length: 255 }),
  selfieKey: varchar("selfieKey", { length: 255 }),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const locationSignals = mysqlTable("locationSignals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  latitude: varchar("latitude", { length: 48 }).notNull(),
  longitude: varchar("longitude", { length: 48 }).notNull(),
  precisionMiles: int("precisionMiles").default(1).notNull(),
  consentedAt: timestamp("consentedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const circles = mysqlTable("circles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  status: mysqlEnum("status", ["forming", "locked", "archived"]).default("forming").notNull(),
  ageRange: mysqlEnum("ageRange", ["21-27", "28-34", "35-44", "45+"]).notNull(),
  compatibilityScore: int("compatibilityScore").default(0).notNull(),
  hostUserId: int("hostUserId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  lockedAt: timestamp("lockedAt"),
});

export const circleMemberships = mysqlTable("circleMemberships", {
  id: int("id").autoincrement().primaryKey(),
  circleId: int("circleId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["member", "host"]).default("member").notNull(),
  approximateDistanceRange: varchar("approximateDistanceRange", { length: 32 }).notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  circleId: int("circleId").notNull(),
  senderUserId: int("senderUserId").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  circleId: int("circleId").notNull(),
  creatorUserId: int("creatorUserId").notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  startsAt: timestamp("startsAt").notNull(),
  generalMeetingPoint: varchar("generalMeetingPoint", { length: 255 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const eventRsvps = mysqlTable("eventRsvps", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("eventId").notNull(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["going", "maybe", "declined"]).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  reporterUserId: int("reporterUserId").notNull(),
  reportedUserId: int("reportedUserId").notNull(),
  reason: mysqlEnum("reason", ["safety", "harassment", "misrepresentation", "spam", "other"]).notNull(),
  details: text("details"),
  status: mysqlEnum("status", ["open", "reviewing", "resolved"]).default("open").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const blocks = mysqlTable("blocks", {
  id: int("id").autoincrement().primaryKey(),
  blockerUserId: int("blockerUserId").notNull(),
  blockedUserId: int("blockedUserId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tier: mysqlEnum("tier", ["free", "premium", "host"]).default("free").notNull(),
  status: mysqlEnum("status", ["active", "past_due", "cancelled"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;
export type VerificationRecord = typeof verificationRecords.$inferSelect;
export type InsertVerificationRecord = typeof verificationRecords.$inferInsert;
export type Circle = typeof circles.$inferSelect;
export type InsertCircle = typeof circles.$inferInsert;
export type CircleMembership = typeof circleMemberships.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Event = typeof events.$inferSelect;
export type EventRsvp = typeof eventRsvps.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type Block = typeof blocks.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
