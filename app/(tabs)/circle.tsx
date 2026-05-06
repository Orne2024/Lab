import { useEffect, useMemo, useState } from "react";
import { Animated, FlatList, Text, TouchableOpacity, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { circleMembers, matchingRules, type CircleMember } from "@/lib/circletrust-demo";
import { useCircleTrust } from "@/lib/circletrust-state";

function MemberCard({ member, onReport, onBlock, revealIndex }: { member: CircleMember; onReport: () => void; onBlock: () => void; revealIndex: number }) {
  const opacity = useMemo(() => new Animated.Value(revealIndex < 0 ? 1 : 0), [revealIndex]);
  const translateY = opacity.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  useEffect(() => {
    if (revealIndex < 0) return;
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }).start();
    }, revealIndex * 180);
    return () => clearTimeout(timer);
  }, [opacity, revealIndex]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }} className="rounded-3xl bg-surface p-5 border border-border">
      <View className="flex-row items-start justify-between gap-4">
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text className="text-xl font-bold text-foreground">{member.firstName}</Text>
            {member.verified ? <Text className="rounded-full bg-primary px-2 py-1 text-xs font-bold text-background">Verified</Text> : null}
          </View>
          <Text className="mt-1 text-sm text-muted">{member.role} · {member.distanceRange}</Text>
        </View>
      </View>
      <Text className="mt-4 text-sm font-semibold text-foreground">Why this feels aligned</Text>
      <Text className="mt-1 text-sm leading-5 text-muted">{member.matchReason}</Text>
      <Text className="mt-3 text-sm font-semibold text-foreground">Shared interests</Text>
      <Text className="mt-1 text-sm leading-5 text-muted">{member.interests.join(" · ")}</Text>
      <Text className="mt-3 text-sm font-semibold text-foreground">Connection goals</Text>
      <Text className="mt-1 text-sm leading-5 text-muted">{member.goals.join(" · ")}</Text>
      {member.id !== "1" ? (
        <View className="mt-4 flex-row gap-3">
          <TouchableOpacity className="flex-1 rounded-2xl bg-background px-3 py-3 border border-border" activeOpacity={0.78} onPress={onReport}>
            <Text className="text-center font-bold text-foreground">Report privately</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 rounded-2xl bg-background px-3 py-3 border border-border" activeOpacity={0.78} onPress={onBlock}>
            <Text className="text-center font-bold text-error">Block</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </Animated.View>
  );
}

