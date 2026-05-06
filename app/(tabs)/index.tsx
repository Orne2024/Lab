import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Switch, Text, TouchableOpacity, View } from "react-native";

import { CircleHatchingOverlaySimplified } from "@/components/circle-hatching-overlay-simplified";
import { ScreenContainer } from "@/components/screen-container";
import { notificationCards } from "@/lib/circletrust-demo";
import { useCircleTrust } from "@/lib/circletrust-state";

function Pill({ label }: { label: string }) {
  return (
    <View className="rounded-full bg-background px-3 py-2 border border-border">
      <Text className="text-xs font-semibold text-foreground">{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const [isHatching, setIsHatching] = useState(false);
  const {
    profile,
    preferences,
    ageConfirmed,
    locationConsent,
    verificationStatus,
    capacityPolicy,
    circlePlacementMessage,
    premiumPreview,
    lastSavedMessage,
    completeCircleHatching,
    requestCirclePlacement,
    setAgeConfirmed,
    setLocationConsent,
    setVerificationStatus,
  } = useCircleTrust();

  const readyForCircle = ageConfirmed && locationConsent && verificationStatus === "Verified";
  const readinessLabel = readyForCircle ? "Ready for a small circle" : "A few steps left";
  const readinessBody = readyForCircle
    ? "Your profile, safety settings, and private preferences are connected for this preview."
    : "Confirm the basics below so the matching preview can introduce you thoughtfully.";

  const startCircleHatching = useCallback(() => {
    requestCirclePlacement();
    setIsHatching(true);
  }, [requestCirclePlacement]);

  const finishCircleHatching = useCallback(() => {
    completeCircleHatching();
    setIsHatching(false);
    router.push("/circle");
  }, [completeCircleHatching, router]);

  return (
    <ScreenContainer className="px-5 pt-2" containerClassName="bg-background">
      <FlatList
        data={notificationCards}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28, gap: 12 }}
        ListHeaderComponent={
          <View className="gap-4 pb-2">
            <View className="rounded-[32px] bg-background p-6 border border-border">
              <Text className="text-sm font-semibold uppercase tracking-[2px] text-primary">CircleTrust</Text>
              <Text className="mt-3 text-4xl font-bold leading-[46px] text-foreground">Find your circle. <Text className="text-primary">Build real connection.</Text></Text>
              <Text className="mt-3 text-base leading-6 text-muted">
                Private local circles for verified adults. CircleTrust forms one small, verified local circle around your preferences. You can test profile edits, tighten your preferences, and see the match preview update without exposing exact location.
              </Text>
              <View className="mt-5 flex-row flex-wrap gap-2">
                <Pill label="21+ only" />
                <Pill label="Verified adults" />
                <Pill label="Small circles of 5–6" />
                <Pill label="No paid override" />
              </View>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border gap-4">
              <Text className="text-xl font-bold text-foreground">{readinessLabel}</Text>
              <Text className="text-sm leading-5 text-muted">{readinessBody}</Text>
              <View className="flex-row items-center justify-between gap-4">
                <View className="flex-1">
                  <Text className="text-base font-bold text-foreground">I am 21 or older</Text>
                  <Text className="mt-1 text-sm leading-5 text-muted">Required before onboarding or matching.</Text>
                </View>
                <Switch value={ageConfirmed} onValueChange={setAgeConfirmed} />
              </View>
              <View className="flex-row items-center justify-between gap-4">
                <View className="flex-1">
                  <Text className="text-base font-bold text-foreground">Use my location privately for matching</Text>
                  <Text className="mt-1 text-sm leading-5 text-muted">Members only see broad distance ranges such as {preferences.distanceRange}.</Text>
                </View>
                <Switch value={locationConsent} onValueChange={setLocationConsent} />
              </View>
              <TouchableOpacity
                className={`rounded-2xl px-4 py-4 ${readyForCircle ? "bg-primary" : "bg-border"}`}
                activeOpacity={0.84}
                disabled={!readyForCircle}
                onPress={startCircleHatching}
              >
                <Text className="text-center font-bold text-background">Find my circle</Text>
              </TouchableOpacity>
              <Text className="text-center text-xs leading-4 text-muted">
                A premium matching experience with a glowing egg animation and light-expand transition.
              </Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border gap-4">
              <Text className="text-2xl font-bold text-foreground">Circle capacity protected</Text>
              <Text className="text-sm leading-5 text-muted">
                {capacityPolicy.currentCircleName} is {capacityPolicy.isClosed ? "closed" : "forming"} at {capacityPolicy.currentMemberCount} members. Default target size is {capacityPolicy.defaultTargetSize}; hard maximum is {capacityPolicy.hardMaximum}. {circlePlacementMessage}
              </Text>
              <Text className="text-sm leading-5 text-muted">
                Premium status: {premiumPreview ? "priority for the next similar circle" : "off for this preview"}. Premium cannot force entry into a closed circle.
              </Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border gap-4">
              <Text className="text-2xl font-bold text-foreground">Welcome, {profile.firstName}</Text>
              <Text className="text-sm leading-5 text-muted">
                {profile.bio} Your current match lens is {preferences.ageRange}, {preferences.personality}, {preferences.meetupComfort.toLowerCase()}, and {preferences.distanceRange}.
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {preferences.interests.map((item: string) => (
                  <Pill key={item} label={item} />
                ))}
              </View>
              <Text className="text-sm leading-5 text-muted">{lastSavedMessage}</Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border gap-3">
              <Text className="text-lg font-bold text-foreground">Identity check preview</Text>
              <Text className="text-sm leading-5 text-muted">
                This MVP uses safe placeholders for ID and selfie steps. Circle members only see a Verified badge after review; they never see documents or selfies.
              </Text>
              <View className="gap-2">
                <View className="flex-row justify-between"><Text className="text-muted">1. Confirm adult access</Text><Text className="font-semibold text-foreground">{ageConfirmed ? "Done" : "Needed"}</Text></View>
                <View className="flex-row justify-between"><Text className="text-muted">2. Add ID placeholder</Text><Text className="font-semibold text-foreground">{["ID uploaded", "Selfie uploaded", "Pending review", "Verified"].includes(verificationStatus) ? "Done" : "Ready"}</Text></View>
                <View className="flex-row justify-between"><Text className="text-muted">3. Add selfie placeholder</Text><Text className="font-semibold text-foreground">{["Selfie uploaded", "Pending review", "Verified"].includes(verificationStatus) ? "Done" : "Ready"}</Text></View>
                <View className="flex-row justify-between"><Text className="text-muted">4. Review result</Text><Text className="font-semibold text-foreground">{verificationStatus}</Text></View>
              </View>
              <View className="flex-row gap-2">
                <TouchableOpacity className="flex-1 rounded-2xl bg-background px-3 py-3 border border-border" activeOpacity={0.82} onPress={() => setVerificationStatus("ID uploaded")}>
                  <Text className="text-center text-xs font-bold text-foreground">Add ID</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-1 rounded-2xl bg-background px-3 py-3 border border-border" activeOpacity={0.82} onPress={() => setVerificationStatus("Selfie uploaded")}>
                  <Text className="text-center text-xs font-bold text-foreground">Add selfie</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-1 rounded-2xl bg-primary px-3 py-3" activeOpacity={0.82} onPress={() => setVerificationStatus("Verified")}>
                  <Text className="text-center text-xs font-bold text-background">Verify</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border">
              <Text className="text-lg font-bold text-foreground">Readiness</Text>
              <View className="mt-4 gap-3">
                <View className="flex-row justify-between"><Text className="text-muted">Age gate</Text><Text className="font-semibold text-foreground">{ageConfirmed ? "Confirmed" : "Required"}</Text></View>
                <View className="flex-row justify-between"><Text className="text-muted">Identity</Text><Text className="font-semibold text-foreground">{verificationStatus}</Text></View>
                <View className="flex-row justify-between"><Text className="text-muted">Location consent</Text><Text className="font-semibold text-foreground">{locationConsent ? "Private matching on" : "Paused"}</Text></View>
                <View className="flex-row justify-between"><Text className="text-muted">Preference precision</Text><Text className="font-semibold text-foreground">{preferences.goals.length + preferences.interests.length + preferences.availability.length} signals</Text></View>
              </View>
            </View>

            <Text className="mt-2 text-xl font-bold text-foreground">Product signals</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="rounded-3xl bg-surface p-5 border border-border">
            <Text className="text-lg font-bold text-foreground">{item.title}</Text>
            <Text className="mt-1 text-sm leading-5 text-muted">{item.body}</Text>
          </View>
        )}
      />
      {isHatching ? (
        <CircleHatchingOverlaySimplified
          memberCount={capacityPolicy.currentMemberCount}
          onComplete={finishCircleHatching}
        />
      ) : null}
    </ScreenContainer>
  );
}
