import { describe, expect, it, vi } from "vitest";
import { appRouter } from "../server/routers";
import type { TrpcContext } from "../server/_core/context";
import * as db from "../server/db";

// Mock server/db module
vi.mock("../server/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../server/db")>();
  return {
    ...actual,
    listUsersForAdmin: vi.fn(),
    updateUserActiveStatus: vi.fn(),
    getIsFirstLogin: vi.fn(),
  };
});

describe("Admin Router Procedures", () => {
  it("allows admin to list users", async () => {
    const adminUser = {
      id: 1,
      openId: "admin-id",
      name: "Admin User",
      email: "admin@circletrust.com",
      role: "admin" as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };

    const ctx = {
      user: adminUser,
      req: {} as any,
      res: {} as any,
    };

    const mockUsers = [
      { id: 2, name: "User 1", email: "u1@test.com", isActive: true, role: "user" as const },
    ];
    vi.mocked(db.listUsersForAdmin).mockResolvedValue(mockUsers as any);

    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.listUsers();

    expect(result).toEqual(mockUsers);
    expect(db.listUsersForAdmin).toHaveBeenCalled();
  });

  it("denies access to non-admin users for listUsers", async () => {
    const normalUser = {
      id: 2,
      openId: "user-id",
      name: "Normal User",
      email: "user@test.com",
      role: "user" as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };

    const ctx = {
      user: normalUser,
      req: {} as any,
      res: {} as any,
    };

    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.listUsers()).rejects.toThrow("You do not have required permission (10002)");
  });

  it("allows admin to deactivate a user at any time", async () => {
    const adminUser = {
      id: 1,
      openId: "admin-id",
      name: "Admin User",
      email: "admin@circletrust.com",
      role: "admin" as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };

    const ctx = {
      user: adminUser,
      req: {} as any,
      res: {} as any,
    };

    vi.mocked(db.updateUserActiveStatus).mockResolvedValue(undefined);

    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.toggleUserActive({ userId: 2, isActive: false });

    expect(result).toEqual({ success: true });
    expect(db.updateUserActiveStatus).toHaveBeenCalledWith(2, false);
  });

  it("prevents admin from activating user with incomplete profile", async () => {
    const adminUser = {
      id: 1,
      openId: "admin-id",
      name: "Admin User",
      email: "admin@circletrust.com",
      role: "admin" as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };

    const ctx = {
      user: adminUser,
      req: {} as any,
      res: {} as any,
    };

    // getIsFirstLogin = true means onboarding is incomplete (first login not completed)
    vi.mocked(db.getIsFirstLogin).mockResolvedValue(true);

    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.admin.toggleUserActive({ userId: 3, isActive: true })
    ).rejects.toThrow("Le compte ne peut pas être activé car le profil de l'utilisateur est incomplet.");
  });

  it("allows admin to activate user with completed profile", async () => {
    const adminUser = {
      id: 1,
      openId: "admin-id",
      name: "Admin User",
      email: "admin@circletrust.com",
      role: "admin" as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };

    const ctx = {
      user: adminUser,
      req: {} as any,
      res: {} as any,
    };

    // getIsFirstLogin = false means onboarding is complete
    vi.mocked(db.getIsFirstLogin).mockResolvedValue(false);
    vi.mocked(db.updateUserActiveStatus).mockResolvedValue(undefined);

    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.toggleUserActive({ userId: 4, isActive: true });

    expect(result).toEqual({ success: true });
    expect(db.updateUserActiveStatus).toHaveBeenCalledWith(4, true);
  });
});
