import type { Express, Request, Response } from "express";
import * as db from "../db";
import { ENV } from "./env";
import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(ENV.cookieSecret || "super-secret-key");

export function registerPasswordAuthRoutes(app: Express) {
  /**
   * Forgot password - send reset link
   * POST /api/auth/forgot-password
   */
  app.post("/api/auth/forgot-password", async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ error: "Email is required" });
        return;
      }

      const user = await db.findUserByEmail(email);

      // For security, always return the same message
      const successMessage = "If an account exists with this email, a password reset link has been sent.";

      if (!user) {
        console.log(`[Auth] Forgot password requested for non-existent email: ${email}`);
        res.json({ message: successMessage });
        return;
      }

      // Create reset token (expires in 1 hour)
      const token = await new SignJWT({ 
        userId: user.id, 
        email: user.email 
      })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("1h")
        .sign(JWT_SECRET);

      const frontendUrl = ENV.frontendUrl;
      const resetLink = `${frontendUrl}/reset-password?token=${token}`;

      // In a production app, we would use nodemailer here.
      // For this demo, we log the link to the console.
      console.log(`
[EMAIL MOCK]
To: ${user.email}
Subject: Reset your CircleTrust password

Hello ${user.name || "there"},

We received a request to reset your CircleTrust password.
Click the link below to choose a new password:

${resetLink}

This link expires in 1 hour.
      `);

      res.json({ message: successMessage });
    } catch (error) {
      console.error("[Auth] Forgot password failed:", error);
      res.status(500).json({ error: "Something went wrong" });
    }
  });

  /**
   * Reset password - update DB with new password
   * POST /api/auth/reset-password
   */
  app.post("/api/auth/reset-password", async (req: Request, res: Response) => {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        res.status(400).json({ error: "Token and new password are required" });
        return;
      }

      // Verify token
      const { payload } = await jwtVerify(token, JWT_SECRET);
      const userId = payload.userId as number;

      if (!userId) {
        throw new Error("Invalid token payload");
      }

      // Update password
      await db.updateUserPassword(userId, newPassword);

      res.json({ success: true, message: "Password updated successfully" });
    } catch (error) {
      console.error("[Auth] Reset password failed:", error);
      res.status(400).json({ error: "Invalid or expired reset link" });
    }
  });
}
