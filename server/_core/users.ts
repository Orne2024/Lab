import type { Express, Request, Response } from "express";
import multer from "multer";
import { sdk } from "./sdk";
import * as db from "../db";
import { storagePut } from "../storage";

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export function registerUserRoutes(app: Express) {
  /**
   * Update user profile (Step 1 of onboarding)
   * PUT /api/users/profile
   */
  app.put("/api/users/profile", async (req: Request, res: Response) => {
    try {
      const user = await sdk.authenticateRequest(req);
      const data = req.body;

      await db.saveOnboardingProfile(user.id, data);

      res.json({ success: true });
    } catch (error) {
      console.error("[Users] Profile update failed:", error);
      res.status(error instanceof Error && error.message === "Invalid session cookie" ? 401 : 500).json({
        error: error instanceof Error ? error.message : "Profile update failed",
      });
    }
  });

  // ---------------------------------------------------------------------
  // GET endpoint – returns the complete stored profile for the authenticated user.
  // ---------------------------------------------------------------------
  app.get("/api/users/profile", async (req: Request, res: Response) => {
    try {
      const user = await sdk.authenticateRequest(req);
      const fullUser = await db.getFullUserProfile(user.openId);
      if (!fullUser) {
        return res.status(404).json({ error: "User profile not found" });
      }
      res.json({ user: fullUser });
    } catch (error) {
      console.error("[Users] Profile fetch failed:", error);
      res.status(error instanceof Error && error.message === "Invalid session cookie" ? 401 : 500).json({
        error: error instanceof Error ? error.message : "Profile fetch failed",
      });
    }
  });

  /**
   * Get current user profile
   * GET /api/users/profile
   */
  app.get("/api/users/profile", async (req: Request, res: Response) => {
    try {
      const user = await sdk.authenticateRequest(req);
      const fullUser = await db.getFullUserProfile(user.openId);
      
      res.json({ 
        user: {
          id: fullUser?.id,
          openId: fullUser?.openId,
          name: fullUser?.name,
          email: fullUser?.email,
          city: fullUser?.city,
          profile: fullUser?.profile,
          verification: fullUser?.verification ? {
            status: fullUser.verification.status,
            idFront: fullUser.verification.idDocumentKey,
            idBack: fullUser.verification.idDocumentBackKey,
            selfie: fullUser.verification.selfieKey
          } : null
        },
        isFirstLogin: fullUser?.isFirstLogin ?? false
      });
    } catch (error) {
      console.error("[Users] Profile fetch failed:", error);
      res.status(error instanceof Error && error.message === "Invalid session cookie" ? 401 : 500).json({
        error: error instanceof Error ? error.message : "Profile fetch failed",
      });
    }
  });

  /**
   * Upload verification documents (Step 2 of onboarding)
   * POST /api/users/documents
   */
  app.post(
    "/api/users/documents",
    upload.fields([
      { name: "idFront", maxCount: 1 },
      { name: "idBack", maxCount: 1 },
      { name: "selfie", maxCount: 1 },
    ]),
    async (req: Request, res: Response) => {
      try {
        const user = await sdk.authenticateRequest(req);
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };

        if (!files || !files.idFront || !files.idBack || !files.selfie) {
          res.status(400).json({ error: "Missing required documents" });
          return;
        }

        // Upload files to storage
        const uploadPromises = [
          storagePut(`verifications/${user.id}/id_front`, files.idFront[0].buffer, files.idFront[0].mimetype),
          storagePut(`verifications/${user.id}/id_back`, files.idBack[0].buffer, files.idBack[0].mimetype),
          storagePut(`verifications/${user.id}/selfie`, files.selfie[0].buffer, files.selfie[0].mimetype),
        ];

        const [idFrontResult, idBackResult, selfieResult] = await Promise.all(uploadPromises);

        // Save record in database
        await db.saveVerificationDocuments(user.id, {
          idFront: idFrontResult.key,
          idBack: idBackResult.key,
          selfie: selfieResult.key,
        });

        res.json({ success: true });
      } catch (error) {
        console.error("[Users] Document upload failed:", error);
        res.status(error instanceof Error && error.message === "Invalid session cookie" ? 401 : 500).json({
          error: error instanceof Error ? error.message : "Document upload failed",
        });
      }
    }
  );
}
