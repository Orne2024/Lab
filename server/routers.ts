import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, adminProcedure, router } from "./_core/trpc";
import * as db from "./db";

import { sdk } from "./_core/sdk";

const ageRangeSchema = z.enum(["21-27", "28-34", "35-44", "45+"]);
const personalitySchema = z.enum(["calm", "social", "active", "focused"]);
const rsvpSchema = z.enum(["going", "maybe", "declined"]);
const reportReasonSchema = z.enum(["safety", "harassment", "misrepresentation", "spam", "other"]);

const profileInputSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  ageRange: ageRangeSchema,
  interests: z.array(z.string().trim().min(1).max(40)).min(1).max(8),
  goals: z.array(z.string().trim().min(1).max(40)).min(1).max(6),
  personality: personalitySchema,
  availability: z.array(z.string().trim().min(1).max(40)).min(1).max(5),
  bio: z.string().trim().max(280).optional(),
  onboardingComplete: z.boolean().default(true),
});

const eventInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  startsAt: z.string().datetime(),
  generalMeetingPoint: z.string().trim().min(6).max(255),
  notes: z.string().trim().max(500).optional(),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    signup: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(8),
          name: z.string().min(2),
          city: z.string().min(2),
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const user = await db.signupUser(input);
        const cookieOptions = getSessionCookieOptions(ctx.req);
        const sessionToken = await sdk.createSessionToken(user.openId, {
          name: user.name || user.email || "User",
          expiresInMs: 365 * 24 * 60 * 60 * 1000,
        });
        ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: 365 * 24 * 60 * 60 * 1000 });
        return { success: true, user, sessionToken };
      }),
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string(),
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const user = await db.loginUser(input.email, input.password);
        if (!user) {
          throw new Error("Invalid email or password");
        }
        const cookieOptions = getSessionCookieOptions(ctx.req);
        const sessionToken = await sdk.createSessionToken(user.openId, {
          name: user.name || user.email || "User",
          expiresInMs: 365 * 24 * 60 * 60 * 1000,
        });
        ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: 365 * 24 * 60 * 60 * 1000 });
        return { success: true, user, sessionToken };
      }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  circleTrust: router({
    overview: publicProcedure.query(() => db.getCircleTrustOverview()),
    saveProfile: publicProcedure.input(profileInputSchema).mutation(({ input }) => db.saveProfile(input)),
    submitVerification: publicProcedure.mutation(() => db.submitVerification()),
    approveDemoVerification: publicProcedure.mutation(() => db.approveDemoVerification()),
    setLocationConsent: publicProcedure
      .input(z.object({ consented: z.boolean() }))
      .mutation(({ input }) => db.setLocationConsent(input.consented)),
    runMatching: publicProcedure.mutation(() => db.runMatching()),
    activeCircle: publicProcedure.query(() => db.getActiveCircle()),
    messages: publicProcedure.query(() => db.listMessages()),
    sendMessage: publicProcedure
      .input(z.object({ body: z.string().trim().min(1).max(1000) }))
      .mutation(({ input }) => db.sendMessage(input.body)),
    events: publicProcedure.query(() => db.listEvents()),
    createEvent: publicProcedure.input(eventInputSchema).mutation(({ input }) => input ? db.createEvent(input) : null),
    rsvp: publicProcedure
      .input(z.object({ eventId: z.number().int().positive(), status: rsvpSchema }))
      .mutation(({ input }) => db.updateRsvp(input.eventId, input.status)),
    reportUser: publicProcedure
      .input(
        z.object({
          reportedUserId: z.number().int().positive(),
          reason: reportReasonSchema,
          details: z.string().trim().max(500).optional(),
        }),
      )
      .mutation(({ input }) => db.reportUser(input)),
    blockUser: publicProcedure
      .input(z.object({ blockedUserId: z.number().int().positive() }))
      .mutation(({ input }) => db.blockUser(input.blockedUserId)),
    membership: publicProcedure.query(() => db.getMembershipOptions()),
    meetupSuggestions: publicProcedure
      .input(
        z.object({
          circleId: z.number().int().optional(),
          city: z.string().trim().max(100).default("nearby"),
          interests: z.array(z.string().trim().min(1).max(40)).default([]),
          goals: z.array(z.string().trim().min(1).max(40)).default([]),
          energy: z.enum(["calm", "social", "active", "focused"]).default("calm"),
        }),
      )
      .query(({ input }) => db.getMeetupSuggestions(input.circleId, input.city, input.interests, input.goals, input.energy)),
  }),

  admin: router({
    listUsers: adminProcedure.query(async () => {
      return db.listUsersForAdmin();
    }),
    toggleUserActive: adminProcedure
      .input(
        z.object({
          userId: z.number().int().positive(),
          isActive: z.boolean(),
        }),
      )
      .mutation(async ({ input }) => {
        if (input.isActive) {
          const isFirstLogin = await db.getIsFirstLogin(input.userId);
          if (isFirstLogin) {
            throw new Error("Le compte ne peut pas être activé car le profil de l'utilisateur est incomplet.");
          }
        }
        await db.updateUserActiveStatus(input.userId, input.isActive);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
