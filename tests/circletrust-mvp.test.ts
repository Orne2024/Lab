import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { circleCapacityPolicy, circleMembers, initialEvents, matchingRules, notificationCards } from "../lib/circletrust-demo";

describe("CircleTrust MVP privacy and product constraints", () => {
  it("keeps active circles within the intended 5–6 verified member size", () => {
    expect(circleMembers.length).toBeGreaterThanOrEqual(5);
    expect(circleMembers.length).toBeLessThanOrEqual(6);
    expect(circleMembers.every((member) => member.verified)).toBe(true);
  });

  it("protects closed circles and forms sister circles instead of allowing paid overrides", () => {
    expect(circleCapacityPolicy.defaultTargetSize).toBe("5–6 members");
    expect(circleCapacityPolicy.hardMaximum).toBe(10);
    expect(circleCapacityPolicy.isClosed).toBe(true);
    expect(circleCapacityPolicy.fullCircleMessage).toBe("This circle is full. We’re forming a new similar circle with people who share your interests.");
    expect(circleCapacityPolicy.seriesNames).toEqual(["Sunday Growth Circle A", "Sunday Growth Circle B", "Sunday Growth Circle C"]);
    expect(circleCapacityPolicy.premiumRule.toLowerCase()).toContain("never overrides a closed circle");
    expect(circleCapacityPolicy.hostRule.toLowerCase()).toContain("cannot force users into an existing full circle");
  });

  it("shows approximate distance ranges without exact location fields", () => {
    for (const member of circleMembers) {
      expect(member.distanceRange).toMatch(/within \d+–\d+ miles/);
      expect(JSON.stringify(member).toLowerCase()).not.toContain("latitude");
      expect(JSON.stringify(member).toLowerCase()).not.toContain("longitude");
      expect(JSON.stringify(member).toLowerCase()).not.toContain("address");
    }
  });

  it("uses manually entered general meeting points for events", () => {
    expect(initialEvents.length).toBeGreaterThan(0);
    for (const event of initialEvents) {
      expect(event.meetingPoint.length).toBeGreaterThan(12);
      expect(event.notes.toLowerCase()).toContain("general meeting point");
      expect(JSON.stringify(event).toLowerCase()).not.toContain("coordinates");
      expect(JSON.stringify(event).toLowerCase()).not.toContain("live location");
    }
  });

  it("documents privacy-safe matching and notification categories", () => {
    expect(matchingRules.join(" ").toLowerCase()).toContain("exact location");
    expect(matchingRules.join(" ").toLowerCase()).toContain("one active private group");
    expect(matchingRules.join(" ").toLowerCase()).toContain("hard maximum is 10");
    expect(matchingRules.join(" ").toLowerCase()).toContain("sister circle");
    expect(notificationCards.map((card) => card.id)).toEqual(["new-circle", "messages", "events"]);
  });

  it("keeps the public landing page separate from the in-app Home tab", () => {
    const landingSource = readFileSync(join(process.cwd(), "app/landing.tsx"), "utf8");
    const homeSource = readFileSync(join(process.cwd(), "app/(tabs)/index.tsx"), "utf8");
    const layoutSource = readFileSync(join(process.cwd(), "app/_layout.tsx"), "utf8");

    expect(layoutSource).toContain('<Stack.Screen name="landing" />');
    expect(landingSource).toContain("Meet nearby people through one trusted circle");
    expect(landingSource).toContain("Trust and safety");
    expect(landingSource).toContain("Pricing");
    expect(landingSource).toContain("How it works");
    expect(landingSource).toContain("Join the launch list");
    expect(homeSource).toContain("Private local circles for verified adults.");
  });

  it("uses the requested purple, white, and dark CircleTrust reference palette", () => {
    const themeSource = readFileSync(join(process.cwd(), "theme.config.js"), "utf8");
    expect(themeSource).toContain("#7E35E8");
    expect(themeSource).toContain("#FFFFFF");
    expect(themeSource).toContain("#0D0630");
    expect(themeSource).toContain("#160B3D");
    expect(themeSource).not.toContain("#31584A");
  });

  it("adds a calm Circle Hatching matching flow with first-time and repeat behavior", () => {
    const overlaySource = readFileSync(join(process.cwd(), "components/circle-hatching-overlay.tsx"), "utf8");
    const homeSource = readFileSync(join(process.cwd(), "app/(tabs)/index.tsx"), "utf8");
    const circleSource = readFileSync(join(process.cwd(), "app/(tabs)/circle.tsx"), "utf8");

    expect(overlaySource).toContain("We’re finding your circle…");
    expect(overlaySource).toContain("2 members found…");
    expect(overlaySource).toContain("4 members aligned…");
    expect(overlaySource).toContain("Almost ready…");
    expect(overlaySource).toContain("Your circle is ready");
    expect(overlaySource).toContain("isRepeatMatch ? SHORT_STEPS : FULL_STEPS");
    expect(overlaySource).toContain("Haptics.ImpactFeedbackStyle.Light");
    expect(homeSource).toContain("Find my circle");
    expect(homeSource).toContain("hasCompletedFirstMatch");
    expect(circleSource).toContain("revealIndex");
    expect(circleSource).toContain("people aligned around your interests and goals");
  });
});