export default function CircleScreen() {
  const {
    profile,
    preferences,
    verificationStatus,
    capacityPolicy,
    circlePlacementMessage,
    premiumPreview,
    verifiedHostPreview,
    circleRevealRun,
    requestCirclePlacement,
    togglePremiumPreview,
    toggleHostPreview,
  } = useCircleTrust();
  const [safetyMessage, setSafetyMessage] = useState("Safety tools are private. A report or block never appears inside the group chat.");
  const revealMembers = circleRevealRun > 0;

  const members = useMemo<CircleMember[]>(() => {
    const currentTester: CircleMember = {
      id: "1",
      firstName: profile.firstName || "You",
      role: "Member",
      distanceRange: preferences.distanceRange,
      verified: verificationStatus === "Verified",
      interests: preferences.interests,
      goals: preferences.goals,
      matchReason: `${preferences.personality} energy, ${preferences.meetupComfort.toLowerCase()}, and ${preferences.availability.slice(0, 2).join(" / ")} availability.`,
    };
    return [currentTester, ...circleMembers.filter((member) => member.id !== "1")];
  }, [preferences, profile.firstName, verificationStatus]);

  return (
    <ScreenContainer className="px-5 pt-2">
      <FlatList
        data={members}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28, gap: 12 }}
        ListHeaderComponent={
          <View className="gap-4 pb-2">
            <View className="rounded-[32px] bg-primary p-6">
              <Text className="text-sm font-semibold uppercase tracking-[2px] text-background/80">Your circle is ready</Text>
              <Text className="mt-3 text-3xl font-bold leading-10 text-background">{capacityPolicy.currentCircleName}</Text>
              <Text className="mt-2 text-base leading-6 text-background/85">
                {capacityPolicy.currentMemberCount} people aligned around your interests and goals · {capacityPolicy.isClosed ? "closed to new members" : "forming"} · built around {preferences.goals.slice(0, 2).join(" and ").toLowerCase()}.
              </Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border gap-3">
              <Text className="text-lg font-bold text-foreground">Full circle behavior</Text>
              <Text className="text-sm leading-5 text-muted">
                Target size is {capacityPolicy.defaultTargetSize}. The hard maximum is {capacityPolicy.hardMaximum}, and this circle closes once it reaches the target so the small-group trust model stays protected.
              </Text>
              <Text className="text-sm leading-5 text-muted">{circlePlacementMessage}</Text>
              <Text className="text-sm leading-5 text-muted">Sister circles: {capacityPolicy.seriesNames.join(" · ")}</Text>
              <TouchableOpacity className="rounded-2xl bg-primary px-4 py-3" activeOpacity={0.82} onPress={requestCirclePlacement}>
                <Text className="text-center font-bold text-background">Try matching with full circle</Text>
              </TouchableOpacity>
              <View className="flex-row gap-2">
                <TouchableOpacity className={`flex-1 rounded-2xl px-3 py-3 border border-border ${premiumPreview ? "bg-primary" : "bg-background"}`} activeOpacity={0.82} onPress={togglePremiumPreview}>
                  <Text className={`text-center text-xs font-bold ${premiumPreview ? "text-background" : "text-foreground"}`}>Premium priority</Text>
                </TouchableOpacity>
                <TouchableOpacity className={`flex-1 rounded-2xl px-3 py-3 border border-border ${verifiedHostPreview ? "bg-primary" : "bg-background"}`} activeOpacity={0.82} onPress={toggleHostPreview}>
                  <Text className={`text-center text-xs font-bold ${verifiedHostPreview ? "text-background" : "text-foreground"}`}>Verified host</Text>
                </TouchableOpacity>
              </View>
              <Text className="text-xs leading-4 text-muted">{capacityPolicy.premiumRule} {capacityPolicy.hostRule}</Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border">
              <Text className="text-lg font-bold text-foreground">What stays private</Text>
              <Text className="mt-2 text-sm leading-5 text-muted">
                Members see first names, verified badges, broad distance ranges, and shared match signals. Exact addresses, coordinates, live location, and private verification documents are never shown here.
              </Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border">
              <Text className="text-lg font-bold text-foreground">First meetup plan</Text>
              <Text className="mt-2 text-sm leading-5 text-muted">
                Start with a public, low-pressure meeting point. Your current comfort setting is {preferences.meetupComfort.toLowerCase()}, so the group should plan around that until everyone opts into more flexibility.
              </Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border">
              <Text className="text-lg font-bold text-foreground">How this circle was formed</Text>
              <View className="mt-3 gap-2">
                {matchingRules.map((rule) => (
                  <Text key={rule} className="text-sm leading-5 text-muted">• {rule}</Text>
                ))}
              </View>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border">
              <Text className="text-lg font-bold text-foreground">Safety status</Text>
              <Text className="mt-2 text-sm leading-5 text-muted">{safetyMessage}</Text>
            </View>

            <Text className="mt-2 text-xl font-bold text-foreground">Members</Text>
          </View>
        }
        renderItem={({ item }) => (
          <MemberCard
            member={item}
            revealIndex={revealMembers ? members.findIndex((member) => member.id === item.id) : -1}
            onReport={() => setSafetyMessage(`A private report was opened for ${item.firstName}. This is not visible to the circle.`)}
            onBlock={() => setSafetyMessage(`${item.firstName} was blocked for this preview. Future matching will avoid this pairing.`)}
          />
        )}
      />
    </ScreenContainer>
  );
}
