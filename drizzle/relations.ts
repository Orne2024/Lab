import { relations } from "drizzle-orm";
import {
  blocks,
  circleMemberships,
  circles,
  eventRsvps,
  events,
  locationSignals,
  messages,
  profiles,
  reports,
  subscriptions,
  users,
  verificationRecords,
} from "./schema";

export const userRelations = relations(users, ({ many, one }) => ({
  profile: one(profiles, {
    fields: [users.id],
    references: [profiles.userId],
  }),
  verificationRecords: many(verificationRecords),
  locationSignals: many(locationSignals),
  memberships: many(circleMemberships),
  messages: many(messages),
  events: many(events),
  rsvps: many(eventRsvps),
  subscriptions: many(subscriptions),
  reportsMade: many(reports, { relationName: "reportsMade" }),
  reportsReceived: many(reports, { relationName: "reportsReceived" }),
  blocksMade: many(blocks, { relationName: "blocksMade" }),
  blocksReceived: many(blocks, { relationName: "blocksReceived" }),
}));

export const profileRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const verificationRelations = relations(verificationRecords, ({ one }) => ({
  user: one(users, {
    fields: [verificationRecords.userId],
    references: [users.id],
  }),
}));

export const locationRelations = relations(locationSignals, ({ one }) => ({
  user: one(users, {
    fields: [locationSignals.userId],
    references: [users.id],
  }),
}));

export const circleRelations = relations(circles, ({ many, one }) => ({
  memberships: many(circleMemberships),
  messages: many(messages),
  events: many(events),
  host: one(users, {
    fields: [circles.hostUserId],
    references: [users.id],
  }),
}));

export const circleMembershipRelations = relations(circleMemberships, ({ one }) => ({
  circle: one(circles, {
    fields: [circleMemberships.circleId],
    references: [circles.id],
  }),
  user: one(users, {
    fields: [circleMemberships.userId],
    references: [users.id],
  }),
}));

export const messageRelations = relations(messages, ({ one }) => ({
  circle: one(circles, {
    fields: [messages.circleId],
    references: [circles.id],
  }),
  sender: one(users, {
    fields: [messages.senderUserId],
    references: [users.id],
  }),
}));

export const eventRelations = relations(events, ({ many, one }) => ({
  circle: one(circles, {
    fields: [events.circleId],
    references: [circles.id],
  }),
  creator: one(users, {
    fields: [events.creatorUserId],
    references: [users.id],
  }),
  rsvps: many(eventRsvps),
}));

export const eventRsvpRelations = relations(eventRsvps, ({ one }) => ({
  event: one(events, {
    fields: [eventRsvps.eventId],
    references: [events.id],
  }),
  user: one(users, {
    fields: [eventRsvps.userId],
    references: [users.id],
  }),
}));

export const reportRelations = relations(reports, ({ one }) => ({
  reporter: one(users, {
    fields: [reports.reporterUserId],
    references: [users.id],
    relationName: "reportsMade",
  }),
  reported: one(users, {
    fields: [reports.reportedUserId],
    references: [users.id],
    relationName: "reportsReceived",
  }),
}));

export const blockRelations = relations(blocks, ({ one }) => ({
  blocker: one(users, {
    fields: [blocks.blockerUserId],
    references: [users.id],
    relationName: "blocksMade",
  }),
  blocked: one(users, {
    fields: [blocks.blockedUserId],
    references: [users.id],
    relationName: "blocksReceived",
  }),
}));

export const subscriptionRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}));
