import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import {
  circleCapacityPolicy,
  defaultPreferences,
  profile as defaultProfile,
  type CircleCapacityPolicy,
  type CirclePreferences,
  type EditableCircleProfile,
} from "@/lib/circletrust-demo";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";

export type CircleTrustState = {
  profile: EditableCircleProfile;
  preferences: CirclePreferences;
  verificationStatus: "Verified" | "Needs ID + selfie" | "ID uploaded" | "Selfie uploaded" | "Pending review";
  ageConfirmed: boolean;
  locationConsent: boolean;
  capacityPolicy: CircleCapacityPolicy;
  circlePlacementMessage: string;
  premiumPreview: boolean;
  verifiedHostPreview: boolean;
  lastSavedMessage: string;
  hasCompletedFirstMatch: boolean;
  circleRevealRun: number;
  favorites: string[];
  completeCircleHatching: () => void;
  toggleFavorite: (id: string) => void;
  updateProfile: (patch: Partial<EditableCircleProfile>) => void;
  updatePreferences: (patch: Partial<CirclePreferences>) => void;
  togglePreferenceItem: (field: "interests" | "goals" | "availability" | "backgrounds" | "meetupVibes", value: string) => void;
  setVerificationStatus: (status: CircleTrustState["verificationStatus"]) => void;
  setAgeConfirmed: (confirmed: boolean) => void;
  setLocationConsent: (enabled: boolean) => void;
  requestCirclePlacement: () => void;
  togglePremiumPreview: () => void;
  toggleHostPreview: () => void;
  saveProfile: () => void;
  resetPreviewState: () => void;
};

const CircleTrustContext = createContext<CircleTrustState | null>(null);

function makeSavedMessage(profile: EditableCircleProfile, preferences: CirclePreferences) {
  return `${profile.firstName}'s preferences are connected locally: ${preferences.ageRange}, ${preferences.distanceRange}, ${preferences.meetupComfort}.`;
}

export function CircleTrustProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<EditableCircleProfile>(defaultProfile);
  const [preferences, setPreferences] = useState<CirclePreferences>(defaultPreferences);
  const [verificationStatus, setVerificationStatus] = useState<CircleTrustState["verificationStatus"]>("Verified");
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [locationConsent, setLocationConsent] = useState(true);
  const [circlePlacementMessage, setCirclePlacementMessage] = useState(circleCapacityPolicy.fullCircleMessage);
  const [premiumPreview, setPremiumPreview] = useState(false);
  const [verifiedHostPreview, setVerifiedHostPreview] = useState(false);
  const [lastSavedMessage, setLastSavedMessage] = useState("Profile and preferences are connected locally for this MVP preview.");
  const [hasCompletedFirstMatch, setHasCompletedFirstMatch] = useState(false);
  const [circleRevealRun, setCircleRevealRun] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  const { user } = useAuth();

  useEffect(() => {
    if (user?.profile) {
      setProfile({
        firstName: user.profile.firstName,
        city: user.city || "Nearby",
        bio: user.profile.bio || "",
        avatar: user.verification?.selfie || null, // Fallback to selfie for now
        gender: "", // Not in DB profile yet
      });
      setPreferences({
        ageRange: "28-34", // Default for now
        interests: user.profile.interests,
        goals: user.profile.goals,
        backgrounds: user.profile.backgrounds,
        availability: user.profile.availability,
        meetupVibes: [],
        distanceRange: "within 3–5 miles",
        meetupComfort: "Calm public places",
        customBackground: "",
      });
    }
    
    if (user?.verification) {
      const statusMap: Record<string, CircleTrustState["verificationStatus"]> = {
        "pending": "Pending review",
        "verified": "Verified",
        "rejected": "Needs ID + selfie",
        "not_started": "Needs ID + selfie"
      };
      setVerificationStatus(statusMap[user.verification.status] || "Needs ID + selfie");
    }
  }, [user]);

  const completeCircleHatching = useCallback(() => {
    setHasCompletedFirstMatch(true);
    setCircleRevealRun((current) => current + 1);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((current) => 
      current.includes(id) ? current.filter(favId => favId !== id) : [...current, id]
    );
  }, []);

  const updateProfile = useCallback((patch: Partial<EditableCircleProfile>) => {
    setProfile((current) => ({ ...current, ...patch }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<CirclePreferences>) => {
    setPreferences((current) => ({ ...current, ...patch }));
  }, []);

  const togglePreferenceItem = useCallback((field: "interests" | "goals" | "availability" | "backgrounds" | "meetupVibes", value: string) => {
    setPreferences((current) => {
      const currentValues = current[field];
      const nextValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];
      return { ...current, [field]: nextValues };
    });
  }, []);

  const requestCirclePlacement = useCallback(() => {
    const priority = premiumPreview ? " Premium priority is applied to the next similar circle only." : " Free placement joins the next similar circle in order.";
    setCirclePlacementMessage(circleCapacityPolicy.fullCircleMessage + " " + circleCapacityPolicy.nextCircleName + " is forming now." + priority);
  }, [premiumPreview]);

  const togglePremiumPreview = useCallback(() => {
    setPremiumPreview((current) => !current);
  }, []);

  const toggleHostPreview = useCallback(() => {
    setVerifiedHostPreview((current) => !current);
  }, []);

  const saveProfile = useCallback(() => {
    setLastSavedMessage(makeSavedMessage(profile, preferences));
  }, [profile, preferences]);

  const resetPreviewState = useCallback(() => {
    setProfile(defaultProfile);
    setPreferences(defaultPreferences);
    setVerificationStatus("Verified");
    setAgeConfirmed(true);
    setLocationConsent(true);
    setCirclePlacementMessage(circleCapacityPolicy.fullCircleMessage);
    setPremiumPreview(false);
    setVerifiedHostPreview(false);
    setLastSavedMessage("Preview profile reset to the default CircleTrust tester.");
    setHasCompletedFirstMatch(false);
    setCircleRevealRun(0);
    setFavorites([]);
  }, []);

  const value = useMemo(
    () => ({
      profile,
      preferences,
      verificationStatus,
      ageConfirmed,
      locationConsent,
      capacityPolicy: circleCapacityPolicy,
      circlePlacementMessage,
      premiumPreview,
      verifiedHostPreview,
      lastSavedMessage,
      hasCompletedFirstMatch,
      circleRevealRun,
      favorites,
      completeCircleHatching,
      toggleFavorite,
      updateProfile,
      updatePreferences,
      togglePreferenceItem,
      setVerificationStatus,
      setAgeConfirmed,
      setLocationConsent,
      requestCirclePlacement,
      togglePremiumPreview,
      toggleHostPreview,
      saveProfile,
      resetPreviewState,
    }),
    [
      ageConfirmed,
      circlePlacementMessage,
      circleRevealRun,
      favorites,
      completeCircleHatching,
      toggleFavorite,
      hasCompletedFirstMatch,
      lastSavedMessage,
      locationConsent,
      premiumPreview,
      verifiedHostPreview,
      preferences,
      profile,
      requestCirclePlacement,
      resetPreviewState,
      saveProfile,
      toggleHostPreview,
      togglePremiumPreview,
      togglePreferenceItem,
      updatePreferences,
      updateProfile,
      verificationStatus,
    ],
  );

  return <CircleTrustContext.Provider value={value}>{children}</CircleTrustContext.Provider>;
}

export function useCircleTrust() {
  const context = useContext(CircleTrustContext);
  if (!context) {
    throw new Error("useCircleTrust must be used inside CircleTrustProvider");
  }
  return context;
}
